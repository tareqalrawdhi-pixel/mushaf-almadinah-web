import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_OWNER = 'tareqalrawdhi-pixel';
const GITHUB_REPO = 'mushaf-almadinah-android';
const RAW_ASSETS_BASE = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/main/app/src/main/assets`;
const APK_DOWNLOAD_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/v1.0.1/MushafAlMadinah-v1.0.1-release.apk`;
const GITHUB_REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

const ALLOWED_JSON_ASSETS = new Set([
  'quran_data.json',
  'ayah_bounds.json',
  'tafsir_muyassar.json',
  'tafsir_jalalayn.json',
  'word_meanings.json',
]);

const CACHE_DIR = path.resolve(__dirname, '.cache', 'mushaf-assets');
const PAGES_CACHE_DIR = path.resolve(CACHE_DIR, 'pages');

function ensureCacheDirs(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, {recursive: true});
  }
  if (!fs.existsSync(PAGES_CACHE_DIR)) {
    fs.mkdirSync(PAGES_CACHE_DIR, {recursive: true});
  }
}

const memoryAssetCache = new Map<string, Buffer>();

async function fetchWithDiskCache(cachePath: string, remoteUrl: string): Promise<Buffer> {
  const cachedMem = memoryAssetCache.get(cachePath);
  if (cachedMem) {
    return cachedMem;
  }

  if (fs.existsSync(cachePath)) {
    const data = await fs.promises.readFile(cachePath);
    if (data.length > 0) {
      if (cachePath.endsWith('.json')) {
        memoryAssetCache.set(cachePath, data);
      }
      return data;
    }
  }

  const response = await fetch(remoteUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch asset (${response.status}): ${remoteUrl}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  ensureCacheDirs();
  await fs.promises.writeFile(cachePath, buffer);
  if (cachePath.endsWith('.json')) {
    memoryAssetCache.set(cachePath, buffer);
  }
  return buffer;
}

async function startServer(): Promise<void> {
  ensureCacheDirs();
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.get('/api/assets/:filename', async (req, res) => {
    const filename = req.params.filename;
    if (!ALLOWED_JSON_ASSETS.has(filename)) {
      res.status(404).json({error: 'Asset not found'});
      return;
    }

    try {
      const localPath = path.resolve(CACHE_DIR, filename);
      const remoteUrl = `${RAW_ASSETS_BASE}/${filename}`;
      const buffer = await fetchWithDiskCache(localPath, remoteUrl);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load asset';
      res.status(502).json({error: message});
    }
  });

  app.get('/api/pages/:pageNum', async (req, res) => {
    const parsed = Number.parseInt(req.params.pageNum, 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 604) {
      res.status(400).json({error: 'Invalid page number (1-604)'});
      return;
    }

    const padded = String(parsed).padStart(3, '0');
    const fileName = `page${padded}.png`;
    try {
      const localPath = path.resolve(PAGES_CACHE_DIR, fileName);
      const remoteUrl = `${RAW_ASSETS_BASE}/pages/${fileName}`;
      const buffer = await fetchWithDiskCache(localPath, remoteUrl);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=604800');
      res.send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load Mushaf page';
      res.status(502).json({error: message});
    }
  });

  app.get('/api/release-info', async (_req, res) => {
    const basePayload = {
      apkDownloadUrl: APK_DOWNLOAD_URL,
      repoUrl: GITHUB_REPO_URL,
      releasesPageUrl: `${GITHUB_REPO_URL}/releases`,
      apkFileName: 'mushaf-almadinah.apk',
    };

    try {
      const response = await fetch(GITHUB_RELEASES_API, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'mushaf-almadinah-web',
        },
      });
      if (!response.ok) {
        res.json({
          ...basePayload,
          hasPublishedRelease: false,
          tagName: null,
          publishedAt: null,
          apkSizeBytes: null,
          apkReady: false,
        });
        return;
      }

      const data = (await response.json()) as {
        tag_name?: string;
        name?: string;
        published_at?: string;
        assets?: Array<{name?: string; size?: number; browser_download_url?: string}>;
      };

      const apkAsset = data.assets?.find((a) => a.name === 'MushafAlMadinah-v1.0.1-release.apk') ?? data.assets?.find((a) => a.name?.endsWith('.apk'));

      res.json({
        ...basePayload,
        hasPublishedRelease: true,
        tagName: data.tag_name ?? null,
        releaseName: data.name ?? null,
        publishedAt: data.published_at ?? null,
        apkSizeBytes: apkAsset?.size ?? null,
        apkReady: Boolean(apkAsset),
        apkDownloadUrl: APK_DOWNLOAD_URL,
      });
    } catch {
      res.json({
        ...basePayload,
        hasPublishedRelease: false,
        tagName: null,
        publishedAt: null,
        apkSizeBytes: null,
        apkReady: false,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Mushaf Al-Madinah server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
