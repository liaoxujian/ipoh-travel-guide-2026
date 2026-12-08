# 怡保手账 · Ipoh & KL Travel Guide 2026

面向马来西亚「吉隆坡转场 + 怡保四日（2026-12-13 至 2026-12-16）」的移动端优先（Mobile-First）南洋图文旅行助手（PWA + 单文件离线 HTML + 零脚本应急页 + AI 同步导出）。

## 核心特性

- **单一数据源驱动**：所有页面图文、AI 协作 JSON/Markdown（`data/exports/`）与零脚本应急页均由 `data/trip.json` + `data/live-updates.json` 自动生成，页面与 ChatGPT / Gemini / Muse 读到的行程零矛盾。
- **真正可用离线体验**：Service Worker 缓存核心框架与全部 85 张开源实景高清图，并提供一键「下载并校验离线包」按钮、独立单文件离线 HTML 以及 iOS 文件管理器可读的零脚本静态应急页。
- **不依赖家中电脑的手机远程更新**：通过 `.github/workflows/mobile-update.yml` 手机表单即可新增提醒、标记地点临时闭店或**一键回滚上一版**，并在同一工作流内显式触发 GitHub Pages 重新部署。
- **可选云端定时巡检（Gemini Search Grounding）**：配置 `GEMINI_API_KEY` Secret 后，`.github/workflows/gemini-live-check.yml` 每日 3 次（MYT 08:00 / 14:00 / 20:00）自动联网核查当天高风险点位与交通天气，**仅输出待确认提示卡片，绝不擅自改动主线**，并于 2026-12-17 后自动停运；无 Key 时静默跳过。
- **严格公共与私人信息隔离**：公开仓库与线上页面 100% 脱敏（经 `npm run audit:privacy` 自动拦截校验），私人住址/精确坐标、航班订单号、接车联系方式与门禁密码仅保存在本机 `localStorage`（支持导入 `private-overlay.json`）或私用离线版中。

## 快速本地构建

要求：Node.js 22+（构建离线单文件 HTML 时需 Python 3 + Pillow）。

```bash
npm ci
npm run build          # 生成 exports + 编译 PWA + 生成 Service Worker (dist/)
npm run audit:privacy  # 扫描公开源码与构建产物，确保零隐私泄露
npm run build:offline  # 生成独立单文件离线版 (output/IpohTravelGuide_Public_Offline.html)
npm run preview        # 本地预览 dist/
```

## 目录结构

- `data/trip.json` — 主行程结构化数据（公开脱敏版）
- `data/live-updates.json` — 远程更新层（提醒、临时状态覆盖、回滚快照、云端巡检提示）
- `data/exports/` — 自动生成的 AI JSON / Markdown 与零脚本静态应急 HTML
- `public/images/` — 85 张经视觉质检的开源许可实景高清图（Wikimedia Commons CC0/PD/CC-BY/CC-BY-SA）
- `src/` — React + TypeScript 移动端编辑风格界面与离线/导出工具
- `scripts/` — 数据合成、AI 导出、Service Worker 生成、单文件离线打包、远程更新、云端巡检与隐私审计脚本
- `docs/` — 手机使用与远程更新说明、多 Agent 核验报告与最终验收报告
- `private_local/` — `.gitignore` 严格排除的私人资料与私用离线包（绝不入库）
