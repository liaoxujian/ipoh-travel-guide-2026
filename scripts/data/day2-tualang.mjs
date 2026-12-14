// 12/15 revision after the user's 12/14 visit, applied after the original itinerary snapshot.
const date = '2026-12-14';
const dayLabel = '12/15（周二）';
const samPohSource = 'https://www.malaysia.travel/explore/5-stunning-cave-temples-to-visit-in-ipoh';
const sunMeeSource = 'https://www.waze.com/live-map/directions?to=place.ChIJsYVP6-XhyjERpKL7wIUWxco';
const tt5Source = 'https://www.tt5perak.com/';
const chooiYueMap = 'https://www.google.com/maps/search/?api=1&query=Chooi+Yue+Dim+Sum+Ipoh';
const luenFongMap = 'https://www.google.com/maps/search/?api=1&query=Luen+Fong+Restaurant+19+Jalan+Pasar+Tanjung+Tualang';

function photo(file, caption, role, author, license, sourceName, sourceDate) {
  return {
    src: `./images/${file}`,
    caption: `${caption}（缩小后发布）`,
    role,
    author,
    license,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(sourceName)}`,
    sourceDate,
  };
}

const sunMeeFong = {
  id: 'sun-mee-fong-tualang',
  nameZh: '督亚冷新美芳海鲜楼',
  nameLocal: 'Sun Mee Fong Seafood Restaurant',
  category: 'food',
  dayIds: ['day2'],
  area: '督亚冷 · Jalan Pasar',
  address: '21 & 23, Jalan Pasar, 31800 Tanjung Tualang, Perak',
  googleMapsQuery: 'Sun Mee Fong Seafood Restaurant, 21 & 23 Jalan Pasar, Tanjung Tualang',
  googleMapsPlaceId: 'ChIJsYVP6-XhyjERpKL7wIUWxco',
  coords: { lat: 4.32568, lng: 101.05555 },
  phone: '+60 5-360 9321',
  hours: '周二地图公示 11:30–20:30',
  targetDayLabel: dayLabel,
  targetDayStatus: 'needs_confirmation',
  statusNote: '周二营业时间有公开地图记录，临时休息、当天虾货和报价待向店家确认。',
  priceRange: '河虾按重量报价，过秤前问每公斤价、起点重量及加工费',
  durationHint: '约 60–90 分钟',
  verdict: '把行程预算留给一盘清蒸中大号罗氏沼虾。',
  summary: '从三宝洞开往督亚冷镇上的 Jalan Pasar。新美芳和相邻门牌的联芳可以现场比同规格报价。',
  story: '督亚冷的招牌是罗氏沼虾，马来语叫 udang galah。个头大、头部肥，不同规格和货源的报价会有差别。第一次吃可以选清蒸或姜葱，先吃清楚虾的本味。',
  highlights: ['清蒸罗氏沼虾', '中大规格先称重', '隔壁一带可比价'],
  orderingTips: ['两人可先问能否只点约 500 克，再配一盘青菜；按食量增点。', '预算示例：RM140/kg × 0.5kg = RM70，只是算账示例；店内当日报价另问。', '可问清蒸是否另收费；若河虾太贵，只点一道河鲜或问当天有没有白须公、鱼丸等。'],
  practicalTips: ['出发前打给新美芳确认营业和虾货；地点在督亚冷镇上，和 TT5 的入口不同。', '同街备选联芳在 Jalan Pasar 19 号。合家欢在 Jalan Homan 37 号，出发或预订前可用店家公开号码 +60 16-514 0076。'],
  extraLinks: [
    { label: '联芳海鲜楼｜同街比价', url: luenFongMap },
    { label: '合家欢｜公开电话 WhatsApp', url: 'https://wa.me/60165140076' },
    { label: '当地河虾探店实拍', url: 'https://www.youtube.com/watch?v=XcSizdHXBGc' },
  ],
  pros: ['适合这次想吃本地河虾的目的', '附近数家同类店可比较当天报价'],
  cons: ['大虾按时价，鲜虾库存未确认'],
  photos: [
    photo('tualang-prawn-01.jpg', '霹雳州安顺市场的罗氏沼虾实拍，供辨认品种和体型；新美芳当天的虾货以到店为准', 'food', 'Puiyean88', 'CC BY-SA 4.0', 'Freshwater_prawns.jpg', '2023-02-01'),
  ],
  evidence: [{
    fact: 'Waze 公示新美芳地址及周二 11:30–20:30，电话 +60 5-360 9321。',
    url: sunMeeSource,
    sourceType: 'maps_review',
    publishedDate: '',
    queriedDate: date,
    confidence: 'needs_confirmation',
  }],
  verificationStatus: 'needs_confirmation',
  lastVerified: date,
  isMainline: true,
};

const tt5 = {
  id: 'tt5-tin-dredge',
  nameZh: 'TT5 五号采锡船',
  nameLocal: 'Tanjung Tualang Tin Dredge No. 5',
  category: 'heritage',
  dayIds: ['day2'],
  area: '华都牙也 Batu Gajah · 回怡保方向',
  address: '9th KM, Jalan Tanjung Tualang, 31000 Batu Gajah, Perak',
  googleMapsQuery: 'Tanjung Tualang Tin Dredge No. 5, Batu Gajah, Perak',
  googleMapsPlaceId: 'ChIJJ41JT0vhyjER6TeoCVWsi6Y',
  coords: { lat: 4.396833, lng: 101.053111 },
  officialUrl: tt5Source,
  hours: '官网公示 09:00–18:00；以当天预约和天气为准',
  targetDayLabel: dayLabel,
  targetDayStatus: 'conditional',
  statusNote: '有兴趣且当日有票再去；官网说明仅线上售票。',
  priceRange: '官网票价 RM38（4 岁及以上）；项目与时段以选票页面为准',
  durationHint: '预留约 45–60 分钟',
  verdict: '想看一件怡保老街看不到的东西，就去看真正的采锡船。',
  summary: '采锡船在督亚冷镇往怡保的 Batu Gajah 一侧。午餐后看一次工业遗产，随后回怡保。',
  story: '这艘浮在矿湖上的铁船相当于一座浮动工厂，能一边挖起泥沙，一边筛选锡矿。以前走过街市、洞庙，来这里看到的是近打谷另一面。',
  highlights: ['矿湖上的实物采锡船', '从巨型挖斗和钢架了解采锡工序'],
  practicalTips: ['官网先选当天场次，确认票包含的项目。想上船穿包脚鞋。', '如果雷雨、无票或已经累了，直接回怡保；愿意拍建筑再考虑凯利古堡，两站择一。'],
  extraLinks: [
    { label: 'TT5 官网与线上买票', url: tt5Source },
    { label: '金宝锡矿馆（仅在确认下午开放后替换）', url: 'https://www.google.com/maps/search/?api=1&query=Kinta+Tin+Mining+Gravel+Pump+Museum+Kampar' },
  ],
  pros: ['沿回程选停', '实物工业遗产和市区小景点体验不同'],
  cons: ['门票比古堡高', '户外体验受天气和当日票况影响'],
  photos: [
    photo('tt5-dredge-01.jpg', 'TT5 采锡船历史实拍', 'scene', 'Tony Ng', 'CC BY-SA 3.0', 'TT5_Tin_Dredge_-_panoramio_(1).jpg', '2011-11-05'),
    photo('tt5-dredge-02.jpg', 'TT5 采锡船另一角度的历史实拍', 'detail', 'Tony Ng', 'CC BY-SA 3.0', 'TT5_Tin_Dredge_-_panoramio_(3).jpg', '2011-11-05'),
  ],
  evidence: [{
    fact: '运营方官网公布 09:00–18:00、4 岁及以上 RM38、仅线上售票。',
    url: tt5Source,
    sourceType: 'official',
    publishedDate: '',
    queriedDate: date,
    confidence: 'official_active',
  }],
  verificationStatus: 'official_active',
  lastVerified: date,
  isMainline: false,
};

export function applyDay2Tualang(trip, live) {
  const day = trip.days.find((entry) => entry.id === 'day2');
  const breakfast = day.blocks.find((block) => block.id === 'd2-b1');
  Object.assign(day, {
    title: '广式早茶、三宝洞与督亚冷河虾',
    tagline: '在新街场喝早茶，上午补三宝洞，午餐专程吃罗氏沼虾。回程想加一站，就选 TT5 采锡船或凯利古堡。',
    heroImage: './images/sam-poh-tong-03.jpg',
    heroCaption: '三宝洞实拍：凉亭、锦鲤池与石灰岩山壁',
    weatherSummary: '近打谷雷雨以当天 METMalaysia 预警为准。上午先补洞庙，午餐后根据天气决定是否加站。',
    paceNote: '补上早茶与三宝洞，剩下时间交给一顿河鲜。糖水街留在回怡保后有精神的时候。',
    keyReminders: [
      '早餐首选明阁香港点心（新街场），翠月楼在另一街区，排队太久再开车过去。',
      '三宝洞周二官方旅游资料列 08:00–14:00，免费；建议 10:00 前后到。',
      '出发前问新美芳营业及虾货；点单明确每公斤价格、起点重量和加工费。',
      '午餐后 TT5、凯利古堡择一或直接回怡保；今晚早点整理行李，给 12/16 返程留缓冲。',
    ],
    redlineBanner: {
      level: 'warning',
      title: '三宝洞上午去，河虾称重前先问价',
      detail: '三宝洞 14:00 闭门；若早茶排队太久先补洞庙。督亚冷河虾按规格和重量报价，确认总价再点。',
    },
    routeSourceNote: '时间为自驾行程建议。三宝洞参考马来西亚旅游局；新美芳参考地图公示，虾价即时确认；采锡船以运营方票务为准。',
    routeSchematic: [
      { label: '明阁香港点心｜08:15–09:15', area: 'Jalan Leong Sin Nam · 凤爪、烧卖、虾饺', modeToNext: '自驾去 Gunung Rapat' },
      { label: '三宝洞｜09:45–10:30', area: '上午补洞庙，免费入场', modeToNext: '自驾南下督亚冷' },
      { label: '督亚冷新美芳｜11:45–13:15', area: 'Jalan Pasar 吃河虾，联芳同街备选', modeToNext: '沿 Batu Gajah 方向回怡保' },
      { label: '午餐后看体力选一站', area: 'TT5 采锡船或凯利古堡；也可直接回怡保', modeToNext: '返回怡保' },
      { label: '怡保糖水街｜傍晚可选', area: '吃碗糖水，早点回去整理行李' },
    ],
    blocks: [
      {
        ...breakfast,
        timeWindow: '08:15–09:15（建议）',
        title: '明阁香港点心｜凤爪、烧卖、虾饺',
        subtitle: 'Jalan Leong Sin Nam 的广式早茶。留点胃口给午餐河虾；若排很久，改去翠月楼或先去三宝洞。',
        planBIds: [],
        planBNote: '翠月楼（Chooi Yue Dim Sum）位于 Taman Ipoh Selatan，地图列周二开门。两店实际到店情况以当天为准。',
        transferNote: '翠月楼在另一个街区，需开车过去；导航见明阁地点卡的参考链接。',
      },
      {
        id: 'd2-sam-poh-tong',
        timeWindow: '09:45–10:30（建议）',
        title: '补游三宝洞 Sam Poh Tong',
        subtitle: '12/14 下午遇到关闭，改在上午补上。看洞庙、岩壁与前院园林；马来西亚旅游局列周二 08:00–14:00、免费。',
        placeId: 'sam-poh-tong',
        priority: 'core',
        weatherNote: '雷雨或现场临时关闭就跳过；下雨时留意台阶湿滑。',
        planBNote: '若赶不上开放时段，直接接下午餐，不为补洞庙折返。',
      },
      {
        id: 'd2-tualang-prawns',
        timeWindow: '11:45–13:15（建议）',
        title: '督亚冷河虾午餐｜新美芳与同街联芳',
        subtitle: '点一盘称重的清蒸中大号罗氏沼虾。先问新美芳和隔壁联芳同规格单价，再决定吃哪家。',
        placeId: sunMeeFong.id,
        priority: 'core',
        transferNote: '午餐导航到督亚冷镇 Jalan Pasar；TT5 采锡船是回程的另一个定位。',
        planBNote: '若店休或缺货，可去联芳或联系合家欢；报价超出预算就改点当日河鲜或回怡保。',
      },
      {
        id: 'd2-tt5-optional',
        timeWindow: '13:45 后（可选）',
        title: '回程选一站｜TT5 采锡船或凯利古堡',
        subtitle: '优先 TT5，实物采锡船比较少见；想拍建筑可换凯利古堡。吃完累了就直接回城。',
        placeId: tt5.id,
        priority: 'flexible',
        planBIds: ['kellies-castle'],
        planBNote: 'TT5 官网 RM38，先查在线票；古堡可查看官网当日外籍票价。雷雨、没票都可直接回怡保。',
      },
      {
        id: 'd2-tong-sui-optional',
        timeWindow: '17:30 后（可选）',
        title: '回怡保吃碗糖水｜糖水街',
        subtitle: '如果还没去、晚上也有胃口，就挑一个摊喝糖水。没精神便休息。',
        placeId: 'tong-sui-kai',
        priority: 'flexible',
        transferNote: '周二个别摊位可能轮休；保留晚上整理行李的时间。',
      },
    ],
    alternativesSection: [
      {
        label: '想省时间和预算',
        triggerCondition: '雷雨、没有兴致，或午餐已经吃够',
        placeIds: ['tong-sui-kai'],
        explanation: '早点回怡保，糖水街按体力决定。如果还有手信没买，也可先问明裕花生糖有没有货再过去。',
      },
      {
        label: '金宝锡矿馆｜仅在确认下午开放后替换',
        triggerCondition: '想看砂泵采矿展，且馆方确认周二下午开门',
        placeIds: [],
        explanation: '公开目录对周二下午开放时段有出入。督亚冷过去约 20 分钟；问到开放再去，并用它替换 TT5 或古堡。',
      },
    ],
  });

  const cave = trip.places['sam-poh-tong'];
  const dimSum = trip.places['ming-court-dim-sum'];
  const sweets = trip.places['tong-sui-kai'];
  Object.assign(cave, {
    dayIds: [...new Set([...cave.dayIds, 'day2'])],
    targetDayLabel: '12/14（周一）、12/15（周二）',
    nameZh: '三宝洞 Sam Poh Tong',
    hours: '旅游局公示周一至周五 08:00–14:00',
    statusNote: '12/14 下午已遇关闭；12/15 改在上午补游，以当天现场为准。',
    evidence: [
      ...cave.evidence,
      { fact: '马来西亚旅游局列周一至周五 08:00–14:00、免费入场。', url: samPohSource, sourceType: 'official', publishedDate: '', queriedDate: date, confidence: 'official_active' },
    ],
  });
  dimSum.hours = '周二晨间营业见公开目录；常见 06:00 开门，收档时间资料有出入';
  dimSum.statusNote = '建议 08:15 左右到，若休息或排队太久，可改去翠月楼。';
  dimSum.extraLinks = [{ label: '备选：翠月楼港式点心（另一街区）', url: chooiYueMap }];
  sweets.dayIds = [...new Set([...sweets.dayIds, 'day2'])];
  trip.places[sunMeeFong.id] = sunMeeFong;
  trip.places[tt5.id] = tt5;

  trip.pretripChecklist = trip.pretripChecklist.filter((item) => item.id !== 'book-museum-day2');
  trip.unverifiedItems = trip.unverifiedItems.filter((item) => !['unv-xi-yang', 'unv-han-chin-cancel'].includes(item.id));
  live.alerts = live.alerts.filter((item) => item.id !== 'alert-init-hanchin');
  return { trip, live };
}
