import React, { useMemo, useState } from 'react';
import { Camera, List, Map, Search } from 'lucide-react';
import type { LiveUpdatesData, PlaceCategory, PublicTripData } from '../types/trip';
import { PlacesMapView } from './PlacesMapView';
import { statusLabel } from './PlaceDetailSheet';

interface PlacesDirectoryViewProps {
  trip: PublicTripData;
  live: LiveUpdatesData | null;
  onSelectPlace: (placeId: string) => void;
}

const CATEGORIES: { id: 'all' | PlaceCategory; label: string }[] = [
  { id: 'all', label: '全部地点' },
  { id: 'nature', label: '山水洞穴' },
  { id: 'heritage', label: '老街历史' },
  { id: 'food', label: '正餐美食' },
  { id: 'coffee', label: '咖啡茶室' },
  { id: 'snack', label: '甜品手信' },
  { id: 'transport', label: '交通枢纽' },
  { id: 'rest', label: '歇脚集合' },
  { id: 'shopping', label: '商圈夜逛' },
];

export const PlacesDirectoryView: React.FC<PlacesDirectoryViewProps> = ({
  trip,
  live,
  onSelectPlace,
}) => {
  const [mapOpen, setMapOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | PlaceCategory>('all');
  const [dayFilter, setDayFilter] = useState<'all' | 'day0' | 'day1' | 'day2' | 'day3' | 'risk'>('all');

  const allList = useMemo(() => Object.values(trip.places), [trip.places]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allList.filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (dayFilter === 'risk') {
        const eff = live?.placeOverrides?.[p.id]?.status || p.targetDayStatus;
        if (eff === 'open') return false;
      } else if (dayFilter !== 'all' && !p.dayIds.includes(dayFilter)) {
        return false;
      }
      if (!q) return true;
      const hay = [
        p.nameZh,
        p.nameLocal,
        p.area,
        p.address,
        p.summary,
        p.verdict,
        ...(p.highlights || []),
        ...(p.orderingTips || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allList, cat, dayFilter, query, live]);

  return (
    <div className="section">
      <div className="section-head">
        <h1 className="section-title" style={{ fontSize: 22 }}>
          地点图鉴与快查
        </h1>
        <span className="tabular" style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          {mapOpen ? `共 ${allList.length} 条` : `共 ${filtered.length} / ${allList.length} 处`}
        </span>
      </div>

      <div className="places-view-switch" aria-label="地点浏览方式">
        <button type="button" className={`action-btn ${mapOpen ? 'outline' : 'primary'}`} aria-pressed={!mapOpen} onClick={() => setMapOpen(false)}>
          <List size={16} aria-hidden="true" /> 地点列表
        </button>
        <button type="button" className={`action-btn ${mapOpen ? 'primary' : 'outline'}`} aria-pressed={mapOpen} onClick={() => setMapOpen(true)}>
          <Map size={16} aria-hidden="true" /> 地图总览
        </button>
      </div>

      {mapOpen ? <PlacesMapView places={allList} onSelectPlace={onSelectPlace} /> : <>
      {/* Instant Search */}
      <div className="search-box">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="搜店名、英文名、菜品（芽菜鸡/加央角）"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="搜索地点或美食"
        />
      </div>

      {/* Day & Risk Quick Filters */}
      <div className="filter-row">
        {[
          { id: 'all', label: '全部日期' },
          { id: 'day0', label: 'D0 吉隆坡' },
          { id: 'day1', label: 'D1 周一' },
          { id: 'day2', label: 'D2 周二' },
          { id: 'day3', label: 'D3 返程' },
          { id: 'risk', label: '仅看有风险/待确认' },
        ].map((item) => (
          <button
            key={item.id}
            className={`filter-chip ${dayFilter === item.id ? 'active' : ''}`}
            onClick={() => setDayFilter(item.id as typeof dayFilter)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Category Filters */}
      <div className="filter-row" style={{ marginTop: -6 }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`filter-chip ${cat === c.id ? 'active' : ''}`}
            onClick={() => setCat(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Directory List */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '44px 20px',
            color: 'var(--ink-muted)',
            background: 'var(--bg-card)',
            borderRadius: 16,
            border: '1px solid var(--border-stone)',
          }}
        >
          没有匹配的地点，换个关键词或点「全部日期 / 全部地点」试试。
        </div>
      ) : (
        <div>
          {filtered.map((p) => {
            const liveOv = live?.placeOverrides?.[p.id];
            const effStatus = liveOv?.status || p.targetDayStatus;
            const badge = statusLabel(effStatus);
            return (
              <button key={p.id} className="place-row" onClick={() => onSelectPlace(p.id)}>
                {p.photos[0] ? (
                  <img src={p.photos[0].src} alt={p.nameZh} className="place-row-thumb" />
                ) : (
                  <div className="place-row-placeholder">
                    无开源图
                    <br />
                    点击看详情
                  </div>
                )}
                <div className="place-row-info">
                  <div className="place-row-name">{p.nameZh}</div>
                  <div className="place-row-meta">{p.nameLocal}</div>
                  <div className="place-row-meta" style={{ marginTop: 2 }}>
                    {p.area} · {p.priceRange.split('；')[0]}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6, alignItems: 'center' }}>
                    <span className={`status-tag ${badge.cls}`}>{badge.text}</span>
                    <span className="status-tag cobalt">{p.targetDayLabel}</span>
                    {p.photos.length > 0 && (
                      <span
                        className="tabular"
                        style={{
                          fontSize: 11,
                          color: 'var(--ink-muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <Camera size={11} /> {p.photos.length}图
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
      </>}
    </div>
  );
};
