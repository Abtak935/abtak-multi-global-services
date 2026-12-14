import 'dotenv/config';
import path from 'path';
import express, { type Request, type Response } from 'express';
import { createApp } from './server/app.js';

async function startServer() {
  const { app, dbStatus } = await createApp();
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ABTAK storefront running on http://localhost:${PORT} (${dbStatus.mode} store)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ABTAK server:', err);
  process.exit(1);
});
