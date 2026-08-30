"""
Build a self-contained single-file HTML snapshot of a built page.

Design tools want the code, not a URL. This inlines the stylesheet, swaps the
self-hosted next/font faces for the equivalent Google Fonts link (same family
names, so the --font-* vars still resolve), embeds or absolutises images, and
strips every <script> — with no JS the scroll-reveal styles never engage
(they are gated on html.js), so the page renders fully static and complete.
"""
import base64, mimetypes, pathlib, re, sys

ROOT = pathlib.Path(".")
OUT = ROOT / "out"
LIVE = "https://thearft.github.io"
GOOGLE_FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
    "family=Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800"
    "&family=Geist:wght@100..900"
    "&family=Geist+Mono:wght@100..900"
    "&family=IBM+Plex+Mono:wght@300;400;500;600"
    "&family=Pixelify+Sans:wght@400..700"
    "&family=Press+Start+2P"
    '&display=swap">'
)

def build(page: str, dest: pathlib.Path, embed_images: bool, skin: str | None = None):
    html = (OUT / page).read_text()

    # 0. Pin the skin. The bootstrap script is stripped below, so whichever
    #    value sits on <html> is what the snapshot renders.
    if skin:
        html = re.sub(r'(<html[^>]*data-skin=")\w+(")', rf"\g<1>{skin}\g<2>", html, count=1)

    # 1. Inline every stylesheet, dropping the self-hosted @font-face blocks.
    css_parts = []
    for href in dict.fromkeys(re.findall(r'href="(/_next/static/css/[^"]+\.css)"', html)):
        css = (OUT / href.lstrip("/")).read_text()
        css = re.sub(r"@font-face\s*\{[^}]*\}", "", css)
        css_parts.append(css)
    html = re.sub(r'<link[^>]+rel="stylesheet"[^>]*>', "", html)
    html = re.sub(r"<link[^>]+rel=\"preload\"[^>]*>", "", html)

    # 2. Drop all scripts (Next runtime + the no-flash bootstrap).
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S)
    html = re.sub(r"<script\b[^>]*/?>", "", html)

    # 3. Images: embed as data URIs, or point at the live deploy.
    html = re.sub(r'\ssrcset="[^"]*"', "", html)
    for path in dict.fromkeys(re.findall(r'"(/images/[^"]+)"', html)):
        f = ROOT / "public" / path.lstrip("/")
        if embed_images and f.exists():
            mime = mimetypes.guess_type(f.name)[0] or "image/jpeg"
            uri = f"data:{mime};base64," + base64.b64encode(f.read_bytes()).decode()
        else:
            uri = LIVE + path
        html = html.replace(f'"{path}"', f'"{uri}"')
    html = html.replace('loading="lazy"', 'loading="eager"')

    # 4. Put the fonts and the stylesheet back in the head.
    style = "<style>\n" + "\n".join(css_parts) + "\n</style>"
    html = html.replace("</head>", f"{GOOGLE_FONTS}\n{style}\n</head>", 1)
    html = re.sub(r"\n{3,}", "\n\n", html)

    dest.write_text(html)
    kb = dest.stat().st_size / 1024
    print(f"  {dest}  {kb:,.0f} KB  (css {sum(len(c) for c in css_parts)/1024:,.0f} KB inlined)")

print("building self-contained handoff files:")
# One homepage per skin — the design is a three-skin system, so a single
# snapshot would only ever show a third of it.
for _skin in ("instrument", "cyber", "pixel"):
    build("index.html", ROOT / f"docs/design/handoff/homepage-{_skin}.html",
          embed_images=True, skin=_skin)
build("photos/index.html", ROOT / "docs/design/handoff/photos.html", embed_images=False)
