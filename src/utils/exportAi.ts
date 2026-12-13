import type {
  LiveUpdatesData,
  PrivateOverlayData,
  PublicTripData,
  UserLocalState,
} from '../types/trip';
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsSearchUrl } from './maps';

/**
 * Generates an AI-ready JSON snapshot (for ChatGPT / Gemini / Muse real-time replanning)
 * Reflects current version, live alerts, user's done/skipped/Plan B states, and optional local private overlay status.
 */
export function buildAiExportJson(
  trip: PublicTripData,
  live: LiveUpdatesData | null,
  userState: UserLocalState,
  includePrivateSummary: boolean,
  privateOverlay: PrivateOverlayData | null
): string {
  const payload = {
    schema: 'ipoh-travel-ai-handoff/v2',
    generatedAt: new Date().toISOString(),
    timezone: trip.meta.timezone,
    version: live?.version || trip.meta.version,
    lastVerifiedAt: trip.meta.lastVerifiedAt,
    liveUpdatedAt: live?.updatedAt || trip.meta.publishedAt,
    activeAlerts: live?.alerts || [],
    pendingCloudSuggestions: (live?.pendingSuggestions || []).filter(
      (s) => s.status === 'pending_user_review' && !userState.dismissedSuggestions[s.id]
    ),
    checklistProgress: trip.pretripChecklist.map((c) => ({
      id: c.id,
      title: c.title,
      critical: c.critical,
      done: !!userState.completedChecklist[c.id],
    })),
    days: trip.days.map((day) => ({
      id: day.id,
      date: day.date,
      weekday: day.weekdayZh,
      city: day.city,
      title: day.title,
      keyReminders: day.keyReminders,
      actualStops: day.actualStops,
      blocks: day.blocks.map((b) => {
        const recordedVisit = day.actualStops?.some((stop) => stop.plannedBlockId === b.id);
        const state = recordedVisit ? 'done' : userState.blockStates[b.id] || 'default';
        const chosenPlaceId =
          state === 'plan_b' && userState.activePlanBMap[b.id]
            ? userState.activePlanBMap[b.id]
            : b.placeId;
        const place = trip.places[chosenPlaceId] || trip.places[b.placeId];
        const liveOverride = place ? live?.placeOverrides?.[place.id] : undefined;
        return {
          blockId: b.id,
          timeWindow: b.timeWindow,
          title: b.title,
          userStatus: state,
          activePlace: place
            ? {
                id: place.id,
                nameZh: place.nameZh,
                nameLocal: place.nameLocal,
                hours: place.hours,
                status: liveOverride?.status || place.targetDayStatus,
                statusNote: liveOverride?.note || place.statusNote,
                address: place.address,
                googleMapsPlaceId: place.googleMapsPlaceId,
                googleMapsUrl: buildGoogleMapsSearchUrl(place),
                googleMapsDirectionsUrl: buildGoogleMapsDirectionsUrl(place),
              }
            : null,
          alternatives: (b.planBIds || []).map((aid) => ({
            id: aid,
            nameZh: trip.places[aid]?.nameZh || aid,
            nameLocal: trip.places[aid]?.nameLocal || '',
            status: trip.places[aid]?.targetDayStatus || 'needs_confirmation',
          })),
          userNote: userState.customNotes[b.id] || undefined,
        };
      }),
    })),
    unverifiedItems: trip.unverifiedItems,
    privateContextIncluded: includePrivateSummary && !!privateOverlay,
    ...(includePrivateSummary && privateOverlay
      ? {
          privateSummary: {
            accommodationLabel: privateOverlay.accommodation?.label,
            flights: privateOverlay.flights,
            privateSchedules: privateOverlay.privateSchedules,
          },
        }
      : {}),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Generates clean human + AI readable Markdown directly from the exact same live state.
 */
export function buildAiExportMarkdown(
  trip: PublicTripData,
  live: LiveUpdatesData | null,
  userState: UserLocalState
): string {
  const lines: string[] = [];
  lines.push(`# ${trip.meta.title} · 行程同步上下文`);
  lines.push('');
  lines.push(`- 版本：\`${live?.version || trip.meta.version}\`（数据时区：\`${trip.meta.timezone}\`）`);
  lines.push(`- 事实核查日：${trip.meta.lastVerifiedAt} | 远程更新时间：${live?.updatedAt || trip.meta.publishedAt}`);
  lines.push(`- 说明：此 Markdown 与线上页面来自同一结构化数据源（公开脱敏版，不含私人住址/订单号）。`);
  lines.push('');

  if (live?.alerts?.length) {
    lines.push('## 当前实时提醒');
    for (const a of live.alerts) {
      lines.push(`- **[${a.level.toUpperCase()}] ${a.title}**：${a.body}（${a.createdAt}）`);
    }
    lines.push('');
  }

  lines.push('## 行前关键清单进度');
  for (const item of trip.pretripChecklist) {
    const checked = userState.completedChecklist[item.id] ? 'x' : ' ';
    const tag = item.critical ? '【必办】' : '';
    lines.push(`- [${checked}] ${tag}${item.title}（${item.deadline}）— ${item.detail}`);
  }
  lines.push('');

  for (const day of trip.days) {
    lines.push(`## Day ${day.dayNumber}｜${day.date}（${day.weekdayZh}）· ${day.city} · ${day.title}`);
    lines.push(`> ${day.tagline}`);
    if (day.redlineBanner) {
      lines.push(`> ⚠️ **红线提醒**：${day.redlineBanner.title} — ${day.redlineBanner.detail}`);
    }
    lines.push('');
    if (day.actualStops?.length) {
      lines.push('### 实际到访', '');
      day.actualStops.forEach((stop, index) => {
        lines.push(`- [x] ${index + 1}. ${stop.name} — ${stop.note}`);
      });
      lines.push('', '### 原计划', '');
    }
    for (const b of day.blocks) {
      const recordedVisit = day.actualStops?.some((stop) => stop.plannedBlockId === b.id);
      const st = userState.blockStates[b.id] || 'default';
      const statusBadge =
        recordedVisit
          ? '见实际到访'
          : st === 'done'
          ? '✅已完成'
          : st === 'skipped'
          ? '⏭已跳过'
          : st === 'plan_b'
          ? '🔀已切备选'
          : '计划中';
      const activeId = !recordedVisit && st === 'plan_b' && userState.activePlanBMap[b.id] ? userState.activePlanBMap[b.id] : b.placeId;
      const p = trip.places[activeId] || trip.places[b.placeId];
      const override = p ? live?.placeOverrides?.[p.id] : undefined;
      const placeLine = p
        ? `${p.nameZh}（${p.nameLocal}）｜营业：${p.hours}｜状态：${override?.status || p.targetDayStatus}｜[定位](${buildGoogleMapsSearchUrl(p)}) / [导航](${buildGoogleMapsDirectionsUrl(p)})`
        : b.title;
      lines.push(`- **${b.timeWindow}** [${statusBadge}] **${b.title}** — ${placeLine}`);
      if (b.planBIds?.length) {
        const names = b.planBIds.map((id) => trip.places[id]?.nameZh || id).join(' / ');
        lines.push(`  - 备选 Plan B/C：${names}`);
      }
      if (userState.customNotes[b.id]) {
        lines.push(`  - 现场备注：${userState.customNotes[b.id]}`);
      }
    }
    lines.push('');
  }

  if (trip.unverifiedItems.length) {
    lines.push('## 仍需行前/现场确认事项');
    for (const u of trip.unverifiedItems) {
      lines.push(`- **${u.title}**：${u.reason}（确认方式：${u.howToConfirm}）`);
    }
  }

  return lines.join('\n');
}
