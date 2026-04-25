import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './prisma/client';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[foodreels] API listening on http://localhost:${env.PORT}`);
  console.log(`[foodreels] env: ${env.NODE_ENV}`);
});

const shutdown = async (signal: string) => {
  console.log(`\n[foodreels] ${signal} received, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
