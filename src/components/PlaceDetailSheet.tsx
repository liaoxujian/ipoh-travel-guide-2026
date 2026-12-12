import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  History,
  MapPin,
  Navigation,
  Phone,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Utensils,
  X,
} from 'lucide-react';
import type { DayStatus, PlaceItem } from '../types/trip';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  copyToClipboard,
} from '../utils/maps';
import { PhotoLightbox } from './PhotoLightbox';

interface PlaceDetailSheetProps {
  place: PlaceItem;
  liveOverride?: { status: DayStatus; note: string; updatedAt: string };
  isOnline: boolean;
  allPlaces: Record<string, PlaceItem>;
  onSelectPlace: (id: string) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function statusLabel(status: DayStatus): { text: string; cls: string } {
  switch (status) {
    case 'open':
      return { text: '已核实营业', cls: 'open' };
    case 'closed':
      return { text: '满员 / 闭场', cls: 'closed' };
    case 'varies':
      return { text: '有来源冲突', cls: 'warn' };
    case 'conditional':
      return { text: '视天气/条件', cls: 'warn' };
    default:
      return { text: '待临行确认', cls: 'warn' };
  }
}

export const PlaceDetailSheet: React.FC<PlaceDetailSheetProps> = ({
  place,
  liveOverride,
  isOnline,
  allPlaces,
  onSelectPlace,
  onClose,
  onToast,
}) => {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const effStatus = liveOverride?.status || place.targetDayStatus;
  const effNote = liveOverride?.note || place.statusNote;
  const badge = statusLabel(effStatus);
  const mapsSearchUrl = buildGoogleMapsSearchUrl(place);
  const mapsDirUrl = buildGoogleMapsDirectionsUrl(place);

  const handleCopyLocal = async () => {
    const ok = await copyToClipboard(place.nameLocal);
    onToast(ok ? `已复制当地导航名：${place.nameLocal}` : '复制失败，请手动长按选取');
  };

  const handleCopyAddress = async () => {
    const ok = await copyToClipboard(place.address);
    onToast(ok ? '已复制完整地址' : '复制失败');
  };

  return (
    <div
      className="detail-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={place.nameZh}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="detail-sheet">
        <div className="detail-sticky-bar">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 700,
                fontSize: 15,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {place.nameZh}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
              {place.targetDayLabel} · {place.area}
            </div>
          </div>
          <a
            href={mapsDirUrl}
            target="_blank"
            rel="noreferrer"
            className="action-btn cobalt sm"
            onClick={(e) => {
              if (!isOnline) {
                e.preventDefault();
                onToast('当前离线：请先复制当地名，在手机离线 Google Maps 中搜索导航');
              }
            }}
          >
            <Navigation size={14} /> 导航
          </a>
          <button className="detail-close-btn" onClick={onClose} aria-label="关闭详情">
            <X size={19} />
          </button>
        </div>

        <div className="detail-body">
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 7, marginBottom: 8 }}>
            <span className={`status-tag ${badge.cls}`}>{badge.text}</span>
            <span className="status-tag cobalt">核查日 {place.lastVerified}</span>
            {liveOverride && <span className="status-tag danger">含远程更新</span>}
          </div>

          <h1 className="detail-h1">{place.nameZh}</h1>
          <div className="detail-local">{place.nameLocal}</div>

          {/* Primary One-Handed Utility Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noreferrer"
              className="action-btn outline sm"
              style={{ flex: '1 1 120px' }}
              onClick={(e) => {
                if (!isOnline) {
                  e.preventDefault();
                  onToast('离线状态下无法联网打开外部地图，请点“复制当地名”并在离线地图中粘贴');
                }
              }}
            >
              <MapPin size={14} /> 查看定位
            </a>
            <a
              href={mapsDirUrl}
              target="_blank"
              rel="noreferrer"
              className="action-btn primary sm"
              style={{ flex: '1 1 135px' }}
              onClick={(e) => {
                if (!isOnline) {
                  e.preventDefault();
                  onToast('离线状态下无法联网打开外部地图，请点“复制当地名”并在已下载的离线地图中粘贴');
                }
              }}
            >
              <Navigation size={14} /> 从当前位置导航
            </a>
            <button
              className="action-btn outline sm"
              style={{ flex: '1 1 100%' }}
              onClick={handleCopyLocal}
            >
              <Copy size={14} /> 复制当地名 (Grab 用)
            </button>
          </div>

          {/* Sub-Location Dual Map Links (e.g. T2 Terminal vs T2 Level 1 Transportation Hub) */}
          {place.mapLinks && place.mapLinks.length > 0 && (
            <div className="alert-box info" style={{ marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
                分点精准定位（区分大巴下车区与司机接人点）
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {place.mapLinks.map((ml, idx) => (
                  <div key={idx}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                      {ml.label}
                      {ml.note && <span style={{ fontWeight: 400, opacity: 0.85 }}> · {ml.note}</span>}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      <a
                        href={buildGoogleMapsSearchUrl({ googleMapsQuery: ml.query, googleMapsPlaceId: ml.placeId })}
                        target="_blank"
                        rel="noreferrer"
                        className="action-btn outline sm"
                      >
                        <MapPin size={13} /> 查看定位
                      </a>
                      <a
                        href={buildGoogleMapsDirectionsUrl({ googleMapsQuery: ml.query, googleMapsPlaceId: ml.placeId })}
                        target="_blank"
                        rel="noreferrer"
                        className="action-btn cobalt sm"
                      >
                        <Navigation size={13} /> 从当前位置导航
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extra Official Schedule Links (e.g., SkyBus / Aerobus live timetable) */}
          {place.extraLinks && place.extraLinks.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {place.extraLinks.map((el, idx) => (
                <a
                  key={idx}
                  href={el.url}
                  target="_blank"
                  rel="noreferrer"
                  className="action-btn outline sm"
                >
                  <ExternalLink size={13} /> {el.label}
                </a>
              ))}
            </div>
          )}

          {/* Photo Gallery or Honest No-Open-Photo Notice */}
          {place.photos.length > 0 ? (
            <div style={{ marginBottom: 14 }}>
              <div className="photo-strip">
                {place.photos.map((ph, i) => (
                  <div
                    key={ph.src}
                    className={`photo-tile ${place.photos.length === 1 ? '' : 'compact'}`}
                    style={place.photos.length === 1 ? { flex: '0 0 100%' } : undefined}
                    onClick={() => setLightboxIdx(i)}
                  >
                    <img src={ph.src} alt={ph.caption} loading="lazy" />
                    <div className="photo-tile-cap">
                      <span>{ph.caption}</span>
                      {ph.isHistoric && (
                        <span
                          style={{
                            flexShrink: 0,
                            fontSize: 10.5,
                            padding: '1px 6px',
                            borderRadius: 6,
                            background: 'var(--bg-tint-amber)',
                            color: 'var(--status-warn)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          <History size={10} /> 历史图
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Camera size={12} /> 点击任意实景图可全屏放大并查看作者与开源许可（共 {place.photos.length} 张实拍）
              </div>
            </div>
          ) : (
            <div
              className="alert-box info"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}
            >
              <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                <strong>诚实图源说明：</strong>该本地小店/灵活节点暂无公开可再发布的免费许可实拍图（绝不用 AI 图或别处照片冒充）。
              </div>
              {isOnline && (
                <a href={mapsSearchUrl} target="_blank" rel="noreferrer" className="action-btn outline sm" style={{ flexShrink: 0 }}>
                  看地图实景 <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}

          {/* Status & Verdict */}
          {effNote && (
            <div
              className={`alert-box ${
                effStatus === 'closed' ? 'critical' : effStatus === 'open' ? 'safe' : 'warning'
              }`}
            >
              <div className="alert-head">
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{effNote}</span>
              </div>
            </div>
          )}

          <div className="verdict-box">{place.verdict}</div>

          {/* Core Key-Value Practical Facts */}
          <div className="kv-grid">
            <div className="kv-row">
              <div className="kv-label">营业时段</div>
              <div className="kv-val tabular">{place.hours}</div>
            </div>
            <div className="kv-row">
              <div className="kv-label">费用参考</div>
              <div className="kv-val tabular">{place.priceRange}</div>
            </div>
            <div className="kv-row">
              <div className="kv-label">建议时长</div>
              <div className="kv-val">{place.durationHint}</div>
            </div>
            <div className="kv-row">
              <div className="kv-label">地址</div>
              <div className="kv-val">
                {place.address}{' '}
                <button
                  onClick={handleCopyAddress}
                  style={{ color: 'var(--accent-cobalt)', fontSize: 12, fontWeight: 600, marginLeft: 4 }}
                >
                  [复制]
                </button>
              </div>
            </div>
            {place.phone && (
              <div className="kv-row">
                <div className="kv-label">联系电话</div>
                <div className="kv-val tabular">
                  <a href={`tel:${place.phone.replace(/\s+/g, '')}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                    <Phone size={13} /> {place.phone}
                  </a>
                </div>
              </div>
            )}
            {place.officialUrl && (
              <div className="kv-row">
                <div className="kv-label">官方入口</div>
                <div className="kv-val">
                  <a
                    href={place.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
                  >
                    打开官网 / 预约与售票页 <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Tour-Guide Narrative Story */}
          <h2 className="detail-subhead">
            <BookOpen size={17} color="var(--accent-terracotta)" /> 导游随行解说
          </h2>
          <p className="story-prose">{place.story}</p>

          {place.trivia && place.trivia.length > 0 && (
            <div className="alert-box info">
              <div className="alert-head">
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>老城冷知识与趣闻</span>
              </div>
              <ul className="bullet-list" style={{ margin: '8px 0 0 8px' }}>
                {place.trivia.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Ordering / Eating / Practical Tips */}
          {place.orderingTips && place.orderingTips.length > 0 && (
            <>
              <h2 className="detail-subhead">
                <Utensils size={17} color="var(--accent-terracotta)" /> 本地人怎么点 / 怎么吃
              </h2>
              <ul className="bullet-list">
                {place.orderingTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </>
          )}

          {place.practicalTips.length > 0 && (
            <>
              <h2 className="detail-subhead">
                <Clock size={17} color="var(--accent-cobalt)" /> 现场实用贴士与避坑
              </h2>
              <ul className="bullet-list">
                {place.practicalTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </>
          )}

          {/* Honest Pros & Cons */}
          {(place.pros.length > 0 || place.cons.length > 0) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, marginTop: 14 }}>
              {place.pros.length > 0 && (
                <div className="alert-box safe" style={{ marginBottom: 0 }}>
                  <div className="alert-head">
                    <ThumbsUp size={15} /> 真实好评与亮点
                  </div>
                  <ul className="bullet-list" style={{ margin: '6px 0 0 8px', color: 'inherit' }}>
                    {place.pros.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {place.cons.length > 0 && (
                <div className="alert-box warning" style={{ marginBottom: 0 }}>
                  <div className="alert-head">
                    <ThumbsDown size={15} /> 真实槽点与留意处
                  </div>
                  <ul className="bullet-list" style={{ margin: '6px 0 0 8px', color: 'inherit' }}>
                    {place.cons.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Risks & Conflicts */}
          {((place.risks && place.risks.length > 0) || (place.conflicts && place.conflicts.length > 0)) && (
            <div className="alert-box critical" style={{ marginTop: 12 }}>
              <div className="alert-head">
                <AlertTriangle size={16} /> 风险预警与信息冲突说明
              </div>
              <ul className="bullet-list" style={{ margin: '6px 0 0 8px', color: 'inherit' }}>
                {(place.risks || []).map((r, i) => (
                  <li key={`r-${i}`}>{r}</li>
                ))}
                {(place.conflicts || []).map((c, i) => (
                  <li key={`c-${i}`}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Alternative Places Jump */}
          {place.alternativeIds && place.alternativeIds.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h2 className="detail-subhead">
                <MapPin size={16} /> 相关备选地点
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {place.alternativeIds.map((aid) => {
                  const ap = allPlaces[aid];
                  if (!ap) return null;
                  return (
                    <button key={aid} className="action-btn outline sm" onClick={() => onSelectPlace(aid)}>
                      {ap.nameZh}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clickable Evidence Sources Accordion */}
          {place.evidence.length > 0 && (
            <details className="evidence-box">
              <summary>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} color="var(--status-open)" />
                  核查证据与出处（{place.evidence.length} 条 · 查询日 {place.lastVerified}）
                </span>
                <ChevronDown size={16} />
              </summary>
              <div className="evidence-list">
                {place.evidence.map((ev, idx) => (
                  <div key={idx} className="evidence-item">
                    <div style={{ lineHeight: 1.5, marginBottom: 4 }}>{ev.fact}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11, color: 'var(--ink-muted)' }}>
                      <span>
                        发布日：{ev.publishedDate ? ev.publishedDate : '未标发布日'} · 查询日：{ev.queriedDate}
                      </span>
                      <a href={ev.url} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                        来源链接 ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>

      {lightboxIdx !== null && (
        <PhotoLightbox
          photos={place.photos}
          index={lightboxIdx}
          onChangeIndex={setLightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
};
