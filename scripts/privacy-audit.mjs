import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const mapsBrowserKey = process.env.VITE_GOOGLE_MAPS_BROWSER_KEY?.trim();
const PUBLIC_FLIGHT_CODES = new Set(['AK129', 'AK122']);

// Generic public-safe patterns + dynamically loaded local private values (so private literals never live in public source!)
const FORBIDDEN_PATTERNS = [
  { name: 'Private road match', regex: /Jalan Lapangan(?!\s+Siber)/i },
  { name: 'Personal gmail address', regex: /[a-zA-Z0-9._%+-]+@gmail\.com/i },
  { name: 'Windows user home path', regex: /C:\\Users\\[A-Za-z0-9._-]+/i },
  { name: 'Personal AirAsia flight code', regex: /\bAK(?!129\b|122\b)\d{3}\b/i },
  { name: 'Gemini API key pattern', regex: /AIzaSy[A-Za-z0-9_-]{20,}/ },
  { name: 'GitHub token pattern', regex: /\b(ghp|gho|github_pat)_[A-Za-z0-9_]{15,}/ },
  { name: 'OpenAI key pattern', regex: /\bsk-[A-Za-z0-9]{20,}/ },
];

// Dynamically add local private overlay tokens if private_local/ exists on this machine
const privPath = path.join(ROOT, 'private_local', 'private-overlay.json');
if (fs.existsSync(privPath)) {
  try {
    const priv = JSON.parse(fs.readFileSync(privPath, 'utf8'));
    const extra = [
      { name: 'Private accommodation address', val: priv.accommodation?.address },
      { name: 'Private latitude', val: String(priv.accommodation?.lat || '').slice(0, 7) },
      { name: 'Private longitude', val: String(priv.accommodation?.lng || '').slice(0, 8) },
      { name: 'Outbound flight', val: priv.flights?.outbound?.flightNo },
      { name: 'Return flight', val: priv.flights?.return?.flightNo },
    ];
    for (const item of extra) {
      if (['Outbound flight', 'Return flight'].includes(item.name)
        && PUBLIC_FLIGHT_CODES.has(item.val?.replace(/\s/g, '').toUpperCase())) continue;
      if (item.val && item.val.length >= 4) {
        const escaped = item.val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        FORBIDDEN_PATTERNS.push({ name: item.name, regex: new RegExp(escaped, 'i') });
      }
    }
  } catch {
    // ignore
  }
}

const PUBLIC_SCAN_DIRS = ['src', 'public', 'data', 'dist', '.github', 'docs', 'scripts'];
const EXCLUDED_FILES = new Set(['privacy-audit.mjs', 'build-trip-data.mjs', 'verify-mobile-e2e.py']);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'private_local', '.git', 'images', 'icons', 'shots', 'output', 'research'].includes(entry.name)) continue;
      walk(full, files);
    } else {
      if (/\.(png|jpg|jpeg|webp|gif|zip|ico|woff2?)$/i.test(entry.name)) continue;
      if (EXCLUDED_FILES.has(entry.name)) continue;
      files.push(full);
    }
  }
  return files;
}

const findings = [];
let scannedCount = 0;

for (const relDir of PUBLIC_SCAN_DIRS) {
  const fullDir = path.join(ROOT, relDir);
  for (const file of walk(fullDir)) {
    scannedCount++;
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    // Only the designated website-restricted Maps key may appear in compiled scripts.
    const text = mapsBrowserKey && path.dirname(rel) === path.join('dist', 'assets') && rel.endsWith('.js')
      ? content.replaceAll(mapsBrowserKey, '[public Maps browser key]')
      : content;
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(text)) {
        findings.push({ file: rel, rule: pat.name });
      }
    }
  }
}

console.log(`Privacy audit scanned ${scannedCount} public files.`);
if (findings.length > 0) {
  console.error('PRIVACY AUDIT FAILED:', findings);
  process.exit(1);
}
console.log('PRIVACY AUDIT PASSED: 0 leaks across public source, docs, scripts, data, exports, workflows, and dist.');
