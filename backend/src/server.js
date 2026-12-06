import app from './app.js';
import prisma from './config/prisma.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`[server] Sahan Restaurant API listening on port ${env.port} (${env.nodeEnv})`);
  console.log(`[server] Health check: http://localhost:${env.port}/api/health`);
});

const shutdown = async (signal) => {
  console.log(`\n[server] ${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[server] Uncaught exception:', error);
  shutdown('uncaughtException');
});
