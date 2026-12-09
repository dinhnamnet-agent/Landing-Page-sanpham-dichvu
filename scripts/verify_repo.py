import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_DIRS = [
    ".agents/plugins",
    ".claude-plugin",
    ".claude/skills/Landing-Page-sanpham-dichvu",
    ".github/ci-template",
    "cli",
    "docs",
    "gallery",
    "preview",
    "projects/course-landing-starter",
    "projects/mini-crm-sepay-starter",
    "screenshots",
    "scripts",
    "src/ui-ux-pro-max",
    "stack",
]

REQUIRED_FILES = [
    ".gitattributes",
    ".gitignore",
    ".releaserc.json",
    "AGENTS.md",
    "Guide.md",
    "README.md",
    "chatgpt-instructions.md",
    "LICENSE",
    "package.json",
    "preview/index.html",
    "preview/assets/js/vendor/gsap.min.js",
    "preview/assets/js/vendor/ScrollTrigger.min.js",
    "preview/assets/js/vendor/Flip.min.js",
    "preview/assets/js/vendor/ScrollToPlugin.min.js",
    "preview/assets/js/vendor/DrawSVGPlugin.min.js",
    "preview/assets/js/gsap-fx.js",
    "preview/assets/js/i18n.js",
]

for d in REQUIRED_DIRS:
    assert (ROOT / d).is_dir(), f"Missing directory: {d}"

for f in REQUIRED_FILES:
    assert (ROOT / f).is_file(), f"Missing file: {f}"

# 1. Secret & Private Data Leak Guard
forbidden_files = []
for p in ROOT.rglob("*"):
    if ".git" in p.parts:
        continue
    if p.name == ".env" or p.suffix in (".sqlite", ".db", ".pem", ".key"):
        forbidden_files.append(str(p.relative_to(ROOT)))
assert not forbidden_files, f"Forbidden secret/db files found: {forbidden_files}"

secret_patterns = [
    re.compile(r"SP_[a-f0-9]{20,}"),
    re.compile(r"NewPlusMedia@2026"),
    re.compile(r"BEGIN (RSA|OPENSSH|EC) PRIVATE KEY"),
]
for p in ROOT.rglob("*"):
    if not p.is_file() or ".git" in p.parts:
        continue
    if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".ico", ".exe"):
        continue
    if p.name == "verify_repo.py":
        continue
    txt = p.read_text(encoding="utf-8", errors="ignore")
    for pat in secret_patterns:
        assert not pat.search(txt), f"Potential secret leak ({pat.pattern}) in {p.relative_to(ROOT)}"

# 2. Syntax check all custom JS files via node --check
js_files = [
    ROOT / "cli" / "index.js",
    ROOT / "preview" / "assets" / "js" / "gsap-fx.js",
    ROOT / "preview" / "assets" / "js" / "i18n.js",
    ROOT / "projects" / "mini-crm-sepay-starter" / "server.js",
    ROOT / "projects" / "mini-crm-sepay-starter" / "db.js",
    ROOT / "projects" / "mini-crm-sepay-starter" / "security.js",
]
for jf in js_files:
    r = subprocess.run(["node", "--check", str(jf)], capture_output=True, text=True)
    assert r.returncode == 0, f"JS syntax error in {jf.relative_to(ROOT)}:\n{r.stderr}"

# 3. UTF-8 0 BOM on key Markdown/HTML/JS files
for check_f in (ROOT / "AGENTS.md", ROOT / "Guide.md", ROOT / "README.md", ROOT / "preview" / "index.html"):
    assert not check_f.read_bytes().startswith(b"\xef\xbb\xbf"), f"BOM found in {check_f.name}"

print(f"REPO_VERIFY_ALL_PASS: {len(REQUIRED_DIRS)} dirs, {len(REQUIRED_FILES)} core files, {len(js_files)} JS syntax checks, 0 secrets leaked.")
