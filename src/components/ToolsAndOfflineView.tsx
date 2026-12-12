import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  FileText,
  History,
  Lock,
  Phone,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  LiveUpdatesData,
  PrivateOverlayData,
  PublicTripData,
  UserLocalState,
} from '../types/trip';
import type { OfflineStatusReport } from '../utils/offline';
import { buildAiExportJson, buildAiExportMarkdown } from '../utils/exportAi';
import { copyToClipboard } from '../utils/maps';

interface ToolsAndOfflineViewProps {
  trip: PublicTripData;
  live: LiveUpdatesData | null;
  privateOverlay: PrivateOverlayData | null;
  userState: UserLocalState;
  offlineStatus: OfflineStatusReport;
  isOnline: boolean;
  downloadingProgress: { done: number; total: number } | null;
  onDownloadOffline: () => void;
  onRefreshLive: () => void;
  onImportPrivateOverlay: (data: PrivateOverlayData) => void;
  onClearPrivateOverlay: () => void;
  onSelectPlace: (placeId: string) => void;
  onToast: (msg: string) => void;
}

export const ToolsAndOfflineView: React.FC<ToolsAndOfflineViewProps> = ({
  trip,
  live,
  privateOverlay,
  userState,
  offlineStatus,
  isOnline,
  downloadingProgress,
  onDownloadOffline,
  onRefreshLive,
  onImportPrivateOverlay,
  onClearPrivateOverlay,
  onSelectPlace,
  onToast,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [quickPin, setQuickPin] = useState(privateOverlay?.privateSchedules?.hanChinPetSooBooking?.entryPin || '');
  const [quickBus, setQuickBus] = useState(privateOverlay?.privateSchedules?.returnBusTicket?.ticketNo || '');
  const [quickDriver, setQuickDriver] = useState(privateOverlay?.privateSchedules?.day0Pickup?.driverContact || '');

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PrivateOverlayData;
        if (!parsed || typeof parsed !== 'object') throw new Error('JSON 格式无效');
        onImportPrivateOverlay(parsed);
        setQuickPin(parsed.privateSchedules?.hanChinPetSooBooking?.entryPin || '');
        setQuickBus(parsed.privateSchedules?.returnBusTicket?.ticketNo || '');
        setQuickDriver(parsed.privateSchedules?.day0Pickup?.driverContact || '');
        onToast('已安全导入本机私人信息包（仅存于手机本地，绝不上传）');
      } catch {
        onToast('导入失败：请选择合法的 private-overlay.json 文件');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleSaveQuickPrivate = () => {
    const base: PrivateOverlayData = privateOverlay || {
      schemaVersion: '1.0',
      visibility: 'PRIVATE_LOCAL_ONLY',
      privateSchedules: {},
    };
    const next: PrivateOverlayData = {
      ...base,
      privateSchedules: {
        ...base.privateSchedules,
        day0Pickup: {
          status: quickDriver ? '已记录司机信息' : base.privateSchedules?.day0Pickup?.status || '待确认',
          estimatedTime: base.privateSchedules?.day0Pickup?.estimatedTime || '2026-12-13 22:00+',
          ...base.privateSchedules?.day0Pickup,
          preferredPoint: /One World Hotel|Bandar Utama|万达/i.test(base.privateSchedules?.day0Pickup?.preferredPoint || '')
            ? 'KLIA T2 或雪邦赛场（待确认）'
            : base.privateSchedules?.day0Pickup?.preferredPoint || 'KLIA T2 或雪邦赛场（待确认）',
          driverContact: quickDriver,
        },
        hanChinPetSooBooking: {
          targetSlot: '2026-12-15',
          status: quickPin ? '已录入门禁/确认信息' : '12/15 官网实查已满/闭场',
          ...base.privateSchedules?.hanChinPetSooBooking,
          entryPin: quickPin,
        },
        returnBusTicket: {
          targetDate: '2026-12-16',
          targetDeparture: '08:00 YoYo Express → KLIA2',
          status: quickBus ? '已购票' : '待购票',
          ...base.privateSchedules?.returnBusTicket,
          ticketNo: quickBus,
        },
      },
    };
    onImportPrivateOverlay(next);
    onToast('私人行程备忘已仅保存在本机浏览器');
  };

  const handleDownloadExport = (format: 'json' | 'md') => {
    const text =
      format === 'json'
        ? buildAiExportJson(trip, live, userState, false, null)
        : buildAiExportMarkdown(trip, live, userState);
    const blob = new Blob([text], { type: format === 'json' ? 'application/json;charset=utf-8' : 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = format === 'json' ? 'ipoh-trip-live-sync.json' : 'ipoh-trip-live-sync.md';
    a.click();
    URL.revokeObjectURL(url);
    onToast(`已下载脱敏同步 ${format.toUpperCase()} 文件`);
  };

  const handleCopyExport = async (format: 'json' | 'md') => {
    const text =
      format === 'json'
        ? buildAiExportJson(trip, live, userState, !!privateOverlay, privateOverlay)
        : buildAiExportMarkdown(trip, live, userState);
    const ok = await copyToClipboard(text);
    onToast(ok ? `已复制实时 ${format.toUpperCase()} 到剪贴板` : '复制失败');
  };

  return (
    <div className="section">
      <h1 className="section-title" style={{ fontSize: 22, marginBottom: 14 }}>
        离线缓存、远程同步与应急工具
      </h1>

      {/* 1. Offline Download & Verification Panel */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            {isOnline ? <Wifi size={18} color="var(--status-open)" /> : <WifiOff size={18} color="var(--status-warn)" />}
            离线阅读与图文缓存
          </div>
          <span className={`status-tag ${offlineStatus.cacheReady ? 'open' : 'warn'}`}>
            {offlineStatus.cacheReady
              ? '完整离线图库就绪'
              : offlineStatus.shellReady
              ? '仅基础页已缓存'
              : '建议立即下载'}
          </span>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
          点击下方按钮将完整四日图文、全部 85 张本地实景图与备选方案一次性写入手机离线缓存。断网或飞行模式下可正常打开首页、每日详情与全部照片；仅 Google Maps 外部联网导航与远端刷新需联网。
        </p>

        <div className="kv-grid" style={{ background: 'var(--bg-paper)', marginBottom: 11 }}>
          <div className="kv-row">
            <div className="kv-label">网络状态</div>
            <div className="kv-val">{isOnline ? '在线（可拉取更新与联网导航）' : '离线模式（正在读取本机离线图文）'}</div>
          </div>
          <div className="kv-row">
            <div className="kv-label">已缓存数</div>
            <div className="kv-val tabular">{offlineStatus.cachedCount} 个资源文件</div>
          </div>
          <div className="kv-row">
            <div className="kv-label">校验时间</div>
            <div className="kv-val tabular">{offlineStatus.lastVerifiedAt || '尚未手动校验完整图库缓存'}</div>
          </div>
        </div>

        {downloadingProgress && (
          <div style={{ marginBottom: 10 }}>
            <div className="tabular" style={{ fontSize: 12, marginBottom: 4, color: 'var(--accent-cobalt)', fontWeight: 600 }}>
              正在下载并校验离线图文：{downloadingProgress.done} / {downloadingProgress.total}
            </div>
            <div style={{ height: 7, background: 'var(--bg-warm)', borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.round((downloadingProgress.done / Math.max(1, downloadingProgress.total)) * 100)}%`,
                  background: 'var(--accent-cobalt)',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
          </div>
        )}

        <div className="quick-actions">
          <button
            className="action-btn primary"
            onClick={onDownloadOffline}
            disabled={!!downloadingProgress || !isOnline}
          >
            <Download size={15} /> {downloadingProgress ? '正在缓存…' : '下载全部离线图文'}
          </button>
          <button className="action-btn outline" onClick={onRefreshLive} disabled={!isOnline}>
            <RefreshCw size={15} /> 检查远程更新
          </button>
        </div>

        {offlineStatus.error && (
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--status-danger)' }}>{offlineStatus.error}</div>
        )}

        <div style={{ marginTop: 11, fontSize: 12, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
          <strong>添加到手机桌面：</strong>Android（OPPO 浏览器 / Chrome）点右上菜单 →「添加到主屏幕 / 安装应用」；iPhone Safari 点底部分享图标 →「添加到主屏幕」。如 iOS 离线打开本地 HTML 交互受限，请直接打开附带的零脚本应急静态页。
        </div>
      </div>

      {/* 2. Remote Sync & Cloud Check Status */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <RefreshCw size={17} color="var(--accent-terracotta)" /> 远端同步与云端核查状态
        </div>
        <div className="kv-grid" style={{ background: 'var(--bg-paper)', marginBottom: 8 }}>
          <div className="kv-row">
            <div className="kv-label">当前版本</div>
            <div className="kv-val tabular">v{live?.version || trip.meta.version}</div>
          </div>
          <div className="kv-row">
            <div className="kv-label">最后核查</div>
            <div className="kv-val tabular">{trip.meta.lastVerifiedAt}</div>
          </div>
          <div className="kv-row">
            <div className="kv-label">最新发布</div>
            <div className="kv-val tabular">{live?.updatedAt || trip.meta.publishedAt}</div>
          </div>
          <div className="kv-row">
            <div className="kv-label">更新来源</div>
            <div className="kv-val">{live?.updatedBy || '初始多 Agent 核验版'}</div>
          </div>
          {live?.lastCloudCheck && (
            <div className="kv-row">
              <div className="kv-label">云端巡检</div>
              <div className="kv-val">
                <div style={{ marginBottom: 4 }}>
                  <span
                    className={`status-tag ${
                      live.lastCloudCheck.status === 'ok'
                        ? 'open'
                        : live.lastCloudCheck.status === 'error'
                        ? 'closed'
                        : live.lastCloudCheck.status === 'unverified'
                        ? 'warn'
                        : 'cobalt'
                    }`}
                  >
                    {live.lastCloudCheck.status === 'ok'
                      ? '已核实（有出处）'
                      : live.lastCloudCheck.status === 'unverified'
                      ? '未核实（缺出处）'
                      : live.lastCloudCheck.status === 'error'
                      ? '巡检失败'
                      : '未配置 Key（未启用）'}
                  </span>
                </div>
                <div>{live.lastCloudCheck.summary}</div>
              </div>
            </div>
          )}
        </div>
        <div style={{ fontSize: 12, color: 'var(--ink-muted)', lineHeight: 1.55 }}>
          远程更新通过 GitHub Actions 表单提交（含一键回滚上一版功能），无需家中电脑开机。GitHub Pages 发布通常存在 1–3 分钟缓存生效延迟；任何云端自动发现仅作为提示卡片，绝不会未经您同意修改主线行程。
        </div>
      </div>

      {/* 3. Private Local Overlay (Strictly On-Device, Never Uploaded!) */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Lock size={17} color="var(--accent-cobalt)" /> 本机私人信息包（完全不上传）
          </div>
          <span className={`status-tag ${privateOverlay ? 'open' : 'cobalt'}`}>
            {privateOverlay ? '本机已载入' : '公开脱敏中'}
          </span>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
          公开托管页不含朋友家门牌/坐标、航班订单号或司机电话。您可在此导入本地 <code>private-overlay.json</code>，或直接在手机本机记录购票订单号、接车司机与门禁密码（仅保存在本机 <code>localStorage</code>）。
        </p>

        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleFileImport}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <button className="action-btn cobalt sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> 导入本机 private-overlay.json
          </button>
          {privateOverlay && (
            <button className="action-btn outline sm" onClick={onClearPrivateOverlay}>
              <Trash2 size={14} /> 清除本机私人数据
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            Day 0 夜间司机/车牌/会合备忘（仅存本机）
            <input
              type="text"
              value={quickDriver}
              onChange={(e) => setQuickDriver(e.target.value)}
              placeholder="例：陈师傅 +60 12-xxx / KLIA T2 到达接客区或雪邦确认接车点"
              style={{
                width: '100%',
                marginTop: 4,
                padding: '9px 11px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-paper)',
              }}
            />
          </label>
          <label style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            Day 3 返程大巴/ETS 购票订单号与座位（仅存本机）
            <input
              type="text"
              value={quickBus}
              onChange={(e) => setQuickBus(e.target.value)}
              placeholder="例：YoYo 08:00 12/16 座位 3A 订单 #..."
              style={{
                width: '100%',
                marginTop: 4,
                padding: '9px 11px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-paper)',
              }}
            />
          </label>
          <label style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            博物馆确认码 / 门禁 PIN（如捡漏闲真或预约何人可）
            <input
              type="text"
              value={quickPin}
              onChange={(e) => setQuickPin(e.target.value)}
              placeholder="例：何人可 13:30 预约号 / 闲真 PIN"
              style={{
                width: '100%',
                marginTop: 4,
                padding: '9px 11px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-paper)',
              }}
            />
          </label>
          <button className="action-btn primary sm" onClick={handleSaveQuickPrivate}>
            <CheckCircle2 size={14} /> 保存到本机私人备忘
          </button>
        </div>
      </div>

      {/* 4. AI Sync Export */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
          导出给 ChatGPT / Gemini / Muse 现场重规划
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
          包含当前版本号、实时提醒、你已勾掉的打卡与切换的 Plan B，确保所有 AI 看到的行程与页面 100% 一致。
        </p>
        <div className="quick-actions" style={{ marginBottom: 8 }}>
          <button className="action-btn outline sm" onClick={() => handleCopyExport('md')}>
            <Copy size={14} /> 复制 Markdown
          </button>
          <button className="action-btn outline sm" onClick={() => handleCopyExport('json')}>
            <Copy size={14} /> 复制 JSON
          </button>
        </div>
        <div className="quick-actions">
          <button className="action-btn ghost sm" onClick={() => handleDownloadExport('md')}>
            <FileText size={14} /> 下载 .md 文件
          </button>
          <button className="action-btn ghost sm" onClick={() => handleDownloadExport('json')}>
            <FileJson size={14} /> 下载 .json 文件
          </button>
        </div>
      </div>

      {/* 5. Unverified & Still-Needs-Confirmation Honest List */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <AlertTriangle size={17} color="var(--status-warn)" /> 诚实清单：仍需行前/现场确认（{trip.unverifiedItems.length} 项）
        </div>
        {trip.unverifiedItems.map((u) => (
          <div
            key={u.id}
            style={{
              padding: '10px 0',
              borderBottom: '1px dashed var(--border-stone)',
              fontSize: 13,
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 3 }}>{u.title}</div>
            <div style={{ color: 'var(--ink-secondary)', marginBottom: 3, lineHeight: 1.5 }}>{u.reason}</div>
            <div style={{ color: 'var(--accent-cobalt)', fontSize: 12.5, fontWeight: 500 }}>
              确认方式：{u.howToConfirm}{' '}
              {u.placeId && (
                <button
                  onClick={() => onSelectPlace(u.placeId!)}
                  style={{ textDecoration: 'underline', fontWeight: 700, marginLeft: 4 }}
                >
                  看地点 →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 6. Changelog (Preserving Original Plan & Audit Reasons) */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
          marginBottom: 14,
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <History size={17} color="var(--accent-terracotta)" /> 核查修正日志（保留原计划对比）
        </div>
        {trip.changelog.map((c, i) => (
          <div key={i} style={{ padding: '10px 0', borderBottom: '1px dashed var(--border-stone)', fontSize: 12.5, lineHeight: 1.55 }}>
            <div style={{ color: 'var(--ink-muted)', marginBottom: 3 }}>原计划：{c.originalPlan}</div>
            <div style={{ color: 'var(--ink-primary)', fontWeight: 600, marginBottom: 3 }}>修正后：{c.updatedPlan}</div>
            <div style={{ color: 'var(--ink-secondary)' }}>依据：{c.reason}</div>
          </div>
        ))}
      </div>

      {/* 7. Emergency Contacts */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-stone)',
          borderRadius: 16,
          padding: 15,
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 17, marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          <Shield size={17} color="var(--status-danger)" /> 马来西亚紧急联络电话
        </div>
        {trip.emergencyContacts.map((ec, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '9px 0',
              borderBottom: i < trip.emergencyContacts.length - 1 ? '1px dashed var(--border-stone)' : 'none',
            }}
          >
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{ec.label}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{ec.note}</div>
            </div>
            <a
              href={`tel:${ec.number.replace(/\s+/g, '')}`}
              className="action-btn outline sm tabular"
              style={{ flexShrink: 0 }}
            >
              <Phone size={13} /> {ec.number}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
