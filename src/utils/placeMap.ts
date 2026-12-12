import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface Point {
  lat: number;
  lng: number;
}

export interface UserPosition extends Point {
  accuracy: number;
}

export interface MapPin {
  point: Point;
  label: string;
  count: number;
  onClick: () => void;
}

export interface PlaceMap {
  provider: 'OpenStreetMap' | '谷歌地图';
  setPins: (pins: MapPin[]) => void;
  setPosition: (position: UserPosition) => void;
  fit: (points: Point[]) => void;
  center: (position: Point) => void;
  destroy: () => void;
}

const INITIAL_CENTER: Point = { lat: 3.75, lng: 101.45 };
const INITIAL_ZOOM = 7;

export function distanceKm(a: Point, b: Point) {
  const radians = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * radians / 2) ** 2
    + Math.cos(a.lat * radians) * Math.cos(b.lat * radians)
      * Math.sin((b.lng - a.lng) * radians / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function createStreetMap(container: HTMLElement, onTileFailure: (failed: boolean) => void): PlaceMap {
  const map = L.map(container, { scrollWheelZoom: false, zoomControl: false })
    .setView([INITIAL_CENTER.lat, INITIAL_CENTER.lng], INITIAL_ZOOM);
  L.control.zoom({ position: 'topright', zoomInTitle: '放大', zoomOutTitle: '缩小' }).addTo(map);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  let loadedTiles = 0;
  tiles.on('tileload', () => {
    loadedTiles += 1;
    if (loadedTiles === 1) onTileFailure(false);
  });
  tiles.on('load', () => onTileFailure(loadedTiles === 0));

  const pins = L.layerGroup().addTo(map);
  const location = L.layerGroup().addTo(map);
  const resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
  resize.observe(container);
  return {
    provider: 'OpenStreetMap',
    setPins(items) {
      pins.clearLayers();
      for (const item of items) {
        const icon = L.divIcon({
          className: 'place-map-pin',
          html: item.count > 1 ? String(item.count) : '',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        L.marker(item.point, { icon, title: item.label })
          .on('add', (event) => event.target.getElement()?.setAttribute('aria-label', item.label))
          .on('click', item.onClick).addTo(pins);
      }
    },
    setPosition(p) {
      location.clearLayers();
      L.circle(p, { radius: p.accuracy, color: '#2a69b4', weight: 1.5, fillOpacity: 0.10, interactive: false })
        .addTo(location);
      L.circleMarker(p, { radius: 8, color: '#fff', weight: 3, fillColor: '#236cbd', fillOpacity: 1, interactive: false })
        .addTo(location);
    },
    fit(points) {
      if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [26, 26], maxZoom: 16 });
    },
    center(p) {
      map.setView(p, Math.max(map.getZoom(), 15));
    },
    destroy() {
      resize.disconnect();
      map.remove();
    },
  };
}

// This build option is for a separate, HTTP-referrer restricted Maps browser key.
export const googleBrowserKey = (import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY as string | undefined)?.trim();

let googleLoader: Promise<typeof google.maps> | undefined;
function loadGoogle(key: string) {
  if (googleLoader) return googleLoader;
  googleLoader = new Promise<typeof google.maps>((resolve, reject) => {
    const scope = window as Window & { ipohMapsReady?: () => void; gm_authFailure?: () => void };
    const script = document.createElement('script');
    const params = new URLSearchParams({ key, language: 'zh-CN', v: 'quarterly', loading: 'async', callback: 'ipohMapsReady' });
    let timeout: number;
    const cleanup = () => {
      window.clearTimeout(timeout);
      delete scope.ipohMapsReady;
    };
    const fail = () => {
      cleanup();
      script.remove();
      reject(new Error('Google Maps could not load'));
    };
    scope.ipohMapsReady = () => {
      cleanup();
      resolve(google.maps);
    };
    scope.gm_authFailure = () => {
      fail();
      window.dispatchEvent(new Event('ipoh-map-auth-failure'));
    };
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = fail;
    timeout = window.setTimeout(fail, 7000);
    document.head.appendChild(script);
  });
  return googleLoader;
}

export async function createGooglePlaceMap(container: HTMLElement, key: string): Promise<PlaceMap> {
  const maps = await loadGoogle(key);
  const map = new maps.Map(container, {
    center: INITIAL_CENTER, zoom: INITIAL_ZOOM, gestureHandling: 'cooperative',
    mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
  });
  let markers: google.maps.Marker[] = [];
  const location = new maps.Circle({ map, clickable: false, strokeColor: '#2a69b4', strokeWeight: 1, fillColor: '#2a69b4', fillOpacity: 0.10 });
  const userMarker = new maps.Marker({
    map, title: '我的位置', clickable: false, zIndex: 1000,
    icon: { path: maps.SymbolPath.CIRCLE, scale: 8, fillColor: '#236cbd', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 },
  });
  const clearPins = () => {
    for (const marker of markers) {
      maps.event.clearInstanceListeners(marker);
      marker.setMap(null);
    }
    markers = [];
  };
  return {
    provider: '谷歌地图',
    setPins(items) {
      clearPins();
      markers = items.map((item) => {
        const marker = new maps.Marker({
          map, position: item.point, title: item.label,
          icon: { path: maps.SymbolPath.CIRCLE, scale: 12, fillColor: '#b8432e', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2.5 },
          label: item.count > 1 ? { text: String(item.count), color: '#fff', fontWeight: '700' } : undefined,
        });
        marker.addListener('click', item.onClick);
        return marker;
      });
    },
    setPosition(p) {
      location.setOptions({ center: p, radius: p.accuracy });
      userMarker.setPosition(p);
    },
    fit(points) {
      if (!points.length) return;
      if (points.length === 1 || points.every(p => p.lat === points[0].lat && p.lng === points[0].lng)) {
        map.setCenter(points[0]);
        map.setZoom(16);
      } else {
        const bounds = new maps.LatLngBounds();
        points.forEach(point => bounds.extend(point));
        map.fitBounds(bounds, 26);
      }
    },
    center(p) {
      map.setCenter(p);
      map.setZoom(Math.max(map.getZoom() ?? 0, 15));
    },
    destroy() {
      clearPins();
      location.setMap(null);
      userMarker.setMap(null);
      maps.event.clearInstanceListeners(map);
    },
  };
}
