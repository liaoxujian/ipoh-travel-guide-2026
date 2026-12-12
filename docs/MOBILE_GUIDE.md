# 手机使用、离线下载与远程更新操作指南

> 适用机型：Android（OPPO Find X8 Ultra 等）Chrome / 系统浏览器、iPhone Safari。

---

## 一、如何安装到手机桌面并下载完整离线包

### 1. Android（OPPO Find X8 Ultra / Chrome）
1. 用 Chrome（或系统浏览器）打开线上 PWA 链接（或扫描交付二维码）。
2. 点击底部导航栏 **「离线应急」** → 点击 **「下载全部离线图文」**，等待进度条跑满（约 90+ 资源，含全部 85 张高清实景图），确认状态变为绿色 **「完整离线图库就绪」**。
3. 点击浏览器右上角菜单 `⋮` → 选择 **「添加到主屏幕 / 安装应用」**，桌面即出现「怡保手账」独立应用图标。
4. **验证方法**：打开手机飞行模式 → 从桌面点击「怡保手账」图标 → 确认首页、Day 1–Day 3 行程、景点故事与实景照片均可秒开，顶部显示深色 **「离线浏览中 · 已缓存内容可用」**。

### 2. iPhone（iOS Safari）
1. **务必使用系统自带 Safari** 打开线上 PWA 链接（微信/QQ 内置浏览器无法添加到桌面且离线受限）。
2. 点击底部 **「离线应急」** → 点击 **「下载全部离线图文」** 等待缓存完成。
3. 点击 Safari 底部中间的 **分享图标（方框向上箭头）** → 向下滑动选择 **「添加到主屏幕」**。
4. **iOS 本地文件兜底说明**：iOS「文件」App 内直接打开大型含脚本的本地 `.html` 可能受安全沙盒限制。因此除了在线 PWA 离线缓存外，压缩包还附带了 **零脚本应急静态页 `Ipoh_Emergency_QuickRef.html`**（和 `Ipoh_AI_Context.md`），在 iOS「文件」App 或微信里断网都能 100% 流畅直接阅读或打印成 PDF！

### 3. 独立单文件离线 HTML（Android / 电脑免网络即开）
- `output/IpohTravelGuide_Public_Offline.html`（公开脱敏版，16.25 MB）与仅存本地的 `private_local/IpohTravelGuide_PRIVATE_Offline.html`（含您朋友家精确地址与航班号，**请勿分享给他人**）均把完整交互页面与 85 张压缩高清图全部内联在一个 `.html` 文件里。
- 拷贝到 OPPO 手机文件管理器，选择用 Chrome 打开，即使身处马来西亚山洞或无信号路段也能零网络看全套图文。

### 4. Google Maps 单独离线地图（出行前必做）
- 本助手内点击「导航」会通过标准 Google Maps Universal URL 唤起手机里的 Google Maps App。
- 为确保断网也能导航，请出发前打开手机 **Google Maps App → 点击右上头像 → 离线地图 → 选择您自己的地图**，框选下载 **「吉隆坡 + 雪邦机场 + 怡保」** 区域（注：离线 Google Maps 通常支持驾车导航，步行/公共交通实时换乘需联网；若断网无法跳转，在本助手点 **「复制当地名 (Grab)」** 粘贴进离线地图即可搜索）。

---

## 二、如何在手机本机安全导入私人信息（绝不上传公开仓）

公开线上页面刻意隐去了朋友家门牌号/坐标、个人订座编号与司机联系方式。如需在手机在线 PWA 上解锁「一键导航回朋友家」和个人订单备忘：
1. 将本地 `private_local/private-overlay.json` 发送到自己手机（如微信文件传输助手/个人云盘，发完可删）。
2. 在手机打开本旅行助手 → 底部 **「离线应急」** → 找到 **「本机私人信息包」** → 点击 **「导入本机 private-overlay.json」**。
3. 数据 **100% 仅存于您手机浏览器本地 `localStorage`**，刷新页面依然保留，绝不会上传至 GitHub 或任何服务器；旅途结束点「清除本机私人数据」即可一键清空。
4. 在路上订完 12/16 巴士票或确认司机车牌后，也可以直接在该卡片里填写并点击「保存到本机私人备忘」。

---

## 三、手机异地远程更新与一键回滚（无需家中电脑开机）

如果您或同行伙伴在马来西亚街头遇到某景点临时闭园、决定换店，希望实时更新线上页面：

### 方式 A：手机打开 GitHub App / 浏览器直接填表单（最简便，无需手写 JSON！）
1. 手机登录 GitHub 打开本仓库 → 点顶部 **Actions** → 左侧选择 **「Mobile Remote Update & Rollback」**。
2. 点击 **Run workflow**，按需选择：
   - **新增置顶提醒**：`action = add_alert`，选级别（`warning`/`critical`/`info`），填标题与补充说明。
   - **标记某店临时闭店/改状态**：`action = set_place_status`，填 `place_id`（如 `kek-lok-tong`、`ming-yue-peanut-candy`、`bus-ipoh-klia2`）并选 `closed`/`open`/`needs_confirmation`。
   - **一键撤销上次修改**：`action = rollback_last_update`（自动恢复上一版快照！）。
3. 点击绿色 **Run workflow**，等待约 **1.5–3 分钟**（工作流自动提交 `data/live-updates.json`、同步 AI 导出并显式触发 GitHub Pages 重新部署；若构建或隐私审计失败，旧版线上页面保持完好不受影响）。
4. 手机打开旅行助手点击右上角版本号（或「离线应急 → 检查远程更新」）即可看到最新版本与真实发布时间！

### 方式 B：启用可选的 Gemini 云端定时联网巡检
- 本仓库已内置 `.github/workflows/gemini-live-check.yml`（马来西亚时间每日 08:00 / 14:00 / 20:00 自动运行，**2026-12-17 后自动停运**，防止旅后浪费额度）。
- **默认未启用**（不配置 API Key 时静默跳过，零费用）。如需开启：
  1. 前往 GitHub 仓库 → **Settings → Secrets and variables → Actions → New repository secret**。
  2. Name 填 `GEMINI_API_KEY`，Value 粘贴您的 Gemini API Key（使用 `gemini-2.5-flash` + Google Search grounding，每次巡检限 700 output tokens，4 天总费用通常仅几美分或处于免费额度内）。
  3. 巡检发现的新风险只会以「待您确认提示」卡片出现在首页，**绝不会擅自覆盖您的主线行程**。

### 方式 C：使用 Codex Cloud / ChatGPT / Gemini 异地协作维护（可选）
- 若您已授权 **Codex Cloud**（`chatgpt.com/codex`）连接本 GitHub 仓库，可在手机浏览器直接发起自然语言修改任务（例如“把 Day 1 晚餐改为安记并重新构建导出”），审阅 PR 差异后合并至 `main` 即自动触发部署（注：普通 ChatGPT 对话只连仓库未必具备写权限，请通过 Codex Cloud 任务或直接复制本助手首页「AI Markdown/JSON」粘贴给 AI 生成修改建议再经方式 A 更新）。

## 地点图鉴的地图总览

点「地图总览」可缩放和拖动地图。按「定位我」并允许定位后，地图显示蓝点及定位误差范围，附近列表按直线距离排列。离开地图页时停止定位。网站不向自己的服务器保存或发送定位坐标，移动地图视野时会向当前底图服务请求对应区域。

地图默认在线加载 OpenStreetMap 瓦片。点地点卡的「导航」用谷歌地图打开既有地点链接。底图断网时，仍可查看已载入手册的地点资料。

如需使用谷歌底图，开启 Google Maps JavaScript API 并配置绑定计费的浏览器密钥。限制 API 为 Maps JavaScript API，限制来源为 `https://liaoxujian.github.io/*`，在仓库 Settings → Secrets and variables → Actions → Variables 添加 `GOOGLE_MAPS_BROWSER_KEY`，重新部署 Pages。该密钥会嵌入网页，只能使用上述网站受限的公开浏览器密钥。Google 官方设置说明在 https://developers.google.com/maps/documentation/javascript/get-api-key 。

新增地点时，给公共地点记录补充 `coords.lat` 和 `coords.lng` 即可自动进入地图。现有地点的人工核对坐标在 `data/place-map.json`，附出处。综合地点标注代表建筑或默认分店，私人住处坐标不纳入公开数据。
