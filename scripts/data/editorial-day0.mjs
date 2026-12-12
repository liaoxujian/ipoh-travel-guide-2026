// Hand-crafted Chinese editorial content for Day 0 (KL Sunday 2026-12-13)
// All factual hours, prices, rules, and risks are grounded in Agent 1 + Agent 4 Cross-Audit (2026-12-09).

export const DAY0_EDITORIAL = {
  'klia-t2': {
    nameZh: '吉隆坡国际机场 2 号航站楼（KLIA T2）',
    nameLocal: 'KLIA Terminal 2 (klia2) / Gateway@klia2',
    category: 'transport',
    area: '雪邦 · KLIA T2',
    hours: '全天 24 小时开放；Gateway@klia2 商业区多数餐饮 06:00–22:00，部分 24 小时',
    targetDayStatus: 'open',
    statusNote: '周日清晨落地；中国电子护照提前填妥 MDAC 可直接走入境自助闸门（Autogate）',
    priceRange: '入境免签（中马互免协议，单次 ≤30 天）；机场简餐约 RM 15–35',
    durationHint: '入境 + 过关 + 步行至 L1 交通枢纽约 40–60 分钟',
    verdict: '红眼航班落地第一关：先用电子护照走自助闸门省下排长队，再下楼吃口热食、坐便宜大巴进城。',
    summary: '2023 年正式更名为 KLIA Terminal 2（本地人及售票网仍习惯写 klia2）。下飞机后一路沿着「Arrival → Immigration → Gateway@klia2」走，所有巴士、快线、便利店、淋浴舱都集中在相连的 Gateway@klia2 大楼。',
    story: 'KLIA T2 是为亚洲低成本航空专门打造的超级航站楼，特点就是——走路真的很长。如果停靠在较远的 P/Q 卫星指廊，单是走天桥回主楼就要 15 分钟。好消息是自 2024 年 6 月起，中国大陆电子护照持有人只要提前填好电子入境卡 MDAC，就能直接走 Autogate 自助闸门刷脸过关，往往十来分钟就能走出禁区。\n\n走出到达厅进入 Gateway@klia2，先别急着在到达口买高价电话卡或急着冲大巴——在 Level 2 / Level 2M 可以先买杯热美禄或拉茶醒醒神，去洗手间洗把脸，再乘扶梯下到最底层 Level 1 交通枢纽买车票。',
    trivia: [
      'KLIA T2 的 Skybridge 跨跑道天桥全长约 300 米，是全球少数直接跨过飞机滑行道的航站楼行人天桥，落地清晨常能隔窗看亚航红白机群滑过脚下。',
      '订票和打车软件里「klia2」「KLIA Terminal 2」「KLIA2 Transportation Hub」指的都是同一座楼，但千万别错点成 2 公里外的 KLIA Terminal 1（T1）。'
    ],
    highlights: [
      '中国电子护照 + 已填 MDAC 可直接走 Autogate 自助通关',
      'Gateway@klia2 集齐 24h 便利店、热食、换汇与 L1 巴士枢纽',
      '全室内空调动线，红眼落地无需日晒雨淋'
    ],
    practicalTips: [
      '进 L1 巴士候车闸机前务必先上洗手间、买好水：现在扫码进站后没有洗手间且不能二次出入',
      '请区分两个机场点位：坐进城/回程大巴去 Gateway@klia2 Level 1 交通枢纽（Transportation Hub）；若晚间司机确认到机场接人，请约定 KLIA T2 到达公共接客区（勿去 KLIA T1）',
      '抵达大厅 ATM 银联/Visa 取现通常比柜台现金换汇汇率更友好，建议取少量马币零钱（RM 100–200 应急，怡保老字号与明裕花生糖只收现金）',
      '如真困到睁不开眼，Gateway@klia2 Level 1 就有陆侧 CapsuleTransit 钟点舱与独立淋浴间'
    ],
    pros: ['所有地面交通（大巴/快线/电召车）都在同一栋空调楼内无缝衔接', '24 小时餐饮、便利店与药妆齐全'],
    cons: ['P/Q 登机口步行距离很长，红眼落地易觉疲惫', 'L1 巴士闸口实行封闭候车，提前买票别太早刷码进闸'],
    risks: ['务必确认已于抵达前 3 天内（12/11–12/13）完成免费 MDAC 申报，否则无法走 Autogate 且会被边检要求现场补填']
  },

  'klia-bus-klsentral': {
    nameZh: 'KLIA T2 → KL Sentral 机场大巴',
    nameLocal: 'Aerobus / SkyBus / Airport Coach (KLIA2 L1 Hub)',
    category: 'transport',
    area: 'KLIA T2 L1 → KL Sentral',
    hours: '约 04:30–次日 01:30 滚动发车，上午多家运营商合计约每 30 分钟一班',
    targetDayStatus: 'open',
    statusNote: '2026-12 实时票价已统一调至 RM 16（非旧攻略 RM 10–13），周日早班车况顺畅',
    priceRange: 'RM 16.00 / 成人单程（各运营商基本同价；线上代订券柜台换登车二维码可能加收 RM 1）',
    durationHint: '周日清晨车程约 60–75 分钟（含候车预留 08:15–09:45）',
    verdict: '性价比最高、最契合你的首选进城方式：RM 16 直接睡一觉到中环广场，比快线省下 RM 39。',
    summary: '在 Gateway@klia2 Level 1 交通枢纽（Transportation Hub）购票上车，Aerobus、Airport Coach、SkyBus、Suasana Edaran 轮流发车，买最近一班即可，终点直达 KL Sentral 底层巴士站。',
    story: '从吉隆坡机场到市区其实有 55 公里，坐便宜大巴是最舒服的「红眼补觉车厢」——上车吹着冷气、拉上窗帘，一小时出头正好把红眼航班的疲惫睡掉一半。周日上午吉隆坡进城方向几乎不堵车，大巴体验非常从容。\n\n唯一要提醒的是 2026 年的新变化：过去老攻略常写 RM 10 或 RM 12，如今官网平台 `ttklia.com` 与现场价已普遍统一到 **RM 16**；且 L1 巴士区现在全面实行二维码闸机（QR Boarding Pass），如果在第三方平台买了电子券，记得先去售票柜台换印带二维码的纸质/正式登车牌，别直接拿订单截图去刷闸机。',
    highlights: [
      'RM 16 亲民票价，车厢配大件行李舱',
      '上午 08:45 / 09:15 / 09:45 / 10:15 频密发车，随到随买最近一班',
      '直达 KL Sentral 底层，上楼就是 Dr. Locker 行李柜与轻轨/地铁'
    ],
    practicalTips: [
      '直接到 L1 售票柜台或自助机买下一班最快发车的运营商（Aerobus / SkyBus / Airport Coach 皆可），省去第三方换票手续费',
      '下车点在 KL Sentral Lower Ground（底层），跟着「KL Sentral / NU Sentral / Stesen Sentral」扶梯上一层即可找行李柜',
      '上车放行李时顺手记下车牌号，带一件薄外套，马来西亚大巴冷气常开得很足'
    ],
    pros: ['价格仅为机场快线的三分之一（省 RM 39/人）', '直达 KL Sentral 核心换乘枢纽，周日上午路况畅通'],
    cons: ['刷码进入候车闸机后无洗手间且不能出入', '若遇暴雨或晚高峰可能拉长至 90 分钟'],
    risks: ['旧攻略 RM 10–13 价格已过时，请按 RM 16 预算；切勿在机场存行李，避免夜间还要专程折返机场']
  },

  'klia-ekspres': {
    nameZh: 'KLIA Ekspres 机场快线（应急备选）',
    nameLocal: 'KLIA Ekspres (KLIA T2 Platform A → KL Sentral)',
    category: 'transport',
    area: 'KLIA T2 → KL Sentral',
    hours: '每日约 05:00–次日 00:00，每 20 分钟一班，直达不停站',
    targetDayStatus: 'open',
    statusNote: '2026-12 现行票价 RM 55（2027-01-01 起官宣涨至 RM 65）；仅作赶时间/堵车应急备选',
    priceRange: 'RM 55.00 / 成人单程（官网/App 购票享 9 折约 RM 49.50）',
    durationHint: '33 分钟准点直达 KL Sentral',
    verdict: '平时不必多花这笔钱；但若航班大幅延误、暴雨或极度赶时间，它是完全无视堵车的定海神针。',
    summary: 'KLIA T2 站台直发 KL Sentral，全程 33 分钟零堵车。作为便宜大巴的应急 Plan B（以及 Day 3 返程若走 ETS 火车时的黄金接驳）。',
    story: '机场快线就像是吉隆坡进城的「时间保险」：正常情况下周日早上坐 RM 16 大巴慢慢晃进城更舒服划算；只有在航班延误、外面暴雨如注、或者 Day 3 返程改坐 ETS 火车需要死卡时间的时候，才值得掏出这 RM 55 买个绝对准点。值得一提的是，官方已宣布 2027 年 1 月 1 日起涨价到 RM 65，咱们 12 月这趟正好赶在涨价前。',
    highlights: ['33 分钟直达 KL Sentral，无视高速堵车', '车厢宽敞配免费 Wi-Fi 与大型行李架', '官网/App 购票约 RM 49.50'],
    practicalTips: ['刷官网 QR 码或 Visa/Mastercard 感应卡直接进闸，无需排队取票', '注意区分蓝色 KLIA Transit（站站停 39 分钟）与紫色 KLIA Ekspres（直达 33 分钟），同价优先选直达'],
    pros: ['绝对准时、不堵车、车厢极安静'],
    cons: ['比大巴贵 RM 39/人，周日早班非必要'],
    risks: ['单程较贵，平时按大巴优先即可']
  },

  'kl-sentral-luggage': {
    nameZh: 'KL Sentral 24 小时自助行李寄存',
    nameLocal: 'Dr. Locker @ KL Sentral (Level 1 & Level 2)',
    category: 'rest',
    area: 'KL Sentral 中环广场',
    hours: '每日 24 小时开放（周日 19:30–21:00 取包完全可用；L2 白天有专人值守）',
    targetDayStatus: 'open',
    statusNote: '旧人工寄存柜台已撤，Dr. Locker 为站内唯一官方寄存点；按单次存取设计，切勿中途反复开柜',
    priceRange: '小柜 RM 10｜中柜 RM 20–30｜大柜 RM 50–55 / 24 小时（无现金扫码/刷卡为主，亦备少量现金）',
    durationHint: '存/取行李约 10 分钟；下楼即接 KL Sentral LG 机场大巴站（Jalan Tun Sambanthan 一侧）',
    verdict: '若把行李带进了市区，可在 KL Sentral 临时寄存；不过首晚统一优先轻装，在 T2 寄好再进城通常更顺。',
    summary: 'KL Sentral 站内两处 Dr. Locker 自助柜分别位于 Level 1（NU Sentral 扶梯与地铁通道旁）与 Level 2（ETS 进站口 / Richiamo Coffee 楼上），24 小时随时可取。',
    story: '以前老攻略常提到的 KTM 人工寄存柜台早已退出历史舞台，如今 KL Sentral 站内唯一的正规寄存就是 **Dr. Locker**。如果在市区日用房退房后不便寄放，Level 1 点位靠近通道与扶梯，取完行李后可直接顺着指示牌下到底层（LG Floor）机场巴士站，上车去 KLIA T2。\n\n不过老实说，Dr. Locker 在 Google 上的评分只有 2.8–3.0 分，槽点非常集中：第一，多数柜门严格实行「一存一取」，中途开柜拿东西可能直接结束订单重新计费；第二，付款前柜门不会预先打开给你比划大小；第三，周末上午大柜偶有紧俏。所以存包前务必把今天要用的充电宝、雨伞、薄外套、纸巾一次性掏进随身小包！',
    highlights: [
      '24 小时自助存取，周日晚 19:30–21:00 取箱毫无关门焦虑',
      'Level 1 柜组就在往 Muzium Negara MRT 通道旁，动线最顺',
      '2026 年 2 月实测大柜（RM 55）可一次塞下 26 寸 + 28 寸两个行李箱加双肩包'
    ],
    practicalTips: [
      '存箱前先把随身小包整理妥当：充电宝、雨伞、湿巾、护照、少量现金全拿出来，避免中途二次开柜',
      '若 L1 满柜，立刻乘扶梯上 Level 2（ETS 候车区旁，有驻点值守人员，值守电话 +60 10-270 0757）',
      '电子支付为主（Visa/Mastercard/TNG eWallet），建议同时备好马币小钞以防个别旧机台刷卡故障；存完务必拍照留存小票/取件二维码'
    ],
    pros: ['24 小时营业，夜间取包完全不受商场打烊限制', '直接连通 LRT Kelana Jaya 线（1 站到 Pasar Seni）与 MRT Kajang 线'],
    cons: ['大柜 RM 50–55 偏贵且多数不支持中途多次开关', '周末上午可能遇到大柜紧张'],
    risks: ['旧版与新版机台价格（RM 50 vs RM 55）及开门次数规则略有差异，以现场屏幕提示为准，默认按「只能开关一次」准备']
  },

  'pasar-seni-area': {
    nameZh: '中央艺术坊与茨厂街老城片区',
    nameLocal: 'Central Market (Pasar Seni)',
    category: 'heritage',
    area: 'Pasar Seni 老城核心',
    hours: '每日 10:00–22:00（空调室内全天候开放）',
    targetDayStatus: 'open',
    statusNote: '周日正常营业；从 KL Sentral 搭 Kelana Jaya 线 LRT 仅 1 站即达，极省体力',
    priceRange: '免费入场；纪念品/手工艺约 RM 10–80',
    durationHint: '轻松逛 45–60 分钟，顺便吹冷气避暑',
    verdict: '冷气最足、节奏最舒服的老城中转客厅：逛完鬼仔巷和老茶室热了累了，钻进来最惬意。',
    summary: '建于 1888 年、1937 年改建为薄荷蓝 Art Deco 装饰艺术风格的地标市场，从 Pasar Seni 轻轨/地铁站步行 2 分钟即达，与茨厂街、鬼仔巷、何九茶店构成 500 米轻松闭环。',
    story: '别被名字骗了——今天的中央艺术坊早就不是菜市场，而是吉隆坡老城里最懂救命的「冷气文化客厅」。1888 年它最初是英殖民时期的湿巴刹，为早年锡矿工和华人先民供应生鲜；1937 年翻建成如今这座奶油与薄荷蓝交织的 Art Deco 建筑，在 1980 年代险些被拆除时靠市民与遗产保护者救了下来。\n\n周日上午从 KL Sentral 坐 1 站 LRT 到 Pasar Seni，出站过个马路就是。里面按马来、华人、印度三大族群划出不同文化主题巷，峇迪布、锡器、明信片都能慢慢看，楼上还有干净洗手间和冷气食阁，特别适合红眼落地后的慢节奏游逛。',
    trivia: [
      '旁边就是巴生河与鹅唛河交汇处附近的老城街区，「吉隆坡（Kuala Lumpur）」马来语原意就是「泥泞的河口」。',
      '市场外侧的 Kasturi Walk 遮阳步行街在周日常有本地手作摊位，但买手信记得货比三家。'
    ],
    highlights: [
      '1937 年 Art Deco 薄荷蓝地标建筑，雨天艳阳皆宜',
      '与茨厂街、鬼仔巷、何九茶店、丽丰啦啦米均在步行 5–8 分钟内',
      '洗手间干净、冷气充足，是红眼航班后的绝佳缓冲站'
    ],
    practicalTips: [
      '从 KL Sentral 搭 Kelana Jaya 线（粉红线）1 站直达 Pasar Seni，约 3 分钟、RM 1.60',
      '若刚到茨厂街太早（09:30 前），先去何九拿号或逛鬼仔巷，10:00 后再来中央艺术坊吹冷气',
      '想买明信片、冰箱贴或锡制小物可以在这里挑，价格透明不强制消费'
    ],
    pros: ['全室内强冷气，对热带午后极其友好', '位置就在交通和美食圈正中心'],
    cons: ['偏观光文创属性，部分手作纪念品标价略高于本地夜市'],
    risks: ['周日中午后客流较多，随身背包放在身前即可']
  },

  'petaling-street': {
    nameZh: '茨厂街（唐人街）',
    nameLocal: 'Petaling Street (Jalan Petaling)',
    category: 'heritage',
    area: 'Pasar Seni 老城',
    hours: '街区全天开放，摊位多在 09:00–21:00 营业',
    targetDayStatus: 'open',
    statusNote: '周日热闹开放；适合穿过看老牌楼、顺路吃老字号，不必在此花大时间淘货',
    priceRange: '免费漫步；路边罗汉果龙眼冰约 RM 3–5',
    durationHint: '顺路穿行 20–30 分钟即可',
    verdict: '穿过绿瓦牌楼、喝杯冰凉罗汉果龙眼水，感受吉隆坡最老华埠的烟火气，点到即止最舒服。',
    summary: '吉隆坡开埠元勋叶亚来曾在此兴建茨粉（木薯粉）厂而得名，如今是挂满红灯笼的绿色拱顶步行街，主打街头小吃与怀旧老字号。',
    story: '为什么叫「茨厂街」？故事就藏在 19 世纪末的泥泞河口里：当年吉隆坡华人甲必丹叶亚来在这条街开办了一座木薯粉（粤语称「茨粉」）工厂，工人们每天沿着街口进出，街名就这样叫开了。\n\n坦白说，主街两侧密密麻麻的箱包服装摊如今非常游客化，没必要停下来砍价。真正值得你走进去的，是顺手买一杯几十年老摊的**罗汉果龙眼冰**，再钻进旁边紧挨着的鬼仔巷、苏丹街（Jalan Sultan）和敦李孝式路（Jalan Tun H S Lee）——那里的老骑楼、传统茶室和百年庙宇才是唐人街的灵魂。',
    highlights: [
      '绿色琉璃拱顶 + 红色牌楼是吉隆坡唐人街经典视觉地标',
      '十字路口百年摊位的罗汉果龙眼冰清凉解暑',
      '往苏丹街一拐即是丽丰啦啦米旗舰店与众多精品咖啡馆'
    ],
    practicalTips: [
      '主街当过道走 15 分钟即可，把脚力留给鬼仔巷、何九和苏丹街老建筑',
      '周日人潮密集，手机和钱包随身收好；买路边饮品备少量 RM 5/10 零钱最爽快'
    ],
    pros: ['南洋老街氛围浓厚，与周边茶室完全连成一片'],
    cons: ['主街摊位同质化重、拉客声略吵杂，不必深逛'],
    risks: ['午后湿度大、街内较闷热，走累了立刻转入中央艺术坊或咖啡馆']
  },

  'kwai-chai-hong': {
    nameZh: '鬼仔巷',
    nameLocal: 'Kwai Chai Hong (Lorong Panggung)',
    category: 'heritage',
    area: 'Pasar Seni 老城',
    hours: '每日 09:00–00:00 开放（免费入巷）',
    targetDayStatus: 'open',
    statusNote: '周日正常开放；紧邻何九海南茶店，最适合拿号等位时顺路游览拍照',
    priceRange: '免费入场',
    durationHint: '15–30 分钟',
    verdict: '小而精致的 1960 年代南洋旧梦切片——拿完何九茶店的等位号，顺脚拐进来拍 20 分钟刚刚好。',
    summary: '藏在戏院巷（Lorong Panggung）后的十栋战前老店屋，经修复后以 1960 年代华人邻里生活壁画、小红桥与互动灯笼重现老吉隆坡市井记忆。',
    story: '别被名字吓到，「鬼仔」在老一辈广府话里其实是大人宠溺又带点无奈地喊顽皮小孩的「死鬼仔」。上世纪五六十年代，这里住满裁缝、书信代笔、理发匠和光脚追跑的孩子，后来沉寂成堆满杂物的死胡同，直到 2019 年修复团队用复古小红桥和一组极具烟火气的壁画把它重新唤醒。\n\n整条巷子不大，慢慢走一圈 20 分钟就能看完，但细节做得极用心：二胡老伯、街边理发、写家书的老先生都带着老南洋的温度。最聪明的逛法是**先在巷口的何九海南茶店取排队号，再转进鬼仔巷拍照**，两边互不耽误。',
    highlights: [
      '免费打卡 1960s 老吉隆坡主题壁画与红桥',
      '与何九海南茶店仅隔几步，天然构成「取号—逛巷—喝茶」完美闭环',
      '12 月圣诞季通常会有期间限定主题艺术装置'
    ],
    practicalTips: [
      '上午 09:00–10:00 光线柔和、人最少；11:00 后小红桥拍照需排队',
      '巷内无遮阴空调，拍完照正好回何九或周边咖啡馆乘凉'
    ],
    pros: ['免费、修复精致、紧挨美食点零绕路'],
    cons: ['面积较小，高峰期小红桥机位需排队等待'],
    risks: ['仅 15–30 分钟体量，不要单独当半日大景点期待']
  },

  'ho-kow-hainam': {
    nameZh: '何九海南茶店',
    nameLocal: 'Ho Kow Hainam Kopitiam (1 Jalan Balai Polis)',
    category: 'coffee',
    area: 'Pasar Seni / 鬼仔巷口',
    hours: '周二至周日 07:30–16:00（周一公休；周日正常营业，部分热食午后售罄）',
    targetDayStatus: 'open',
    statusNote: '周日开放！但 08:30–11:30 排队常达 30–90 分钟，务必先取号再逛鬼仔巷',
    priceRange: '海南茶/咖啡 RM 3.5–6｜加央牛油面包 RM 4.5–6｜正餐粉面 RM 15–22',
    durationHint: '用餐 35–45 分钟（未计周日排队）',
    verdict: '1956 年传承至今的老牌海南茶室：加央牛油烤吐司配溏心蛋和厚滑海南茶极稳，但周日队太长就果断切丽丰！',
    summary: '老城人气最高的海南传统茶室，搬到现址两层老骑楼后仍保留大理石圆桌、绿白花砖和木质百叶窗，招牌是炭烤加央牛油吐司、生熟蛋与海南茶（Cham）。',
    story: '何九从 1956 年一间藏在窄巷里的老摊做起，靠的是一杯茶味与咖啡香完美互咬的「海南茶（Cham）」和一片烤得微焦、咬下去冰火两重天的厚牛油加央面包。如今虽然成了吉隆坡最出圈的怀旧打卡点，但出品水准依然在线——尤其刚下红眼航班、胃里空落落的时候，敲开两颗半熟鸡蛋淋上一点老抽和白胡椒，配一口冰海南茶，瞬间就能把人从困倦里拉回南洋早晨。\n\n唯一要给足心理预期的是**周日早午高峰（08:30–11:30）排队极猛**，门口实行自助取号制。如果你到店一看前面排了四五十桌、肚子又饿得发慌，完全不必硬扛——走 3 分钟去苏丹街吃丽丰啦啦米，或者等 13:30 午后错峰再来喝下午茶，体面又舒服。',
    highlights: [
      '1956 年传承老字号，南洋怀旧花砖与木格窗氛围拉满',
      '招牌海南茶（Cham）+ 炭烤加央牛油吐司 + 生熟蛋三件套最经典',
      '位置紧贴鬼仔巷出口，取号等待零浪费'
    ],
    orderingTips: [
      '必点组合：海南茶（冷/热皆可，怕甜说少甜 Kurang Manis）+ 加央牛油烤面包 + 2 颗生熟蛋',
      '想吃咸口主食可加咖喱猪肠粉或椰浆饭（Nasi Lemak），出品偏稳',
      '注意：部分目录标为非清真/无猪肉但未持 JAKIM 认证，日常点餐无猪肉菜品'
    ],
    practicalTips: [
      '抵达老城第一时间先冲门口拿排队号，再去逛鬼仔巷或中央艺术坊',
      '15:00 后陆续收档，最后点餐时间常早于 16:00，切勿踩点赶去',
      '若排队超过 35 分钟且红眼疲惫，立刻切备选「丽丰啦啦米」或附近咖啡馆'
    ],
    pros: ['南洋老茶室仪式感十足，烤吐司与海南茶出品稳定', '两层冷气座，环境比传统露天茶室舒服'],
    cons: ['周日上午排队常超 45–90 分钟，翻台节奏略急促', '相比怡保本地茶室，单价偏游客水平'],
    risks: ['不同攻略闭店时间在 15:00–16:00 间略有出入，周日建议 14:30 前入座最保险']
  },

  'lai-foong-lala': {
    nameZh: '丽丰啦啦米（旗舰冷气店）',
    nameLocal: 'Lai Foong Lala Noodles (99 Jalan Sultan)',
    category: 'food',
    area: '苏丹街 / 茨厂街旁',
    hours: '旗舰店（99 Jalan Sultan）每日 10:00–22:00；原茶室老档（138 Jalan Tun H S Lee）每日 08:00–17:00',
    targetDayStatus: 'open',
    statusNote: '已核实双店差异：米其林必比登推荐的是 99 Jalan Sultan 两层冷气旗舰店，周日全天营业',
    priceRange: '招牌啦啦米粉 RM 15–22｜加料/大碗 RM 25–35',
    durationHint: '用餐 35–45 分钟',
    verdict: '红眼落地后最治愈的一碗滚烫姜酒花蛤汤粉！比何九好排得多，强推直接进 99 号苏丹街冷气旗舰店。',
    summary: '连续多年（2023–2026）入选吉隆坡米其林必比登推介，以浓郁老姜、绍兴黄酒爆香新鲜啦啦（花蛤）熬出的乳白鲜汤闻名。',
    story: '如果说何九是早茶的浪漫，那丽丰啦啦米就是给红眼旅客续命的一碗热汤。滚烫端上桌那一刻，浓郁的文冬姜辛香混着黄酒气扑面而来，先喝一口带点微辣回甘的乳白鲜汤，寒气和困意立刻散掉一大半；里面的花蛤颗颗饱满吐沙干净，幼米粉吸足了海鲜酒香，爽滑得停不下筷子。\n\n**这次核查帮大家避了一个超常见定位坑**：丽丰其实有两家相隔 3 分钟的店——老茶室原档口在 `138 Jalan Tun H S Lee`（无空调老茶室，只开到 17:00，顺带可以点隔壁摊的牛腩粉）；而连续拿下米其林必比登、干净凉快、一直开到晚上 22:00 的**两层冷气旗舰店在 `99 Jalan Sultan`（苏丹街 99 号）**！周日中午强烈建议直接导航 99 号旗舰店。',
    highlights: [
      '2023–2026 连续入选米其林必比登推介，姜酒鲜汤极适合醒胃',
      '99 Jalan Sultan 两层冷气空间，比老茶室坐得舒服得多',
      '10:00–22:00 全天不午休，错峰午餐零压力'
    ],
    orderingTips: [
      '招牌必点：经典上汤啦啦米粉（Signature Lala Bee Hoon），可按食量加点鲜虾、煎蛋或炸鱼饼',
      '汤底含黄酒与老姜（非清真、微辛温热），不吃姜或滴酒不沾者点餐前先告知少酒/走姜',
      '配一杯冰凉的桔子酸梅水（Limau Asam Boi），解腻又爽口'
    ],
    practicalTips: [
      '导航请认准「Lai Foong Lala Noodles, 99 Jalan Sultan」（冷气旗舰店），不要错跑到只开半天的旧档口',
      '12:00–13:30 用餐高峰偶尔需小排 15–20 分钟，翻台非常快'
    ],
    pros: ['汤头鲜甜暖胃，红眼落地吃一碗极治愈', '冷气充足、翻台快、营业至晚间弹性极高'],
    cons: ['高峰期拼桌常见；姜酒味偏重，偏好清淡者可能觉得略呛'],
    risks: ['两处店址相隔约 3 分钟步行，出发前核对门牌号 99 Jalan Sultan']
  },

  'bukit-bintang-trx': {
    nameZh: '武吉免登 / 十号胡同 / TRX 敦拉萨国际贸易中心',
    nameLocal: 'Bukit Bintang / Lot 10 / The Exchange TRX',
    category: 'shopping',
    area: '武吉免登 & TRX（MRT 绿线直达）',
    hours: '商场 10:00–22:00；十号胡同 10:00–21:30；TRX 空中公园免费开放至约 22:00',
    targetDayStatus: 'open',
    statusNote: '周日正常开放；全在 MRT Kajang 绿线上，体力好二选一轻松吹冷气即可，绝不打卡式赶路',
    priceRange: '免费逛街；十号胡同美食 RM 10–25/份',
    durationHint: '弹性 1.5–2.5 小时',
    verdict: '都在同一条 MRT 绿线上：下午精力够就挑一处吹冷气、喝杯咖啡消磨时光，绝不两头跑。',
    summary: '从 Pasar Seni 搭 MRT Kajang 绿线 2 站即到 Bukit Bintang（十号胡同/柏威年），3 站即到 Tun Razak Exchange（吉隆坡最新地标商场 + 10 英亩免费屋顶公园）。',
    story: '为什么下午这一带最适合作为弹性片区？因为它们与上午的 Pasar Seni、附近的榴心花园，以及傍晚乘机场大巴回 KLIA T2 的 KL Sentral 都顺路，随时能搭轨道交通撤回 KL Sentral 底层巴士站！\n\n怎么选最顺心？想吃点老吉隆坡风味、顺便加吃一顿榴莲（步行可达榴心花园）或买买逛逛，选 **Bukit Bintang（十号胡同 + 柏威年 Pavilion）**；想在宽敞冷气空间散步吹晚风、在 10 英亩的免费屋顶空中花园（TRX City Park）或咖啡馆瘫着充电，**The Exchange TRX** 是质感最高、最不拥挤的选择。',
    highlights: [
      'Pasar Seni → Bukit Bintang（2 站）→ TRX（3 站），MRT 绿线一线贯通',
      'TRX 屋顶 10 英亩免费空中花园视野极佳，傍晚看夕阳与 106 交易塔很出片',
      '十号胡同（Lot 10 LG 层）汇聚多家大马老字号，冷气食阁干净卫生'
    ],
    practicalTips: [
      '完全按当天体力决定！若上午红眼已经累了，果断跳过直接回日用房休息或找一家安静咖啡馆坐着',
      '最迟 19:00–19:30 左右从市区出发回 KL Sentral LG 机场大巴站（建议搭乘 19:30–20:00 建议窗口班次回 KLIA T2）'
    ],
    pros: ['全室内强冷气、地铁直达无堵车', 'TRX 空间开阔新净，有大片休息座椅与免费屋顶公园'],
    cons: ['周日下午武吉免登地面人车拥堵，尽量走地下/空桥地铁连廊'],
    risks: ['傍晚预留回 KL Sentral 机场巴士站的时间。']
  },

  'kl-dayuse-rest': {
    nameZh: 'Plan B｜市区正规日用房休息（2–6 小时）',
    nameLocal: 'Travelodge KL City Centre / KL Sentral Day-Use (Flow / Dayuse)',
    category: 'rest',
    area: 'Pasar Seni / KL Sentral',
    hours: '典型日用时段 08:00–16:00 或 10:00–18:00（视酒店房态实时确认）',
    targetDayStatus: 'conditional',
    statusNote: '红眼航班困倦触发！实查 Flow 平台 Travelodge（近 Pasar Seni）4 小时含税约 RM 95–120/双人，远比机场胶囊划算',
    priceRange: '茨厂街/中央市场周边正规酒店日用房（4–6h）含税约 RM 95–140/房（两人均摊超值）；KL Sentral 四五星日用约 RM 150–350+',
    durationHint: '补觉 + 洗澡 2–4 小时',
    verdict: '红眼飞行最懂人性的救急牌：两人平摊不到百来马币，就能在 Pasar Seni 旁洗个热水澡、躺平睡 3 小时。',
    summary: '核查了真实日用房平台（Flow App / Dayuse），Pasar Seni 步行 2 分钟的 Travelodge KL City Centre（4.6★）等正规酒店提供 4–6 小时白天钟点房，洗澡补觉完正好精力满血逛下午。',
    story: '凌晨三点起飞的红眼航班最怕硬撑——人一旦睡眠不足，再好吃的茶室、再美的老街都会索然无味。之前很多人会误以为市区日用房只要三五十马币，但 2026 年实查 Flow 与 Dayuse 平台，正规干净、评价靠谱的酒店 4–6 小时含税总价通常在 **RM 95–140/间**（例如 Pasar Seni 旁评分 4.6 的 Travelodge KL City Centre：4 小时基础价约 RM 79.76、6 小时约 RM 88.18，叠加大马旅游税 RM 10/晚及服务税后约 RM 100–120）。\n\n算一笔账就很清楚：哪怕一个人住也比机场 3 小时胶囊舱（RM 135）便宜且有独立大床卫浴；如果是两人同行，人均只需 RM 50–60 就能彻底重启状态！退房前顺便问一句前台能否免费寄存行李到晚上（若可，连 KL Sentral 行李柜钱都省了）。',
    highlights: [
      'Travelodge KL City Centre（7 Jalan Hang Kasturi）距 Pasar Seni 站仅 2 分钟',
      '独立卫浴热水澡 + 真正双人床躺平补觉，状态立刻回满',
      '备选清单：lyf Chinatown（轻潮青旅风）、AnCasa Hotel、KL Sentral 周边 Aloft / Hilton'
    ],
    practicalTips: [
      '下载/打开 Flow App 或 Dayuse.com 实时查周日（12/13）当日房态与含税总价，切勿无预订直接去前台碰运气',
      '外国游客入住酒店通常需现金或刷卡另付 RM 10 马来西亚旅游税（TTx）',
      '退房后先礼貌询问礼宾部（Concierge）能否寄存行李至 20:00，若不方便则仍存回 KL Sentral Dr. Locker'
    ],
    pros: ['正规酒店独立卫浴，两人分摊性价比碾压机场胶囊', '就在老城核心区，睡醒下楼就能吃饭'],
    cons: ['周日房态浮动，需提前或落地后在 App 实时锁房', '含税总价并非“几十块人民币”，预算按 RM 100–150 估算才真实'],
    risks: ['未提前预订无法保证周日上午 09:00 立即有空房；确认清楚最晚退房时间与礼宾部寄包政策']
  },

  'capsule-transit-t2': {
    nameZh: 'Plan C｜KLIA T2 机场胶囊旅馆（陆侧）',
    nameLocal: 'CapsuleTransit Landside @ Gateway@klia2 Level 1',
    category: 'rest',
    area: 'KLIA T2 Level 1（入境后陆侧）',
    hours: '24 小时营业（支持 3h / 6h / 12h 钟点入住或纯淋浴套餐）',
    targetDayStatus: 'open',
    statusNote: '仅作「落地实在撑不住」或「司机最终改约在 KLIA T2 接人」时的备选；务选 Landside 陆侧！',
    priceRange: '单人胶囊 3 小时 RM 135｜6 小时 RM 155（含独立淋浴、储物柜、毛巾）；纯淋浴+寄包约 RM 29–35',
    durationHint: '3 小时小憩或 30 分钟纯淋浴',
    verdict: '单人按小时偏贵，但如果你落地瞬间困到走不动，或者改在机场等包车，它就在下楼 2 分钟处。',
    summary: '位于入境后 Gateway@klia2 Level 1 交通枢纽旁，主打干净的独立睡眠舱、热带雨淋浴间与行李寄存，支持龙腾/Priority Pass 部分权益。',
    story: 'CapsuleTransit 在 KLIA T2 共有好几个分店，**千万别订错成安检区里的 Airside（Gate Q）**——我们入境后在外面，必须认准 **Landside（Level 1，Gateway@klia2，巴士售票柜台同一层）**！\n\n平心而论，单人 3 小时 RM 135 并不便宜，因此平时优先进城住市区日用房。但它有一个隐藏神技能：**单买淋浴+毛巾套餐只要约 RM 29–35**！如果你不打算睡 3 小时、只想落地冲个热水澡换件干净 T 恤清爽进城，或者刚好持有支持的龙腾/Priority Pass 休息室权益，这一招极度丝滑。',
    highlights: [
      '位于 Gateway@klia2 Level 1，与进城大巴同一楼层零奔波',
      '可单购淋浴套餐（~RM 30），清爽洗漱 30 分钟立刻满血',
      '部分 Priority Pass / LoungeKey 卡可抵扣 3 小时舱位'
    ],
    practicalTips: [
      '务必确认预订的是 **Landside (Level 1)** 而非 Airside（出境禁区内进不去！）',
      '若晚上司机改为 KLIA T2 接人，可直接在 L1 候车并把行李寄存在此'
    ],
    pros: ['下飞机步行即达、24 小时随到随洗、极度省心'],
    cons: ['单人 3 小时 RM 135 偏贵，两人合计 RM 270 远不如市区正规酒店日用房'],
    risks: ['切勿误订 Airside（Gate Q）禁区分店，入境后无法折返禁区']
  },

  'klia-t2-transport-hub': {
    nameZh: 'KLIA T2 巴士枢纽｜Level 1 下车与购票区',
    nameLocal: 'Transportation Hub, Level 1, Gateway@klia2',
    category: 'transport',
    area: '雪邦 · KLIA T2 L1',
    hours: '全天多时段大巴运营（具体首末班以 SkyBus / Aerobus 当日售票页为准）；Baggage Solutions L1-08 标注 24 小时',
    targetDayStatus: 'open',
    statusNote: '用于区分「机场大巴上下车/买票区（Level 1）」与「KLIA T2 主楼/司机接人点」；切勿导航至 T1。',
    priceRange: 'KLIA T2 ↔ KL Sentral 大巴单程约 RM 16（以当日窗口/官网实价为准）',
    durationHint: '由到达厅乘扶梯下至 Level 1 约 5–10 分钟',
    verdict: '机场大巴下车、买票与寄存行李都在 Gateway@klia2 最底层 Level 1；与司机约接人则另看 KLIA T2 主楼定位。',
    summary: 'KLIA Terminal 2 所有进出吉隆坡市区的机场大巴（SkyBus / Aerobus / Airport Coach）与 Baggage Solutions 行李寄存点（L1-08）均集中在此层。',
    story: '把机场主楼与 Level 1 巴士枢纽拆成两个独立定位非常实用：坐 Aerobus 或 SkyBus 从 KL Sentral 回到机场时，车会停在 Gateway@klia2 的 Level 1；你需要先在这里下车并取回行李（若早上有寄放在 L1-08），然后再确认当晚是要在 T2 主楼/公共到达接人区等司机，还是在朋友与工作人员明确确认后前往雪邦赛车场。\n\n注意不要把 T1 与 T2 之间的航站楼免费接驳误当作雪邦赛车场的赛事接驳。',
    highlights: [
      'SkyBus / Aerobus 大巴上下车与柜台集中层',
      '与 L1-08 Baggage Solutions 行李寄存点同层',
      '严格对应 KLIA Terminal 2，不混入 T1 路线'
    ],
    practicalTips: [
      '大巴进站刷码闸机后无洗手间，上车前请先在商业区解决',
      '若司机确认在 T2 接人，取完行李后按到达接客层指示前往双方约好的公共标志位，勿在孤立车流区等车'
    ],
    pros: ['机场大巴与寄存同层，搬行李距离最短'],
    cons: ['高峰期大巴闸口附近人流密集，与朋友/司机约接车应先移步宽敞明亮的公共标识位'],
    risks: ['切勿误选 KLIA Terminal 1（T1）；机场接驳巴士不等同于任何赛事接驳']
  },

  'yik-see-ho-bkt': {
    nameZh: '驰名瓦煲肉骨茶｜Pudu 可选美食',
    nameLocal: 'Restaurant Bak Kut Teh Yik See Ho (Pudu)',
    category: 'food',
    area: '吉隆坡 · Pudu 半山芭',
    hours: '参考 10:00–22:00（逢周一休息；部分旧帖提及较晚时段，近期公开列表多标至 22:00，以当日店面/地图为准）',
    targetDayStatus: 'open',
    statusNote: 'Day 0 白天可选美食第一站（建议先来吃肉骨茶再去 Bukit Bintang 榴心花园）；累了随时跳过，绝不硬打卡。',
    priceRange: '参考约 RM 20–40/人（视实际点菜与当日菜单而定，不作定价保证）',
    durationHint: '弹性约 45–60 分钟',
    verdict: '红眼落地想补一口浓郁热食时，半山芭的干肉骨茶与瓦煲汤很合胃口；完全随当天精神选去。',
    summary: '位于半山芭 20 Jalan Landak，以焦香浓稠的干肉骨茶与传统药材瓦煲汤闻名。建议安排在榴心花园之前先垫肚吃咸口热食。',
    story: '驰名瓦煲肉骨茶（Yik See Ho Bak Kut Teh）就在半山芭 Jalan Landak，距离吉隆坡老城和武吉免登都不远。红眼航班落地进城后，如果中午或下午想来一锅热乎的肉骨茶，这里比吃冰凉甜品更让人踏实。\n\n网上粉丝打卡海报中常提到的「特定同款座位夜间才开放」「RM 20–40 消费」「支持支付宝/现金」等，属于过往攻略整理口径；具体营业细节、当天座位分配及支付方式可能变化，请到店后按现场菜单与店员安排为准，不建议直接视为承诺。',
    highlights: [
      '干肉骨茶（酱香微辣）与瓦煲汤肉骨茶双主打',
      '配菜可选豆卜、油条、冬菇鸡脚、猪脚醋等',
      '与武吉免登榴心花园距离仅约十来分钟车程，顺路不折返'
    ],
    orderingTips: [
      '干肉骨茶（炒干收汁版，风味较重）与传统瓦煲汤肉骨茶二选一或各一小份分食',
      '豆卜、油条吸汤很搭；晚上还要坐大巴或北上，注意别吃得过饱过腻'
    ],
    practicalTips: [
      '通常不接受预约、先到先得；建议避开整点饭市高峰',
      '建议先来吃肉骨茶，再打 Grab 去 11 Tengkat Tong Shin 的榴心花园',
      '若电召车/导航需精确位置，直接使用本卡片内置的 Place ID 导航按钮，不用手动搜拼音'
    ],
    pros: ['正宗 Pudu 瓦煲肉骨茶老字号风味，热汤干锅选择多'],
    cons: ['周末/饭点可能需要等位；座位较紧凑'],
    risks: ['营业时间在不同平台略有差异（多显示 10:00–22:00），周日傍晚前往前建议先看即时营业状态并备少量马币现金']
  },

  'duriyen-garden': {
    nameZh: '榴心花园｜Bukit Bintang 可选榴莲',
    nameLocal: 'Duriyen Garden (Bukit Bintang)',
    category: 'food',
    area: '吉隆坡 · 武吉免登 Bukit Bintang',
    hours: '参考每日 12:00–22:30（榴莲旺季部分资料曾见延至 24:00，当日视现货库存为准）',
    targetDayStatus: 'open',
    statusNote: 'Day 0 白天可选美食第二站（建议吃完 Pudu 肉骨茶后过来）；纯属可选甜口加餐，体力不够可省略。',
    priceRange: '参考约 RM 50–100/人（新鲜榴莲按品种与当日时价现场计价）',
    durationHint: '弹性约 40–60 分钟',
    verdict: '若在武吉免登一带还有胃口与精力，可在吃过肉骨茶后顺道坐下来尝新鲜榴莲或猫山王炖燕窝。',
    summary: '位于武吉免登 11 Tengkat Tong Shin，靠近阿罗街与十号胡同商圈。建议先在 Pudu 吃完肉骨茶再过来品尝，并且务必在店内吃完再继续行程。',
    story: '榴心花园（Duriyen Garden）藏在武吉免登的 Tengkat Tong Shin，离 Bukit Bintang MRT 与十号胡同都不算远，适合作为下午自由活动时的一站可选榴莲甜品歇脚。\n\n强烈提示一条东南亚出行铁律：**无论多好吃，千万不要把新鲜未密封榴莲带上酒店房间、Grab 车厢、MRT 地铁或晚间回机场的大巴**——马来西亚几乎所有封闭交通与住宿都对榴莲气味严禁并可能罚款。店内吃完、用湿巾洗手漱口后再出发，最稳妥体面。',
    highlights: [
      '提供多款鲜开榴莲拼盘及猫山王炖燕窝等甜品',
      '紧邻 Bukit Bintang 核心商圈，吃完方便直接去坐 MRT 转回 KL Sentral'
    ],
    orderingTips: [
      '点单前当场问清所选品种当天的单价、总重估算与开果政策',
      '若不想吃太饱，小份拼盘或一碗猫山王甜品分食即可，别买整颗外带'
    ],
    practicalTips: [
      '建议放在 Pudu 肉骨茶之后作为顺路甜口站；若当天只想早点休息，直接跳过无妨',
      '网传海报里的 RM 50–100 消费区间与支付宝/刷卡/驱蚊液等细节不保证恒定不变，结账前现场确认',
      '严禁携带新鲜榴莲进日用房、电召车、轨道交通与机场大巴！'
    ],
    pros: ['位置靠近武吉免登商圈，能一次性尝到多种榴莲与甜品'],
    cons: ['时价浮动较大；巷弄傍晚车流偏慢'],
    risks: ['未按当日时价问清前别急着开整颗果；留意时间，最迟 19:00–19:30 启程回 KL Sentral 底层巴士站']
  },
};
