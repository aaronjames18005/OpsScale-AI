FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY prisma.config.ts ./
COPY prisma ./prisma
COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public" npm run build
ENV NODE_ENV=production
EXPOSE 4000
CMD ["sh", "-c", "npm run db:deploy && npm run start"]
