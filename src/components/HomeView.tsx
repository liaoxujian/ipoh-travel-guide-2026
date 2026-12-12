import React from 'react';
import { FlightStatusPanel } from './FlightStatusPanel';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CloudRain,
  Copy,
  Download,
  ExternalLink,
  Lock,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  LiveUpdatesData,
  PrivateOverlayData,
  PublicTripData,
  UserLocalState,
} from '../types/trip';
import type { OfflineStatusReport } from '../utils/offline';
import { copyToClipboard } from '../utils/maps';
import { buildAiExportJson, buildAiExportMarkdown } from '../utils/exportAi';

interface HomeViewProps {
  trip: PublicTripData;
  live: LiveUpdatesData | null;
  privateOverlay: PrivateOverlayData | null;
  userState: UserLocalState;
  offlineStatus: OfflineStatusReport;
  isOnline: boolean;
  onToggleChecklist: (id: string) => void;
  onJumpDay: (dayId: string) => void;
  onSelectPlace: (placeId: string) => void;
  onOpenTools: () => void;
  onRefreshLive: () => void;
  onDismissSuggestion: (id: string) => void;
  onToast: (msg: string) => void;
}

const FEATURED_PLACE_IDS = [
  'tasik-cermin',
  'kek-lok-tong',
  'nam-heong-old-town',
  'concubine-lane',
  'ho-yan-hor-museum',
  'ming-yue-peanut-candy',
  'go-chin-pomelo',
  'kellies-castle',
];

function getTodayMalaysiaDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}

export const HomeView: React.FC<HomeViewProps> = ({
  trip,
  live,
  privateOverlay,
  userState,
  offlineStatus,
  isOnline,
  onToggleChecklist,
  onJumpDay,
  onSelectPlace,
  onOpenTools,
  onRefreshLive,
  onDismissSuggestion,
  onToast,
}) => {
  const todayStr = getTodayMalaysiaDate();
  const activeToday = trip.days.find((d) => d.date === todayStr) || trip.days[0];
  const isDuringTrip = trip.days.some((d) => d.date === todayStr);
  const doneChecklistCount = trip.pretripChecklist.filter((c) => userState.completedChecklist[c.id]).length;
  const isReturnBusBooked = !!userState.completedChecklist['book-day3-bus'];
  const pendingSuggestions = (live?.pendingSuggestions || []).filter(
    (s) => s.status === 'pending_user_review' && !userState.dismissedSuggestions[s.id]
  );

  const handleCopyAi = async (format: 'json' | 'md') => {
    const content =
      format === 'json'
        ? buildAiExportJson(trip, live, userState, !!privateOverlay, privateOverlay)
        : buildAiExportMarkdown(trip, live, userState);
    const ok = await copyToClipboard(content);
    onToast(ok ? `已复制实时 ${format.toUpperCase()} 上下文，可直接发给 ChatGPT / Gemini / Muse` : '复制失败');
  };

  return (
    <div>
      {/* Editorial Full-Bleed Cover */}
      <section className="editorial-hero">
        <img
          src="./images/ets-ipoh-klsentral-01.jpg"
          alt="怡保百年老火车站南洋风情"
          className="editorial-hero-img"
        />
        <div className="editorial-hero-scrim" />

        <div className="hero-top-row">
          <span className="hero-chip tabular">
            <Calendar size={12} /> 12/13（日）— 12/16（三）
          </span>
          <button className="hero-chip tabular" onClick={onRefreshLive} title="检查远程更新">
            <RefreshCw size={12} /> v{(live?.version || trip.meta.version).replace('-init', '')}
          </button>
        </div>

        <div className="editorial-hero-body">
          <h1 className="hero-title">怡保与吉隆坡 · 四日手账</h1>
          <p className="hero-subtitle">
            南洋老骑楼、喀斯特镜湖洞天、炭烤加央白咖啡与返程红线守护。所有关键时段、营业变故与实景图已离线打包。
          </p>
          <div className="hero-meta-row tabular">
            <span className="hero-meta-item">
              <Sparkles size={13} /> 核查日 {trip.meta.lastVerifiedAt}
            </span>
            <span className="hero-meta-item">
              <CloudRain size={13} /> 12月上午晴 · 午后易雷雨
            </span>
          </div>
        </div>
      </section>

      <FlightStatusPanel live={live} isOnline={isOnline} onRefresh={onRefreshLive} />

      {/* Instant Today / Pre-trip Focus Panel */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">
            {isDuringTrip ? `今日聚焦 · Day ${activeToday.dayNumber}` : '出发前关键状态与实时提醒'}
          </h2>
          <button className="section-link" onClick={() => onJumpDay(activeToday.id)}>
            进入 Day {activeToday.dayNumber} <ArrowRight size={14} />
          </button>
        </div>

        {/* Live Alerts from data/live-updates.json */}
        {(live?.alerts || []).map((al) => {
          // If return bus has been checked off by the user locally, soften the critical unbooked alert!
          const isBusAlert = al.id === 'alert-init-bus' && isReturnBusBooked;
          return (
            <div key={al.id} className={`alert-box ${isBusAlert ? 'safe' : al.level}`}>
              <div className="alert-head">
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{isBusAlert ? '已标记 12/16 返程车票已落实' : al.title}</span>
              </div>
              <div className="alert-body">
                {al.body}
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 12 }}>
                  {al.placeId && (
                    <button
                      onClick={() => onSelectPlace(al.placeId!)}
                      style={{ fontWeight: 700, textDecoration: 'underline', color: 'inherit' }}
                    >
                      查看详情与备选 →
                    </button>
                  )}
                  {al.sourceUrl && isOnline && (
                    <a
                      href={al.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'inherit', opacity: 0.85 }}
                    >
                      核查来源 ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Gemini Cloud Grounding Pending Suggestions (Never auto-mutates mainline!) */}
        {pendingSuggestions.map((sg) => (
          <div key={sg.id} className="alert-box info">
            <div className="alert-head">
              <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>云端联网巡检提示（待您确认，未改动主线）</span>
            </div>
            <div className="alert-body">
              <div>{sg.summary}</div>
              <div style={{ marginTop: 4, fontWeight: 600 }}>建议：{sg.suggestedAction}</div>
              <div style={{ marginTop: 6, display: 'flex', gap: 10, alignItems: 'center', fontSize: 12 }}>
                {sg.placeId && (
                  <button
                    onClick={() => onSelectPlace(sg.placeId!)}
                    style={{ fontWeight: 700, textDecoration: 'underline' }}
                  >
                    去核对地点
                  </button>
                )}
                <button onClick={() => onDismissSuggestion(sg.id)} style={{ opacity: 0.8 }}>
                  已知晓并收起
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Private Overlay Local Status Card (Zero leakage to public repo!) */}
        {privateOverlay ? (
          <div className="alert-box safe">
            <div className="alert-head">
              <Lock size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>已加载本机私人信息包（仅存本机，不上传云端）</span>
            </div>
            <div className="alert-body" style={{ marginTop: 6 }}>
              {privateOverlay.accommodation && (
                <div style={{ marginBottom: 6 }}>
                  <strong>{privateOverlay.accommodation.label}：</strong>
                  {privateOverlay.accommodation.address}{' '}
                  <a
                    href={privateOverlay.accommodation.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 700, color: 'inherit', textDecoration: 'underline', marginLeft: 4 }}
                  >
                    一键导航回家 ↗
                  </a>
                </div>
              )}
              {privateOverlay.flights && (
                <div className="tabular" style={{ fontSize: 12.5 }}>
                  去程：{privateOverlay.flights.outbound.flightNo} ({privateOverlay.flights.outbound.depTime}→
                  {privateOverlay.flights.outbound.arrTime}) ｜ 返程：{privateOverlay.flights.return.flightNo} (
                  {privateOverlay.flights.return.depTime}→{privateOverlay.flights.return.arrTime})
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '11px 13px',
              borderRadius: 14,
              background: 'var(--bg-card)',
              border: '1px solid var(--border-stone)',
              marginBottom: 12,
              fontSize: 12.5,
              color: 'var(--ink-secondary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={15} color="var(--accent-cobalt)" style={{ flexShrink: 0 }} />
              <span>当前为公开脱敏版（不含私人住址及订座编号）。可在手机本机导入私人信息包解锁一键回家导航。</span>
            </div>
            <button className="action-btn outline sm" style={{ flexShrink: 0 }} onClick={onOpenTools}>
              去导入
            </button>
          </div>
        )}

        {/* Quick 1-Tap Utilities */}
        <div className="quick-actions">
          <button className="action-btn primary" onClick={() => onJumpDay(isDuringTrip ? activeToday.id : 'day1')}>
            <MapPin size={16} /> 查看每日图文行程
          </button>
          <button className="action-btn cobalt" onClick={onOpenTools}>
            <Download size={16} />{' '}
            {offlineStatus.cacheReady ? `离线就绪 (${offlineStatus.cachedCount}项)` : '下载完整离线包'}
          </button>
        </div>
      </section>

      {/* 4-Day Route Overview Grid */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">四日主线速览</h2>
          <span className="tabular" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            Asia/Kuala_Lumpur（同北京时间）
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
          {trip.days.map((d) => {
            const hasCritical = d.id === 'day3' && !isReturnBusBooked;
            const hasWarn = d.id === 'day0' || d.id === 'day2';
            return (
              <button
                key={d.id}
                onClick={() => onJumpDay(d.id)}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  textAlign: 'left',
                  padding: 10,
                  borderRadius: 16,
                  background: 'var(--bg-card)',
                  border: hasCritical ? '1.5px solid #E59898' : '1px solid var(--border-stone)',
                  boxShadow: 'var(--shadow-soft)',
                }}
              >
                <img
                  src={d.heroImage}
                  alt={d.title}
                  style={{ width: 76, height: 76, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span
                      className="tabular"
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: hasCritical ? 'var(--status-danger)' : 'var(--accent-terracotta)',
                      }}
                    >
                      DAY {d.dayNumber} · {d.date.slice(5)} {d.weekdayZh}
                    </span>
                    {hasCritical && (
                      <span className="status-tag closed" style={{ fontSize: 10 }}>
                        <ShieldAlert size={10} /> 未购票红线
                      </span>
                    )}
                    {!hasCritical && hasWarn && (
                      <span className="status-tag warn" style={{ fontSize: 10 }}>
                        含待确认
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 15.5,
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                      marginBottom: 2,
                    }}
                  >
                    {d.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--ink-secondary)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {d.tagline}
                  </div>
                </div>
                <ArrowRight size={16} color="var(--ink-muted)" style={{ flexShrink: 0 }} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Worth Looking Forward To — Magazine Visual Carousel */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">此行最值得期待的风景与风味</h2>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>左右滑动 · 点击看故事</span>
        </div>

        <div className="feature-scroll">
          {FEATURED_PLACE_IDS.map((pid) => {
            const p = trip.places[pid];
            if (!p || !p.photos[0]) return null;
            return (
              <button key={pid} className="feature-card" onClick={() => onSelectPlace(pid)}>
                <div className="feature-card-media">
                  <img src={p.photos[0].src} alt={p.nameZh} loading="lazy" />
                  <span className="feature-day-badge">{p.targetDayLabel}</span>
                </div>
                <div className="feature-card-body">
                  <h3 className="feature-card-title">{p.nameZh}</h3>
                  <div className="feature-card-local">{p.area}</div>
                  <p className="feature-card-desc">{p.verdict}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pre-Trip Interactive Checklist */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">行前核对清单</h2>
          <span className="tabular" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent-terracotta)' }}>
            已完成 {doneChecklistCount} / {trip.pretripChecklist.length}
          </span>
        </div>

        {trip.pretripChecklist.map((item) => {
          const checked = !!userState.completedChecklist[item.id];
          return (
            <div key={item.id} className={`check-item ${checked ? 'done' : ''}`}>
              <button
                className={`check-toggle ${checked ? 'checked' : ''}`}
                onClick={() => onToggleChecklist(item.id)}
                aria-label={`标记 ${item.title}`}
              >
                {checked && <Check size={15} strokeWidth={3} />}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4, marginBottom: 3 }}>
                  {item.critical && !checked && (
                    <span style={{ color: 'var(--status-danger)', marginRight: 4 }}>●</span>
                  )}
                  <span style={{ textDecoration: checked ? 'line-through' : 'none' }}>{item.title}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>{item.detail}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 6 }}>
                  <span className="tabular" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    截止：{item.deadline}
                  </span>
                  {item.actionUrl && (
                    <a
                      href={item.actionUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      onClick={(e) => {
                        if (!isOnline) {
                          e.preventDefault();
                          onToast('当前断网，请联网后打开外部预约/票务官网');
                        }
                      }}
                    >
                      {item.actionLabel || '前往官网'} <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* AI Companion One-Tap Sync Bar */}
      <section className="section">
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-stone)',
            borderRadius: 16,
            padding: 14,
          }}
        >
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
            现场重规划 · 一键同步给 AI 助手
          </div>
          <p style={{ margin: '0 0 11px', fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
            实时导出包含你当前已完成/跳过/Plan B 状态与最新核查版本的标准数据，直接粘贴给 ChatGPT、Gemini 或 Muse 继续规划，绝不前后矛盾。
          </p>
          <div className="quick-actions">
            <button className="action-btn outline sm" onClick={() => handleCopyAi('md')}>
              <Copy size={14} /> 复制 AI Markdown
            </button>
            <button className="action-btn outline sm" onClick={() => handleCopyAi('json')}>
              <Copy size={14} /> 复制 AI JSON
            </button>
          </div>
        </div>
      </section>

      {/* Footer Attribution */}
      <footer style={{ padding: '18px 18px 8px', fontSize: 11.5, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
        <div>
          数据版本 {live?.version || trip.meta.version} · 最后核查 {trip.meta.lastVerifiedAt} · 远程更新{' '}
          {live?.updatedAt || trip.meta.publishedAt}
        </div>
        <div>
          图库声明：本指南内全部实景照片均源自 Wikimedia Commons 开源许可（CC0 / CC BY / CC BY-SA / Public Domain），点击任意照片可查看原作者与原始链接。
        </div>
      </footer>
    </div>
  );
};
