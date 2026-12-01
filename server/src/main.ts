import 'reflect-metadata';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module.js';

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
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(Number(process.env.PORT || 4000), '0.0.0.0');
}

void bootstrap();
