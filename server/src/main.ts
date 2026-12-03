import 'reflect-metadata';
import 'dotenv/config';
import { createRequire } from 'node:module';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppModule } from './app.module.js';

const require = createRequire(import.meta.url);
const helmet = require('helmet').default as () => RequestHandler;

async function bootstrap() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.use(cookieParser());
  const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:3000';
  app.enableCors({ origin: webOrigin, credentials: true });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.headers.origin && req.headers.origin !== webOrigin) return res.status(403).json({ message: 'Origin not allowed.' });
    next();
  });
  app.setGlobalPrefix('api');
  await app.listen(Number(process.env.PORT || 4000), '0.0.0.0');
}

void bootstrap();
