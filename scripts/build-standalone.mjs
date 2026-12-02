import fs from 'node:fs';
import path from 'node:path';
import { rolldown } from 'rolldown';
import { ARCHIVE_MEDIA } from '../src/data/archiveMedia.js';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(DIST, 'assets');

function findCssAsset() {
  const files = fs.readdirSync(ASSETS_DIR);
  const cssFile = files.find((f) => f.endsWith('.css'));
  if (!cssFile) throw new Error('Không tìm thấy file CSS trong dist/assets');
  return fs.readFileSync(path.join(ASSETS_DIR, cssFile), 'utf8');
}

function buildArchiveDataScript() {
  const map = {};
  for (const [id, media] of Object.entries(ARCHIVE_MEDIA)) {
    const rel = media.localSrc.replace(/^\.\//, '');
    const full = path.join(ROOT, 'public', rel);
    if (!fs.existsSync(full)) continue;
    const ext = path.extname(full).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    const b64 = fs.readFileSync(full).toString('base64');
    map[id] = `data:${mime};base64,${b64}`;
  }
  const safeJson = JSON.stringify(map).replace(/<\//g, '<\\/');
  return `window.__ARCHIVE_DATA__ = ${safeJson};`;
}

async function bundleIIFE() {
  const bundle = await rolldown({
    input: path.join(ROOT, 'src', 'main.js'),
    plugins: [
      {
        name: 'ignore-css-in-js',
        resolveId(source) {
          if (source.endsWith('.css')) return { id: '\0ignored-css', moduleSideEffects: false };
          return null;
        },
        load(id) {
          if (id === '\0ignored-css') return '';
          return null;
        }
      }
    ]
  });

  const { output } = await bundle.generate({
    format: 'iife',
    name: 'VietnamHistoryMuseumApp',
    minify: true,
    codeSplitting: false
  });

  await bundle.close();
  return output[0].code;
}

async function run() {
  const rawHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const cssCode = findCssAsset();
  const archiveJs = buildArchiveDataScript();
  const appJs = await bundleIIFE();

  // Escaping </script nếu xuất hiện bên trong chuỗi JS đã minify
  const safeAppJs = appJs.replace(/<\/script/gi, '<\\/script');

  let standalone = rawHtml
    .replace(
      /<link\s+rel="stylesheet"\s+href="\/src\/styles\/main\.css"\s*\/?>/i,
      () => `<style>${cssCode}</style>`
    )
    .replace(
      /<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/i,
      () =>
        `<script>${archiveJs}</script>\n  <script>${safeAppJs}</script>`
    );

  const distHtmlPath = path.join(DIST, 'index.html');
  const rootHtmlPath = path.join(ROOT, 'bao-tang-lich-su-3d.html');

  fs.writeFileSync(distHtmlPath, standalone, 'utf8');
  fs.writeFileSync(rootHtmlPath, standalone, 'utf8');

  // Xóa file thừa sau khi đã đóng gói gọn thành file HTML độc lập trong dist/
  for (const tempDir of [ASSETS_DIR, path.join(DIST, 'images')]) {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }

  const mb = (Buffer.byteLength(standalone, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Standalone HTML ready: dist/index.html & bao-tang-lich-su-3d.html (${mb} MB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
