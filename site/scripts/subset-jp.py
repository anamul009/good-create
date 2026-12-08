"""Build one trimmed Noto Sans JP (variable, wght 300-800) holding only the characters the site uses.

Why: the @fontsource package splits Noto Sans JP into ~120 unicode-range files, and a Japanese
page pulls ~40 of them (~1 MB). One subset file is much lighter and is a single request.
Characters added later that are not in the subset still render: the @fontsource faces stay
in the font stack as a fallback, so the browser fetches only the missing pieces.

Usage (after content changes):
    npm run build && python scripts/subset-jp.py && npm run build

Needs: pip install fonttools brotli. Source font: Noto Sans JP variable TTF (SIL OFL),
default C:\\Windows\\Fonts\\NotoSansJP-VF.ttf, or pass a path as the first argument.
"""
import html
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Windows\Fonts\NotoSansJP-VF.ttf")
OUT = ROOT / "src" / "assets" / "fonts" / "gc-noto-jp.woff2"

chars = set()
for p in list((ROOT / "dist").rglob("*.html")) + list((ROOT / "public" / "js").glob("*.js")):
    t = p.read_text(encoding="utf-8", errors="ignore")
    t = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", t, flags=re.S | re.I) if p.suffix == ".html" else t
    t = html.unescape(t)
    t = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), t)  # JSON-escaped strings
    chars.update(c for c in t if ord(c) >= 0x80)

# Always keep: kana, CJK punctuation, full-width forms, so small edits rarely need a rebuild.
for a, b in [(0x3000, 0x303F), (0x3040, 0x30FF), (0xFF01, 0xFF60), (0x20, 0x7E), (0x2010, 0x2027), (0x30FB, 0x30FC)]:
    chars.update(chr(c) for c in range(a, b + 1))
chars.update("・「」『』【】〜…※〒")

kanji = sorted(c for c in chars if 0x4E00 <= ord(c) <= 0x9FFF)
print(f"characters: {len(chars)} (kanji {len(kanji)})")

font = TTFont(SRC)
opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["*"]  # keep palt / vert / kern etc.
opts.name_IDs = ["*"]
opts.notdef_outline = True
opts.hinting = False
opts.desubroutinize = True
sub = subset.Subsetter(opts)
sub.populate(unicodes=[ord(c) for c in chars])
sub.subset(font)
font = instancer.instantiateVariableFont(font, {"wght": (300, 800)})
OUT.parent.mkdir(parents=True, exist_ok=True)
font.flavor = "woff2"
font.save(OUT)
missing = [c for c in chars if ord(c) not in font.getBestCmap()]
print(f"wrote {OUT.relative_to(ROOT)}: {OUT.stat().st_size // 1024} KB; not in source font: {len(missing)} {ascii(''.join(sorted(missing))[:30])}")
