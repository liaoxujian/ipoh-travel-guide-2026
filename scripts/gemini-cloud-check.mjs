/**
 * Bounded Gemini Cloud Live Grounding Checker (Optional — activates ONLY if GEMINI_API_KEY secret is set)
 * - Auto-stops after 2026-12-17 so no post-trip quota is ever consumed.
 * - Uses gemini-2.5-flash-lite with Google Search grounding.
 * - NEVER modifies data/trip.json mainline; writes ONLY to pendingSuggestions, lastCloudCheck & flightUpdates in data/live-updates.json!
 * - Missing grounding sources, empty results, or JSON parse failures are NEVER marked "ok":
 *   they are marked "unverified" or "error", and ungrounded claims are NOT surfaced as conclusions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { evaluateFlightUpdates, flightPrompt } from './flight-status.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIVE_PATH = path.join(ROOT, 'data', 'live-updates.json');
const PUB_LIVE_PATH = path.join(ROOT, 'public', 'data', 'live-updates.json');

export const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';

function mytParts() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    stamp: `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} MYT`,
  };
}

export function evaluateGeminiResponse(resp, nowStamp, model = DEFAULT_MODEL) {
  const cand = resp?.candidates?.[0];
  const rawText = (cand?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
  const chunks = cand?.groundingMetadata?.groundingChunks || [];
  const sources = chunks
    .filter((c) => {
      try {
        return new URL(c?.web?.uri).protocol === 'https:';
      } catch {
        return false;
      }
    })
    .map((c) => ({ title: c.web.title || 'Google Search 出处', url: c.web.uri }))
    .slice(0, 6);

  if (!rawText) {
    return {
      status: 'error',
      summary: `${nowStamp} 云端巡检未返回内容，结果失败，已保持原行程不变。`,
      suggestions: [],
      sources: [],
    };
  }

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return {
      status: 'error',
      summary: `${nowStamp} 云端巡检返回格式无效（无法提取 JSON），未采信结论，原行程未改。`,
      suggestions: [],
      sources,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    return {
      status: 'error',
      summary: `${nowStamp} 云端巡检 JSON 解析失败，未采信结论，原行程未改。`,
      suggestions: [],
      sources,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      status: 'error',
      summary: `${nowStamp} 云端巡检数据结构异常，未采信结论，原行程未改。`,
      suggestions: [],
      sources,
    };
  }

  const summaryZh = typeof parsed.summaryZh === 'string' ? parsed.summaryZh.trim() : '';
  const rawSuggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions.filter((s) => typeof s?.summary === 'string' && s.summary.trim()) : [];
  const flightUpdates = evaluateFlightUpdates(resp, parsed.flightUpdates, nowStamp.replace(' ', 'T').replace(' MYT', ':00+08:00'));

  if (sources.length === 0) {
    return {
      status: 'unverified',
      summary: `${nowStamp} 未取得 Google Search 联网来源（0 条出处），本次结论未核实，已抑制无来源建议。`,
      suggestions: [],
      sources: [],
    };
  }

  if (!summaryZh && rawSuggestions.length === 0) {
    return {
      status: 'unverified',
      summary: `${nowStamp} 云端巡检结果为空，当前未核实，原行程保持不变。`,
      suggestions: [],
      sources,
      flightUpdates,
    };
  }

  const newSuggestions = rawSuggestions.slice(0, 3).map((s, idx) => ({
    id: `cloud-${Date.now()}-${idx}`,
    placeId: s.placeId || undefined,
    checkedAt: nowStamp,
    summary: s.summary || '发现潜在变动线索，请结合附带出处现场核实。',
    suggestedAction: s.suggestedAction || '点击查看来源与地点详情（待确认，未改动主行程）。',
    confidence: ['high', 'medium', 'uncertain'].includes(s.confidence) ? s.confidence : 'uncertain',
    sources,
    status: 'pending_user_review',
  }));

  const status = ['clear', 'advisory'].includes(parsed.overallStatus) ? 'ok' : 'unverified';
  const statusLabel = status === 'ok' ? '已核查' : '未核实';

  return {
    status,
    summary: `${nowStamp} ${statusLabel}：${summaryZh || '请查看待核实建议'}（附 ${sources.length} 条出处）`,
    suggestions: newSuggestions,
    flightUpdates,
    sources,
    model: `${model} (Google Search grounding)`,
  };
}

const focusMap = {
  '2026-12-13':
    'Yik See Ho Bak Kut Teh Pudu hours, Duriyen Garden Bukit Bintang hours, KL Sentral LG bus to KLIA Terminal 2 (SkyBus Aerobus schedules), Gateway KLIA2 L1 Hub & Baggage Solutions, Dec 13 Sepang traffic & KL weather',
  '2026-12-14':
    'Ipoh Tasik Cermin, Kek Lok Tong, Qing Xin Ling weather/closure alerts, Nam Heong Old Town, August Healing Ipoh, Ipoh weather',
  '2026-12-15':
    'Ipoh Ming Yue Confectionery peanut candy, Han Chin Pet Soo reservation updates, Ho Yan Hor Museum, Go Chin Pomelo Tambun, Ipoh weather',
  '2026-12-16':
    'Ipoh Terminal Meru Raya / Amanjaya to KLIA2 YoYo Express bus, North-South Expressway Perak-Selangor major accidents/flooding, KLIA2 AirAsia departure delays',
};

function buildPrompt(todayMyt, nowStamp) {
  const focusTargets =
    focusMap[todayMyt] ||
    'Yik See Ho Bak Kut Teh Pudu KL, Duriyen Garden Bukit Bintang KL, KL Sentral LG bus (SkyBus/Aerobus) to KLIA Terminal 2, Ipoh Kek Lok Tong & Qing Xin Ling closure status, Tasik Cermin alerts, Han Chin Pet Soo Dec 15 slots, Terminal Meru Raya to KLIA2 bus disruptions, Ipoh weather';

  return `Today is ${todayMyt} (Asia/Kuala_Lumpur). Use Google Search to check ONLY urgent travel disruptions, unexpected closures, severe weather warnings, or major transit advisories affecting: ${focusTargets}.
Return STRICT JSON only (no markdown fences) matching:
{
  "overallStatus": "clear" | "advisory" | "uncertain",
  "summaryZh": "一句简洁中文总结（<=80字）",
  "flightUpdates": [],
  "suggestions": [
    {
      "placeId": "optional canonical id or empty string",
      "summary": "中文发现摘要（注明依据日期，不确定就诚实说未找到最新变动）",
      "suggestedAction": "建议用户如何核实或切换 Plan B",
      "confidence": "high" | "medium" | "uncertain"
    }
  ]
}
NEVER fabricate closures, bus timetables, free Sepang shuttles, or claim confirmed open without fresh grounded search results. All findings are advisory only and never auto-overwrite confirmed plans.
${flightPrompt(nowStamp.replace(' ', 'T').replace(' MYT', ':00+08:00'))}`;
}

async function callGeminiWithRetry(apiKey, model, prompt, retries = 2) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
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
          'x-goog-api-key': apiKey,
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

async function main() {
  const API_KEY = process.env.GEMINI_API_KEY || '';
  const FORCE_RUN = process.env.FORCE_CHECK === 'true';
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
      model: `${DEFAULT_MODEL} (Google Search grounding)`,
      status: 'skipped_no_key',
      summary: '未配置 GEMINI_API_KEY Secret，已自动跳过云端联网巡检（导航与主行程正常可用，不影响手动更新）。',
    };
    const out = JSON.stringify(live, null, 2) + '\n';
    fs.writeFileSync(LIVE_PATH, out, 'utf8');
    fs.writeFileSync(PUB_LIVE_PATH, out, 'utf8');
    process.exit(0);
  }

  try {
    const prompt = buildPrompt(todayMyt, nowStamp);
    const resp = await callGeminiWithRetry(API_KEY, DEFAULT_MODEL, prompt, 2);
    const evaluated = evaluateGeminiResponse(resp, nowStamp, DEFAULT_MODEL);

    if (evaluated.suggestions.length > 0) {
      live.pendingSuggestions = [...evaluated.suggestions, ...(live.pendingSuggestions || [])].slice(0, 8);
    }
    live.lastCloudCheck = {
      ranAt: nowStamp,
      model: `${DEFAULT_MODEL} (Google Search grounding)`,
      status: evaluated.status,
      summary: evaluated.summary,
    };
    if (evaluated.flightUpdates?.length) {
      const updatedCodes = new Set(evaluated.flightUpdates.map((record) => record.code));
      live.flightUpdates = [
        ...evaluated.flightUpdates,
        ...(live.flightUpdates ?? []).filter((record) => !updatedCodes.has(record.code)),
      ];
    }
    live.updatedAt = nowStamp;
    live.updatedBy = 'Gemini Cloud Grounding Checker';
    console.log(`Gemini cloud check finished [${evaluated.status}]:`, live.lastCloudCheck.summary);
  } catch (err) {
    console.error('Gemini cloud check error (safe non-destructive fallback):', err.message);
    live.lastCloudCheck = {
      ranAt: nowStamp,
      model: `${DEFAULT_MODEL} (Google Search grounding)`,
      status: 'error',
      summary: `${nowStamp} 云端巡检网络/配额异常，已保持原行程不变，请以现场核实为准。`,
    };
  }

  const out = JSON.stringify(live, null, 2) + '\n';
  fs.writeFileSync(LIVE_PATH, out, 'utf8');
  fs.writeFileSync(PUB_LIVE_PATH, out, 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
