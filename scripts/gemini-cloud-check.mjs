/**
 * Bounded Gemini Cloud Live Grounding Checker (Optional — activates ONLY if GEMINI_API_KEY secret is set)
 * - Auto-stops after 2026-12-17 so no post-trip quota is ever consumed.
 * - Uses gemini-3.5-flash-lite with Google Search grounding.
 * - NEVER modifies data/trip.json mainline; writes ONLY to pendingSuggestions in data/live-updates.json!
 * - Uncertain or network-failed checks are honestly logged as uncertain/error, never forged as open/closed.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIVE_PATH = path.join(ROOT, 'data', 'live-updates.json');
const PUB_LIVE_PATH = path.join(ROOT, 'public', 'data', 'live-updates.json');

const API_KEY = process.env.GEMINI_API_KEY || '';
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FORCE_RUN = process.env.FORCE_CHECK === 'true';

function mytParts() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    stamp: `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} MYT`,
  };
}

const { date: todayMyt, stamp: nowStamp } = mytParts();

// Auto-stop after trip finishes (2026-12-17)
if (!FORCE_RUN && todayMyt > '2026-12-17') {
  console.log(`Trip ended (${todayMyt} > 2026-12-17). Auto-stopping scheduled cloud check cleanly.`);
  process.exit(0);
}

const live = JSON.parse(fs.readFileSync(LIVE_PATH, 'utf8'));

if (!API_KEY) {
  console.log('GEMINI_API_KEY secret not set. Skipping cloud check cleanly without failing workflow.');
  live.lastCloudCheck = {
    ranAt: nowStamp,
    model: `${MODEL} (Google Search grounding)`,
    status: 'skipped_no_key',
    summary: '未配置 GEMINI_API_KEY Secret，已自动跳过云端联网巡检（不影响手机端手动远程更新）。',
  };
  const out = JSON.stringify(live, null, 2) + '\n';
  fs.writeFileSync(LIVE_PATH, out, 'utf8');
  fs.writeFileSync(PUB_LIVE_PATH, out, 'utf8');
  process.exit(0);
}

const focusMap = {
  '2026-12-13': 'KLIA2 round-trip KL Sentral bus (especially 19:30–20:00 city departures), Gateway KLIA2 Baggage Solutions, Ho Kow Kopitiam, 12 Hours of Sepang Dec 13 official race-day airport-to-circuit shuttle availability/direction/boarding bay/last departure/ticket eligibility, circuit public pickup access, traffic and KL weather',
  '2026-12-14': 'Ipoh Tasik Cermin, Kek Lok Tong, Qing Xin Ling weather/closure alerts, Nam Heong Old Town, August Healing Ipoh, Ipoh weather',
  '2026-12-15': 'Ipoh Ming Yue Confectionery peanut candy, Han Chin Pet Soo reservation updates, Ho Yan Hor Museum, Go Chin Pomelo Tambun, Ipoh weather',
  '2026-12-16': 'Ipoh Terminal Meru Raya / Amanjaya to KLIA2 YoYo Express bus, North-South Expressway Perak-Selangor major accidents/flooding, KLIA2 AirAsia departure delays',
};
const focusTargets =
  focusMap[todayMyt] ||
  '12 Hours of Sepang Dec 13 specific race-day airport-to-circuit shuttle and public pickup access (not other races or terminal shuttles), KL Sentral evening buses to KLIA2, Ipoh Kek Lok Tong & Qing Xin Ling closure status, Tasik Cermin alerts, Han Chin Pet Soo Dec 15 slots, Terminal Meru Raya to KLIA2 bus disruptions, Ipoh weather';

const prompt = `Today is ${todayMyt} (Asia/Kuala_Lumpur). Use Google Search to check ONLY urgent travel disruptions, unexpected closures, severe weather warnings, or major transit advisories affecting: ${focusTargets}.
Return STRICT JSON only (no markdown fences) matching:
{
  "overallStatus": "clear" | "advisory" | "uncertain",
  "summaryZh": "一句简洁中文总结（<=80字）",
  "suggestions": [
    {
      "placeId": "optional canonical id or empty string",
      "summary": "中文发现摘要（注明依据日期，不确定就诚实说未找到最新变动）",
      "suggestedAction": "建议用户如何核实或切换 Plan B",
      "confidence": "high" | "medium" | "uncertain"
    }
  ]
}
For Sepang shuttle checks, only treat a December 13, 2026 12 Hours event-specific source as confirmation; other event shuttles, terminal transfer buses, and unspecified timetables are NOT confirmation. NEVER fabricate closures or claim confirmed open without fresh evidence. If nothing abnormal is found, return empty suggestions array.`;

async function callGeminiWithRetry(retries = 2) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 1600,
    },
  };

  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': API_KEY,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`Gemini HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 2500 * attempt));
    }
  }
}

try {
  const resp = await callGeminiWithRetry(2);
  const cand = resp?.candidates?.[0];
  const rawText = (cand?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  const sources = chunks
    .filter((c) => c?.web?.uri)
    .map((c) => ({ title: c.web.title || 'Google Search 出处', url: c.web.uri }))
    .slice(0, 6);

  // Extract JSON safely
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  let parsed = { overallStatus: 'uncertain', summaryZh: '云端巡检返回格式需人工复核，未改动主线。', suggestions: [] };
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      // keep safe uncertain fallback
    }
  }

  const newSuggestions = (parsed.suggestions || []).slice(0, 3).map((s, idx) => ({
    id: `cloud-${Date.now()}-${idx}`,
    placeId: s.placeId || undefined,
    checkedAt: nowStamp,
    summary: s.summary || '发现潜在变动线索，建议现场核实。',
    suggestedAction: s.suggestedAction || '点击查看地点详情或切换备选。',
    confidence: sources.length && ['high', 'medium', 'uncertain'].includes(s.confidence) ? s.confidence : 'uncertain',
    sources,
    status: 'pending_user_review',
  }));

  live.pendingSuggestions = [...newSuggestions, ...(live.pendingSuggestions || [])].slice(0, 8);
  live.lastCloudCheck = {
    ranAt: nowStamp,
    model: `${MODEL} (Google Search grounding)`,
    status: 'ok',
    summary: `${nowStamp} 已巡检：${parsed.summaryZh || '未见异常'}（附 ${sources.length} 条出处）`,
  };
  live.updatedAt = nowStamp;
  live.updatedBy = 'Gemini Cloud Grounding Checker';
  console.log('Gemini cloud check succeeded:', live.lastCloudCheck.summary);
} catch (err) {
  console.error('Gemini cloud check error (safe non-destructive fallback):', err.message);
  live.lastCloudCheck = {
    ranAt: nowStamp,
    model: `${MODEL} (Google Search grounding)`,
    status: 'error',
    summary: `${nowStamp} 云端巡检网络/配额异常，已保持原行程不变，请以现场核实为准。`,
  };
}

const out = JSON.stringify(live, null, 2) + '\n';
fs.writeFileSync(LIVE_PATH, out, 'utf8');
fs.writeFileSync(PUB_LIVE_PATH, out, 'utf8');
