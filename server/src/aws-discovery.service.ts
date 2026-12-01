import { Injectable } from '@nestjs/common';
import { DescribeInstancesCommand, EC2Client } from '@aws-sdk/client-ec2';
import { ECSClient, ListClustersCommand } from '@aws-sdk/client-ecs';
import { LambdaClient, ListFunctionsCommand } from '@aws-sdk/client-lambda';

const MAX_EC2_INSTANCES = 100;
const MAX_LAMBDA_FUNCTIONS = 100;

@Injectable()
export class AwsDiscoveryService {
  async discover(region: string) {
    const ec2 = new EC2Client({ region });
    const ecs = new ECSClient({ region });
    const lambda = new LambdaClient({ region });
    try {
      const [ec2Result, ecsResult, lambdaResult] = await Promise.all([
        ec2.send(new DescribeInstancesCommand({ MaxResults: 1000 })),
        ecs.send(new ListClustersCommand({ maxResults: 100 })),
        lambda.send(new ListFunctionsCommand({ MaxItems: 100 })),
      ]);

      const instances = (ec2Result.Reservations ?? []).flatMap(reservation =>
        (reservation.Instances ?? []).map(instance => ({
          id: instance.InstanceId ?? 'unknown',
          type: instance.InstanceType ?? 'unknown',
          state: instance.State?.Name ?? 'unknown',
          name: instance.Tags?.find(tag => tag.Key === 'Name')?.Value ?? null,
          launchedAt: instance.LaunchTime?.toISOString() ?? null,
        })),
      ).slice(0, MAX_EC2_INSTANCES);

      const functions = (lambdaResult.Functions ?? []).map(fn => ({
        name: fn.FunctionName ?? 'unknown',
        runtime: fn.Runtime ?? null,
        memoryMb: fn.MemorySize ?? null,
        lastModified: fn.LastModified ?? null,
      })).slice(0, MAX_LAMBDA_FUNCTIONS);

      return {
        status: 'connected' as const,
        region,
        fetchedAt: new Date().toISOString(),
        resources: {
          ec2: { instances, truncated: instances.length >= MAX_EC2_INSTANCES },
          ecs: { clusterArns: ecsResult.clusterArns ?? [] },
          lambda: { functions, truncated: Boolean(lambdaResult.NextMarker) },
        },
        note: 'Read-only inventory snapshot. Metrics, history, and infrastructure changes are not included.',
      };
    } catch (error) {
      const name = error instanceof Error ? error.name : 'UnknownError';
      const status = ['CredentialsProviderError', 'CredentialProviderError'].includes(name)
        ? 'credentials_unavailable'
        : name === 'AccessDeniedException' || name === 'UnauthorizedOperation'
          ? 'permission_denied'
          : 'unavailable';
      return {
        status,
        region,
        fetchedAt: new Date().toISOString(),
        resources: null,
        message: status === 'credentials_unavailable'
          ? 'AWS credentials are not configured for the API runtime.'
          : status === 'permission_denied'
            ? 'The configured AWS identity lacks one or more read-only discovery permissions.'
            : 'AWS discovery could not complete. Check the API logs and AWS region availability.',
      };
    } finally {
      ec2.destroy();
      ecs.destroy();
      lambda.destroy();
    }
  }
}
