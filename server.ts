import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runBusinessLinkHunterPage } from './server/extractor.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'basic' });
  });

  // Primary 4-stage Business Link Hunter extraction endpoint
  app.post('/api/business-link-hunter-page', async (req, res) => {
    try {
      const body = req.body || {};
      const url = typeof body.url === 'string' ? body.url.trim() : '';
      if (!url || url.length > 2048) {
        res.status(400).json({
          ok: false,
          failed: true,
          pageUrl: url,
          reason: 'Please provide a valid public http/https URL (max 2048 chars).',
          items: [],
          totalDiscovered: 0,
          excludedCount: 0,
          nextPaginationUrls: [],
          subcategoryUrls: [],
        });
        return;
      }

      const includeSubcategories = Boolean(body.includeSubcategories);
      const includeExternalCardSites = Boolean(body.includeExternalCardSites);

      const result = await runBusinessLinkHunterPage({
        url,
        includeSubcategories,
        includeExternalCardSites,
      });

      res.json(result);
    } catch (err) {
      res.status(500).json({
        ok: false,
        failed: true,
        pageUrl: typeof req.body?.url === 'string' ? req.body.url : '',
        reason: err instanceof Error ? err.message : 'Unexpected server error',
        items: [],
        totalDiscovered: 0,
        excludedCount: 0,
        nextPaginationUrls: [],
        subcategoryUrls: [],
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Directory Profile URL Collector server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
