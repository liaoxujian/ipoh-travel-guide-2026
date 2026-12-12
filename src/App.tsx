import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Camera,
  Compass,
  Map as MapIcon,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import type {
  LiveUpdatesData,
  PrivateOverlayData,
  PublicTripData,
  UserLocalState,
} from './types/trip';
import {
  downloadAndVerifyOfflinePack,
  inspectOfflineCache,
  registerServiceWorker,
  type OfflineStatusReport,
} from './utils/offline';
import { HomeView } from './components/HomeView';
import { DayItineraryView } from './components/DayItineraryView';
import { PlacesDirectoryView } from './components/PlacesDirectoryView';
import { ToolsAndOfflineView } from './components/ToolsAndOfflineView';
import { PhotoPromptsView } from './components/PhotoPromptsView';
import { PlaceDetailSheet } from './components/PlaceDetailSheet';

declare global {
  interface Window {
    __EMBEDDED_TRIP_DATA__?: PublicTripData;
    __EMBEDDED_LIVE_UPDATES__?: LiveUpdatesData;
    __EMBEDDED_PRIVATE_OVERLAY__?: PrivateOverlayData;
  }
}

const USER_STATE_KEY = 'ipoh_guide_user_state_v2';
const PRIVATE_OVERLAY_KEY = 'ipoh_guide_private_overlay_v2';

const DEFAULT_USER_STATE: UserLocalState = {
  completedChecklist: {},
  blockStates: {},
  activePlanBMap: {},
  customNotes: {},
  dismissedSuggestions: {},
};

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<'home' | 'itinerary' | 'places' | 'photos' | 'tools'>('home');
  const [selectedDayId, setSelectedDayId] = useState<string>('day1');
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);

  const [trip, setTrip] = useState<PublicTripData | null>(() => window.__EMBEDDED_TRIP_DATA__ || null);
  const [live, setLive] = useState<LiveUpdatesData | null>(() => window.__EMBEDDED_LIVE_UPDATES__ || null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [userState, setUserState] = useState<UserLocalState>(() =>
    loadJsonStorage<UserLocalState>(USER_STATE_KEY, DEFAULT_USER_STATE)
  );
  const [privateOverlay, setPrivateOverlay] = useState<PrivateOverlayData | null>(
    () => window.__EMBEDDED_PRIVATE_OVERLAY__ || loadJsonStorage<PrivateOverlayData | null>(PRIVATE_OVERLAY_KEY, null)
  );

  const [isOnline, setIsOnline] = useState<boolean>(() => navigator.onLine);
  const [offlineStatus, setOfflineStatus] = useState<OfflineStatusReport>({
    supported: true,
    registered: false,
    shellReady: false,
    cacheReady: false,
    cachedCount: 0,
    cacheName: null,
    lastVerifiedAt: null,
  });
  const [downloadingProgress, setDownloadingProgress] = useState<{ done: number; total: number } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Persist local user state
  useEffect(() => {
    try {
      localStorage.setItem(USER_STATE_KEY, JSON.stringify(userState));
    } catch {
      // ignore private browsing quota errors
    }
  }, [userState]);

  // Online / Offline listeners
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      showToast('网络已恢复，可点击刷新拉取最新远端提醒');
    };
    const onOffline = () => {
      setIsOnline(false);
      showToast('已切换离线模式：可继续查看已缓存的完整行程与图片');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [showToast]);

  // Initial load of decoupled data/trip.json + data/live-updates.json
  const fetchLiveUpdates = useCallback(
    async (silent = false) => {
      if (window.location.protocol === 'file:' && window.__EMBEDDED_LIVE_UPDATES__) {
        if (!silent) showToast('当前为独立单文件离线版，联网刷新请使用线上 PWA 链接');
        return;
      }
      try {
        const res = await fetch(`./data/live-updates.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as LiveUpdatesData;
        setLive(data);
        if (!silent) showToast(`已同步最新巡检记录（v${data.version} · ${data.updatedAt}）`);
      } catch {
        if (!silent) showToast('当前离线或远端不可达，继续使用已缓存数据');
      }
    },
    [showToast]
  );

  useEffect(() => {
    registerServiceWorker().then(() => inspectOfflineCache().then(setOfflineStatus));

    if (!trip) {
      fetch('./data/trip.json')
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((d: PublicTripData) => setTrip(d))
        .catch((err) => setLoadError(`无法加载行程数据：${String(err)}`));
    }
    if (!window.__EMBEDDED_LIVE_UPDATES__) {
      fetchLiveUpdates(true);
    }
  }, [trip, fetchLiveUpdates]);

  const handleToggleChecklist = (id: string) => {
    setUserState((prev) => ({
      ...prev,
      completedChecklist: {
        ...prev.completedChecklist,
        [id]: !prev.completedChecklist[id],
      },
    }));
  };

  const handleSetBlockState = (
    blockId: string,
    state: 'default' | 'done' | 'skipped' | 'plan_b',
    planBPlaceId?: string
  ) => {
    setUserState((prev) => ({
      ...prev,
      blockStates: { ...prev.blockStates, [blockId]: state },
      activePlanBMap: planBPlaceId
        ? { ...prev.activePlanBMap, [blockId]: planBPlaceId }
        : prev.activePlanBMap,
    }));
    if (state === 'plan_b') showToast('已切换至备选方案（随时可一键切回主线）');
    else if (state === 'done') showToast('已标记打卡完成');
    else if (state === 'skipped') showToast('已标记跳过此站');
  };

  const handleDownloadOffline = async () => {
    if (!trip) return;
    const allImages = new Set<string>();
    trip.days.forEach((d) => allImages.add(d.heroImage));
    Object.values(trip.places).forEach((p) => p.photos.forEach((ph) => allImages.add(ph.src)));
    const report = await downloadAndVerifyOfflinePack(Array.from(allImages), (done, total) => {
      setDownloadingProgress({ done, total });
    });
    setDownloadingProgress(null);
    setOfflineStatus(report);
    showToast(
      report.cacheReady
        ? `离线包校验成功！已缓存 ${report.cachedCount} 个行程与高清图资源`
        : report.error || '离线缓存未完成，请检查网络'
    );
  };

  const handleImportPrivate = (data: PrivateOverlayData) => {
    setPrivateOverlay(data);
    try {
      localStorage.setItem(PRIVATE_OVERLAY_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  const handleClearPrivate = () => {
    setPrivateOverlay(null);
    try {
      localStorage.removeItem(PRIVATE_OVERLAY_KEY);
    } catch {
      // ignore
    }
    showToast('已清空本机私人信息包，恢复为纯粹公开脱敏视图');
  };

  const handleJumpDay = (dayId: string) => {
    setSelectedDayId(dayId);
    setTab('itinerary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loadError) {
    return (
      <div className="app-shell" style={{ padding: 24 }}>
        <div className="alert-box critical">
          <div className="alert-head">加载失败</div>
          <div className="alert-body">{loadError}</div>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="app-shell" style={{ padding: 40, textAlign: 'center', color: 'var(--ink-muted)' }}>
        正在打开怡保四日手账…
      </div>
    );
  }

  const activePlace = activePlaceId ? trip.places[activePlaceId] : null;
  const hasUnreadCritical = !userState.completedChecklist['book-day3-bus'];

  return (
    <div className="app-shell">
      {/* Live Connectivity & Freshness Top Bar */}
      <div className={`status-bar ${!isOnline ? 'is-offline' : ''}`}>
        <div className="status-pill">
          <span className={`status-dot ${!isOnline ? 'offline' : offlineStatus.cacheReady ? '' : 'warn'}`} />
          {!isOnline ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <WifiOff size={12} /> 离线浏览中 · 已缓存内容可用
            </span>
          ) : offlineStatus.cacheReady ? (
            <span>在线 · 离线图库就绪 ({offlineStatus.cachedCount})</span>
          ) : offlineStatus.shellReady ? (
            <span>在线 · 基础已缓存（去下载图库）</span>
          ) : (
            <span>在线 · 建议下载离线包</span>
          )}
        </div>
        <div className="tabular" style={{ opacity: 0.85, whiteSpace: 'nowrap', flexShrink: 0 }}>
          更新 {live?.updatedAt?.slice(5, 16) || trip.meta.lastVerifiedAt.slice(5, 16)}
        </div>
      </div>

      {/* Main Active Tab */}
      <main>
        {tab === 'home' && (
          <HomeView
            trip={trip}
            live={live}
            privateOverlay={privateOverlay}
            userState={userState}
            offlineStatus={offlineStatus}
            isOnline={isOnline}
            onToggleChecklist={handleToggleChecklist}
            onJumpDay={handleJumpDay}
            onSelectPlace={(pid) => setActivePlaceId(pid)}
            onOpenTools={() => {
              setTab('tools');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRefreshLive={() => fetchLiveUpdates(false)}
            onDismissSuggestion={(sid) =>
              setUserState((prev) => ({
                ...prev,
                dismissedSuggestions: { ...prev.dismissedSuggestions, [sid]: true },
              }))
            }
            onToast={showToast}
          />
        )}

        {tab === 'itinerary' && (
          <DayItineraryView
            trip={trip}
            live={live}
            selectedDayId={selectedDayId}
            userState={userState}
            isOnline={isOnline}
            onSelectDay={(did) => {
              setSelectedDayId(did);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectPlace={(pid) => setActivePlaceId(pid)}
            onRefreshLive={() => fetchLiveUpdates(false)}
            onSetBlockState={handleSetBlockState}
            onToast={showToast}
          />
        )}

        {tab === 'places' && (
          <PlacesDirectoryView
            trip={trip}
            live={live}
            onSelectPlace={(pid) => setActivePlaceId(pid)}
          />
        )}

        {tab === 'photos' && <PhotoPromptsView onToast={showToast} />}

        {tab === 'tools' && (
          <ToolsAndOfflineView
            trip={trip}
            live={live}
            privateOverlay={privateOverlay}
            userState={userState}
            offlineStatus={offlineStatus}
            isOnline={isOnline}
            downloadingProgress={downloadingProgress}
            onDownloadOffline={handleDownloadOffline}
            onRefreshLive={() => fetchLiveUpdates(false)}
            onImportPrivateOverlay={handleImportPrivate}
            onClearPrivateOverlay={handleClearPrivate}
            onSelectPlace={(pid) => setActivePlaceId(pid)}
            onToast={showToast}
          />
        )}
      </main>

      {/* One-Handed Fixed Bottom Navigation */}
      <nav className="bottom-nav" aria-label="主导航">
        <button
          className={`nav-tab ${tab === 'home' ? 'active' : ''}`}
          onClick={() => {
            setTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Compass size={21} />
          <span>总览</span>
          {hasUnreadCritical && <span className="nav-badge" aria-label="有未处理红线提醒" />}
        </button>
        <button
          className={`nav-tab ${tab === 'itinerary' ? 'active' : ''}`}
          onClick={() => {
            setTab('itinerary');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <CalendarDays size={21} />
          <span>四日行程</span>
        </button>
        <button
          className={`nav-tab ${tab === 'places' ? 'active' : ''}`}
          onClick={() => {
            setTab('places');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <MapIcon size={21} />
          <span>地点图鉴</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${tab === 'photos' ? 'active' : ''}`}
          aria-current={tab === 'photos' ? 'page' : undefined}
          onClick={() => {
            setTab('photos');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Camera size={21} aria-hidden="true" />
          <span>旅拍修图</span>
        </button>
        <button
          className={`nav-tab ${tab === 'tools' ? 'active' : ''}`}
          onClick={() => {
            setTab('tools');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ShieldCheck size={21} />
          <span>离线应急</span>
        </button>
      </nav>

      {/* Slide-up Full Place Detail Magazine Sheet */}
      {activePlace && (
        <PlaceDetailSheet
          place={activePlace}
          liveOverride={live?.placeOverrides?.[activePlace.id]}
          isOnline={isOnline}
          allPlaces={trip.places}
          onSelectPlace={(pid) => setActivePlaceId(pid)}
          onClose={() => setActivePlaceId(null)}
          onToast={showToast}
        />
      )}

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
