# 怡保旅行助手 V2.0 · 最终验收报告

> **验收日期**：2026-12-09（出发日 2026-12-13 前 4 天）  
> **线上访问地址（公开脱敏版 PWA）**：https://liaoxujian.github.io/ipoh-travel-guide-2026/  
> **GitHub 仓库**：https://github.com/liaoxujian/ipoh-travel-guide-2026  
> **本地项目目录**：`D:\石龙仔工作区\IpohTravelGuide_2026`

---

## 一、核心交付与实测验收结果

| 验收维度 | 实测方式 | 实测结果 | 证据 / 说明 |
|---|---|---|---|
| **1. 线上静态托管与独立访问** | Playwright 390×844 无本地服务直连 HTTPS | **通过** | HTTP 200，0 控制台报错，首屏与实景图（1200px/900px）完整渲染；截图见 `shots/09_live_https_github_pages.png` |
| **2. 远程手机更新 → 线上生效 → 一键回滚** | 真实触发 GitHub Actions `mobile-update.yml` 并校验线上 `live-updates.json` | **通过** | 首轮实测抓出并修复 `workflow_call` 检出旧 SHA 缺陷（提交 `f68fc95` 强制 `ref: main`）；复测 Run `48183587030` 写入 `v2.0.1` 演练提醒上线生效 → Run `48184500083` 触发 `rollback_last_update` 成功还原至 `v2.0.0-init`（3 条初始提醒、演练提醒彻底清除） |
| **3. 离线缓存与真断网重载** | Playwright 模拟 390×844 点击「下载全部离线图文」→ 刷新验证计数持久 → `context.set_offline(True)` 断网重载 | **通过（模拟环境）** | 缓存 **95 个资源文件**（含全部 85 张本地实景图与核心脚本），刷新后计数保持 `95`；真断网重载后顶部显示「离线浏览中 · 已缓存内容可用」，Day 1 页面与镜湖高清图断网秒开（截图 `shots/07_offline_verified.png`）。**诚实声明**：无实体 Android/iOS 手机在手，实机需您按 `docs/MOBILE_GUIDE.md` 完成首次下载验证 |
| **4. 独立单文件离线 HTML + 零脚本应急兜底** | `context.set_offline(True)` 下直接打开 `file://` 单文件 HTML | **通过** | `output/IpohTravelGuide_Public_Offline.html`（16.25 MB，内联 85 张图）断网 `file://` 直开 0 报错、13/13 首屏图无破损（`shots/08_standalone_file_offline.png`）；另提供零 JS 静态页 `output/Ipoh_Emergency_QuickRef.html` 兜底 iOS 文件管理器 |
| **5. 数据与前端解耦 + AI 同步一致性** | 单一数据源 `data/trip.json` + `data/live-updates.json` 自动构建导出 | **通过** | 构建管线自动生成 `data/exports/ipoh-trip-ai.json` 与 `ipoh-trip-ai.md`，页面首页及应急页亦支持一键复制含当前打卡/跳过/Plan B 进度的实时 JSON/Markdown |
| **6. 手机宽度 UI 与交互审查** | 内置浏览器 + Playwright 390×844 @2x 双轮检查 | **通过** | 0 横向溢出（`390/390`）、0 控制台报错；修复了初轮发现的顶部胶囊折行、离线缓存多桶计数回落、风险筛选过宽（收敛至精确 `8/48`）、英文审计串混入中文界面、路线耗时期望重复显示及缩略图懒加载闪白等 10 项细节 |
| **7. Google Maps 导航与当地名复制** | 抽查标准 Maps Universal URL 与复制功能 | **通过** | 全部 48 处地点采用免 API 费标准格式 `https://www.google.com/maps/search/?api=1&query=...`，并配一键复制当地英文/马来文名称（Grab 友好）；离线点击导航明确弹窗提示改用复制地名+离线地图 |
| **8. 返程与夜间集合红线** | 检查 Day 0 / Day 3 警示逻辑 | **通过** | Day 3 返程未购票前强制保持红色 `critical` 警示（严禁显绿），突出 YoYo 08:00 仅余 8 座、08:30 Aerobus 终到 KL Sentral 陷阱、06:35–06:50 出门及非 Medan Kidd 警示；Day 0 明确标注雪邦 12h 赛 22:05 冲线与 22:00 前进酒店红线 |
| **9. 公共/私人隐私隔离审计** | `npm run audit:privacy` + 全量 `git grep --cached` | **通过** | 扫描 42 个公开文件与全部 142 个入库文件：**0 处**泄露私人门牌号/精确坐标、个人邮箱、航班号（已迁入私人包）、原始任务书、聊天原文或 API 密钥；Git 提交邮箱采用 GitHub noreply 地址 |
| **10. Gemini 云端定时巡检（可选功能）** | 检查工作流边界与无 Key 容错 | **就绪但未启用（需您配 Key）** | `.github/workflows/gemini-live-check.yml` 已部署（MYT 08/14/20 时、2026-12-17 后自动停运、仅写待确认提示不改主线）；**当前仓库尚未配置 `GEMINI_API_KEY` Secret，因此云端自动巡检标注为“未实际启用”**，无 Key 时静默跳过零费用 |

---

## 二、行前务必由您本人确认 / 执行的事项（未代办声明）

按原则我们未替您买票、预约、联络第三方或公开任何私人资料，以下事项需您亲自拍板或操作：

1. **【最紧急】立即购买 12/16（周三）返程车票**：2026-12-09 实查 BusOnlineTicket 上 **YoYo Express 08:00 直达 KLIA2（RM 55）仅剩 8 座**（切勿误买同页终到 KL Sentral 的 08:30 Aerobus！）；若售罄立即改订 **KTMB ETS `EP9123`（08:11 怡保站 → 10:35 KL Sentral）** 接 11:00 机场快线。
2. **2026-12-11（周五）起提交免费 MDAC 电子入境卡**：`https://imigresen-online.imi.gov.my/mdac/main`（抵达前 3 天内窗口 12/11–12/13，填完截图留 PIN 码，可走 KLIA T2 自助闸门）。
3. **12/13 夜间雪邦赛后接人方案**：与朋友及包车司机敲定单一会合点（首选 One World Hotel Petaling Jaya，或 KL Sentral / KLIA T2）；若选酒店且晚于 22:00 候车，建议提前 WhatsApp 礼宾部（`+60 16-339 6132`）。
4. **12/15 博物馆安排**：因闲真别墅 12/15 官网实查 11:00 已满、14:00/15:30 关闭，请先在 `https://www.picktime.com/hyhm` 免费约好隔壁 **何人可博物馆 13:30 档**，并顺手刷几次闲真官网碰运气看 11:00 有无退票。
5. **向怡保朋友一眼核对「新嘉盛」地图定位**（已定位至巴占 `223 Jalan Bercham`），以及 12/15 早上出发前确认「喜洋茶铺」营业状态。
6. **AirAsia MOVE App 提前免费值机 + 核对 7kg 随身行李**：2026-04-13 新规机场柜台禁售 Xtra Carry-On（最迟起飞前 2h 线上加购）；切记勿带肉类（盐焗鸡）与鲜柚回深圳。
7. **手机首次实机离线验证**：在 OPPO Find X8 Ultra 与 iPhone Safari 打开线上链接，点击「离线应急 → 下载全部离线图文」并切飞行模式实测；另在 Google Maps App 单独下载吉隆坡+怡保离线地图。

---

## 三、已知限制与诚实说明

- **实机验证限制**：本次移动端测试采用 Playwright Chromium（390×844 @2x 触控视口 + 真实 `set_offline(True)`）与内置浏览器完成，尚未在物理 OPPO Find X8 Ultra 或实体 iPhone 真机上操作，不能冒充实体机实测。
- **GitHub Pages 生效延迟**：手机触发 `mobile-update.yml` 后，构建 + 全球 CDN 刷新通常耗时 **1–3 分钟**，并非秒级生效。
- **部分本地小店缺开源实拍图**：9 处社区独立小店/动态节点（如 August Healing、喜洋茶铺、霸罗 101 等）在 Wikimedia Commons 暂无开放许可照片，界面以整洁卡片呈现并提供一键跳转 Google Maps 查看近期用户实拍，绝不冒用他店图片或 AI 假图。
- **Codex Cloud**：因涉及您的 OpenAI 账号独立网页授权，未代您绑定，操作指引已附于 `docs/MOBILE_GUIDE.md`。
