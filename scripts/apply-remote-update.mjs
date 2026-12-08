import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const LIVE_PATH = path.join(ROOT, 'data', 'live-updates.json');
const PUB_LIVE_PATH = path.join(ROOT, 'public', 'data', 'live-updates.json');

const action = process.env.UPDATE_ACTION || 'add_alert';
const level = process.env.UPDATE_LEVEL || 'warning';
const title = (process.env.UPDATE_TITLE || '').trim();
const body = (process.env.UPDATE_BODY || '').trim();
const placeId = (process.env.UPDATE_PLACE_ID || '').trim();
const placeStatus = (process.env.UPDATE_PLACE_STATUS || 'unchanged').trim();
const actor = process.env.GITHUB_ACTOR || 'mobile-user';

const live = JSON.parse(fs.readFileSync(LIVE_PATH, 'utf8'));

function mytNow() {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  return `${parts} MYT`;
}

function bumpVersion(ver) {
  const m = String(ver || '2.0.0').match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) return '2.0.1';
  return `${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

const nowStr = mytNow();

if (action === 'rollback_last_update') {
  if (!live.previousSnapshot) {
    console.log('No previousSnapshot available to rollback.');
    process.exit(0);
  }
  const snap = live.previousSnapshot;
  live.version = snap.version;
  live.updatedAt = `${nowStr} (回滚至 ${snap.version})`;
  live.updatedBy = `${actor} via Rollback`;
  live.alerts = snap.alerts || [];
  live.placeOverrides = snap.placeOverrides || {};
  delete live.previousSnapshot;
  console.log(`Rolled back live-updates.json to snapshot v${snap.version}`);
} else {
  // Save snapshot for 1-click rollback before applying change
  live.previousSnapshot = {
    version: live.version,
    updatedAt: live.updatedAt,
    alerts: JSON.parse(JSON.stringify(live.alerts || [])),
    placeOverrides: JSON.parse(JSON.stringify(live.placeOverrides || {})),
  };

  if (action === 'add_alert') {
    if (!title) {
      throw new Error('UPDATE_TITLE is required for add_alert');
    }
    const newAlert = {
      id: `alert-${Date.now()}`,
      level: ['info', 'warning', 'critical'].includes(level) ? level : 'warning',
      title,
      body: body || title,
      placeId: placeId || undefined,
      createdAt: nowStr,
      source: 'github_action',
    };
    live.alerts = [newAlert, ...(live.alerts || [])].slice(0, 12);
    console.log(`Added alert: ${title}`);
  } else if (action === 'set_place_status') {
    if (!placeId) {
      throw new Error('UPDATE_PLACE_ID is required for set_place_status');
    }
    if (placeStatus === 'unchanged') {
      delete live.placeOverrides[placeId];
      console.log(`Cleared status override for ${placeId}`);
    } else {
      live.placeOverrides = live.placeOverrides || {};
      live.placeOverrides[placeId] = {
        status: placeStatus,
        note: body || title || `手机端手动更新状态为 ${placeStatus}`,
        updatedAt: nowStr,
      };
      if (title) {
        live.alerts = [
          {
            id: `alert-${Date.now()}`,
            level: placeStatus === 'closed' ? 'critical' : 'warning',
            title,
            body: body || `地点 ${placeId} 状态已更新为 ${placeStatus}`,
            placeId,
            createdAt: nowStr,
            source: 'github_action',
          },
          ...(live.alerts || []),
        ].slice(0, 12);
      }
      console.log(`Updated place override ${placeId} -> ${placeStatus}`);
    }
  } else if (action === 'clear_alerts') {
    live.alerts = (live.alerts || []).filter((a) => a.source !== 'github_action');
    console.log('Cleared manual github_action alerts');
  } else {
    throw new Error(`Unsupported action: ${action}`);
  }

  live.version = bumpVersion(live.version);
  live.updatedAt = nowStr;
  live.updatedBy = `${actor} via Mobile Workflow`;
}

const jsonStr = JSON.stringify(live, null, 2) + '\n';
fs.writeFileSync(LIVE_PATH, jsonStr, 'utf8');
fs.mkdirSync(path.dirname(PUB_LIVE_PATH), { recursive: true });
fs.writeFileSync(PUB_LIVE_PATH, jsonStr, 'utf8');
console.log(`Saved live-updates.json v${live.version} at ${live.updatedAt}`);
