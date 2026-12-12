import fs from 'node:fs';
import path from 'node:path';
import { DAY0_EDITORIAL } from './data/editorial-day0.mjs';
import { DAY1_EDITORIAL } from './data/editorial-day1.mjs';
import { DAY2_DAY3_EDITORIAL } from './data/editorial-day2-day3.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const a1 = readJson('research/agent1-kl-day0.json');
const a2 = readJson('research/agent2-ipoh-day1.json');
const a3 = readJson('research/agent3-ipoh-day2.json');
const a4 = readJson('research/agent4-transport.json');
const audit = readJson('research/agent4-cross-audit.json');
const media = readJson('research/agent5-media-manifest.json');

// Map raw research entries by placeId for evidence, addresses, googleMapsQuery, conflicts, phone, officialUrl
const rawById = {};
for (const p of [...a1.places, ...a2.places, ...a3.places]) {
  rawById[p.id] = p;
}
// Map Agent 4 topics
if (a4.topics) {
  for (const [k, v] of Object.entries(a4.topics)) {
    rawById[k] = v;
  }
}

function sanitizePublicText(str) {
  if (!str || typeof str !== 'string') return str;
  let out = str
    .replace(/\bAK\d{3}\b/g, '亚航国际航班')
    .replace(/Jalan Lapangan(?!\s+Siber)/gi, 'South Ipoh');
  // Dynamically scrub any exact private values from local private_local/private-overlay.json (never hardcoded in public script!)
  const privFile = path.join(ROOT, 'private_local', 'private-overlay.json');
  if (fs.existsSync(privFile)) {
    const priv = JSON.parse(fs.readFileSync(privFile, 'utf8'));
    const tokens = [
      priv.accommodation?.address,
      String(priv.accommodation?.lat || ''),
      String(priv.accommodation?.lng || ''),
      priv.flights?.outbound?.flightNo,
      priv.flights?.return?.flightNo,
    ].filter((t) => t && t.length >= 4);
    for (const tok of tokens) {
      out = out.split(tok).join('[REDACTED_PRIVATE]');
    }
  }
  return out;
}

// Group verified photos by placeId
const photosByPlace = {};
for (const ph of media.photos) {
  let targetId = ph.placeId;
  let caption = sanitizePublicText(ph.captionZh);
  // Editorial QC fix: caramel custard is Thean Chun's signature, not Loke Wooi Kee's; clarify accurately!
  if (ph.file === 'images/lok-wee-kei-02.jpg') {
    caption = '旧街场经典甜点参考（天津茶室招牌焦糖炖蛋；乐会居主力为鸡丝河粉与曼煎糕）';
  }
  const asset = {
    src: `./${ph.file}`,
    caption,
    role: ph.role,
    author: ph.author || 'Wikimedia Commons Contributor',
    license: ph.license || 'CC BY-SA',
    sourceUrl: ph.sourceUrl,
    sourceDate: ph.sourceDate || '',
    isHistoric: Boolean(ph.isHistoric),
  };
  if (!photosByPlace[targetId]) photosByPlace[targetId] = [];
  photosByPlace[targetId].push(asset);
}

// Helper to normalize evidence entries from agents
function extractEvidence(id) {
  const raw = rawById[id];
  const out = [];
  if (raw && Array.isArray(raw.evidence)) {
    for (const e of raw.evidence) {
      if (!e || !e.url) continue;
      const confMap = {
        high: 'verified_30d',
        verified_30d: 'verified_30d',
        verified_90d: 'verified_90d',
        official: 'official_active',
        official_active: 'official_active',
        medium: 'verified_90d',
        low: 'needs_confirmation',
        conflict: 'conflict',
        needs_confirmation: 'needs_confirmation',
      };
      const stMap = {
        official: 'official',
        booking: 'booking_portal',
        booking_portal: 'booking_portal',
        news: 'news',
        maps: 'maps_review',
        maps_review: 'maps_review',
        google_maps: 'maps_review',
        review: 'maps_review',
        community: 'community',
        social: 'community',
        museum: 'museum',
        blog: 'guide',
        guide: 'guide',
      };
      const rawConf = String(e.confidence || '').toLowerCase();
      let conf = confMap[rawConf] || 'verified_90d';
      if (e.publishedDate && e.publishedDate >= '2026-11-09') conf = 'verified_30d';
      else if (e.publishedDate && e.publishedDate >= '2026-09-10') conf = 'verified_90d';
      out.push({
        fact: e.fact || '',
        url: e.url,
        sourceType: stMap[String(e.sourceType || '').toLowerCase()] || 'guide',
        publishedDate: e.publishedDate || '',
        queriedDate: e.queriedDate || '2026-12-09',
        confidence: conf,
      });
    }
  }
  // Extract sources from Agent 4 topics if nested
  if (raw && !Array.isArray(raw.evidence) && typeof raw === 'object') {
    const collectUrls = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (Array.isArray(obj)) {
        for (const item of obj) collectUrls(item);
        return;
      }
      if (obj.url && typeof obj.url === 'string') {
        out.push({
          fact: obj.fact || obj.title || obj.note || raw.name || id,
          url: obj.url,
          sourceType: 'official',
          publishedDate: obj.publishedDate || '',
          queriedDate: obj.queriedDate || '2026-12-09',
          confidence: obj.publishedDate && obj.publishedDate >= '2026-11-09' ? 'verified_30d' : 'official_active',
        });
      }
      for (const v of Object.values(obj)) {
        if (v && typeof v === 'object') collectUrls(v);
      }
    };
    collectUrls(raw);
  }
  // Inject live browser 2026-12-09 citations for key verified places!
  const liveBrowserAdditions = {
    'han-chin-pet-soo': [
      {
        fact: '【2026-12-09 内置浏览器直查官网预约日历】2026-12-15（周二）11:00 FULL（已满），14:00 CLOSED（关闭），15:30 CLOSED（关闭）；预约需带确认邮件与入门密码 PIN。',
        url: 'https://www.ipohworld.org/booking/',
        sourceType: 'booking_portal',
        publishedDate: '2026-12-09',
        queriedDate: '2026-12-09',
        confidence: 'official_active',
      },
    ],
    'tasik-cermin': [
      {
        fact: '【2026-12-09 内置浏览器直查官网票务页】非大马公民成人：TC1入园 RM 15、TC1入园+游船 RM 42、TC2游船 RM 30；入园 09:00–17:45、游船 09:00–17:30；旺季网售暂停、现场购票。',
        url: 'https://tasikcermin.com/eticket/',
        sourceType: 'official',
        publishedDate: '2026-12-09',
        queriedDate: '2026-12-09',
        confidence: 'official_active',
      },
    ],
    'bus-ipoh-klia2': [
      {
        fact: '【2026-12-09 内置浏览器直查 BusOnlineTicket 12/16 实况】YoYo Express 08:00 直达 KLIA2 票价 RM 55 仅余 8 座；同页 08:30 Aerobus 与 08:00 Plusliner 终到 KL Sentral 而非 KLIA2！YoYo 须发车前 >=45 分钟柜台换登车牌。',
        url: 'https://www.busonlineticket.com/booking/ipoh-to-klia2-bus-tickets',
        sourceType: 'booking_portal',
        publishedDate: '2026-12-09',
        queriedDate: '2026-12-09',
        confidence: 'official_active',
      },
    ],
    'mdac-entry': [
      {
        fact: '【2026-12-09 内置浏览器直查移民局官网】MDAC 须于抵达前 3 天内免费提交；64 国（含中国）持有效电子护照填妥 MDAC 可走入境及出境 Autogate 自助闸门。',
        url: 'https://imigresen-online.imi.gov.my/mdac/main',
        sourceType: 'official',
        publishedDate: '2026-12-09',
        queriedDate: '2026-12-09',
        confidence: 'official_active',
      },
    ],
    'airasia-t2-rules': [
      {
        fact: '【2026-12-09 内置浏览器直查亚航官方支持页】KLIA T2 国际航班值机与自助托运起飞前 3h 开放、1h 硬关闭；登机口起飞前 20 分钟关闭。',
        url: 'https://support.airasia.com/s/article/self-baggage-drop-and-check-in-counter?language=en_GB',
        sourceType: 'official',
        publishedDate: '2025-08-27',
        queriedDate: '2026-12-09',
        confidence: 'official_active',
      },
    ],
    'qing-xin-ling': [
      {
        fact: '【2026-12-09 浏览器核查 Citizens Journal / The Star 报道】清心岭已于 2026-10-28 正式重开（加装护坡网与 AI 监测），周日及公假固定休园；极乐洞亦于 10 月安全升级重开。',
        url: 'https://cj.my/160835/kek-look-tong-and-qing-xin-ling-reopen-at-gunung-rapat/',
        sourceType: 'news',
        publishedDate: '2026-11-15',
        queriedDate: '2026-12-09',
        confidence: 'verified_30d',
      },
    ],
  };
  if (liveBrowserAdditions[id]) {
    out.unshift(...liveBrowserAdditions[id]);
  }
  // Deduplicate by URL + fact prefix
  const seen = new Set();
  return out.filter((e) => {
    const key = `${e.url}|${e.fact.slice(0, 40)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 8);
}

// Known official URLs, phone numbers, public addresses, and Google Maps queries
const STATIC_META = {
  'klia-t2': {
    address: 'KLIA Terminal 2 (klia2), 64000 Sepang, Selangor, Malaysia',
    googleMapsQuery: 'KLIA Terminal 2 klia2 Gateway Sepang',
    officialUrl: 'https://www.klia2.info/',
    dayIds: ['day0', 'day3'],
    isMainline: true,
  },
  'klia-bus-klsentral': {
    address: 'Level 1 Transportation Hub, Gateway@klia2 → KL Sentral Lower Ground',
    googleMapsQuery: 'KLIA2 Transportation Hub Gateway@klia2',
    officialUrl: 'https://www.ttklia.com/',
    dayIds: ['day0'],
    isMainline: true,
  },
  'klia-ekspres': {
    address: 'KLIA2 Platform A (Gateway@klia2 Level 2) → KL Sentral ERL Departure Hall',
    googleMapsQuery: 'KLIA Ekspres Station klia2',
    officialUrl: 'https://www.kliaekspres.com/',
    dayIds: ['day0', 'day3'],
    isMainline: false,
  },
  'kl-sentral-luggage': {
    address: 'Dr. Locker @ KL Sentral Level 1 (MRT Walkway) & Level 2 (ETS Hall), 50470 Kuala Lumpur',
    googleMapsQuery: 'Dr. Locker KL Sentral Kuala Lumpur',
    phone: '+60 10-270 0757',
    dayIds: ['day0'],
    isMainline: true,
  },
  'pasar-seni-area': {
    address: 'Jalan Hang Kasturi, City Centre, 50050 Kuala Lumpur, Malaysia',
    googleMapsQuery: 'Central Market Pasar Seni Kuala Lumpur',
    officialUrl: 'https://www.centralmarket.com.my/',
    dayIds: ['day0'],
    isMainline: true,
  },
  'petaling-street': {
    address: 'Jalan Petaling, City Centre, 50000 Kuala Lumpur, Malaysia',
    googleMapsQuery: 'Petaling Street Market Kuala Lumpur',
    dayIds: ['day0'],
    isMainline: true,
  },
  'kwai-chai-hong': {
    address: 'Lorong Panggung, City Centre, 50000 Kuala Lumpur, Malaysia',
    googleMapsQuery: 'Kwai Chai Hong Kuala Lumpur',
    officialUrl: 'https://www.kwaichaihong.com/',
    dayIds: ['day0'],
    isMainline: true,
  },
  'ho-kow-hainam': {
    address: '1, Jalan Balai Polis, City Centre, 50000 Kuala Lumpur, Malaysia',
    googleMapsQuery: 'Ho Kow Hainam Kopitiam 1 Jalan Balai Polis Kuala Lumpur',
    dayIds: ['day0'],
    isMainline: true,
  },
  'lai-foong-lala': {
    address: '旗舰店 99, Jalan Sultan, 50000 Kuala Lumpur（老档口 138 Jalan Tun H S Lee）',
    googleMapsQuery: 'Lai Foong Lala Noodles 99 Jalan Sultan Kuala Lumpur',
    dayIds: ['day0'],
    isMainline: true,
  },
  'bukit-bintang-trx': {
    address: 'Lot 10 (50 Jalan Sultan Ismail) / The Exchange TRX (Persiaran TRX, 55188 Kuala Lumpur)',
    googleMapsQuery: 'The Exchange TRX Kuala Lumpur',
    officialUrl: 'https://www.theexchange.my/',
    dayIds: ['day0'],
    isMainline: true,
  },
  'kl-dayuse-rest': {
    address: 'Travelodge KL City Centre, 7 Jalan Hang Kasturi, 50050 Kuala Lumpur (Pasar Seni 步行 2 分钟)',
    googleMapsQuery: 'Travelodge Kuala Lumpur City Centre',
    officialUrl: 'https://www.flow.space/',
    dayIds: ['day0'],
    isMainline: false,
  },
  'capsule-transit-t2': {
    address: 'Lot L1-1, 2 & 3, Level 1, Gateway@klia2 (Landside), 64000 Sepang, Selangor',
    googleMapsQuery: 'CapsuleTransit Landside Gateway@klia2',
    officialUrl: 'https://capsuletransit.com/',
    dayIds: ['day0'],
    isMainline: false,
  },
  'breakfast-near-home': {
    address: '昆仑喇叭 / 松俊花园周边：Yee Lok Kopitiam 怡乐茶铺（镜湖对面） / 迴味茶餐室',
    googleMapsQuery: 'Yee Lok Kopitiam Gunung Rapat Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'tasik-cermin': {
    address: 'Persiaran Pinggir Rapat 5a, Gunung Rapat, Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Tasik Cermin Ipoh Mirror Lake',
    phone: '+60 5-312 0016',
    officialUrl: 'https://tasikcermin.com/eticket/',
    dayIds: ['day1'],
    isMainline: true,
  },
  'kek-lok-tong': {
    address: 'Persiaran Sepakat 3, TMN Endah Jaya, Gunung Rapat, Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Kek Lok Tong Cave Temple Zen Gardens Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'sam-poh-tong': {
    address: 'Kampung Gunung Rapat, Ipoh, Perak, Malaysia（距镜湖入口约 500 米）',
    googleMapsQuery: 'Sam Poh Tong Temple Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'qing-xin-ling': {
    address: 'Gunung Rapat, Ipoh（2026-10-28 重开！新入园路：Jalan Raja Musa Mahadi → Jalan Usaha → Jalan Tenaga）',
    googleMapsQuery: 'Qing Xin Ling Leisure & Cultural Village Ipoh',
    phone: '+60 5-312 4140',
    dayIds: ['day1'],
    isMainline: false,
  },
  'chang-jiang-kin-loong': {
    address: 'Kin Loong Valley, Tasik Cermin Eco Park, Gunung Rapat, Ipoh, Perak',
    googleMapsQuery: 'Chang Jiang White Coffee Kin Loong Valley Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'chang-jiang-people-park': {
    address: 'CJ12 People\'s Park (Jalan Sultan Yussof) / 旗舰老洋房 7 Jalan Windsor, 30250 Ipoh',
    googleMapsQuery: 'Chang Jiang White Coffee 7 Jalan Windsor Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'lok-wee-kei': {
    address: '26, Jalan Mustapha Al-Bakri, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Kedai Kopi Loke Wooi Kee 26 Jalan Mustapha Al-Bakri Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'fai-kee-fish-head': {
    address: '体育馆食阁 Stall #43 Medan Selera Stadium / 市区冷气店 Restoran Hui Ji, 28 Jalan Seenivasagam, 30450 Ipoh',
    googleMapsQuery: 'Fai Kee Fish Head Noodles Medan Selera Stadium Ipoh',
    phone: '+60 16-838 9558',
    dayIds: ['day1', 'day2'],
    isMainline: true,
  },
  'sin-eng-heong': {
    address: '64, Jalan Mustapha Al-Bakri, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Kedai Biskut Sin Eng Heong Ipoh',
    phone: '+60 5-243 9659',
    dayIds: ['day1'],
    isMainline: true,
  },
  'funny-mountain-taufufah': {
    address: '50, Jalan Mustapha Al-Bakri, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Funny Mountain Soya Bean Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'concubine-lane': {
    address: 'Lorong Panglima, 30000 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Concubine Lane Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'nam-heong-old-town': {
    address: '2, Jalan Bandar Timah, 30000 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Kedai Makanan Nam Heong 2 Jalan Bandar Timah Ipoh',
    phone: '+60 12-588 8766',
    dayIds: ['day1'],
    isMainline: true,
  },
  'august-healing': {
    address: 'First Floor (18A), 18 Jalan Theatre, Taman Jubilee, 30300 Ipoh, Perak',
    googleMapsQuery: 'August Healing 18 Jalan Theatre Ipoh',
    phone: '+60 11-5122 3940',
    dayIds: ['day1'],
    isMainline: true,
  },
  'aun-kheng-lim': {
    address: '24, Jalan Theatre, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Aun Kheng Lim Salted Chicken Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'stadium-yoon-kee': {
    address: 'Stall #23, Medan Selera Stadium, Jalan Kompleks Sukan, 31400 Ipoh, Perak',
    googleMapsQuery: 'Stadium Yoon Kee Bean Sprout Chicken Ipoh',
    dayIds: ['day1'],
    isMainline: true,
  },
  'sin-kar-seng': {
    address: '223, Jalan Bercham, Taman Desa Kenchana, 31400 Ipoh（行前请朋友确认地图定位！）',
    googleMapsQuery: 'Restoran New Kah Seng 223 Jalan Bercham Ipoh',
    dayIds: ['day1', 'day2'],
    isMainline: true,
  },
  'paloh-101': {
    address: '189, Jalan Sultan Iskandar, Taman Jubilee, 30000 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'PALO 101 Ipoh 189 Jalan Sultan Iskandar',
    dayIds: ['day1'],
    isMainline: false,
  },
  'tong-sui-kai': {
    address: 'Jalan Sultan Ekram, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Tong Sui Kai Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'yuen-wah-snow-beer': {
    address: '7, Jalan Bijeh Timah, 30000 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Kafe Yoon Wah Snow Beer 7 Jalan Bijeh Timah Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'cu-mart-ipoh': {
    address: '189-B, Jalan Sultan Iskandar (PALO 101 内), 30000 Ipoh（Greentown 与 Bercham 已停业！）',
    googleMapsQuery: 'CU Palo 101 Ipoh',
    dayIds: ['day1'],
    isMainline: false,
  },
  'xi-yang-cha-pu': {
    address: '7, Selasar Rokam 11, Taman Ipoh Jaya, Ipoh, Perak（南郊近处）',
    googleMapsQuery: 'XI YANG KOPITIAM Taman Ipoh Jaya Ipoh',
    phone: '+60 12-520 1668',
    dayIds: ['day2'],
    isMainline: true,
  },
  'ming-court-dim-sum': {
    address: '32, 34 & 36, Jalan Leong Sin Nam, Kampung Jawa, 30300 Ipoh, Perak',
    googleMapsQuery: 'Restoran Ming Court Hong Kong Dim Sum Ipoh',
    dayIds: ['day2'],
    isMainline: true,
  },
  'ming-yue-peanut-candy': {
    address: '50, Jalan Peh Kee Koh, Taman Kampar, 31650 Ipoh, Perak（兵如港旁）',
    googleMapsQuery: 'Ming Yue Confectionery 50 Jalan Peh Kee Koh Ipoh',
    phone: '+60 5-255 4128',
    dayIds: ['day2'],
    isMainline: true,
  },
  'han-chin-pet-soo': {
    address: '3, Jalan Bijeh Timah, 30000 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Han Chin Pet Soo 3 Jalan Bijeh Timah Ipoh',
    officialUrl: 'https://www.ipohworld.org/reservation/',
    dayIds: ['day2'],
    isMainline: true,
  },
  'ho-yan-hor-museum': {
    address: '1, Jalan Bijeh Timah, 30000 Ipoh, Perak, Malaysia（紧邻闲真别墅 10 米）',
    googleMapsQuery: 'Ho Yan Hor Museum 1 Jalan Bijeh Timah Ipoh',
    officialUrl: 'https://www.picktime.com/hyhm',
    dayIds: ['day2'],
    isMainline: true,
  },
  'go-chin-pomelo': {
    address: 'Lot 158258A, Jalan Ampang, Tambun, 31400 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Go Chin Pomelo Nature Park Tambun Ipoh',
    dayIds: ['day2'],
    isMainline: true,
  },
  'onn-kee-chicken': {
    address: '51, Jalan Yau Tet Shin, Taman Jubilee, 30300 Ipoh, Perak, Malaysia',
    googleMapsQuery: 'Restoran Onn Kee Tauge Ayam Ipoh',
    dayIds: ['day2'],
    isMainline: false,
  },
  'kellies-castle': {
    address: 'Chalet Impian, 31000 Batu Gajah, Perak, Malaysia',
    googleMapsQuery: "Kellie's Castle Batu Gajah Perak",
    officialUrl: 'https://kelliesfisb.com.my/ticket/kellies-castle',
    dayIds: ['day2'],
    isMainline: false,
  },
  'terminal-meru-raya': {
    address: 'No. 1, Persiaran Meru Raya 5, Bandar Meru Raya, 30020 Ipoh, Perak（切勿去 Medan Kidd！）',
    googleMapsQuery: 'Terminal Meru Raya Ipoh Amanjaya',
    officialUrl: 'https://www.terminalmeruraya.my/',
    dayIds: ['day3'],
    isMainline: true,
  },
  'bus-ipoh-klia2': {
    address: 'Terminal Meru Raya (Amanjaya) → KLIA T1 → KLIA T2 (klia2 Level 1 Transportation Hub)',
    googleMapsQuery: 'Terminal Meru Raya Ipoh',
    officialUrl: 'https://www.busonlineticket.com/booking/ipoh-to-klia2-bus-tickets',
    dayIds: ['day3'],
    isMainline: true,
  },
  'ets-ipoh-klsentral': {
    address: 'Ipoh Railway Station, Jalan Panglima Bukit Gantang Wahab, 30000 Ipoh → KL Sentral',
    googleMapsQuery: 'Ipoh Railway Station KTM',
    officialUrl: 'https://online.ktmb.com.my/',
    dayIds: ['day3'],
    isMainline: false,
  },
  'mdac-entry': {
    address: '马来西亚移民局官网在线申报（抵达前 3 天内：12/11–12/13）',
    googleMapsQuery: 'KLIA Terminal 2 Immigration',
    officialUrl: 'https://imigresen-online.imi.gov.my/mdac/main',
    dayIds: ['day0'],
    isMainline: true,
  },
  'airasia-t2-rules': {
    address: 'Level 3 International Departure Hall, KLIA Terminal 2 (klia2), 64000 Sepang',
    googleMapsQuery: 'KLIA Terminal 2 Departure Hall Level 3',
    officialUrl: 'https://support.airasia.com/s/article/self-baggage-drop-and-check-in-counter?language=en_GB',
    dayIds: ['day3'],
    isMainline: true,
  },
};

const ALL_EDITORIAL = {
  ...DAY0_EDITORIAL,
  ...DAY1_EDITORIAL,
  ...DAY2_DAY3_EDITORIAL,
};

const places = {};
const targetDayLabels = {
  day0: '12/13（周日）',
  day1: '12/14（周一）',
  day2: '12/15（周二）',
  day3: '12/16（周三）',
};

for (const [id, ed] of Object.entries(ALL_EDITORIAL)) {
  const meta = STATIC_META[id];
  const raw = rawById[id];
  const evidence = extractEvidence(id);
  const conflictList = [];
  // Keep only clean Chinese conflict notes (avoid leaking raw English audit dumps into Chinese travel UI!)
  const zhConflictMap = {
    'han-chin-pet-soo': '【交叉审计裁决】Google 地图静态信息虽写周二 14:00 有导览，但 2026-12-09 实时核查官方预约系统 ipohworld.org/booking/ 显示 12/15 当天 11:00 已满（FULL）、14:00 与 15:30 关闭（CLOSED），已按官网实时结果调线。',
    'tasik-cermin': '【交叉审计裁决】旧攻略多写外籍 RM 12 / 本地 RM 7，2026-12-09 官网实查已上调为外籍成人入园 RM 15 / 含 TC1 游船 RM 42 / TC2 游船 RM 30，请按最新票价预算。',
    'bus-ipoh-klia2': '【交叉审计裁决】BusOnlineTicket 同页搜索结果混杂终到 KL Sentral 的 08:30 Aerobus 与 08:00 Plusliner，下单务必核对终点为 KLIA2（YoYo 08:00 仅余 8 座、RM 55）。',
    'fai-kee-fish-head': '【待现场核实冲突】体育馆 43 号档在 Google 地图显示周四公休，但部分本地华文食评称周一公休；已规避周一风险并安排至双方均确认营业的周二午餐。',
    'qing-xin-ling': '【交叉审计裁决】旧地图缓存仍显示停业中，但《The Star》（2026-11-09）已确认 2026-10-28 正式重开（周日及公假休），且旧翡翠园入口已封，须走新路入园。',
    'ming-yue-peanut-candy': '【交叉审计裁决】多源确认周一与周二均营业（09:30–18:30）且只收现金；每人限购 1kg 告示与 2kg 游记反馈并存，按 1kg 保底、备足 2kg 现金最稳。',
    'nam-heong-old-town': '【交叉审计裁决】旧街场南香 16:30 闭店（非 17:30），且常驻为传统海南加央吐司，未见翠绿斑斓加央实证。',
    'klia-bus-klsentral': '【交叉审计裁决】旧游记写 RM 10–13，2026-12 官网与实评已统一调价至 RM 16。',
    'kl-sentral-luggage': '【交叉审计裁决】大柜价格随新旧机台在 RM 50–55 间浮动，默认按“只能存一次、取一次”设计，切勿中途反复开柜。',
    'lai-foong-lala': '【交叉审计裁决】老档口在 138 Jalan Tun H S Lee（17:00 闭），米其林必比登空调旗舰店在 99 Jalan Sultan（22:00 闭），优先导航 99 号。',
    'kellies-castle': '【交叉审计裁决】2026 官网外籍成人票已调至 RM 19（非旧攻略 RM 10/16）；周二并无常规灵异夜游导览团。',
  };
  if (zhConflictMap[id]) {
    conflictList.push(zhConflictMap[id]);
  }

  let verStatus = 'verified_90d';
  if (ed.targetDayStatus === 'closed') verStatus = 'closed';
  else if (ed.targetDayStatus === 'needs_confirmation') verStatus = 'needs_confirmation';
  else if (id === 'fai-kee-fish-head') verStatus = 'conflict';
  else if (evidence.some((e) => e.confidence === 'official_active')) verStatus = 'official_active';
  else if (evidence.some((e) => e.confidence === 'verified_30d')) verStatus = 'verified_30d';

  const primaryDay = meta.dayIds[0];

  places[id] = {
    id,
    nameZh: ed.nameZh,
    nameLocal: ed.nameLocal,
    category: ed.category,
    dayIds: meta.dayIds,
    area: ed.area,
    address: meta.address,
    googleMapsQuery: meta.googleMapsQuery,
    phone: meta.phone || undefined,
    officialUrl: meta.officialUrl || undefined,
    hours: ed.hours,
    targetDayLabel: targetDayLabels[primaryDay] || '行前/全程',
    targetDayStatus: ed.targetDayStatus,
    statusNote: ed.statusNote,
    priceRange: ed.priceRange,
    durationHint: ed.durationHint,
    verdict: ed.verdict,
    summary: ed.summary,
    story: ed.story,
    trivia: ed.trivia || [],
    highlights: ed.highlights || [],
    orderingTips: ed.orderingTips || [],
    practicalTips: ed.practicalTips || [],
    pros: ed.pros || [],
    cons: ed.cons || [],
    risks: ed.risks || [],
    conflicts: conflictList.slice(0, 3),
    photos: photosByPlace[id] || [],
    evidence,
    verificationStatus: verStatus,
    lastVerified: '2026-12-09',
    isMainline: meta.isMainline,
  };
}

// Late-arrival-day stops used by the current airport transfer plan.
Object.assign(places, {
  "kl-sentral-airport-bus": {
    "category": "transport",
    "dayIds": [
      "day0"
    ],
    "targetDayLabel": "12/13（周日）",
    "targetDayStatus": "conditional",
    "verificationStatus": "needs_confirmation",
    "lastVerified": "2026-12-09",
    "isMainline": true,
    "trivia": [],
    "highlights": [],
    "orderingTips": [],
    "practicalTips": [
      "去程与回程不同方向；看 KL Sentral → KLIA 班次，确认停 T2。",
      "若大巴延误明显，先联系朋友；快线仅为应急选择。"
    ],
    "pros": [],
    "cons": [],
    "risks": [],
    "conflicts": [],
    "photos": [],
    "evidence": [
      {
        "fact": "Aerobus 运营商时刻表提供 KL Sentral 与 KLIA 双向查询；具体 12/13 返程班次、余位需另核。",
        "url": "https://www.aerobus.com.my/bus-schedules",
        "sourceType": "official",
        "publishedDate": "",
        "queriedDate": "2026-12-09",
        "confidence": "official_active"
      }
    ],
    "id": "kl-sentral-airport-bus",
    "nameZh": "KL Sentral → KLIA T2 回机场大巴",
    "nameLocal": "KL Sentral Airport Bus (Aerobus / SkyBus)",
    "area": "KL Sentral 底层巴士区",
    "address": "KL Sentral Lower Ground Bus Terminal, Kuala Lumpur, Malaysia",
    "googleMapsQuery": "KL Sentral Airport Bus Terminal",
    "officialUrl": "https://www.aerobus.com.my/bus-schedules",
    "hours": "按当日运营商售票时刻；目标 19:30–20:00 左右发车，不依赖末班",
    "statusNote": "回程具体班次及余位待当日查询，目标直达 KLIA T2。",
    "priceRange": "约 RM16 单程，实际以当日售票界面为准",
    "durationHint": "车程约 60–90 分钟，另留候车和塞车缓冲",
    "verdict": "先离开市区，争取 19:30–20:00 左右乘车，不要为了省时间赌末班。",
    "summary": "先核对运营商日期、方向与终点 T2，尽早购买当晚目标车票。",
    "story": "若要提前抵达赛车场，建议 19:00–19:30 结束晚餐/离开逛街区，尽量赶上 19:30 左右的班次，20:00 仅是计划目标而非已核实班次。到机场还要取包、候车/打车，周日晚高峰和赛事交通可能拖慢。"
  },
  "klia-t2-luggage": {
    "category": "transport",
    "dayIds": [
      "day0"
    ],
    "targetDayLabel": "12/13（周日）",
    "targetDayStatus": "open",
    "verificationStatus": "official_active",
    "lastVerified": "2026-12-09",
    "isMainline": true,
    "trivia": [],
    "highlights": [],
    "orderingTips": [],
    "practicalTips": [
      "保管凭证，确认取件方式；若无法寄存，随身携带或用可提前确认的替代寄存。"
    ],
    "pros": [],
    "cons": [],
    "risks": [],
    "conflicts": [],
    "photos": [],
    "evidence": [
      {
        "fact": "Gateway@klia2 官方商户目录：L1-08 提供短期寄存，24 小时营业。",
        "url": "https://www.gatewayklia2.com.my/directory/store.aspx?c=7&f=1&tid=12365",
        "sourceType": "official",
        "publishedDate": "",
        "queriedDate": "2026-12-09",
        "confidence": "official_active"
      }
    ],
    "id": "klia-t2-luggage",
    "nameZh": "KLIA T2 行李寄存｜Baggage Solutions",
    "nameLocal": "Baggage Solutions, Gateway@klia2 L1-08",
    "area": "KLIA T2 Gateway L1",
    "address": "Lot L1-08, Gateway@klia2, KLIA Terminal 2, Sepang, Malaysia",
    "googleMapsQuery": "Baggage Solutions Gateway klia2 Level 1",
    "officialUrl": "https://www.gatewayklia2.com.my/directory/store.aspx?c=7&f=1&tid=12365",
    "hours": "商场官网列为 24 小时；到店确认当天收取与取回规则",
    "statusNote": "官网列出短期寄存和 24 小时工作人员；未预约，现场确认尺寸与价格。",
    "priceRange": "按件/24小时计价，以柜台现价为准",
    "durationHint": "预留 15–30 分钟寄存或取回",
    "verdict": "既然晚上折返机场，早上把箱子存 T2，白天轻装进城最省拖箱麻烦。",
    "summary": "优先 Level 1 L1-08，与机场大巴交通枢纽同层。另有 Level 2 L2-136A。",
    "story": "早上寄存时确认取件凭证、晚上取包时段与价格。护照、手机、现金、充电宝等随身，不存柜。晚上先领回箱子再去赛车场，避免散场后还得折返。"
  },
  "sepang-circuit": {
    "category": "transport",
    "dayIds": [
      "day0"
    ],
    "targetDayLabel": "12/13（周日）",
    "targetDayStatus": "conditional",
    "verificationStatus": "needs_confirmation",
    "lastVerified": "2026-12-09",
    "isMainline": true,
    "trivia": [],
    "highlights": [
      "提前半小时至一小时到约定公共点（视实际散场调整）",
      "免费赛事接驳仅在当日确认后采用，否则 Grab",
      "行李先取回，保留机场公共候车备选"
    ],
    "orderingTips": [],
    "practicalTips": [
      "Ask: Is there a shuttle from KLIA Terminal 2 to Sepang International Circuit tonight? Which bay, last departure, and do I need a race ticket?",
      "到场前确认朋友停车区、出口和可进出公共接车点，手机保持电量。",
      "赛事接驳≠机场 T1/T2 免费接驳；T1与T2不能当作步行相连的航站楼。"
    ],
    "pros": [],
    "cons": [],
    "risks": [
      "赛事时刻为暂定；不保证几点散场",
      "未经确认不得把 Welcome Centre 当作固定会合点",
      "注意夜间交通、临时管制及无票进入限制"
    ],
    "conflicts": [],
    "photos": [],
    "evidence": [
      {
        "fact": "赛事售票页列 12 月 11–13 日活动。",
        "url": "https://myticket.asia/events/12-hours-of-sepang/",
        "sourceType": "booking_portal",
        "publishedDate": "",
        "queriedDate": "2026-12-09",
        "confidence": "official_active"
      },
      {
        "fact": "10 月 28 日版暂定赛事时刻表：12/13 22:05 冲线、22:15 颁奖，主办方可调整。",
        "url": "https://file.51gt3.com/rac/article/202611/0a032318a0fe4a65be9c421bfc01d7ed.pdf#page=2",
        "sourceType": "guide",
        "publishedDate": "2026-10-28",
        "queriedDate": "2026-12-09",
        "confidence": "verified_30d"
      }
    ],
    "id": "sepang-circuit",
    "nameZh": "雪邦国际赛车场｜赛后与朋友会合",
    "nameLocal": "Sepang International Circuit (SIC)",
    "area": "雪邦 · 赛车场",
    "address": "Sepang International Circuit, Sepang, Selangor, Malaysia",
    "googleMapsQuery": "Sepang International Circuit Welcome Centre",
    "officialUrl": "https://myticket.asia/events/12-hours-of-sepang/",
    "hours": "12/13 暂定比赛 10:03–22:05，22:15 颁奖；夜间接客区与无票进入规则待确认",
    "statusNote": "比赛有暂定赛程，但实际散场时间、公共集合区、免费接驳车未确认。",
    "priceRange": "Grab 价格随需求变化；赛事接驳是否免费、是否需票均待确认",
    "durationHint": "机场出发车程及等待受管制影响；计划 21:30–21:50 抵达，允许弹性",
    "verdict": "优先提前到朋友确认的公开、有人有照明的集合点；不要让司机临时决定你在哪等。",
    "summary": "先从 T2 取回行李。只有工作人员确认当晚免费接驳车由机场前往赛场且可乘坐才使用，否则从机场正规电召车区预约 Grab。Welcome Centre 仅作导航候选，不是已确认接客点。",
    "story": "暂定赛程显示 22:05 冲线、22:15 颁奖；实际可能推迟。先让朋友确认停车区与出口及公众可到达的位置。T2 L1 Transportation Hub 是可询问赛事接驳的交通枢纽，但不能把此前其他赛事接驳车的站点当成 12/13 的已确认站点。若无票不能进入、现场交通限制或接驳停运，不在偏僻路口等车；改为双方明确定好的 T2 到达厅公共集合处。"
  }
});

// Build 4 complete Day Plans
const days = [
  {
    "id": "day0",
    "dayNumber": 0,
    "date": "2026-12-13",
    "weekdayZh": "周日",
    "city": "吉隆坡 → 怡保",
    "title": "红眼落地、老城茶香与夜奔怡保",
    "tagline": "廉价大巴进城，白天轻装逛老城；傍晚回 KLIA T2 取包，优先提前去雪邦赛车场与朋友会合，再北上怡保。",
    "heroImage": "./images/kwai-chai-hong-01.jpg",
    "heroCaption": "吉隆坡茨厂街与鬼仔巷南洋老城街景",
    "moodColor": "#B8432E",
    "weatherSummary": "吉隆坡 12 月典型阵雨季：上午晴热 25–32°C，午后 14:00–17:00 易有短时雷阵雨，带轻便折叠伞。",
    "paceNote": "红眼航班落地日！随时允许启动 Plan B（市区正规日用房补觉 3–4 小时），绝对不要为了打卡硬扛困倦。",
    "keyReminders": [
      "机场大巴预算约 RM16/程，确认方向和终点 T2；早上在 T2 寄存行李，晚上先取回。",
      "19:00–19:30 从游玩地撤离，目标 19:30–20:00 左右从 KL Sentral 上车；不要赌末班。",
      "暂定比赛 22:05 冲线、22:15 颁奖；优先提前赴经确认的赛场公共集合点。免费赛事接驳未确认，必要时 Grab；机场等车仅在双方确认时启用。"
    ],
    "redlineBanner": {
      "level": "warning",
      "title": "夜间会合｜先回 KLIA T2，再按确认地点接车",
      "detail": "先回 T2 取行李；争取 21:30–21:50 抵朋友确认的公开集合点，具体时间看路况。免费赛事接驳车、夜间入口与接客区均需核实；若无法进入或司机确认机场接人，留在 T2 明确公共集合处。",
      "checklistKey": "confirm-day0-pickup"
    },
    "routeSourceNote": "Aerobus 官方双向班次查询、Gateway@klia2 官方寄存目录及雪邦耐力赛暂定时刻表；具体班次、接驳、Grab 时间/费用与交通管制须当日确认。",
    "routeSchematic": [
      {
        "label": "KLIA Terminal 2",
        "area": "07:25 参考落地 · T2 寄存行李",
        "modeToNext": "机场大巴 约 RM16",
        "estMinutesToNext": "60–90 分钟（另候车）"
      },
      {
        "label": "KL Sentral",
        "area": "进城交通枢纽",
        "modeToNext": "LRT 1 站",
        "estMinutesToNext": "约 5 分钟"
      },
      {
        "label": "Pasar Seni 老城闭环",
        "area": "中央艺术坊 · 鬼仔巷 · 何九/丽丰",
        "modeToNext": "MRT 绿线 2–3 站（可选）",
        "estMinutesToNext": "约 8 分钟"
      },
      {
        "label": "Bukit Bintang / TRX（可选）",
        "area": "轻松自由活动 · 19:00–19:30 撤离",
        "modeToNext": "MRT → KL Sentral → 机场大巴",
        "estMinutesToNext": "预留候车和塞车缓冲"
      },
      {
        "label": "KLIA T2",
        "area": "晚上取回行李；询问赛事接驳",
        "modeToNext": "经确认赛事接驳或 Grab",
        "estMinutesToNext": "以现场交通为准"
      },
      {
        "label": "Sepang International Circuit",
        "area": "目标 21:30–21:50 到已确认公开集合点",
        "note": "若赛场不可达或已明确机场接车，则 T2 公共处等待。北上时间视散场、车流和天气。"
      }
    ],
    "blocks": [
      {
        "id": "d0-b1",
        "timeWindow": "07:25 – 08:45（弹性）",
        "title": "红眼落地入境 → T2 寄存行李",
        "subtitle": "先寄存行李再进城；携带护照、现金、充电宝、雨伞和取件凭证。",
        "placeId": "klia-t2-luggage",
        "priority": "core",
        "transferNote": "Gateway L1-08，官网列 24 小时服务；先确认价格和晚间取回规则。",
        "planBIds": [
          "capsule-transit-t2",
          "kl-sentral-luggage"
        ],
        "planBNote": "若实在困，可先在机场休息；无法寄存时随身携带或核实替代寄存。"
      },
      {
        "id": "d0-b2",
        "timeWindow": "08:45 – 10:15（弹性）",
        "title": "机场大巴 → KL Sentral 轻装进城",
        "subtitle": "约 RM16，现场买合适班次；不用把箱子拖进城。",
        "placeId": "klia-bus-klsentral",
        "priority": "core",
        "transferNote": "L1 Transportation Hub 购票出发；到 KL Sentral 转 LRT 至 Pasar Seni。",
        "planBIds": [
          "klia-ekspres"
        ],
        "planBNote": "便宜大巴优先，快线仅延误或其他紧急情况备用。"
      },
      {
        "id": "d0-b3",
        "timeWindow": "10:15 – 11:45",
        "title": "Pasar Seni 老城环线：中央艺术坊 + 鬼仔巷 + 茨厂街",
        "subtitle": "先去何九门口取等位号，转身逛 20 分钟鬼仔巷壁画，太热钻中央艺术坊吹冷气",
        "placeId": "kwai-chai-hong",
        "priority": "core",
        "planBIds": [
          "pasar-seni-area",
          "petaling-street",
          "kl-dayuse-rest"
        ],
        "planBNote": "若犯困，先用 Flow 查 D’Loft / Teedo 等低价日用房或 Travelodge；看当前含税价、评价和空房再决定，未订房不要假定可入住。",
        "weatherNote": "若上午突降阵雨，先逛全室内的中央艺术坊（10:00 开门）。"
      },
      {
        "id": "d0-b4",
        "timeWindow": "11:30 – 14:30",
        "title": "老城早午餐与午后歇脚：何九海南茶店 / 丽丰啦啦米",
        "subtitle": "何九周日排超 35 分钟就果断切苏丹街 99 号「丽丰啦啦米冷气旗舰店」喝滚烫姜酒花蛤汤！",
        "placeId": "ho-kow-hainam",
        "priority": "core",
        "originalPlanNote": "原案备注丽丰位于 Jalan Tun H S Lee；核实米其林必比登冷气旗舰店在 99 Jalan Sultan（开至 22:00），老档口在 138 号（开至 17:00）。",
        "planBIds": [
          "lai-foong-lala",
          "kl-dayuse-rest"
        ],
        "planBNote": "优先推荐：红眼落地喝一碗丽丰热腾腾的姜酒啦啦米比排一小时何九舒服得多！"
      },
      {
        "id": "d0-b5",
        "timeWindow": "15:00 – 19:00（弹性）",
        "title": "弹性午后（体力好二选一）：The Exchange TRX 或 武吉免登",
        "subtitle": "MRT Kajang 绿线直达 2–3 站，挑一处吹冷气喝咖啡、傍晚看 TRX 空中花园，不赶场",
        "placeId": "bukit-bintang-trx",
        "priority": "flexible",
        "weatherNote": "14:00–17:00 吉隆坡雷阵雨高发，商场内活动最从容。",
        "planBIds": [
          "kl-dayuse-rest",
          "pasar-seni-area"
        ],
        "planBNote": "困了就休息；19:00–19:30 从游玩地点撤离，目标乘 19:30–20:00 左右机场大巴。"
      },
      {
        "id": "d0-b6",
        "timeWindow": "19:00 – 21:20（弹性）",
        "title": "结束市区活动 → KL Sentral 大巴回 T2 → 取行李",
        "subtitle": "目标 19:30–20:00 左右发车，提前到站并查实班次，取包后询问赛事接驳。",
        "placeId": "kl-sentral-airport-bus",
        "priority": "redline",
        "transferNote": "机场巴士终点核对 T2；晚间有交通和候车不确定，尽可能赶更早一班。",
        "planBIds": [
          "klia-t2-luggage",
          "klia-ekspres"
        ],
        "planBNote": "免费赛事接驳需工作人员明确确认；如果不运行或方向不对，准备 Grab。"
      },
      {
        "id": "d0-b7",
        "timeWindow": "21:20 – 23:30+（弹性）",
        "title": "优先雪邦赛车场提前会合 → 包车北上怡保",
        "subtitle": "目标 21:30–21:50 到双方确认的公共接车区；暂定 22:05 冲线，散场可能延迟。",
        "placeId": "sepang-circuit",
        "priority": "redline",
        "requiresConfirmation": true,
        "confirmationPrompt": "请朋友确认出口、停车区、无票可到的公共集合点；免费赛事接驳的方向、站位、尾班和资格须核实。",
        "planBIds": [
          "klia-t2"
        ],
        "planBNote": "若赛场无法安全抵达，或司机明确确认机场接人，则约定 T2 公共到达厅等候，不前往偏僻道路。"
      }
    ],
    "alternativesSection": [
      {
        "label": "红眼航班困倦急救（Plan B / C）",
        "triggerCondition": "落地后睡眠严重不足、头痛或外面倾盆大雨",
        "placeIds": [
          "kl-dayuse-rest",
          "capsule-transit-t2",
          "klia-ekspres"
        ],
        "explanation": "当天白天单人自由活动，按实际精神与预算选择。Flow 曾列出 D’Loft / Teedo 等低价日用房（基础价约 RM 42–46，税费及当日空房另核），Travelodge 可作更舒适备选；很困就取消逛街，不必为打卡硬撑。"
      }
    ]
  },

  {
    id: 'day1',
    dayNumber: 1,
    date: '2026-12-14',
    weekdayZh: '周一',
    city: '怡保（南郊 → 新街场 → 旧街场）',
    title: '自然醒、喀斯特镜湖洞天与周一限定老味',
    tagline: '睡饱再出发！上午拿下 2026 刚重开的极乐洞 + 镜湖，下午一网打尽「周二公休」的新荣香、奇峰与 August Healing！',
    heroImage: './images/tasik-cermin-01.jpg',
    heroCaption: '怡保南郊石灰岩绝壁深处的镜湖（Tasik Cermin）',
    moodColor: '#1B6B46',
    weatherSummary: '怡保 12 月典型上午晴朗（24–32°C），14:00–17:30 易降雷阵雨——上午看山水、下午钻老街与咖啡馆完美契合天时！',
    paceNote: '前夜若凌晨 1–2 点才抵怡保，自然醒优先！上午山洞最多看 2 处（12:05 收尾），确保赶上 12:30 乐会居鸡丝河粉与 15:00 前南香茶餐室。',
    keyReminders: [
      '【周一黄金铁三角】奇峰豆腐花、新荣香加央角、August Healing 蛋糕店「周二全部公休」，今天必须顺路一次拿下！',
      '【早闭店红线】乐会居周一 14:00 收档（13:30 易售罄）；南香茶餐室 16:30 打烊（15:00 前进店）',
      '【2026 重开利好】极乐洞（10/03）与清心岭（10/28）均已安全升级重开；镜湖外籍门票官网最新为 RM 15（现场买票）'
    ],
    routeSourceNote: '车程参考：怡保南郊松俊花园片区至镜湖/极乐洞约 10–15 分钟，至新街场/旧街场约 15–20 分钟（Grab 常见车费 RM 8–16，2026-12-09 估算）。',
    routeSchematic: [
      { label: '南郊住所 · 睡到自然醒', area: '就近怡乐茶铺垫胃，或直接早午餐', modeToNext: 'Grab 10 分钟', estMinutesToNext: '10 分钟' },
      { label: '镜湖 + 健龙山谷长江咖啡', area: '矿工隧道 · 翡翠静水 · 崖壁茶座', modeToNext: 'Grab 6 分钟', estMinutesToNext: '6 分钟' },
      { label: '极乐洞（2026-10 重开）', area: '天然溶洞穹顶 + 后山禅意湖园', modeToNext: 'Grab 15 分钟进新街场', estMinutesToNext: '15 分钟' },
      { label: '新街场周一黄金三角', area: '乐会居 → 奇峰豆花 → 新荣香（步行 2 分钟圈！）', modeToNext: 'Grab 6 分钟赴旧街场', estMinutesToNext: '6 分钟' },
      { label: '旧街场二奶巷 + 南香茶餐室', area: '15:00 前喝白咖啡吃蛋挞 · 金库书店', modeToNext: 'Grab 6 分钟返戏院街', estMinutesToNext: '6 分钟' },
      { label: 'August Healing → 回家休整 → 球场润记晚餐', area: '周二休的蛋糕房必打卡；晚饭后顺逛糖水街+PALO 101+CU Mart' },
    ],
    blocks: [
      {
        id: 'd1-b1',
        timeWindow: '自然醒 · 09:30 前后',
        title: '睡到自然醒 → 南郊近处简早（或直奔山水）',
        subtitle: '前夜若凌晨抵家，切勿硬设 08:30 闹钟；想吃热食可选镜湖对面「怡乐茶铺」',
        placeId: 'breakfast-near-home',
        priority: 'flexible',
        originalPlanNote: '保留自然醒优先权；若起床较晚，整体顺延，直接把中午乐会居当早午餐！',
      },
      {
        id: 'd1-b2',
        timeWindow: '10:00 – 11:15',
        title: '镜湖 Tasik Cermin（+ 弹性顺访长江白咖啡健龙山谷店）',
        subtitle: '穿 90 米矿工隧道看喀斯特翡翠镜面；官网实查外籍入园 RM 15、现场购票',
        placeId: 'tasik-cermin',
        priority: 'must',
        originalPlanNote: '官网实时核实门票已调至外籍 RM 15（单进）/ RM 42（含 TC1 船）/ RM 30（TC2 船），现场买票更稳。',
        planBIds: ['chang-jiang-kin-loong', 'sam-poh-tong'],
        planBNote: '进长江白咖啡健龙山谷分店免买镜湖门票，可歇脚拍绝壁咖啡馆，但把咖啡主力留给下午南香！',
        weatherNote: '上午顺光无风最易出倒影；若大雨即跳过游船。',
      },
      {
        id: 'd1-b3',
        timeWindow: '11:20 – 12:05',
        title: '极乐洞溶洞与后山禅园（2026-10 安全升级重开！）',
        subtitle: '免费穿山溶洞奇观 + 桃源湖园；12:05 收尾刚好赶中午乐会居',
        placeId: 'kek-lok-tong',
        priority: 'core',
        weatherNote: '极乐洞已实行暴雨闭园 SOP：若起太晚或突降大雨，直接跳过第二处山水进城吃饭！',
        planBIds: ['sam-poh-tong', 'qing-xin-ling'],
        planBNote: '极乐洞若遇维护，500 米外三宝洞（14:00 关）或刚重开的清心岭（走新路，须先电询天气）可作二选一替补，四处绝不强刷！',
      },
      {
        id: 'd1-b4',
        timeWindow: '12:25 – 13:45',
        title: '新街场「周一铁三角」：乐会居鸡丝河粉 → 奇峰豆腐花 → 新荣香加央角',
        subtitle: '三家全在同街步行 2 分钟内！乐会居 14:00 闭店、奇峰与新荣香明天周二全休！',
        placeId: 'lok-wee-kei',
        priority: 'must',
        originalPlanNote: '原计划将辉记鱼头米列为周一午餐备选；因交叉审计发现体育馆辉记 43 号档存在「周一休 vs 周四休」来源冲突，已将辉记安全调至周二午餐（两方均确认营业）。',
        adjustmentReason: '乐会居（26号）、奇峰（50号）、新荣香（64号）同街零绕路且避开周二公休！',
        planBIds: ['funny-mountain-taufufah', 'sin-eng-heong', 'fai-kee-fish-head'],
        planBNote: '若起晚超 13:15 怕乐会居售罄，直接去旧街场天津茶室（开至 16:30）或市区冷气辉记鱼头米（28 Jalan Seenivasagam）。',
      },
      {
        id: 'd1-b5',
        timeWindow: '14:00 – 15:30',
        title: '旧街场二奶巷漫步 + 南香茶餐室白咖啡与热蛋挞',
        subtitle: '先在 15:00 前冲进南香（16:30 闭店！）喝白咖啡吃蛋挞 + 传统海南加央吐司，再慢逛二奶巷、壁画与金库书店',
        placeId: 'nam-heong-old-town',
        priority: 'must',
        originalPlanNote: '实核南香 16:30 关门（非 17:30）且供应传统海南加央而非保证斑斓加央；周一部分二奶巷小摊公休反而好拍照。',
        planBIds: ['concubine-lane', 'chang-jiang-people-park'],
        planBNote: '若 16:00 后南香售罄，步行 5 分钟至长江白咖啡人民公园店（开至 22:00）补一杯冰白咖啡。',
        weatherNote: '遇午后雷阵雨，拐进光兴广场 1907 年老银行金库改建的 BookXcess 书店免费躲雨拍照！',
      },
      {
        id: 'd1-b6',
        timeWindow: '15:40 – 16:50',
        title: 'August Healing 低糖手作蛋糕（周一唯一窗口！）',
        subtitle: '戏院街 18 号二楼；实核周二、周三连休两天，今天下午必须进店吃块摩摩喳喳蛋糕歇脚！',
        placeId: 'august-healing',
        priority: 'must',
        planBIds: ['aun-kheng-lim'],
        planBNote: '同排几步外就是宴琼林盐焗鸡（RM 35 整只，周一营业）——仅限当地买回分食，绝不可带回中国！',
        transferNote: '约 17:00 左右回南郊住所换衣休息，不硬卡点。',
      },
      {
        id: 'd1-b7',
        timeWindow: '18:15 – 20:00',
        title: '周一晚餐首选：球场润记芽菜鸡（纯晚市王者）',
        subtitle: '体育馆食阁 23 号档，17:00 开档；18:00–19:30 到场最稳（晚去芽菜易卖光！）',
        placeId: 'stadium-yoon-kee',
        priority: 'core',
        originalPlanNote: '因朋友指定「新嘉盛」定位在巴占（紧邻明天的打扪柚子园），今晚主吃球场润记，明天周二逛完果园顺路去新嘉盛，两顿不重复不绕路！',
        adjustmentReason: '优化两晚芽菜鸡动线并避开无意义往返。',
        planBIds: ['sin-kar-seng', 'onn-kee-chicken'],
        planBNote: '遇倾盆大雨露天食阁不便时，可切室内冷气餐室或直接去安记/高文街室内位。',
      },
      {
        id: 'd1-b8',
        timeWindow: '20:15 – 21:45（纯可选）',
        title: '新街场零折返夜逛：糖水街 → PALO 101 圣诞夜景 → CU Mart',
        subtitle: '三处彼此步行仅 3 分钟！实核 PALO 101 是市区唯一在营 CU Mart（22:00 闭店）',
        placeId: 'paloh-101',
        priority: 'flexible',
        planBIds: ['tong-sui-kai', 'cu-mart-ipoh', 'yuen-wah-snow-beer'],
        planBNote: '想体验雪花啤酒可另选旧街场元华饮食阁（只喝啤酒不点贵价热炒）；困了吃完晚饭直接回住处休息，绝不凑打卡！',
      },
    ],
    alternativesSection: [
      {
        label: '南郊山水备选池（四处最多挑两处，不强刷）',
        triggerCondition: '极乐洞遇雨临时闭园，或精力特别充沛想替换',
        placeIds: ['sam-poh-tong', 'qing-xin-ling', 'chang-jiang-kin-loong'],
        explanation: '三宝洞距镜湖 500 米（14:00 闭）；清心岭 2026-10-28 刚重开，周一开放但必须走 Jalan Usaha/Tenaga 新路并避开大雨。',
      },
      {
        label: '新街场 & 旧街场弹性夜宵/咖啡备选',
        triggerCondition: '体力充沛想续摊，或老店售罄',
        placeIds: ['tong-sui-kai', 'cu-mart-ipoh', 'yuen-wah-snow-beer', 'chang-jiang-people-park', 'aun-kheng-lim'],
        explanation: '糖水街、PALO 101 与 CU Mart 仅隔 3 分钟步程最顺路；Greentown/Bercham 的 CU Mart 均已永久停业！',
      },
    ],
  },

  {
    id: 'day2',
    dayNumber: 2,
    date: '2026-12-15',
    weekdayZh: '周二',
    city: '怡保（兵如港 → 旧街场 → 打扪）',
    title: '手工花生糖、何人可老药房与打扪山谷柚香',
    tagline: '早茶避峰、11:15 抢明裕现出炉花生糖、午后免费逛钴蓝何人可博物馆（闲真别墅 12/15 实查闭场/满员已稳妥调线），傍晚赏柚早歇打包！',
    heroImage: './images/ho-yan-hor-museum-01.jpg',
    heroCaption: '旧街场锡米街 1 号钴蓝百年洋楼——何人可博物馆（紧邻闲真别墅）',
    moodColor: '#224C6B',
    weatherSummary: '上午适宜排队与老城游览；15:00–17:30 若遇雷阵雨，果园行程随时缩短为门市买剥好冰柚或转市内晚餐。',
    paceNote: '因为官网实查 12/15 闲真别墅 14:00 场关闭、11:00 满员，今天下午反而卸下卡点压力！从容排队买花生糖 → 吃鱼头米 → 逛何人可博物馆 → 早一点抵打扪柚子园，晚上早归打包备战明早 06:40 出发！',
    keyReminders: [
      '【重大调线】2026-12-09 官网直查：闲真别墅 12/15 全天无位（11:00 FULL，14:00/15:30 CLOSED）；已无缝切换至隔壁 10 米「何人可博物馆（免费+送凉茶）」+ 闲真外观打卡，行前仍可刷退票！',
      '【现金铁律】明裕花生糖严格只收现金（备足 RM 100 零钱），11:30 批次出炉，建议 11:00–11:15 站队！',
      '【周二陷阱】富山茶楼周二休息 -> 如早茶选明阁香港点心请 08:00 前到，避开溢出人潮！',
      '【明早准备】今晚务必早归、打包好 ≤7kg 随身行李并定好明早 06:15 闹钟（06:40 出门赶 08:00 机场大巴）！'
    ],
    redlineBanner: {
      level: 'warning',
      title: '闲真别墅 12/15 官网实查已满/关闭 → 主线已切何人可博物馆',
      detail: '2026-12-09 实时核查 ipohworld.org/booking/ 显示 12/15（周二）11:00 FULL、14:00 & 15:30 CLOSED。已为你优先安排隔壁免费且精彩的「何人可博物馆（请在 picktime.com/hyhm 免费占位）」+ 闲真外观合影；出发前顺手刷一眼官网看是否有人退票捡漏！',
      checklistKey: 'book-museum-day2',
    },
    routeSourceNote: '车程参考：南郊→兵如港约 12 分钟，兵如港→旧街场约 10 分钟，旧街场→打扪柚子园约 22 分钟，柚子园→巴占新嘉盛约 10 分钟（Google Maps 常规估算，非实时路况）。',
    routeSchematic: [
      { label: '早餐二选一：喜洋茶铺（近）或 明阁点心（早）', area: '08:00–09:30 从容吃饱', modeToNext: 'Grab 10 分钟', estMinutesToNext: '10 分钟' },
      { label: '兵如港 · 明裕食品花生糖', area: '11:00 站队 · 11:30 出炉 · 只收现金', modeToNext: 'Grab 10 分钟', estMinutesToNext: '10 分钟' },
      { label: '辉记鱼头米（周二铁定营业！）', area: '12:15–13:15 避开周一休市争议', modeToNext: 'Grab 10 分钟', estMinutesToNext: '10 分钟' },
      { label: '旧街场：何人可博物馆 + 闲真别墅外观', area: '13:30–15:00 免费品凉茶 · 锡矿百年老街', modeToNext: 'Grab 22 分钟', estMinutesToNext: '22 分钟' },
      { label: '打扪高晶柚子园（17:30 闭园）', area: '15:30 出发充裕赏柚 · 勿带水果回国', modeToNext: 'Grab 10 分钟', estMinutesToNext: '10 分钟' },
      { label: '巴占新嘉盛 / 安记晚餐 → 早归打包', area: '睡前称重行李 ≤7kg · 确认明早 Grab' },
    ],
    blocks: [
      {
        id: 'd2-b1',
        timeWindow: '08:00 – 09:45',
        title: '周二早餐二选一：喜洋茶铺（近处）或 明阁香港点心（经典）',
        subtitle: '喜洋茶铺离住处 8 分钟（出发前先电询确认）；选明阁须留意对面富山周二公休，08:00 前到最稳',
        placeId: 'ming-court-dim-sum',
        priority: 'core',
        originalPlanNote: '保留近处喜洋茶铺候选与明阁经典方案；纠偏：《走佬去马拉》实为 ViuTV 探访明裕而非明阁。',
        planBIds: ['xi-yang-cha-pu'],
        planBNote: '想多睡一会儿不想排队，先确认喜洋茶铺（+60 12-520 1668）营业后就近吃；若要吃点心又怕明阁排队，选周二照常开的「翠月楼」。',
      },
      {
        id: 'd2-b2',
        timeWindow: '11:00 – 12:10',
        title: '兵如港 · 明裕食品手工花生糖（头号手信）',
        subtitle: '确认周二正常营业（09:30–18:30）；11:30 出炉批次、只收现金、按 1kg/人保底规划行李重量！',
        placeId: 'ming-yue-peanut-candy',
        priority: 'must',
        originalPlanNote: '已解决周一/周二休市来源冲突（每日 09:30–18:30 营业），维持周二 11:00–11:15 到场排队最佳策略。',
        planBIds: [],
        planBNote: '万一当天突发停炉或队排超 90 分钟，立刻转战市区「新荣辉花生糖（69 Jalan Yau Tet Shin）」不耽误下午。',
      },
      {
        id: 'd2-b3',
        timeWindow: '12:15 – 13:15',
        title: '辉记鱼头米（周二午餐最佳落点）',
        subtitle: '避开体育馆 43 号档周一休市冲突——周二两方证据 100% 确认营业（07:30–16:00）！',
        placeId: 'fai-kee-fish-head',
        priority: 'core',
        originalPlanNote: '原案安排周一或周二弹性吃辉记；交叉审计抓出周一休市矛盾后，锁定周二午餐零风险！',
        adjustmentReason: '周二营业确定性 100%，且刚好承接买完花生糖后的午餐时间。',
        planBIds: ['onn-kee-chicken'],
        planBNote: '如果兵如港排队超 12:30，直接在兵如港附近忠记大树头炸料粉解决简餐，绝不耽误博物馆与果园。',
      },
      {
        id: 'd2-b4',
        timeWindow: '13:30 – 15:10',
        title: '旧街场锡矿历史时光：何人可博物馆（主场）+ 闲真别墅外观',
        subtitle: '免费入场送凉茶（建议先在 picktime.com/hyhm 占位）；出门 10 米拍闲真别墅百年巴洛克立面',
        placeId: 'ho-yan-hor-museum',
        priority: 'must',
        originalPlanNote: '原计划 14:00 闲真别墅导览并顺搭何人可；因 2026-12-09 实时核查闲真官网 12/15 11:00 满员、14:00/15:30 关闭，升级何人可为主场，保留闲真外观与官网退票追踪。',
        adjustmentReason: '基于 2026-12-09 官网实时日历证据进行必要路线修正，避免白跑吃闭门羹。',
        requiresConfirmation: true,
        confirmationPrompt: '请在出发前顺手免费预约何人可博物馆 13:30 时段（picktime.com/hyhm），并顺手刷一次闲真别墅官网看 12/15 11:00 有无退票。',
        planBIds: ['han-chin-pet-soo', 'concubine-lane'],
      },
      {
        id: 'd2-b5',
        timeWindow: '15:30 – 17:00',
        title: '打扪高晶柚子园（提前出发避开 17:30 闭园！）',
        subtitle: '免费入园赏山谷果树、现吃冰镇甜柚/酸甜红柚；切记鲜柚不可带回中国海关！',
        placeId: 'go-chin-pomelo',
        priority: 'core',
        originalPlanNote: '原计划 15:45 出发；省出闲真别墅室内时间后提前至 15:30 出发，从容赶在 17:30 关园（非 18:00）前逛完！',
        weatherNote: '12 月午后雷阵雨高发：出发前看天，若下大雨直接取消进果园，改在市区喝咖啡或早吃晚餐。',
        planBIds: ['kellies-castle'],
        planBNote: '如上午就决定放弃东北果园且全天晴朗，可改去正南方向的独立备选「凯利古堡（RM 19）」，绝不两边硬拼！',
      },
      {
        id: 'd2-b6',
        timeWindow: '17:45 – 19:45',
        title: '周二告别晚餐：巴占新嘉盛（顺路！）或 安记/高文街芽菜鸡',
        subtitle: '距高晶柚子园仅 10 分钟车程；出发前请怡保朋友核对新嘉盛定位！饭后早归打包早睡',
        placeId: 'sin-kar-seng',
        priority: 'core',
        requiresConfirmation: true,
        confirmationPrompt: '向怡保朋友确认「新嘉盛」是否为巴占 223 Jalan Bercham 店；若取消果园留在市区，直接吃安记（21:00 关）或高文街芽菜鸡！',
        planBIds: ['onn-kee-chicken'],
        transferNote: '20:30 前回住处打包行李、称重 ≤7kg、给充电宝满电、确认明早 06:40 Grab/送站安排！',
      },
    ],
    alternativesSection: [
      {
        label: '独立南向备选：凯利古堡（绝不塞进打扪东线）',
        triggerCondition: '天气大晴、想看百年欧式古堡废墟，且愿意替代打扪柚子园',
        placeIds: ['kellies-castle'],
        explanation: '外籍成人票 2026 已调至 RM 19；仅建议白天单独走南向线，不要轻信周二有常规夜游鬼屋团，且郊外天黑极难打车回城。',
      },
    ],
  },

  {
    id: 'day3',
    dayNumber: 3,
    date: '2026-12-16',
    weekdayZh: '周三',
    city: '怡保 → KLIA T2 → 返程',
    title: '红线守护 · 稳妥抵港返程',
    tagline: '返程日零观光、零侥幸！06:40 出门赶 08:00 YoYo 直达 KLIA T2（目前未购票，仅余 8 座！），目标 13:20 前稳抵 T2，16:20 起飞回家。',
    heroImage: './images/ets-ipoh-klsentral-01.jpg',
    heroCaption: '怡保百年老火车站（Plan B ETS 始发站）与返程交通总览',
    moodColor: '#B91C1C',
    weatherSummary: '周三清晨出发最易避开午后雷雨与南北大道延误；随身留一件长袖防大巴与航站楼强冷气。',
    paceNote: '今天全天只有一件事：平平安安、不慌不忙坐上 16:20 的返程飞机。所有时间线均以 13:20 抵达 KLIA T2（起飞前 3 小时）为硬锚点倒推！',
    keyReminders: [
      '🔴 截至 2026-12-09 返程巴士尚未购票！YoYo Express 08:00 直达 KLIA2 仅剩 8 座（RM 55），请立刻买票或改锁 ETS EP9123！',
      '⚠️ 致命买票陷阱：BusOnlineTicket 同页的 08:30 Aerobus 与 08:00 Plusliner 终到 KL Sentral，不到 KLIA2！',
      '⏰ YoYo 要求提前 ≥45 分钟到美露总站（Persiaran Meru Raya 5，严禁去 Medan Kidd！）换登车牌 -> 必须 06:35–06:50 出门！',
      '✈️ 亚航硬红线：2026-04-13 起柜台禁买超重随身行李（最迟 14:20 前 App 买）；15:20 硬关柜；16:00 关登机口；严禁带肉类/鲜柚回国！'
    ],
    redlineBanner: {
      level: 'critical',
      title: '🔴 返程交通尚未购票！禁止视为绿色安全状态',
      detail: '2026-12-09 实查 12/16（周三）08:00 YoYo 直达 KLIA2（RM 55）仅余 8 座！请在出发前立刻订票（若售罄则马上订 KTMB ETS EP9123 08:11 火车）；未出票前本红线常亮警示！',
      checklistKey: 'book-day3-bus',
    },
    routeSourceNote: '班次与时间依据：2026-12-09 BusOnlineTicket 12/16 实时余票、KTMB 2026-06-01 有效官方时刻表、亚航官方值机规定（2025-08-27 更新）与 2026-04-13 行李新规。',
    routeSchematic: [
      { label: '南郊住所 · 06:35–06:50 准时出门', area: '简易早餐 · 核对护照与 7kg 行李', modeToNext: 'Grab 25–35 分钟（早高峰）', estMinutesToNext: '30 分钟' },
      { label: '美露巴士总站 Terminal Meru Raya', area: '07:15 抵站 · CTS 柜台换登车牌（非 Medan Kidd！）', modeToNext: '08:00 YoYo 直达大巴', estMinutesToNext: '3.5–4.5 小时' },
      { label: '经停 KLIA T1（切勿下车！）', area: '约 +15 分钟开往终点 KLIA T2', modeToNext: '继续乘车至终点', estMinutesToNext: '15 分钟' },
      { label: 'KLIA Terminal 2 (klia2) Level 1', area: '预计 11:30–12:30 抵达（远早于 13:20 红线！）', modeToNext: '上 L3 国际出发厅 · 吃午饭', estMinutesToNext: '预留 3+ 小时' },
      { label: '15:20 关柜 · 15:50 抵登机口 · 16:20 起飞', area: 'P/Q 指廊须走 300m 天桥 + 二次安检（留足 35 分钟）' },
    ],
    blocks: [
      {
        id: 'd3-b1',
        timeWindow: '06:15 – 07:15',
        title: '早起简餐 → 06:35–06:50 出门赴美露巴士总站',
        subtitle: 'Grab 搜 Terminal Meru Raya（Persiaran Meru Raya 5，绝勿去 Medan Kidd！）；07:15 抵站换 CTS 登车牌',
        placeId: 'terminal-meru-raya',
        priority: 'redline',
        originalPlanNote: '原计划 07:00–07:15 出门；因实查 YoYo/CTS 规定发车前 ≥45 分钟须柜台换登车牌且周三早高峰跨城需 25–35 分钟，必须提前至 06:35–06:50 出门！',
        adjustmentReason: '确保 07:15 抵站完成 CTS 换票，彻底消除误车隐患。',
      },
      {
        id: 'd3-b2',
        timeWindow: '08:00 – 12:30（预估）',
        title: '首选 08:00 YoYo Express 直达 KLIA T2（🔴 急需购票！）',
        subtitle: 'RM 55（2026-12-09 仅剩 8 座）；先停 T1 勿下车，约 11:30–12:30 稳抵 T2，比 13:20 红线早 1 小时以上',
        placeId: 'bus-ipoh-klia2',
        priority: 'redline',
        requiresConfirmation: true,
        confirmationPrompt: '立刻确认并购票：08:00（或 07:00）YoYo Express 直达 KLIA2；绝勿误买终到 KL Sentral 的 08:30 Aerobus！',
        planBIds: ['ets-ipoh-klsentral'],
        planBNote: '08:00 售罄或极端暴雨担心堵车 -> 提前买 KTMB ETS EP9123（08:11 怡保老火车站发 → 10:35 KL Sentral → 11:00 KLIA Ekspres → 11:33 抵 T2）！',
      },
      {
        id: 'd3-b3',
        timeWindow: '12:30 – 16:20',
        title: 'KLIA T2 从容午饭、称重检查与国际登机',
        subtitle: '13:20 抵站红线｜14:20 线上补买随身行李最后期限｜15:20 关柜｜16:00 关登机口｜16:20 起飞',
        placeId: 'airasia-t2-rules',
        priority: 'redline',
        transferNote: '提前在 AirAsia MOVE App 拿好电子登机牌（免 RM 30 柜台费）；过完出境自助闸门后预留 25–40 分钟走天桥去 P/Q 登机口！',
      },
    ],
    alternativesSection: [
      {
        label: '零堵车铁路备选（须行前预购，不可当天现买）',
        triggerCondition: '08:00 直达大巴售罄，或遇台风级暴雨担心南北大道严重拥堵',
        placeIds: ['ets-ipoh-klsentral', 'klia-ekspres'],
        explanation: '仅选 EP9123（08:11 → 10:35，接 11:00 快线 11:33 抵 T2）或 EP9323（08:41 → 11:10，接 11:40 快线 12:13 抵 T2）；09:36 之后班次来不及！',
      },
    ],
  },
];

// Pre-trip checklist (public sanitized — exact private flight numbers/addresses stay in private overlay!)
const pretripChecklist = [
  {
    id: 'book-day3-bus',
    category: 'transport',
    title: '【最紧急】立即锁定 12/16 早班直达 KLIA T2 车票（或 ETS EP9123）',
    detail: '2026-12-09 实查 YoYo Express 08:00 直达 KLIA2（RM 55）仅余 8 座！付款前确认终点为 KLIA2（非 08:30 Aerobus 终到 KL Sentral）。',
    deadline: '今天立即办理（越早越稳）',
    critical: true,
    actionUrl: 'https://www.busonlineticket.com/booking/ipoh-to-klia2-bus-tickets',
    actionLabel: '查 12/16 实时余票',
  },
  {
    id: 'submit-mdac',
    category: 'entry',
    title: '提交马来西亚免费电子入境卡（MDAC）并截图保存 PIN 码',
    detail: '12/13 落地对应合法窗口为 12/11–12/13（抵达前 3 天内，100% 免费）。住宿选 RESIDENCE OF FRIENDS/RELATIVES，地址仅填英文数字；填妥后中国电子护照可走 Autogate！',
    deadline: '2026-12-11（周五）开放后尽快提交',
    critical: true,
    actionUrl: 'https://imigresen-online.imi.gov.my/mdac/main',
    actionLabel: '打开 MDAC 官网',
  },
  {
    "id": "confirm-day0-pickup",
    "category": "pickup",
    "title": "12/13 确认赛场公共会合点、免费赛事接驳与机场备用接车点",
    "detail": "与朋友和司机确认 T2 接客点，或确认雪邦赛场的公共出口、停车区与会合时间。免费赛事接驳需核实方向、班次及乘坐资格。",
    "deadline": "2026-12-11 前敲定",
    "critical": true
  },
  {
    id: 'book-museum-day2',
    category: 'booking',
    title: '免费预约 12/15 何人可博物馆时段 + 顺手刷闲真别墅官网退票',
    detail: '2026-12-09 实查闲真别墅 12/15 11:00 已满、14:00/15:30 关闭。请先在 Picktime 免费约好何人可博物馆 13:30 档，行前顺手刷一眼闲真官网看有无 11:00 退票。',
    deadline: '2026-12-12 前完成',
    critical: false,
    actionUrl: 'https://www.picktime.com/hyhm',
    actionLabel: '免费预约何人可',
  },
  {
    id: 'airasia-checkin-bag',
    category: 'transport',
    title: '在 AirAsia MOVE App 免费办线上值机 + 核对 7kg 随身行李',
    detail: '两程订单显示无免费托运（随身限 2 件合计 ≤7kg）。2026-04-13 起柜台禁买 Xtra Carry-On，如需买较多手信须最迟起飞前 2 小时在线加购；人工值机收 RM 30。',
    deadline: '起飞前 24 小时内确认完毕',
    critical: true,
    actionUrl: 'https://support.airasia.com/s/article/self-baggage-drop-and-check-in-counter?language=en_GB',
    actionLabel: '查看亚航官网规则',
  },
  {
    id: 'confirm-local-pins',
    category: 'booking',
    title: '请怡保朋友一眼核对「新嘉盛」定位 + 确认周二早茶意愿',
    detail: '核对朋友说的「新嘉盛」是否就是巴占 223 Jalan Bercham 芽菜鸡店；若周二上午想吃「喜洋茶铺」，当天 08:30 先确认营业中。',
    deadline: '2026-12-13 抵怡保前',
    critical: false,
  },
  {
    id: 'offline-maps-pack',
    category: 'packing',
    title: '下载本助手离线包 + 单独下载 Google Maps（吉隆坡 + 怡保）离线地图',
    detail: '在「应急工具」页点击一键下载并校验离线缓存；另在手机 Google Maps App 内框选下载吉隆坡至怡保区域离线图，配齐护照、漫游流量、充电宝、防滑鞋、折叠伞、防蚊液与少量马币现金（明裕/安记/茶室只收现金）。',
    deadline: '2026-12-12 晚打包时完成',
    critical: false,
  },
  {
    id: 'customs-redline',
    category: 'customs',
    title: '牢记手信与海关红线（严禁肉类、鲜果与 >100ml 随身加央酱）',
    detail: '宴琼林盐焗鸡（肉类）与打扪新鲜柚子（鲜果）绝对禁带入中国海关，请在怡保吃光；无托运时玻璃瓶装加央酱超 100ml 不可随身登机。明裕花生糖、袋装白咖啡、无肉松香饼、何人可茶包均可合规携带。',
    deadline: '全程牢记',
    critical: false,
  },
];

// Build concise Chinese changelog from mandatory adjustments & major conflict resolutions
const changelog = [
  {
    date: '2026-12-09',
    placeId: 'han-chin-pet-soo',
    originalPlan: 'Day 2（12/15 周二）14:00 闲真别墅预约导览，前后顺搭何人可博物馆。',
    updatedPlan: '改为 13:30 何人可博物馆主场（免费+品凉茶，Picktime 免费预约）+ 隔壁 10 米闲真别墅外观打卡，并提早 15:30 赴打扪柚子园；保留行前刷闲真官网捡漏退票入口。',
    reason: '2026-12-09 内置浏览器直查官方预约日历（ipohworld.org/booking/）：12/15 当天 11:00 已满（FULL），14:00 与 15:30 场次处于关闭（CLOSED）状态。',
    sourceUrl: 'https://www.ipohworld.org/booking/',
  },
  {
    date: '2026-12-09',
    placeId: 'bus-ipoh-klia2',
    originalPlan: 'Day 3（12/16 周三）07:00–07:15 出门赴美露巴士总站（原注 Persiaran Meru Raya 1），乘 08:00 或 08:30 直达 KLIA T2。',
    updatedPlan: '① 地址勘误为 No. 1, Persiaran Meru Raya 5（非 1 号，严禁去 Medan Kidd）；② 提前至 06:35–06:50 出门（07:15 抵站）；③ 强推立即购票 08:00 YoYo Express（RM 55，仅剩 8 座），严警同页 08:30 Aerobus 实为终到 KL Sentral 而非 KLIA2！',
    reason: 'BusOnlineTicket 2026-12-09 实时核查显示 YoYo 要求发车前 ≥45 分钟换登车牌、仅剩 8 座，且无 08:30 直达 KLIA2 班次。',
    sourceUrl: 'https://www.busonlineticket.com/booking/ipoh-to-klia2-bus-tickets',
  },
  {
    date: '2026-12-09',
    placeId: 'qing-xin-ling',
    originalPlan: 'Day 1 南郊备选清心岭与主线极乐洞需重点排查停业/临时封闭风险。',
    updatedPlan: '确认极乐洞（2026-10-03）与清心岭（2026-10-28）均已完成防落石加固重开！周一 12/14 开放，但两处均执行暴雨闭园 SOP，且清心岭必须走 Jalan Usaha/Tenaga 新通道。',
    reason: '《The Star》（2026-11-09）与 Citizens Journal（2026-11-15）30 天内一手新闻证实，推翻旧地图“关闭中”缓存。',
    sourceUrl: 'https://cj.my/160835/kek-look-tong-and-qing-xin-ling-reopen-at-gunung-rapat/',
  },
  {
    date: '2026-12-09',
    placeId: 'tasik-cermin',
    originalPlan: 'Day 1 上午游览镜湖（旧资料多按 RM 7–12 估算）。',
    updatedPlan: '同步官网实时最新票价：非大马公民成人 TC1 入园 RM 15、入园+游船 RM 42、TC2 游船 RM 30；旺季暂停网售，改为现场购票。',
    reason: '2026-12-09 内置浏览器直查 tasikcermin.com/eticket/ 实时票务页面。',
    sourceUrl: 'https://tasikcermin.com/eticket/',
  },
  {
    date: '2026-12-09',
    placeId: 'fai-kee-fish-head',
    originalPlan: '辉记鱼头米作为 Day 1 周一午餐备选或 Day 2 周二午餐。',
    updatedPlan: '将辉记鱼头米移至 Day 2（周二）午餐，Day 1（周一）锁定乐会居鸡丝河粉 + 同街奇峰豆腐花 + 新荣香 + August Healing（此三家周二全休！）。',
    reason: '交叉审计抓出体育馆 43 号档存在「周一休 vs 周四休」来源冲突，而周二双方均确认营业；同时周一是奇峰/新荣香/August Healing 唯一共同营业日。',
  },
  {
    date: '2026-12-09',
    placeId: 'sin-kar-seng',
    originalPlan: 'Day 1 晚优先球场润记或新嘉盛，Day 2 晚再吃另一家或安记。',
    updatedPlan: 'Day 1 晚固定球场润记（仅晚市 17:00+）+ 糖水街/PALO 101/CU Mart 一条线；Day 2 逛完打扪柚子园后顺路 10 分钟赴巴占「新嘉盛茶餐室」（待朋友确认定位）。',
    reason: '定位到巴占新嘉盛紧邻打扪果园，且实核 PALO 101 是市区唯一未停业的 CU Mart（Greentown/Bercham 已闭店），两晚路线大幅减少折返。',
  },
];

// Remaining unverified items (100% honest!)
const unverifiedItems = [
  {
    id: 'unv-day3-bus',
    placeId: 'bus-ipoh-klia2',
    title: '12/16 返程直达 KLIA T2 车票尚未购票',
    reason: '2026-12-09 实查 YoYo 08:00 仅余 8 座，余票随时变动，未实际下单前不可判为安全。',
    howToConfirm: '立即打开 BusOnlineTicket 或 YoYo 官网锁定 08:00（或 07:00）直达 KLIA2 车票，或改订 ETS EP9123。',
  },
  {
    "id": "unv-day0-pickup",
    "placeId": "sepang-circuit",
    "title": "12/13 雪邦赛场会合点与实际散场时间",
    "reason": "暂定赛程 22:05 冲线；尚未确认公共接车区、入口限制及朋友车辆停车位置。",
    "howToConfirm": "朋友确认具体公共集合点及停车区；如不能安全抵达，和司机确认 T2 的具体公共接人点。"
  },
  {
    id: 'unv-sin-kar-seng',
    placeId: 'sin-kar-seng',
    title: '朋友推荐的「新嘉盛」具体分店定位待朋友一眼核对',
    reason: '全网匹配怡保「新嘉盛茶餐室（223 Jalan Bercham，芽菜鸡）」，但需确认是否与朋友口中指的为同一家而非同音海鲜大炒。',
    howToConfirm: '出发前把 `Restoran New Kah Seng, 223 Jalan Bercham` 谷歌地图截图发给怡保朋友确认即可。',
  },
  {
    id: 'unv-xi-yang',
    placeId: 'xi-yang-cha-pu',
    title: '喜洋茶铺（Taman Ipoh Jaya）近 90 天实时营业状态',
    reason: '最新公开地图快照为 2026-02 且评论数较少，难以仅凭网页担保 12/15 当早必然营业。',
    howToConfirm: '12/15 早上 08:30 查 Google Maps 或电询 +60 12-520 1668，不开直接去明阁/翠月楼。',
  },
  {
    id: 'unv-fai-kee-mon',
    placeId: 'fai-kee-fish-head',
    title: '辉记鱼头米（体育馆 43 号档）周一 vs 周四休市冲突',
    reason: 'Google 地图标周四休、部分华文美食实拍称周一休，未电话实拨证实前不强行判定。',
    howToConfirm: '已安全调至周二午餐（双方均认开）；如需周一吃请先电询 +60 16-838 9558 或去市区冷气店。',
  },
  {
    id: 'unv-weather-caves',
    placeId: 'kek-lok-tong',
    title: '极乐洞与清心岭 12/14 当日降雨临时闭园状态（及清心岭重开后最新外籍票价）',
    reason: '两处 2026 年 10 月重开后均启用严格暴雨预警闭园制度；清心岭重开后外籍票价新闻未公示。',
    howToConfirm: '12/14 早上起床先看实时天气雷达，若选清心岭先致电 +60 5-312 4140 或刷其 FB 专页。',
  },
  {
    id: 'unv-ming-yue-stock',
    placeId: 'ming-yue-peanut-candy',
    title: '明裕食品 12/15 当日花生糖准确出炉时间与限购份数（1kg vs 2kg）',
    reason: '每日手炒批次与限购会随人流微调，高峰期电话较少接听，无法远程保证必有现货。',
    howToConfirm: '11:00–11:15 带足现金到场站队，若遇停炉无缝切换市区新荣辉花生糖。',
  },
  {
    id: 'unv-han-chin-cancel',
    placeId: 'han-chin-pet-soo',
    title: '闲真别墅 12/15 11:00 场是否临时出现退票',
    reason: '2026-12-09 实时核查 11:00 已满、14:00/15:30 关闭；仅存在极低概率有人退票。',
    howToConfirm: '出发前每日顺手刷新一次 ipohworld.org/booking/，同时提前锁定隔壁何人可博物馆免费位。',
  },
];

const tripData = {
  meta: {
    version: '2.0.0',
    title: '怡保手账 · Ipoh & KL 2026',
    subtitle: '吉隆坡转场与怡保南洋老城、喀斯特山水、白咖啡及返程红线守护',
    timezone: 'Asia/Kuala_Lumpur',
    dateRange: '2026-12-13（周日）— 2026-12-16（周三）',
    lastVerifiedAt: '2026-12-09 06:30 MYT',
    publishedAt: '2026-12-09 06:45 MYT',
    dataScope: 'PUBLIC_SANITIZED',
    privacyNotice: '本公开版已严格脱敏：不含私人住址/精确坐标、航班订单号、私人接车联系方式、门禁/预约密码及原始聊天记录。完整私人信息仅限在您手机本机导入私人包或使用私用离线 HTML 查看。',
    weatherOutlook: '12 月中旬为东北季风期，西海岸（吉隆坡/怡保）受蒂迪旺沙山脉屏障，上午多晴热（24–32°C），14:00–18:00 易发局部雷阵雨。',
    currencyHint: '参考汇率：1 MYR ≈ 1.65 RMB（仅作大致估算，以银行/支付平台实时汇率为准）；怡保传统茶室、明裕花生糖与安记高度依赖现金！',
  },
  pretripChecklist,
  days,
  places,
  changelog,
  unverifiedItems,
  emergencyContacts: [
    { label: '马来西亚统一紧急报警 / 急救 / 消防', number: '999', note: '全国通用 24 小时紧急热线' },
    { label: '中国驻马来西亚大使馆领事保护热线', number: '+60 3-2164 5301', note: '如护照遗失或重大突发事件求助' },
    { label: '外交部全球领事保护与服务应急热线', number: '+86-10-12308', note: '24 小时中文领保热线' },
    { label: 'KL Sentral Dr. Locker 驻点值守', number: '+60 10-270 0757', note: '行李柜取件异常时联系' },
  ],
};

// Initial live-updates.json (separate remote-update layer for GitHub Actions & Gemini cloud grounding!)
const liveUpdates = {
  version: '2.0.0-init',
  updatedAt: '2026-12-09 06:45 MYT',
  updatedBy: 'Initial Multi-Agent Audit (2026-12-09)',
  alerts: [
    {
      id: 'alert-init-bus',
      level: 'critical',
      title: '12/16 返程 YoYo 08:00 直达 KLIA2 仅余 8 座（尚未购票）',
      body: '2026-12-09 实时查得 BusOnlineTicket 08:00 班次 RM 55 仅剩 8 座；同页 08:30 Aerobus 终到 KL Sentral 而非 KLIA2，请立即购票并核对终点！',
      dayId: 'day3',
      placeId: 'bus-ipoh-klia2',
      createdAt: '2026-12-09 06:30 MYT',
      source: 'manual',
      sourceUrl: 'https://www.busonlineticket.com/booking/ipoh-to-klia2-bus-tickets',
    },
    {
      id: 'alert-init-hanchin',
      level: 'warning',
      title: '闲真别墅 12/15 官网实查：11:00 已满、14:00/15:30 关闭',
      body: '已将 Day 2 下午主线无缝调整为隔壁 10 米「何人可博物馆（免费+送凉茶）」+ 闲真外观打卡；仍建议行前顺手刷新官网看 11:00 是否有退票。',
      dayId: 'day2',
      placeId: 'han-chin-pet-soo',
      createdAt: '2026-12-09 06:30 MYT',
      source: 'manual',
      sourceUrl: 'https://www.ipohworld.org/booking/',
    },
    {
      id: 'alert-init-reopen',
      level: 'info',
      title: '好消息：极乐洞与清心岭均已于 2026 年 10 月安全升级重开',
      body: '周一（12/14）均可开放（暴雨天执行临时闭园机制）；清心岭旧翡翠园入口已封闭，须走 Jalan Usaha/Tenaga 新路。',
      dayId: 'day1',
      placeId: 'qing-xin-ling',
      createdAt: '2026-12-09 06:30 MYT',
      source: 'manual',
      sourceUrl: 'https://cj.my/160835/kek-look-tong-and-qing-xin-ling-reopen-at-gunung-rapat/',
    },
  ],
  placeOverrides: {},
  pendingSuggestions: [],
  lastCloudCheck: {
    ranAt: '尚未启用云端定时巡检（需在 GitHub 仓库配置 GEMINI_API_KEY Secret 后自动激活）',
    model: 'gemini-2.5-flash (Google Search grounding)',
    status: 'skipped_no_key',
    summary: '未配置 Gemini API Key 时，手机端仍可随时通过 GitHub Actions 手动更新并实时同步。',
  },
};

// Build consolidated evidence index for research/evidence-index.json
const evidenceIndex = [];
for (const p of Object.values(places)) {
  for (const e of p.evidence) {
    evidenceIndex.push({
      placeId: p.id,
      placeName: p.nameZh,
      fact: e.fact,
      url: e.url,
      sourceType: e.sourceType,
      publishedDate: e.publishedDate,
      queriedDate: e.queriedDate,
      confidence: e.confidence,
      hasConflict: p.conflicts.length > 0,
    });
  }
}

// Write files cleanly
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });

const tripJsonStr = sanitizePublicText(JSON.stringify(tripData, null, 2));
const liveJsonStr = sanitizePublicText(JSON.stringify(liveUpdates, null, 2));
const evidenceStr = sanitizePublicText(JSON.stringify({ generatedAt: '2026-12-09', totalRecords: evidenceIndex.length, records: evidenceIndex }, null, 2));

fs.writeFileSync(path.join(ROOT, 'data', 'trip.json'), tripJsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'trip.json'), tripJsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'data', 'live-updates.json'), liveJsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'live-updates.json'), liveJsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'research', 'evidence-index.json'), evidenceStr, 'utf8');

// Verify all referenced images actually exist on disk!
let totalPhotoRefs = 0;
let missingPhotos = [];
for (const d of days) {
  const f = path.join(ROOT, 'public', d.heroImage.replace(/^\.\//, ''));
  if (!fs.existsSync(f)) missingPhotos.push(d.heroImage);
}
for (const p of Object.values(places)) {
  for (const ph of p.photos) {
    totalPhotoRefs++;
    const f = path.join(ROOT, 'public', ph.src.replace(/^\.\//, ''));
    if (!fs.existsSync(f)) missingPhotos.push(ph.src);
  }
}

// Strict privacy gate on public JSON!
const FORBIDDEN_PATTERNS = [
  /Jalan Lapangan(?!\s+Siber)/i,
  /\bAK\d{3}\b/,
  /[a-zA-Z0-9._%+-]+@gmail\.com/i,
  /AIzaSy/,
  /gho_/,
  /sk-/,
];
const leaked = FORBIDDEN_PATTERNS.filter((re) => re.test(tripJsonStr) || re.test(liveJsonStr)).map((r) => r.toString());

console.log(`Built data/trip.json: ${Object.keys(places).length} places, ${days.length} days, ${totalPhotoRefs} verified photo refs, ${evidenceIndex.length} evidence citations.`);
console.log(`Missing photos: ${missingPhotos.length}`, missingPhotos);
console.log(`Public privacy check leaked terms: ${leaked.length}`, leaked);
if (missingPhotos.length > 0 || leaked.length > 0) {
  process.exit(1);
}
