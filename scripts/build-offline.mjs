import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'output');
const PRIV = path.join(ROOT, 'private_local');

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PRIV, { recursive: true });

// Build compact crisp base64 data URI map for all 85 images using Pillow (max 900px, Q75 -> keeps standalone HTML ~9-11 MB and razor sharp on mobile!)
const pyScript = `
import os, json, base64, io
from PIL import Image

img_dir = r'${path.join(ROOT, 'public', 'images').replace(/\\/g, '\\\\')}'
result = {}
total_raw = 0
for fn in sorted(os.listdir(img_dir)):
    if not fn.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
        continue
    full = os.path.join(img_dir, fn)
    with Image.open(full) as im:
        im = im.convert('RGB')
        w, h = im.size
        if w > 900:
            nh = int(h * 900 / w)
            im = im.resize((900, nh), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='JPEG', quality=75, optimize=True, progressive=True)
        raw = buf.getvalue()
        total_raw += len(raw)
        result['./images/' + fn] = 'data:image/jpeg;base64,' + base64.b64encode(raw).decode('ascii')

out_path = r'${path.join(ROOT, 'data', '.offline-images-cache.json').replace(/\\/g, '\\\\')}'
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(result, f)
print(f'Encoded {len(result)} images ({total_raw/1024/1024:.2f} MB JPEG payload)')
`;

const imgLog = execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
console.log(imgLog.trim());

const imgMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', '.offline-images-cache.json'), 'utf8'));
fs.unlinkSync(path.join(ROOT, 'data', '.offline-images-cache.json')); // clean scratch file immediately

const tripData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'trip.json'), 'utf8'));
const liveData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'live-updates.json'), 'utf8'));

// Deep-replace image paths with inline base64 data URIs inside tripData copy
function embedImagesInTrip(tripObj) {
  const clone = JSON.parse(JSON.stringify(tripObj));
  for (const d of clone.days) {
    if (imgMap[d.heroImage]) d.heroImage = imgMap[d.heroImage];
  }
  for (const p of Object.values(clone.places)) {
    for (const ph of p.photos) {
      if (imgMap[ph.src]) ph.src = imgMap[ph.src];
    }
  }
  return clone;
}

const embeddedTrip = embedImagesInTrip(tripData);

// Read built JS and CSS from dist/assets/
const assetsDir = path.join(DIST, 'assets');
const files = fs.readdirSync(assetsDir);
const cssFile = files.find((f) => f.endsWith('.css'));
const jsFile = files.find((f) => f.endsWith('.js'));
if (!cssFile || !jsFile) {
  throw new Error('Could not find built CSS/JS in dist/assets/. Run npm run build first.');
}

const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
let jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

// Also inline the home cover image reference inside compiled JS bundle if present!
if (imgMap['./images/ets-ipoh-klsentral-01.jpg']) {
  jsContent = jsContent.replaceAll('./images/ets-ipoh-klsentral-01.jpg', imgMap['./images/ets-ipoh-klsentral-01.jpg']);
}

function buildStandaloneHtml({ title, tripJson, liveJson, privateJson }) {
  // Safe inline script escape preventing </script> breaking HTML parser
  const safeJson = (obj) => JSON.stringify(obj).replace(/<\/script/gi, '<\\/script');
  const safeJs = jsContent.replace(/<\/script/gi, '<\\/script');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${title}</title>
  <meta name="theme-color" content="#FAF7F1" />
  <style>${cssContent}</style>
</head>
<body>
  <div id="root"></div>
  <script>
    window.__EMBEDDED_TRIP_DATA__ = ${safeJson(tripJson)};
    window.__EMBEDDED_LIVE_UPDATES__ = ${safeJson(liveJson)};
    ${privateJson ? `window.__EMBEDDED_PRIVATE_OVERLAY__ = ${safeJson(privateJson)};` : ''}
  </script>
  <script type="module">${safeJs}</script>
  <noscript>
    <div style="padding:20px;font-family:sans-serif;max-width:640px;margin:0 auto">
      <h2>需要启用 JavaScript 查看互动离线版</h2>
      <p>若您在 iOS「文件」App 预览本文件遇到脚本限制，请直接打开同目录下的 <strong>Ipoh_Emergency_QuickRef.html</strong>（零脚本静态应急版）或使用 Safari 打开在线 PWA 版本。</p>
    </div>
  </noscript>
</body>
</html>`;
}

// 1. Public Standalone Single-File Offline HTML (desensitized, safe for public backup ZIP)
const publicHtml = buildStandaloneHtml({
  title: '怡保手账 · 公开独立离线版 (2026-12-13~16)',
  tripJson: embeddedTrip,
  liveJson: liveData,
  privateJson: null,
});
const publicOutPath = path.join(OUT, 'IpohTravelGuide_Public_Offline.html');
fs.writeFileSync(publicOutPath, publicHtml, 'utf8');
console.log(`Built ${publicOutPath} (${(Buffer.byteLength(publicHtml) / 1024 / 1024).toFixed(2)} MB)`);

// 2. Private Standalone Single-File Offline HTML (embeds local private-overlay.json; kept strictly in private_local/)
const privJsonPath = path.join(PRIV, 'private-overlay.json');
if (fs.existsSync(privJsonPath)) {
  const privOverlay = JSON.parse(fs.readFileSync(privJsonPath, 'utf8'));
  const privateHtml = buildStandaloneHtml({
    title: '【仅限本人私用·严禁外传】怡保手账 · 完整离线版',
    tripJson: embeddedTrip,
    liveJson: liveData,
    privateJson: privOverlay,
  });
  const privOutPath = path.join(PRIV, 'IpohTravelGuide_PRIVATE_Offline.html');
  fs.writeFileSync(privOutPath, privateHtml, 'utf8');
  console.log(`Built ${privOutPath} (${(Buffer.byteLength(privateHtml) / 1024 / 1024).toFixed(2)} MB) [STRICTLY PRIVATE_LOCAL]`);
}
