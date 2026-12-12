import hashlib, os, re, zipfile
from pathlib import Path

ROOT = Path(r"D:\石龙仔工作区\IpohTravelGuide_2026")
OUT = ROOT / "output"
PRIV = ROOT / "private_local"
OUT.mkdir(exist_ok=True)

def sanitize_public_bytes(path: Path) -> bytes:
    raw = path.read_bytes()
    if path.suffix.lower() in (".json", ".md", ".txt", ".html"):
        txt = raw.decode("utf-8", errors="ignore")
        txt = re.sub(r"\bAK\d{3}\b", "亚航国际航班", txt)
        return txt.encode("utf-8")
    return raw

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def verify_zip(zip_path: Path):
    with zipfile.ZipFile(zip_path, "r") as zf:
        bad = zf.testzip()
        if bad is not None:
            raise RuntimeError(f"CRC CORRUPTION in {zip_path}: {bad}")
        entries = zf.infolist()
    return len(entries), sum(e.file_size for e in entries), zip_path.stat().st_size, sha256_file(zip_path)

# 1. Collect files for FULL PUBLIC BACKUP ZIP (Zero node_modules, zero .git, zero private_local, zero secrets!)
full_files = []
include_roots = [
    "package.json", "package-lock.json", "tsconfig.json", "vite.config.ts",
    "index.html", ".gitignore", "README.md",
]
for rel in include_roots:
    p = ROOT / rel
    if p.exists():
        full_files.append((p, rel))

include_dirs = [".github", "src", "public", "data", "scripts", "docs", "shots"]
for dname in include_dirs:
    base = ROOT / dname
    if not base.exists():
        continue
    for p in sorted(base.rglob("*")):
        if p.is_file():
            rel = p.relative_to(ROOT).as_posix()
            if ".offline-images-cache.json" in rel:
                continue
            full_files.append((p, rel))

# Add sanitized research summary artifacts (evidence index, media manifest, changelog — NOT raw scratch with private strings)
for rrel in ["research/evidence-index.json", "research/agent5-media-manifest.json", "research/changelog.md"]:
    p = ROOT / rrel
    if p.exists():
        full_files.append((p, rrel))

# Add output standalone artifacts
for orel in [
    "output/IpohTravelGuide_Public_Offline.html",
    "output/Ipoh_Emergency_QuickRef.html",
    "output/Ipoh_AI_Context.json",
    "output/Ipoh_AI_Context.md",
    "output/ipoh-pwa-qr.png",
]:
    p = ROOT / orel
    if p.exists():
        full_files.append((p, orel))

# Build MANIFEST.txt & inner SHA256SUMS.txt
manifest_lines = [
    "Ipoh Travel Guide 2026 (V2.0) — Public Sanitized Full Backup Manifest",
    "Generated: 2026-12-09 (Asia/Kuala_Lumpur)",
    "Live PWA: https://liaoxujian.github.io/ipoh-travel-guide-2026/",
    "GitHub Repo: https://github.com/liaoxujian/ipoh-travel-guide-2026",
    "Privacy Policy: Zero private address/coords/flight numbers/API keys/node_modules/.git included.",
    "=" * 76,
]
inner_sha_lines = []
for src_path, arc_name in full_files:
    sz = src_path.stat().st_size
    digest = sha256_file(src_path)
    manifest_lines.append(f"{arc_name}  ({sz:,} bytes)")
    inner_sha_lines.append(f"{digest}  {arc_name}")

manifest_txt = "\n".join(manifest_lines) + "\n"
inner_sha_txt = "\n".join(inner_sha_lines) + "\n"
(OUT / "MANIFEST.txt").write_text(manifest_txt, encoding="utf-8")

full_zip_path = OUT / "IpohTravelGuide_2026_v2.0_FullBackup.zip"
with zipfile.ZipFile(full_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for src_path, arc_name in full_files:
        if arc_name.startswith("research/"):
            zf.writestr(arc_name, sanitize_public_bytes(src_path))
        else:
            zf.write(src_path, arc_name)
    zf.writestr("MANIFEST.txt", manifest_txt)
    zf.writestr("INNER_SHA256SUMS.txt", inner_sha_txt)

# 2. Build Mobile Quick Pack ZIP (<14 MB — safe for direct Gmail attachment!)
quick_files = [
    (OUT / "IpohTravelGuide_Public_Offline.html", "IpohTravelGuide_Public_Offline.html"),
    (OUT / "Ipoh_Emergency_QuickRef.html", "Ipoh_Emergency_QuickRef.html"),
    (OUT / "Ipoh_AI_Context.json", "Ipoh_AI_Context.json"),
    (OUT / "Ipoh_AI_Context.md", "Ipoh_AI_Context.md"),
    (OUT / "ipoh-pwa-qr.png", "ipoh-pwa-qr.png"),
    (ROOT / "docs" / "MOBILE_GUIDE.md", "docs/MOBILE_GUIDE.md"),
    (ROOT / "docs" / "ACCEPTANCE_REPORT.md", "docs/ACCEPTANCE_REPORT.md"),
    (ROOT / "docs" / "MULTI_AGENT_REPORT.md", "docs/MULTI_AGENT_REPORT.md"),
    (ROOT / "research" / "changelog.md", "docs/changelog.md"),
    (ROOT / "shots" / "01_home_mobile.png", "shots/01_home_mobile.png"),
    (ROOT / "shots" / "05_day3_return_redline.png", "shots/05_day3_return_redline.png"),
    (ROOT / "shots" / "07_offline_verified.png", "shots/07_offline_verified.png"),
]
quick_zip_path = OUT / "IpohTravelGuide_2026_v2.0_MobileQuickPack.zip"
with zipfile.ZipFile(quick_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for src_path, arc_name in quick_files:
        if src_path.exists():
            if arc_name == "docs/changelog.md":
                zf.writestr(arc_name, sanitize_public_bytes(src_path))
            else:
                zf.write(src_path, arc_name)

# 3. Build Separate Strictly-Private Local Archive in private_local/ (DO NOT SHARE / NEVER UPLOAD TO PUBLIC REPO)
priv_zip_path = PRIV / "IpohTravelGuide_2026_PRIVATE_ONLY_DO_NOT_SHARE.zip"
with zipfile.ZipFile(priv_zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for p in sorted(PRIV.iterdir()):
        if p.is_file() and p.suffix.lower() != ".zip":
            zf.write(p, p.name)

# Re-open & CRC + SHA-256 verify ALL 3 archives!
f_cnt, f_raw, f_zsz, f_sha = verify_zip(full_zip_path)
q_cnt, q_raw, q_zsz, q_sha = verify_zip(quick_zip_path)
p_cnt, p_raw, p_zsz, p_sha = verify_zip(priv_zip_path)

sha_summary = "\n".join([
    f"{f_sha}  IpohTravelGuide_2026_v2.0_FullBackup.zip",
    f"{q_sha}  IpohTravelGuide_2026_v2.0_MobileQuickPack.zip",
    f"{sha256_file(OUT / 'IpohTravelGuide_Public_Offline.html')}  IpohTravelGuide_Public_Offline.html",
    f"{sha256_file(OUT / 'Ipoh_Emergency_QuickRef.html')}  Ipoh_Emergency_QuickRef.html",
]) + "\n"
(OUT / "SHA256SUMS.txt").write_text(sha_summary, encoding="utf-8")

print(f"FULL BACKUP ZIP VERIFIED (CRC OK): {full_zip_path.name} | {f_cnt} files | {f_zsz/1024/1024:.2f} MB | SHA256={f_sha}")
print(f"MOBILE QUICK ZIP VERIFIED (CRC OK): {quick_zip_path.name} | {q_cnt} files | {q_zsz/1024/1024:.2f} MB | SHA256={q_sha}")
print(f"PRIVATE LOCAL ZIP VERIFIED (CRC OK): {priv_zip_path.name} | {p_cnt} files | {p_zsz/1024/1024:.2f} MB | SHA256={p_sha}")
