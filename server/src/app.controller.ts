import {
  BadRequestException, ConflictException, Controller, Delete, Get, HttpCode, HttpStatus,
  Injectable, NotFoundException, Patch, Post, Req, Res, ServiceUnavailableException,
  UnauthorizedException, UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { GoogleGenAI } from '@google/genai';
import { compare, hash } from 'bcryptjs';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { AuthGuard } from './auth.guard.js';
import { PrismaService } from './prisma.service.js';
import { validateScalingConfig } from './scaling-validation.js';
import { AwsDiscoveryService } from './aws-discovery.service.js';

const registerSchema = z.object({ name: z.string().trim().min(1).max(80), email: z.string().trim().email().max(254), password: z.string().min(12).max(128) });
const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) });
const supportedAwsRegions = ['us-east-1', 'us-east-2', 'us-west-1', 'us-west-2', 'ca-central-1', 'eu-west-1', 'eu-west-2', 'eu-central-1', 'ap-south-1', 'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1'] as const;
const projectSchema = z.object({
  name: z.string().trim().min(1).max(100), description: z.string().max(1000).default(''),
  repoUrl: z.string().max(300).default(''), cloudProvider: z.literal('AWS').default('AWS'),
  region: z.enum(supportedAwsRegions).default('us-east-1'),
}).passthrough();
const scalingSchema = z.object({
  id: z.string().min(1), projectId: z.string().min(1), targetType: z.enum(['EC2', 'Lambda', 'K8s_Pod']),
  minInstances: z.number(), maxInstances: z.number(), scaleUpThresholdCPU: z.number(),
  scaleDownThresholdCPU: z.number(), scaleDownCooldown: z.number(),
});
const pipelineSchema = z.object({
  id: z.string().min(1), projectId: z.string().min(1),
  ciProvider: z.enum(['GitHub Actions', 'GitLab CI', 'Jenkins']), branch: z.string().min(1).max(120),
  dockerfilePath: z.string().min(1).max(200), deployTarget: z.enum(['EC2', 'Lambda', 'S3+CloudFront']),
  autoRollbackEnabled: z.boolean(), healthCheckEndpoint: z.string().max(200).optional(),
  healthCheckMethod: z.enum(['GET', 'POST', 'HEAD']).optional(), healthCheckStatus: z.number().int().min(100).max(599).optional(),
  postDeployCommand: z.string().max(500).optional(), status: z.enum(['Active', 'Paused']),
});
const recommendationSchema = z.object({
  id: z.string(), projectId: z.string(), type: z.enum(['Performance', 'Cost', 'Reliability']),
  title: z.string().max(200), description: z.string().max(2000), impact: z.string().max(300),
  status: z.enum(['Pending', 'Applied', 'Ignored']), createdAt: z.string().optional(),
});
const projectUpdateSchema = z.object({
  id: z.string(), userId: z.string(), name: z.string().trim().min(1).max(100),
  description: z.string().max(1000), repoUrl: z.string().max(300),
  cloudProvider: z.literal('AWS'), region: z.enum(supportedAwsRegions),
  status: z.enum(['healthy', 'warning', 'critical']), lastDeployment: z.string().max(100),
  scalingConfig: scalingSchema, pipeline: pipelineSchema.optional(), recommendations: z.array(recommendationSchema).optional(),
  dataMode: z.enum(['simulated', 'connected']).optional(), createdAt: z.string().optional(),
}).strict();
const aiSchema = z.object({ context: z.string().max(12000), query: z.string().trim().min(1).max(2000) });
const scriptSchema = z.object({ type: z.enum(['Dockerfile', 'GitHub Action', 'Terraform AWS', 'Kubernetes Manifest']), requirements: z.string().trim().min(1).max(6000) });

type SessionRequest = Request & { user: { sub: string; email: string; sid: string } };

@Injectable()
@Controller()
export class AppController {
  constructor(private readonly db: PrismaService, private readonly jwt: JwtService, private readonly awsDiscovery: AwsDiscoveryService) {}

  private publicUser(user: { id: string; name: string; email: string; createdAt: Date }) {
    return { id: user.id, name: user.name, email: user.email, avatarUrl: user.name.split(/\s+/).map(s => s[0]).join('').slice(0, 2).toUpperCase(), createdAt: user.createdAt };
  }

  private async issueSession(user: { id: string; name: string; email: string; createdAt: Date }, response: Response) {
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const session = await this.db.session.create({ data: { userId: user.id, expiresAt } });
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email, sid: session.id });
    response.cookie('opsscale_session', token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict',
      expires: expiresAt, path: '/',
    });
    return { user: this.publicUser(user) };
  }

  @Get('health') health() { return { status: 'ok', service: 'opsscale-api' }; }

  @Post('auth/register') @HttpCode(HttpStatus.CREATED)
  async register(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) throw new BadRequestException(parsed.error.issues.map(issue => issue.message));
    const email = parsed.data.email.toLowerCase();
    if (await this.db.user.findUnique({ where: { email } })) throw new ConflictException('An account with that email already exists.');
    const user = await this.db.user.create({ data: { name: parsed.data.name, email, passwordHash: await hash(parsed.data.password, 12) } });
    return this.issueSession(user, res);
  }

  @Post('auth/login') @HttpCode(HttpStatus.OK)
  async login(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw new BadRequestException('Enter a valid email and password.');
    const user = await this.db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (!user || !(await compare(parsed.data.password, user.passwordHash))) throw new UnauthorizedException('Email or password is incorrect.');
    return this.issueSession(user, res);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('auth/demo') @HttpCode(HttpStatus.OK)
  async demo(@Res({ passthrough: true }) res: Response) {
    if (process.env.DEMO_MODE !== 'true') throw new ServiceUnavailableException('Demo access is disabled.');
    const user = await this.db.user.create({ data: { name: 'Demo Operator', email: `demo-${crypto.randomUUID()}@opsscale.local`, passwordHash: await hash(crypto.randomUUID(), 12) } });
    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();
    await this.db.project.create({
      data: {
        id: projectId,
        userId: user.id,
        name: 'Demo · Checkout API',
        data: {
          id: projectId,
          userId: user.id,
          name: 'Demo · Checkout API',
          description: 'Sample project for exploring OpsScale. No AWS account or repository is connected.',
          repoUrl: '',
          cloudProvider: 'AWS',
          region: 'us-east-1',
          status: 'warning',
          lastDeployment: 'Demo only',
          dataMode: 'simulated',
          createdAt: now,
          scalingConfig: {
            id: crypto.randomUUID(),
            projectId,
            targetType: 'EC2',
            minInstances: 1,
            maxInstances: 4,
            scaleUpThresholdCPU: 75,
            scaleDownThresholdCPU: 25,
            scaleDownCooldown: 300,
          },
          recommendations: [],
        },
      },
    });
    return this.issueSession(user, res);
  }

  @UseGuards(AuthGuard) @Get('auth/me')
  async me(@Req() req: SessionRequest) {
    const user = await this.db.user.findUnique({ where: { id: req.user.sub } });
    if (!user) throw new UnauthorizedException('Account no longer exists.');
    return { user: this.publicUser(user) };
  }

  @UseGuards(AuthGuard) @Post('auth/logout') @HttpCode(HttpStatus.OK)
  async logout(@Req() req: SessionRequest, @Res({ passthrough: true }) res: Response) {
    await this.db.session.updateMany({ where: { id: req.user.sid, userId: req.user.sub, revokedAt: null }, data: { revokedAt: new Date() } });
    res.clearCookie('opsscale_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });
    return { ok: true };
  }

  @UseGuards(AuthGuard) @Get('projects')
  async projects(@Req() req: SessionRequest) {
    const rows = await this.db.project.findMany({ where: { userId: req.user.sub }, orderBy: { updatedAt: 'desc' } });
    return rows.map(row => row.data);
  }

  @UseGuards(AuthGuard) @Get('projects/:id/aws/discovery')
  async discoverAws(@Req() req: SessionRequest, @Req() raw: Request & { params: { id: string } }) {
    const project = await this.db.project.findFirst({ where: { id: raw.params.id, userId: req.user.sub }, select: { data: true } });
    if (!project) throw new NotFoundException('Project not found.');
    const data = project.data as { cloudProvider?: string; region?: string };
    if (data.cloudProvider !== 'AWS' || !data.region || !supportedAwsRegions.includes(data.region as typeof supportedAwsRegions[number])) {
      throw new BadRequestException('This project does not have a supported AWS region.');
    }
    return this.awsDiscovery.discover(data.region);
  }

  @UseGuards(AuthGuard) @Post('projects') @HttpCode(HttpStatus.CREATED)
  async createProject(@Req() req: SessionRequest, @Req() raw: Request) {
    const parsed = projectSchema.safeParse(raw.body);
    if (!parsed.success) throw new BadRequestException(parsed.error.issues.map(issue => issue.message));
    const id = crypto.randomUUID();
    const now = new Date();
    const body = parsed.data;
    const data = {
      ...body, id, userId: req.user.sub, status: 'warning', lastDeployment: 'Never',
      scalingConfig: { id: crypto.randomUUID(), projectId: id, targetType: 'EC2', minInstances: 1, maxInstances: 2, scaleUpThresholdCPU: 80, scaleDownThresholdCPU: 20, scaleDownCooldown: 300 },
      pipeline: undefined, recommendations: [], dataMode: 'simulated', createdAt: now.toISOString(),
    };
    const { pipeline: _pipeline, ...serializable } = data;
    await this.db.project.create({ data: { id, userId: req.user.sub, name: body.name, data: serializable } });
    return serializable;
  }

  @UseGuards(AuthGuard) @Patch('projects/:id')
  async updateProject(@Req() req: SessionRequest, @Req() raw: Request & { params: { id: string } }) {
    const current = await this.db.project.findFirst({ where: { id: raw.params.id, userId: req.user.sub } });
    if (!current) throw new NotFoundException('Project not found.');
    const parsed = projectUpdateSchema.safeParse(raw.body);
    if (!parsed.success) throw new BadRequestException(parsed.error.issues.map(issue => issue.message));
    const body = parsed.data;
    if (body.userId !== req.user.sub || body.id !== current.id) throw new BadRequestException('Project identity cannot be changed.');
    const errors = validateScalingConfig(body.scalingConfig);
    if (errors.length) throw new BadRequestException(errors);
    const saved = { ...body, dataMode: 'simulated' };
    await this.db.project.update({ where: { id: current.id }, data: { name: body.name, data: saved } });
    return saved;
  }

  @UseGuards(AuthGuard) @Delete('projects/:id') @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProject(@Req() req: SessionRequest, @Req() raw: Request & { params: { id: string } }) {
    const result = await this.db.project.deleteMany({ where: { id: raw.params.id, userId: req.user.sub } });
    if (!result.count) throw new NotFoundException('Project not found.');
  }

  @UseGuards(AuthGuard) @Post('ai/advice') @HttpCode(HttpStatus.OK)
  async advice(@Req() req: SessionRequest) {
    const parsed = aiSchema.safeParse(req.body);
    if (!parsed.success) throw new BadRequestException('Advisor input is invalid or too large.');
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new ServiceUnavailableException('AI advisor is not configured on the server.');
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an infrastructure advisor. Distinguish supplied facts from assumptions; never claim telemetry is live unless it is explicitly provided. Do not claim a change was executed.\n\nContext:\n${parsed.data.context}\n\nQuestion:\n${parsed.data.query}`,
      });
      return { text: response.text || 'No advice generated.', evidenceSource: 'user-supplied context and project configuration' };
    } catch {
      throw new ServiceUnavailableException('AI advisor request failed. Try again later.');
    }
  }

  @UseGuards(AuthGuard) @Post('ai/scripts') @HttpCode(HttpStatus.OK)
  async generateScript(@Req() req: Request) {
    const parsed = scriptSchema.safeParse(req.body);
    if (!parsed.success) throw new BadRequestException('Script request is invalid or too large.');
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new ServiceUnavailableException('AI script generation is not configured on the server.');
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Draft an infrastructure file of type ${parsed.data.type} for these requirements. Treat the output as untrusted, include safe defaults, and return only the file contents. Do not claim it has been validated or deployed. Requirements:\n${parsed.data.requirements}`,
      });
      return { text: (response.text || '').slice(0, 20000), validation: 'not-run; review and validate before use' };
    } catch {
      throw new ServiceUnavailableException('Script generation failed. Try again later.');
    }
  }
}
