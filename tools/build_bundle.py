#!/usr/bin/env python3
"""把 gonghao-wiki 的 Markdown 打包成網站內建資料檔 data/wiki-bundle.js。

用法（在 gonghao-site 資料夾裡執行）：
    python3 tools/build_bundle.py                 # 預設讀 ../gonghao-wiki
    python3 tools/build_bundle.py /path/to/gonghao-wiki

只讀取 wiki/*.md 和 raw/*.md，不會修改 Wiki 任何檔案。
Wiki 有更新時重跑一次即可；網站 config.js 的 WIKI_SOURCE 設為 "bundle" 時就讀這份。
"""
import json
import sys
from datetime import datetime
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
wiki_root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else (SITE.parent / "gonghao-wiki")

wiki_dir, raw_dir = wiki_root / "wiki", wiki_root / "raw"
if not wiki_dir.is_dir() or not raw_dir.is_dir():
    sys.exit(f"找不到 {wiki_dir} 或 {raw_dir}，請在參數指定 gonghao-wiki 的路徑")

pages = {f.stem: f.read_text(encoding="utf-8") for f in sorted(wiki_dir.glob("*.md"))}
raw = {f.name: f.read_text(encoding="utf-8") for f in sorted(raw_dir.glob("*.md"))}

bundle = {
    "builtAt": datetime.now().strftime("%Y-%m-%d %H:%M"),
    "from": str(wiki_root.name),
    "pages": pages,
    "raw": raw,
}
out = SITE / "data" / "wiki-bundle.js"
out.write_text(
    "/* 自動產生，請勿手動修改。來源：gonghao-wiki（wiki/ 與 raw/）。重建：python3 tools/build_bundle.py */\n"
    "window.WIKI_BUNDLE = " + json.dumps(bundle, ensure_ascii=False, indent=1) + ";\n",
    encoding="utf-8",
)
print(f"已寫入 {out.relative_to(SITE)}：Wiki {len(pages)} 頁、來源卡 {len(raw)} 張")
