import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const trip = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'trip.json'), 'utf8'));
const live = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'live-updates.json'), 'utf8'));

// Sync public/data/ copies so Vite & runtime always serve identical files
fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'data', 'trip.json'), path.join(ROOT, 'public', 'data', 'trip.json'));
fs.copyFileSync(path.join(ROOT, 'data', 'live-updates.json'), path.join(ROOT, 'public', 'data', 'live-updates.json'));

const outDir = path.join(ROOT, 'data', 'exports');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'output'), { recursive: true });

// Helper to build standard Google Maps api=1 URLs with optional Place ID
const buildSearchUrl = (query, placeId) => {
  let u = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  if (placeId) u += `&query_place_id=${encodeURIComponent(placeId)}`;
  return u;
};
const buildDirUrl = (query, placeId) => {
  let u = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
  if (placeId) u += `&destination_place_id=${encodeURIComponent(placeId)}`;
  return u;
};

// 1. AI-ready structured JSON (for ChatGPT / Gemini / Muse)
const aiJson = {
  schema: 'ipoh-travel-ai-handoff/v2',
  generatedAt: new Date().toISOString(),
  version: live.version || trip.meta.version,
  timezone: trip.meta.timezone,
  lastVerifiedAt: trip.meta.lastVerifiedAt,
  liveUpdatedAt: live.updatedAt,
  dataScope: 'PUBLIC_SANITIZED',
  activeAlerts: live.alerts,
  placeOverrides: live.placeOverrides,
  pendingSuggestions: live.pendingSuggestions,
  pretripChecklist: trip.pretripChecklist,
  days: trip.days.map((d) => ({
    id: d.id,
    date: d.date,
    weekday: d.weekdayZh,
    city: d.city,
    title: d.title,
    tagline: d.tagline,
    keyReminders: d.keyReminders,
    redlineBanner: d.redlineBanner || null,
    actualStops: d.actualStops,
    blocks: d.blocks.map((b) => {
      const p = trip.places[b.placeId];
      const ov = p ? live.placeOverrides?.[p.id] : null;
      return {
        id: b.id,
        timeWindow: b.timeWindow,
        title: b.title,
        priority: b.priority,
        place: p
          ? {
              id: p.id,
              nameZh: p.nameZh,
              nameLocal: p.nameLocal,
              address: p.address,
              hours: p.hours,
              status: ov?.status || p.targetDayStatus,
              statusNote: ov?.note || p.statusNote,
              priceRange: p.priceRange,
              googleMapsPlaceId: p.googleMapsPlaceId || undefined,
              googleMapsUrl: buildSearchUrl(p.googleMapsQuery, p.googleMapsPlaceId),
              googleMapsDirectionsUrl: buildDirUrl(p.googleMapsQuery, p.googleMapsPlaceId),
              mapLinks: (p.mapLinks || []).map((ml) => ({
                label: ml.label,
                googleMapsUrl: buildSearchUrl(ml.query, ml.placeId),
                googleMapsDirectionsUrl: buildDirUrl(ml.query, ml.placeId),
                note: ml.note || undefined,
              })),
              extraLinks: p.extraLinks || undefined,
            }
          : null,
        planBIds: b.planBIds || [],
        planBNote: b.planBNote || '',
        originalPlanNote: b.originalPlanNote || '',
      };
    }),
  })),
  changelog: trip.changelog,
  unverifiedItems: trip.unverifiedItems,
};

fs.writeFileSync(path.join(outDir, 'ipoh-trip-ai.json'), JSON.stringify(aiJson, null, 2), 'utf8');

// 2. AI-ready Markdown (generated from the exact same data — guaranteed zero contradiction!)
const md = [];
md.push(`# ${trip.meta.title}（AI 协作同步版）`);
md.push('');
md.push(`- **行程日期**：${trip.meta.dateRange}（时区：\`${trip.meta.timezone}\`）`);
md.push(`- **版本号**：\`${live.version || trip.meta.version}\`｜**事实核查日**：${trip.meta.lastVerifiedAt}｜**远程更新时间**：${live.updatedAt}`);
md.push(`- **隐私属性**：公开脱敏版（不含私人住址/精确坐标/航班号/接人电话）。`);
md.push('');

if (live.alerts?.length) {
  md.push('## 实时置顶提醒');
  for (const a of live.alerts) {
    md.push(`- **[${a.level.toUpperCase()}] ${a.title}**：${a.body}（${a.createdAt}）`);
  }
  md.push('');
}

md.push('## 行前关键核对清单');
for (const c of trip.pretripChecklist) {
  md.push(`- [ ] ${c.critical ? '**【红线】** ' : ''}${c.title}（${c.deadline}）：${c.detail}`);
}
md.push('');

for (const d of trip.days) {
  md.push(`## Day ${d.dayNumber}｜${d.date}（${d.weekdayZh}）· ${d.city} · ${d.title}`);
  md.push(`> ${d.tagline}`);
  if (d.redlineBanner) {
    md.push(`> ⚠️ **${d.redlineBanner.title}**：${d.redlineBanner.detail}`);
  }
  md.push('');
  if (d.actualStops?.length) {
    md.push('### 实际到访', '');
    d.actualStops.forEach((stop, index) => {
      md.push(`- [x] ${index + 1}. ${stop.name} — ${stop.note}`);
    });
    md.push('', '### 原计划', '');
  }
  for (const b of d.blocks) {
    const p = trip.places[b.placeId];
    const ov = p ? live.placeOverrides?.[p.id] : null;
    md.push(`### ${b.timeWindow}｜${b.title}`);
    if (p) {
      md.push(`- **地点**：${p.nameZh}（\`${p.nameLocal}\`）`);
      md.push(`- **地址**：${p.address}`);
      md.push(`- **营业与状态**：${p.hours}｜当日状态：\`${ov?.status || p.targetDayStatus}\`（${ov?.note || p.statusNote}）`);
      md.push(`- **参考价**：${p.priceRange}`);
      md.push(`- **Google Maps**：[查看定位](${buildSearchUrl(p.googleMapsQuery, p.googleMapsPlaceId)})｜[从当前位置导航](${buildDirUrl(p.googleMapsQuery, p.googleMapsPlaceId)})`);
      if (p.mapLinks?.length) {
        for (const ml of p.mapLinks) {
          md.push(`  - 分点定位「${ml.label}」：[查看定位](${buildSearchUrl(ml.query, ml.placeId)})｜[从当前位置导航](${buildDirUrl(ml.query, ml.placeId)})${ml.note ? `（${ml.note}）` : ''}`);
        }
      }
      if (p.extraLinks?.length) {
        md.push(`  - 查班/参考入口：${p.extraLinks.map((ex) => `[${ex.label}](${ex.url})`).join('｜')}`);
      }
      md.push(`- **导游一句话**：${p.verdict}`);
    }
    if (b.planBNote) md.push(`- **Plan B / 弹性方案**：${b.planBNote}`);
    if (b.originalPlanNote) md.push(`- **原计划留档**：${b.originalPlanNote}`);
    md.push('');
  }
}

md.push('## 仍待行前/现场确认事项');
for (const u of trip.unverifiedItems) {
  md.push(`- **${u.title}**：${u.reason} → 确认方式：${u.howToConfirm}`);
}
md.push('');
md.push('## 紧急联络电话');
for (const c of trip.emergencyContacts) {
  md.push(`- **${c.label}**：\`${c.number}\`（${c.note}）`);
}

const mdText = md.join('\n');
fs.writeFileSync(path.join(outDir, 'ipoh-trip-ai.md'), mdText, 'utf8');
fs.writeFileSync(path.join(outDir, 'ipoh-emergency-guide.md'), mdText, 'utf8');

// 3. Zero-JS Printable Static Emergency HTML (works 100% natively in iOS Files / Safari Reader / Print-to-PDF!)
const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const emergencyHtml = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>怡保四日应急简明指南（零脚本静态兜底版）</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif; background: #FAF7F1; color: #1C1917; max-width: 720px; margin: 0 auto; padding: 18px 16px 40px; line-height: 1.6; }
  h1 { font-size: 22px; margin: 0 0 6px; border-bottom: 2px solid #B8432E; padding-bottom: 8px; }
  h2 { font-size: 18px; margin: 22px 0 8px; color: #B8432E; }
  h3 { font-size: 15px; margin: 12px 0 4px; color: #224C6B; }
  .meta { font-size: 12px; color: #534B42; margin-bottom: 14px; }
  .box { background: #FFF; border: 1px solid #DDD3C4; border-radius: 10px; padding: 11px 13px; margin-bottom: 10px; }
  .red { background: #FEF2F2; border-color: #F4B8B8; color: #7F1D1D; }
  .warn { background: #FDF7E8; border-color: #EBD29B; color: #713F12; }
  ul { margin: 6px 0; padding-left: 18px; font-size: 13.5px; }
  li { margin-bottom: 4px; }
  a { color: #224C6B; word-break: break-all; }
  .small { font-size: 12px; color: #6B6257; }
</style>
</head>
<body>
  <h1>${esc(trip.meta.title)} · 零脚本应急手册</h1>
  <div class="meta">日期：${esc(trip.meta.dateRange)}｜版本：${esc(live.version)}｜最后核查：${esc(trip.meta.lastVerifiedAt)}｜本文件无需任何网络或 JavaScript，iOS/Android 文件管理器均可直接打开阅读或打印为 PDF。</div>

  ${live.alerts
    .map(
      (a) => `<div class="box ${a.level === 'critical' ? 'red' : 'warn'}"><strong>[${esc(a.level.toUpperCase())}] ${esc(a.title)}</strong><div class="small" style="margin-top:4px;color:inherit">${esc(a.body)}</div></div>`
    )
    .join('\n')}

  <h2>一、行前必办清单</h2>
  <div class="box"><ul>
    ${trip.pretripChecklist
      .map((c) => `<li><strong>${c.critical ? '【红线】' : ''}${esc(c.title)}</strong>（${esc(c.deadline)}）：${esc(c.detail)}</li>`)
      .join('\n')}
  </ul></div>

  ${trip.days
    .map(
      (d) => `
    <h2>Day ${d.dayNumber}｜${esc(d.date)}（${esc(d.weekdayZh)}）· ${esc(d.city)}</h2>
    <div class="small" style="margin-bottom:8px">${esc(d.tagline)}</div>${d.actualStops?.length ? `
    <div class="box"><h3>实际到访</h3><ol>
      ${d.actualStops.map((stop) => `<li><strong>✓ ${esc(stop.name)}</strong> — ${esc(stop.note)}</li>`).join('\n')}
    </ol></div><h3>原计划</h3>` : ''}
    ${d.redlineBanner ? `<div class="box ${d.redlineBanner.level === 'critical' ? 'red' : 'warn'}"><strong>${esc(d.redlineBanner.title)}</strong><br><span class="small" style="color:inherit">${esc(d.redlineBanner.detail)}</span></div>` : ''}
    ${d.blocks
      .map((b) => {
        const p = trip.places[b.placeId];
        return `<div class="box">
          <h3>${esc(b.timeWindow)} · ${esc(b.title)}</h3>
          ${
            p
              ? `<div class="small"><strong>${esc(p.nameZh)}</strong> (${esc(p.nameLocal)})<br>地址：${esc(p.address)}<br>营业：${esc(p.hours)}<br>参考价：${esc(p.priceRange)}<br>导航：<a href="${esc(buildSearchUrl(p.googleMapsQuery, p.googleMapsPlaceId))}">查看定位</a> ｜ <a href="${esc(buildDirUrl(p.googleMapsQuery, p.googleMapsPlaceId))}">从当前位置导航</a>${
                  p.mapLinks?.length
                    ? `<br>分点：${p.mapLinks
                        .map(
                          (ml) =>
                            `${esc(ml.label)}（<a href="${esc(buildSearchUrl(ml.query, ml.placeId))}">定位</a> / <a href="${esc(buildDirUrl(ml.query, ml.placeId))}">导航</a>）`
                        )
                        .join(' · ')}`
                    : ''
                }${
                  p.extraLinks?.length
                    ? `<br>入口：${p.extraLinks
                        .map((ex) => `<a href="${esc(ex.url)}">${esc(ex.label)}</a>`)
                        .join(' ｜ ')}`
                    : ''
                }</div>`
              : ''
          }
          ${b.planBNote ? `<div class="small" style="margin-top:5px"><strong>备选：</strong>${esc(b.planBNote)}</div>` : ''}
        </div>`;
      })
      .join('\n')}
  `
    )
    .join('\n')}

  <h2>二、仍待行前/现场确认事项</h2>
  <div class="box"><ul>
    ${trip.unverifiedItems.map((u) => `<li><strong>${esc(u.title)}</strong>：${esc(u.reason)}（${esc(u.howToConfirm)}）</li>`).join('\n')}
  </ul></div>

  <h2>三、紧急联系电话</h2>
  <div class="box"><ul>
    ${trip.emergencyContacts.map((e) => `<li><strong>${esc(e.label)}</strong>：<code>${esc(e.number)}</code>（${esc(e.note)}）</li>`).join('\n')}
  </ul></div>
</body>
</html>`;

fs.writeFileSync(path.join(outDir, 'ipoh-emergency-guide.html'), emergencyHtml, 'utf8');
fs.writeFileSync(path.join(ROOT, 'output', 'Ipoh_Emergency_QuickRef.html'), emergencyHtml, 'utf8');
fs.writeFileSync(path.join(ROOT, 'output', 'Ipoh_AI_Context.json'), JSON.stringify(aiJson, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'output', 'Ipoh_AI_Context.md'), mdText, 'utf8');

console.log('Exports synced cleanly: data/exports/ + output/Ipoh_Emergency_QuickRef.html + AI JSON/MD.');
