import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, LocateFixed, MapPin as PinIcon, Route } from 'lucide-react';
import mapData from '../../data/place-map.json';
import type { PlaceItem } from '../types/trip';
import { buildGoogleMapsDirectionsUrl } from '../utils/maps';
import {
  createGooglePlaceMap, createStreetMap, distanceKm, googleBrowserKey,
  type MapPin, type PlaceMap, type Point, type UserPosition,
} from '../utils/placeMap';
import './places-map.css';

type Region = 'all' | 'ipoh' | 'kl';
type MappedPlace = { place: PlaceItem; point: Point; area: Exclude<Region, 'all'>; note?: string };

const catalog: Record<string, { lat: number; lng: number; note?: string }> = mapData;

function getMappedPlaces(places: PlaceItem[]): MappedPlace[] {
  return places.flatMap((place) => {
    const entry = catalog[place.id];
    const coords = place.coords ?? entry;
    if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) return [];
    return [{ place, point: { lat: coords.lat, lng: coords.lng }, area: coords.lat > 4 ? 'ipoh' : 'kl', note: entry?.note }];
  });
}

function formatDistance(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} 米`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} 公里`;
}

export function PlacesMapView({ places, onSelectPlace }: {
  places: PlaceItem[];
  onSelectPlace: (placeId: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const adapter = useRef<PlaceMap | null>(null);
  const watchId = useRef<number | null>(null);
  const centerOnFix = useRef(false);
  const [provider, setProvider] = useState<PlaceMap['provider']>();
  const [mapGeneration, setMapGeneration] = useState(0);
  const [tileFailed, setTileFailed] = useState(false);
  const [region, setRegion] = useState<Region>('all');
  const [position, setPosition] = useState<UserPosition>();
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [selected, setSelected] = useState<MappedPlace[]>([]);

  const mapped = useMemo(() => getMappedPlaces(places), [places]);
  const visible = useMemo(() => mapped.filter((item) => region === 'all' || item.area === region), [mapped, region]);
  const unpinned = places.length - mapped.length;
  const closest = useMemo(() => {
    if (!position) return [];
    return visible.map(item => ({ item, km: distanceKm(position, item.point) }))
      .sort((a, b) => a.km - b.km).slice(0, 5);
  }, [visible, position]);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    let closed = false;
    let fallbackStarted = false;
    const activate = (map: PlaceMap) => {
      if (closed) return map.destroy();
      adapter.current = map;
      setProvider(map.provider);
      setMapGeneration(n => n + 1);
    };
    const fallback = () => {
      if (closed || fallbackStarted) return;
      fallbackStarted = true;
      adapter.current?.destroy();
      host.replaceChildren();
      activate(createStreetMap(host, setTileFailed));
    };

    if (googleBrowserKey && navigator.onLine) {
      window.addEventListener('ipoh-map-auth-failure', fallback);
      createGooglePlaceMap(host, googleBrowserKey).then((map) => {
        if (fallbackStarted) map.destroy();
        else activate(map);
      }).catch(fallback);
    } else {
      fallback();
    }
    return () => {
      closed = true;
      window.removeEventListener('ipoh-map-auth-failure', fallback);
      adapter.current?.destroy();
      adapter.current = null;
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    };
  }, []);

  useEffect(() => {
    if (!adapter.current) return;
    const groups = new Map<string, MappedPlace[]>();
    for (const item of visible) {
      const key = `${item.point.lat.toFixed(5)},${item.point.lng.toFixed(5)}`;
      const group = groups.get(key);
      if (group) group.push(item);
      else groups.set(key, [item]);
    }
    const pins: MapPin[] = [...groups.values()].map(items => ({
      point: items[0].point, count: items.length, label: items.map(x => x.place.nameZh).join('、'),
      onClick: () => setSelected(items),
    }));
    adapter.current.setPins(pins);
    adapter.current.fit(pins.map(pin => pin.point));
  }, [visible, mapGeneration]);

  useEffect(() => {
    if (!position || !adapter.current) return;
    adapter.current.setPosition(position);
    if (centerOnFix.current) {
      adapter.current.center(position);
      centerOnFix.current = false;
    }
  }, [position, mapGeneration]);

  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) {
      setLocationMessage('当前页面无法使用定位。请用浏览器打开 HTTPS 旅行手册。');
      return;
    }
    if (position && watchId.current !== null && adapter.current) {
      adapter.current.center(position);
      return;
    }
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    setLocating(true);
    setLocationMessage('');
    centerOnFix.current = true;
    watchId.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
        setLocating(false);
        setLocationMessage('');
      },
      (error) => {
        if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
        setLocating(false);
        setLocationMessage(error.code === 1
          ? '定位权限未开启。请在浏览器站点设置中允许定位，再点「定位我」。'
          : '暂时取不到定位。请确认手机定位已开启，再重试。');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 },
    );
  }

  const list = selected.length
    ? selected.map(item => ({ item, km: position ? distanceKm(position, item.point) : undefined }))
    : closest;

  return (
    <section className="places-map-panel" aria-label="地点地图总览">
      <div className="places-map-toolbar">
        <div className="places-map-regions" aria-label="地图区域">
          {([['all', '全部'], ['ipoh', '怡保'], ['kl', '吉隆坡 / 雪邦']] as const).map(([id, label]) => (
            <button key={id} type="button" className={`filter-chip ${region === id ? 'active' : ''}`}
              aria-pressed={region === id}
              onClick={() => {
                if (region === id) adapter.current?.fit(visible.map(item => item.point));
                else setRegion(id);
                setSelected([]);
              }}>{label}</button>
          ))}
        </div>
        <button type="button" className="places-map-locate" onClick={locate} disabled={locating}>
          <LocateFixed size={16} aria-hidden="true" />{locating ? '定位中…' : position ? '回到我的位置' : '定位我'}
        </button>
      </div>
      <div className="places-map-canvas" ref={container} aria-label="地点地图，可用双指缩放" />
      <div className="places-map-meta">
        <span><i />{visible.length} 处地点</span>
        <span><i />{position ? '我的位置' : '允许定位后显示蓝点'}</span>
        {provider && <span>{provider}</span>}
      </div>
      <div className="places-map-messages" role="status">
        {(!navigator.onLine || tileFailed) && <p>底图暂时载入失败。已核对的地点仍可查看。</p>}
        {locationMessage && <p>{locationMessage}</p>}
        {unpinned > 0 && <p>另有 {unpinned} 条线路、提示或坐标待核对的地点，可回列表查看。</p>}
      </div>
      {list.length > 0 && (
        <div className="places-map-results">
          <div className="places-map-results-head">
            <h2>{selected.length ? (selected.length > 1 ? '同一处的地点' : '所选地点') : '离我最近'}</h2>
            {selected.length > 0
              ? <button type="button" onClick={() => setSelected([])}>{position ? '返回附近地点' : '清除选择'}</button>
              : <span>直线距离</span>}
          </div>
          {list.map(({ item, km }) => (
            <div className="places-map-result" key={item.place.id}>
              <button type="button" className="places-map-detail" onClick={() => onSelectPlace(item.place.id)}>
                <PinIcon size={16} aria-hidden="true" />
                <span>{item.place.nameZh}<small>{[km !== undefined ? `${formatDistance(km)}直线` : '', item.note].filter(Boolean).join(' · ') || item.place.area}</small></span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
              <a href={buildGoogleMapsDirectionsUrl(item.place)} target="_blank" rel="noreferrer" aria-label={`用谷歌地图导航到${item.place.nameZh}`}>
                <Route size={16} aria-hidden="true" /> 导航
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
