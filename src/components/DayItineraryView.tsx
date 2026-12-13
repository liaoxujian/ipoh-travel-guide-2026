import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudRain,
  Copy,
  ExternalLink,
  Info,
  MapPin,
  Navigation,
  RefreshCw,
  Route,
  SkipForward,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type {
  DayPlan,
  LiveUpdatesData,
  PublicTripData,
  UserLocalState,
} from '../types/trip';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  copyToClipboard,
} from '../utils/maps';
import { FlightStatusPanel } from './FlightStatusPanel';
import { statusLabel } from './PlaceDetailSheet';

interface DayItineraryViewProps {
  trip: PublicTripData;
  live: LiveUpdatesData | null;
  selectedDayId: string;
  userState: UserLocalState;
  isOnline: boolean;
  onSelectDay: (dayId: string) => void;
  onSelectPlace: (placeId: string) => void;
  onSetBlockState: (blockId: string, state: 'default' | 'done' | 'skipped' | 'plan_b', planBPlaceId?: string) => void;
  onRefreshLive: () => void;
  onToast: (msg: string) => void;
}

export const DayItineraryView: React.FC<DayItineraryViewProps> = ({
  trip,
  live,
  selectedDayId,
  userState,
  isOnline,
  onSelectDay,
  onSelectPlace,
  onSetBlockState,
  onRefreshLive,
  onToast,
}) => {
  const [routeOpen, setRouteOpen] = useState(true);
  const day: DayPlan = trip.days.find((d) => d.id === selectedDayId) || trip.days[0];
  const isReturnBusBooked = !!userState.completedChecklist['book-day3-bus'];
  const actualStops = day.actualStops ?? [];

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    onToast(ok ? `已复制：${text}` : '复制失败');
  };

  return (
    <div>
      {/* Sticky 4-Day Quick Switcher */}
      <div className="day-strip" role="tablist" aria-label="选择行程日期">
        {trip.days.map((d) => {
          const active = d.id === day.id;
          return (
            <button
              key={d.id}
              role="tab"
              aria-selected={active}
              className={`day-pill ${active ? 'active' : ''}`}
              onClick={() => onSelectDay(d.id)}
            >
              <span className="day-pill-num tabular">DAY {d.dayNumber}</span>
              <span className="day-pill-date tabular">{d.date.slice(5)}</span>
              <span className="day-pill-city">{d.weekdayZh}</span>
            </button>
          );
        })}
      </div>

      <FlightStatusPanel dayId={day.id} live={live} isOnline={isOnline} onRefresh={onRefreshLive} />

      {/* Day Hero Cover */}
      <div className="editorial-hero" style={{ minHeight: 235 }}>
        <img src={day.heroImage} alt={day.heroCaption} className="editorial-hero-img" />
        <div className="editorial-hero-scrim" />
        <div className="hero-top-row">
          <span className="hero-chip tabular">
            D{day.dayNumber} · {day.date.slice(5)} {day.weekdayZh}
          </span>
          <span className="hero-chip">{day.city.split('（')[0]}</span>
        </div>
        <div className="editorial-hero-body">
          <h1 className="hero-title" style={{ fontSize: 23 }}>{day.title}</h1>
          <p className="hero-subtitle" style={{ marginBottom: 0, fontSize: 13.5 }}>{day.tagline}</p>
        </div>
      </div>

      <div className="section">
        {actualStops.length > 0 && (
          <section aria-labelledby="actual-stops-heading" style={{ marginBottom: 22 }}>
            <h2 id="actual-stops-heading" className="section-title">实际到访</h2>
            <ol role="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {actualStops.map((stop, index) => (
                <li key={stop.id} className="check-item">
                  <CheckCircle2 size={20} color="var(--status-open)" style={{ flexShrink: 0 }} aria-hidden="true" />
                  <div>
                    <h3 className="stop-title">{index + 1}. {stop.name}</h3>
                    <p className="stop-summary" style={{ marginBottom: 0 }}>{stop.note}</p>
                  </div>
                  <span className="status-tag open" style={{ marginLeft: 'auto' }}>已完成</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {actualStops.length > 0 && <h2 className="section-title">原计划</h2>}

        {/* Redline Banner (Day 3 NEVER turns green unless return bus checklist item is explicitly confirmed!) */}
        {day.redlineBanner && (
          <div
            className={`alert-box ${
              day.id === 'day3' && isReturnBusBooked ? 'safe' : day.redlineBanner.level
            }`}
          >
            <div className="alert-head">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                {day.id === 'day3' && isReturnBusBooked
                  ? '已勾选「12/16 返程车票已购」——请仍死守 06:40 出门与 13:20 抵 T2 红线'
                  : day.redlineBanner.title.replace(/^🔴\s*/, '')}
              </span>
            </div>
            <div className="alert-body">{day.redlineBanner.detail}</div>
          </div>
        )}

        {/* Weather & Pace Briefing */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-stone)',
            borderRadius: 14,
            padding: 13,
            marginBottom: 14,
            fontSize: 13,
            color: 'var(--ink-secondary)',
            lineHeight: 1.6,
          }}
        >
          <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start', marginBottom: 6 }}>
            <CloudRain size={15} color="var(--accent-cobalt)" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>{day.weatherSummary}</span>
          </div>
          <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
            <Sparkles size={15} color="var(--accent-terracotta)" style={{ flexShrink: 0, marginTop: 3 }} />
            <span>{day.paceNote}</span>
          </div>
        </div>

        {/* Route Schematic Card (Explicitly states source & avoids fabricated real-time driving claims) */}
        <div className="route-schematic">
          <button
            onClick={() => setRouteOpen((v) => !v)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: 14,
              color: 'var(--ink-primary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Route size={16} color="var(--accent-terracotta)" /> 当日动线示意（{day.routeSchematic.length} 站）
            </span>
            {routeOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {routeOpen && (
            <>
              <div className="route-nodes">
                {day.routeSchematic.map((node, i) => {
                  const isLast = i === day.routeSchematic.length - 1;
                  return (
                    <div key={i} className="route-node">
                      <div className="route-rail">
                        <div className="route-dot" />
                        {!isLast && <div className="route-line" />}
                      </div>
                      <div className="route-text">
                        <div className="route-label">{node.label}</div>
                        <div className="route-sub">{node.area}</div>
                        {node.modeToNext && (
                          <div className="tabular" style={{ fontSize: 11.5, color: 'var(--accent-cobalt)', marginTop: 3, fontWeight: 600 }}>
                            ↓ {node.modeToNext}
                            {node.estMinutesToNext && !node.modeToNext.includes(node.estMinutesToNext)
                              ? ` · ${node.estMinutesToNext}`
                              : ''}
                          </div>
                        )}
                        {node.note && <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>{node.note}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', borderTop: '1px dashed var(--border-stone)', paddingTop: 8, marginTop: 4 }}>
                {day.routeSourceNote}
              </div>
            </>
          )}
        </div>

        {/* Mainline Timeline Cards */}
        <div className="timeline-list">
          {day.blocks.map((block) => {
            const recordedVisit = actualStops.some((stop) => stop.plannedBlockId === block.id);
            const bState = recordedVisit ? 'done' : userState.blockStates[block.id] || 'default';
            const activePlaceId =
              bState === 'plan_b' && userState.activePlanBMap[block.id]
                ? userState.activePlanBMap[block.id]
                : block.placeId;
            const place = trip.places[activePlaceId] || trip.places[block.placeId];
            if (!place) return null;

            const liveOv = live?.placeOverrides?.[place.id];
            const effStatus = liveOv?.status || place.targetDayStatus;
            const badge = statusLabel(effStatus);
            const coverPhoto = place.photos[0];
            const mapsSearchUrl = buildGoogleMapsSearchUrl(place);
            const mapsDirUrl = buildGoogleMapsDirectionsUrl(place);

            return (
              <article
                key={block.id}
                className={`stop-card state-${bState} priority-${block.priority}`}
              >
                <div className="stop-header">
                  <div className="stop-time tabular">
                    <Clock size={14} /> {block.timeWindow}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {bState === 'done' && (
                      <span className="status-tag open">{recordedVisit ? '见实际到访' : '已打卡'}</span>
                    )}
                    {bState === 'skipped' && <span className="status-tag warn">已跳过</span>}
                    {bState === 'plan_b' && <span className="status-tag cobalt">已切备选</span>}
                    <span className={`status-tag ${badge.cls}`}>{badge.text}</span>
                  </div>
                </div>

                {coverPhoto && (
                  <div className="stop-photo-banner" onClick={() => onSelectPlace(place.id)}>
                    <img src={coverPhoto.src} alt={place.nameZh} loading="lazy" />
                    <span className="photo-count-pill">
                      <Camera size={11} /> {place.photos.length} 张实景
                    </span>
                  </div>
                )}

                <div className="stop-body">
                  <div className="stop-title-row">
                    <h3
                      className="stop-title"
                      style={{ cursor: 'pointer' }}
                      onClick={() => onSelectPlace(place.id)}
                    >
                      {bState === 'plan_b' ? `【备选】${place.nameZh}` : block.title}
                    </h3>
                  </div>
                  <div className="stop-local-name">
                    {place.nameLocal} · {place.area}
                  </div>
                  <p className="stop-summary">
                    {bState === 'plan_b' ? place.verdict : block.subtitle}
                  </p>

                  <div className="stop-facts-row tabular">
                    <span className="stop-fact">
                      <Clock size={12} color="var(--ink-muted)" /> {place.hours.split('（')[0]}
                    </span>
                    <span className="stop-fact">
                      <Wallet size={12} color="var(--ink-muted)" /> {place.priceRange.split('；')[0]}
                    </span>
                  </div>

                  {/* Preserved Original Plan / Audit Adjustment Note */}
                  {block.originalPlanNote && (
                    <div className="stop-inline-note">
                      <strong>核查与原计划留档：</strong>
                      {block.originalPlanNote}
                    </div>
                  )}

                  {block.weatherNote && (
                    <div className="stop-inline-note warn">
                      <strong>天气/弹性触发：</strong>
                      {block.weatherNote}
                    </div>
                  )}

                  {block.confirmationPrompt && (
                    <div className="stop-inline-note warn">
                      <strong>需您确认：</strong>
                      {block.confirmationPrompt}
                    </div>
                  )}

                  {block.transferNote && (
                    <div style={{ fontSize: 12.5, color: 'var(--accent-cobalt)', marginBottom: 8, fontWeight: 500 }}>
                      接驳提示：{block.transferNote}
                    </div>
                  )}

                  {/* Inline Plan B Switcher Pills (2-tap live flexibility on the street!) */}
                  {block.planBIds && block.planBIds.length > 0 && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed #EAE2D6' }}>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 5, fontWeight: 600 }}>
                        现场一键切换 Plan B / 备选（{block.planBNote ? block.planBNote.slice(0, 42) + (block.planBNote.length > 42 ? '…' : '') : '遇排队/下雨可随时切换'}）
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {bState === 'plan_b' && (
                          <button
                            className="action-btn outline sm"
                            onClick={() => onSetBlockState(block.id, 'default')}
                          >
                            <RefreshCw size={12} /> 切回主线
                          </button>
                        )}
                        {block.planBIds.map((altId) => {
                          const altP = trip.places[altId];
                          if (!altP) return null;
                          const isChosen = bState === 'plan_b' && activePlaceId === altId;
                          return (
                            <button
                              key={altId}
                              className={`action-btn sm ${isChosen ? 'cobalt' : 'ghost'}`}
                            disabled={recordedVisit}
                            onClick={() => onSetBlockState(block.id, 'plan_b', altId)}
                            >
                              切至：{altP.nameZh.split('（')[0].replace(/^Plan [BC]｜/, '')}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {place.mapLinks && place.mapLinks.length > 0 && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: '9px 10px',
                        borderRadius: 10,
                        background: 'var(--bg-paper)',
                        border: '1px solid var(--border-stone)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                        分点精准定位（区分大巴下车区与司机接人点，切勿导去 T1）：
                      </div>
                      {place.mapLinks.map((ml, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-primary)' }}>
                            {ml.label}
                            {ml.note && (
                              <span style={{ fontWeight: 400, color: 'var(--ink-muted)', marginLeft: 5 }}>
                                · {ml.note}
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <a
                              href={buildGoogleMapsSearchUrl({ googleMapsQuery: ml.query, googleMapsPlaceId: ml.placeId })}
                              target="_blank"
                              rel="noreferrer"
                              className="action-btn outline sm"
                              onClick={(e) => {
                                if (!isOnline) {
                                  e.preventDefault();
                                  onToast('当前断网：请点“复制名”，粘贴进手机离线 Google Maps 查看');
                                }
                              }}
                            >
                              <MapPin size={12} /> 查看定位
                            </a>
                            <a
                              href={buildGoogleMapsDirectionsUrl({ googleMapsQuery: ml.query, googleMapsPlaceId: ml.placeId })}
                              target="_blank"
                              rel="noreferrer"
                              className="action-btn cobalt sm"
                              onClick={(e) => {
                                if (!isOnline) {
                                  e.preventDefault();
                                  onToast('当前断网：请点“复制名”，粘贴进手机离线 Google Maps 导航');
                                }
                              }}
                            >
                              <Navigation size={12} /> 从当前位置导航
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {place.extraLinks && place.extraLinks.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                      {place.extraLinks.map((el, idx) => (
                        <a
                          key={idx}
                          href={el.url}
                          target="_blank"
                          rel="noreferrer"
                          className="action-btn outline sm"
                          onClick={(e) => {
                            if (!isOnline) {
                              e.preventDefault();
                              onToast('当前断网，请联网后查看当天官网班次');
                            }
                          }}
                        >
                          <ExternalLink size={12} /> {el.label}
                        </a>
                      ))}
                    </div>
                  )}

                  {/* One-Handed Primary Action Row */}
                  <div className="stop-actions">
                    <a
                      href={mapsSearchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="action-btn outline sm"
                      onClick={(e) => {
                        if (!isOnline) {
                          e.preventDefault();
                          onToast('当前断网：请点“复制名”，粘贴进手机离线 Google Maps 查看');
                        }
                      }}
                    >
                      <MapPin size={13} /> 查看定位
                    </a>
                    <a
                      href={mapsDirUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="action-btn cobalt sm"
                      onClick={(e) => {
                        if (!isOnline) {
                          e.preventDefault();
                          onToast('当前断网：请点“复制名”，粘贴进手机离线 Google Maps 导航');
                        }
                      }}
                    >
                      <Navigation size={13} /> 从当前位置导航
                    </a>
                    <button className="action-btn outline sm" onClick={() => handleCopy(place.nameLocal)}>
                      <Copy size={13} /> 复制名
                    </button>
                    <button className="action-btn primary sm" onClick={() => onSelectPlace(place.id)}>
                      <Info size={13} /> 故事与图集
                    </button>
                    <button
                      className={`action-btn sm ${bState === 'done' ? 'cobalt' : 'ghost'}`}
                      disabled={recordedVisit}
                      onClick={() => onSetBlockState(block.id, bState === 'done' ? 'default' : 'done')}
                      title="标记已去"
                    >
                      {!recordedVisit && <CheckCircle2 size={13} />} {bState === 'done' ? '已去' : '完成'}
                    </button>
                    <button
                      className="action-btn ghost sm"
                      disabled={recordedVisit}
                      onClick={() => onSetBlockState(block.id, bState === 'skipped' ? 'default' : 'skipped')}
                      title="现场跳过"
                    >
                      <SkipForward size={13} /> {bState === 'skipped' ? '恢复' : '跳过'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Dedicated Day Alternatives / Plan B Section */}
        {day.alternativesSection.length > 0 && (
          <div style={{ marginTop: 22 }}>
            <h2 className="section-title" style={{ marginBottom: 10 }}>
              本日独立备选与雨天方案
            </h2>
            {day.alternativesSection.map((alt, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-stone)',
                  borderRadius: 16,
                  padding: 14,
                  marginBottom: 12,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{alt.label}</div>
                <div style={{ fontSize: 12, color: 'var(--accent-terracotta)', fontWeight: 600, marginBottom: 5 }}>
                  触发时机：{alt.triggerCondition}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 10, lineHeight: 1.55 }}>
                  {alt.explanation}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {alt.placeIds.map((pid) => {
                    const p = trip.places[pid];
                    if (!p) return null;
                    const badge = statusLabel(p.targetDayStatus);
                    return (
                      <button
                        key={pid}
                        className="place-row"
                        style={{ marginBottom: 0, background: 'var(--bg-paper)' }}
                        onClick={() => onSelectPlace(pid)}
                      >
                        {p.photos[0] ? (
                          <img src={p.photos[0].src} alt={p.nameZh} className="place-row-thumb" loading="lazy" />
                        ) : (
                          <div className="place-row-placeholder">无开源实拍<br />点看地图</div>
                        )}
                        <div className="place-row-info">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                            <span className="place-row-name">{p.nameZh}</span>
                          </div>
                          <div className="place-row-meta">{p.hours}</div>
                          <div style={{ marginTop: 4 }}>
                            <span className={`status-tag ${badge.cls}`}>{badge.text}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
