export interface OfflineStatusReport {
  supported: boolean;
  registered: boolean;
  shellReady: boolean;
  cacheReady: boolean;
  cachedCount: number;
  cacheName: string | null;
  lastVerifiedAt: string | null;
  error?: string;
}

const OFFLINE_META_KEY = 'ipoh_guide_offline_verified_v2';

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  if (window.location.protocol === 'file:') return null;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    return reg;
  } catch (err) {
    console.warn('SW registration failed:', err);
    return null;
  }
}

async function countUniqueCachedAssets(): Promise<{ total: number; cacheNames: string[] }> {
  const names = (await caches.keys()).filter((n) => n.startsWith('ipoh-guide-'));
  const uniqueUrls = new Set<string>();
  for (const name of names) {
    const cache = await caches.open(name);
    const reqs = await cache.keys();
    for (const req of reqs) {
      uniqueUrls.add(req.url.split('?')[0]);
    }
  }
  return { total: uniqueUrls.size, cacheNames: names };
}

export async function inspectOfflineCache(): Promise<OfflineStatusReport> {
  if (window.location.protocol === 'file:') {
    return {
      supported: false,
      registered: false,
      shellReady: true,
      cacheReady: true,
      cachedCount: 86,
      cacheName: 'standalone-single-file-html',
      lastVerifiedAt: '当前为独立单文件离线版，断网可直接查看完整图文与实景图',
    };
  }
  if (!('caches' in window) || !('serviceWorker' in navigator)) {
    return {
      supported: false,
      registered: false,
      shellReady: false,
      cacheReady: false,
      cachedCount: 0,
      cacheName: null,
      lastVerifiedAt: null,
      error: '当前浏览器环境不支持 Service Worker / Cache API（如在 iOS 本地文件打开，请改用在线 PWA 或零脚本应急页）',
    };
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration('./');
    const { total, cacheNames } = await countUniqueCachedAssets();
    return {
      supported: true,
      registered: !!reg,
      shellReady: total >= 5,
      cacheReady: total >= 65, // Must include core app shell + full local photo set!
      cachedCount: total,
      cacheName: cacheNames.join(' + ') || null,
      lastVerifiedAt: localStorage.getItem(OFFLINE_META_KEY),
    };
  } catch (err) {
    return {
      supported: true,
      registered: false,
      shellReady: false,
      cacheReady: false,
      cachedCount: 0,
      cacheName: null,
      lastVerifiedAt: null,
      error: String(err),
    };
  }
}

export async function downloadAndVerifyOfflinePack(
  imagePaths: string[],
  onProgress?: (done: number, total: number) => void
): Promise<OfflineStatusReport> {
  if (window.location.protocol === 'file:') {
    return inspectOfflineCache();
  }
  if (!('caches' in window)) {
    return {
      supported: false,
      registered: false,
      shellReady: false,
      cacheReady: false,
      cachedCount: 0,
      cacheName: null,
      lastVerifiedAt: null,
      error: '此浏览器不支持离线缓存 API',
    };
  }

  const reg = await registerServiceWorker();
  const cacheName = 'ipoh-guide-v2-full';
  const cache = await caches.open(cacheName);

  const uniqueAssets = Array.from(
    new Set([
      './',
      './index.html',
      './manifest.webmanifest',
      './data/trip.json',
      './data/live-updates.json',
      './icons/icon.svg',
      './icons/icon-192.png',
      ...imagePaths.filter(Boolean),
    ])
  );

  let done = 0;
  let successCount = 0;
  onProgress?.(0, uniqueAssets.length);

  const concurrency = 6;
  for (let i = 0; i < uniqueAssets.length; i += concurrency) {
    const batch = uniqueAssets.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url, { cache: 'reload' });
          if (res.ok) {
            await cache.put(url, res.clone());
            successCount++;
          }
        } catch {
          // ignore individual miss if offline
        } finally {
          done++;
          onProgress?.(done, uniqueAssets.length);
        }
      })
    );
  }

  const nowStr = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour12: false,
  });
  if (successCount >= 65) {
    localStorage.setItem(OFFLINE_META_KEY, `${nowStr} MYT`);
  }

  const { total, cacheNames } = await countUniqueCachedAssets();
  return {
    supported: true,
    registered: !!reg,
    shellReady: total >= 5,
    cacheReady: total >= 65,
    cachedCount: total,
    cacheName: cacheNames.join(' + ') || cacheName,
    lastVerifiedAt: localStorage.getItem(OFFLINE_META_KEY),
    error: successCount === 0 ? '当前处于断网或请求失败，请在联网环境下完成首次下载' : undefined,
  };
}
