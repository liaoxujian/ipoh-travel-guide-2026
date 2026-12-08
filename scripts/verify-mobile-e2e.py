import os, sys, time, json, threading, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"D:\石龙仔工作区\IpohTravelGuide_2026")
DIST = ROOT / "dist"
SHOTS = ROOT / "shots"
SHOTS.mkdir(exist_ok=True)

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)
    def log_message(self, format, *args):
        pass

def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port

def check_images_and_overflow(page, label):
    metrics = page.evaluate("""() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src')?.slice(0, 60));
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      return { totalImgs: imgs.length, brokenCount: broken.length, broken, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, overflow };
    }""")
    print(f"[{label}] imgs={metrics['totalImgs']} broken={metrics['brokenCount']} width={metrics['scrollWidth']}/{metrics['innerWidth']} overflow={metrics['overflow']}")
    return metrics

def main():
    httpd, port = start_server()
    base_url = f"http://127.0.0.1:{port}/"
    report = {"testedAt": "2026-12-09", "viewport": "390x844 @2x", "checks": {}, "consoleErrors": []}

    try:
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(channel="msedge", headless=True)
            except Exception:
                browser = p.chromium.launch(channel="chrome", headless=True)
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                device_scale_factor=2,
                has_touch=True,
                is_mobile=True,
            )
            page = context.new_page()
            page.on("console", lambda msg: report["consoleErrors"].append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: report["consoleErrors"].append(str(err)))

            # 1. Home Screen
            page.goto(base_url, wait_until="networkidle")
            page.wait_for_timeout(800)
            m_home = check_images_and_overflow(page, "Home")
            page.screenshot(path=str(SHOTS / "01_home_mobile.png"))
            report["checks"]["home"] = m_home

            # 2. Day 1 Itinerary + Plan B toggle + Google Maps URL check
            page.get_by_role("button", name="四日行程").click()
            page.wait_for_timeout(500)
            m_d1 = check_images_and_overflow(page, "Day 1")
            page.screenshot(path=str(SHOTS / "02_day1_itinerary.png"))
            # Verify Maps link structure
            maps_href = page.locator("a[href*='google.com/maps/search/?api=1&query=']").first.get_attribute("href")
            # Plan B toggle check
            page.get_by_role("button", name="切至：三宝洞").first.click()
            page.wait_for_timeout(300)
            planb_active = page.get_by_text("【备选】三宝洞").is_visible()
            page.get_by_role("button", name="切回主线").first.click()
            page.wait_for_timeout(200)
            report["checks"]["day1"] = {**m_d1, "mapsHrefSample": maps_href, "planBSwitchWorks": planb_active}

            # 3. Place Detail Sheet (Tasik Cermin)
            page.get_by_role("button", name="故事与图集").nth(1).click()
            page.wait_for_timeout(600)
            m_detail = check_images_and_overflow(page, "Detail Tasik Cermin")
            page.screenshot(path=str(SHOTS / "03_place_detail_tasik_cermin.png"))
            page.get_by_role("button", name="关闭详情").click()
            page.wait_for_timeout(250)
            report["checks"]["detail"] = m_detail

            # 4. Day 2 Closure Alert & Pivot
            page.get_by_role("tab", name="DAY 2").click()
            page.wait_for_timeout(500)
            m_d2 = check_images_and_overflow(page, "Day 2")
            page.screenshot(path=str(SHOTS / "04_day2_closure_alert_planb.png"))
            report["checks"]["day2"] = {
                **m_d2,
                "hanChinWarningVisible": page.get_by_text("闲真别墅 12/15 官网实查已满/关闭").is_visible(),
            }

            # 5. Day 3 Return Redline (Must be critical red, NOT safe green!)
            page.get_by_role("tab", name="DAY 3").click()
            page.wait_for_timeout(500)
            m_d3 = check_images_and_overflow(page, "Day 3")
            redline_cls = page.locator(".alert-box").first.get_attribute("class")
            page.screenshot(path=str(SHOTS / "05_day3_return_redline.png"))
            report["checks"]["day3"] = {
                **m_d3,
                "redlineClass": redline_cls,
                "isCriticalNotGreen": ("critical" in (redline_cls or "")) and ("safe" not in (redline_cls or "")),
            }

            # 6. Directory Search & Risk Filter
            page.get_by_role("button", name="地点图鉴").click()
            page.wait_for_timeout(400)
            page.get_by_role("button", name="仅看有风险/待确认").click()
            page.wait_for_timeout(400)
            risk_count_text = page.locator("text=/共 \\d+ \\/ 48 处/").text_content()
            m_dir = check_images_and_overflow(page, "Directory Risk Filter")
            page.screenshot(path=str(SHOTS / "06_directory_risk_filter.png"))
            report["checks"]["directory"] = {**m_dir, "riskFilterCount": risk_count_text}

            # 7. TRUE OFFLINE CACHE DOWNLOAD + PERSISTENCE + DISCONNECTED RELOAD
            page.get_by_role("button", name="离线应急").click()
            page.wait_for_timeout(500)
            page.get_by_role("button", name="下载全部离线图文").click()
            # Wait until progress completes and full badge shows
            page.wait_for_selector("text=完整离线图库就绪", timeout=25000)
            page.wait_for_timeout(400)
            cached_before_reload = page.locator("text=/\\d+ 个资源文件/").text_content()

            # Reload online to verify count persistence!
            page.reload(wait_until="networkidle")
            page.wait_for_timeout(600)
            page.get_by_role("button", name="离线应急").click()
            page.wait_for_timeout(500)
            cached_after_reload = page.locator("text=/\\d+ 个资源文件/").text_content()

            # NOW GO ACTUALLY OFFLINE!
            context.set_offline(True)
            page.wait_for_timeout(300)
            page.reload(wait_until="domcontentloaded")
            page.wait_for_timeout(1000)
            offline_banner_visible = page.get_by_text("离线浏览中").is_visible()
            # Navigate to Day 1 WHILE OFFLINE and verify real photos still load from Cache Storage!
            page.get_by_role("button", name="四日行程").click()
            page.wait_for_timeout(700)
            m_offline_d1 = check_images_and_overflow(page, "TRUE OFFLINE Day 1")
            page.screenshot(path=str(SHOTS / "07_offline_verified.png"))
            report["checks"]["trueOffline"] = {
                "cachedBeforeReload": cached_before_reload,
                "cachedAfterReload": cached_after_reload,
                "offlineBannerVisible": offline_banner_visible,
                **m_offline_d1,
            }

            # 8. STANDALONE SINGLE-FILE file:// HTML TEST WHILE OFFLINE
            file_page = context.new_page()
            file_errors = []
            file_page.on("pageerror", lambda err: file_errors.append(str(err)))
            file_uri = (ROOT / "output" / "IpohTravelGuide_Public_Offline.html").as_uri()
            file_page.goto(file_uri, wait_until="domcontentloaded")
            file_page.wait_for_timeout(1200)
            m_file = check_images_and_overflow(file_page, "Standalone file:// Offline HTML")
            file_page.screenshot(path=str(SHOTS / "08_standalone_file_offline.png"))
            report["checks"]["standaloneOfflineHtml"] = {**m_file, "pageErrors": file_errors}

            browser.close()
    finally:
        httpd.shutdown()

    out_json = SHOTS / "e2e-verification-report.json"
    out_json.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("E2E REPORT SAVED:", out_json)
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
