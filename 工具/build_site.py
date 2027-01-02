#!/usr/bin/env python3
"""从 正文/*.md 生成 GitHub Pages 阅读网站，输出到 docs/。

用法：在仓库根目录运行  python3 工具/build_site.py
每次改动正文后重新运行一次，再提交 docs/。
"""
import html
import json
import re
import shutil
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "正文"
OUT = ROOT / "docs"
IMG_SRC = ROOT / "封面"

# 各章开头的碑文题记：作者暂定不在网页上显示（2026-11-09）。正文 Markdown 中保留不动，
# 日后要显示，把这里改成 True 再重新生成即可。
SHOW_EPIGRAPH = False
# 章末"附注"（人名对照、史实说明等）：网页不显示，保证阅读连贯；正文 Markdown 保留（2026-11-09）。
SHOW_CHAPTER_NOTES = False
# 章末"版本／状态／本章约多少字"一行：网页不显示，只保留在正文 Markdown 里（2026-12-21）。
SHOW_VERSION = False

def nianbiao(body_html):
    """年表：表头含"公元""年号"的表格加 class，单元格加 data-label，供手机端卡片排版。"""
    def fix(m):
        t = m.group(0)
        heads = re.findall(r"<th[^>]*>(.*?)</th>", t)
        if not (heads[:2] == ["公元", "年号"]):
            return t
        t = t.replace("<table>", '<table class="nianbiao">', 1)
        def row(rm):
            cells = re.findall(r"<td[^>]*>(.*?)</td>", rm.group(0), flags=re.S)
            out = []
            for i, c in enumerate(cells):
                lab = heads[i] if i < len(heads) else ""
                cls = ' class="e"' if not c.strip() else ""
                out.append(f'<td data-label="{lab}"{cls}>{c}</td>')
            return "<tr>" + "".join(out) + "</tr>"
        t = re.sub(r"<tr>\s*(<td.*?)</tr>", row, t, flags=re.S)
        return t
    return re.sub(r"<table>.*?</table>", fix, body_html, flags=re.S)


def parse(path):
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    part = vol = title = None
    body_start = 0
    for i, ln in enumerate(lines):
        if ln.startswith("# ") or ln.startswith("## "):
            h = ln.lstrip("#").strip()
            if re.match(r"第.部", h):
                part = h
            elif re.match(r"第.+卷", h) and ln.startswith("# "):
                vol = h
            else:
                title = h
            body_start = i + 1
        elif ln.strip():
            break
    body = "\n".join(lines[body_start:])
    m = re.search(r"\n---\s*\n\s*\*\*版本\*\*(.+)$", body, re.S)
    version = ""
    if m:
        version = re.sub(r"\*\*(.+?)\*\*", r"\1", "版本" + m.group(1)).strip()
        # 网页上不显示最后修改时间（2026-11-09 作者要求），只留版本号与状态
        version = re.sub(r"\s*最后修改.*?（美国中部时间）", "", version).strip()
        body = body[: m.start()]
    chars = len(re.findall(r"[\u4e00-\u9fff]", re.sub(r"!\[[^\]]*\]\([^)]*\)", "", body)))
    return dict(part=part, vol=vol, title=title, body=body, version=version, chars=chars)


import hashlib
# 楷体（霞鹜文楷）：标题与引文用。按字分片的网络字体，只下载页面用到的字；不阻塞页面显示。
KAI_CDN = "https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/"
KAI_LINKS = "\n".join(
    f'<link rel="stylesheet" href="{KAI_CDN}{name}" media="print" onload="this.media=\'all\'">'
    f'<noscript><link rel="stylesheet" href="{KAI_CDN}{name}"></noscript>'
    for name in ("lxgwwenkai-regular.css", "lxgwwenkai-bold.css")
)
ASSET_V = hashlib.md5((Path(__file__).parent / "site" / "style.css").read_bytes() + (Path(__file__).parent / "site" / "app.js").read_bytes()).hexdigest()[:8]


def page(title, content, extra_head="", body_class=""):
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#e8eee5">
<title>{html.escape(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600&display=swap" rel="stylesheet">
{KAI_LINKS}
<link rel="stylesheet" href="style.css?v={ASSET_V}">
<link rel="icon" href="img/icon.png">
{extra_head}
</head>
<body class="{body_class}">
<script>try{{if(localStorage.getItem('jing-dark')==='1')document.body.classList.add('dark');var fs=localStorage.getItem('jing-fs');if(fs)document.documentElement.style.setProperty('--fs',fs+'px');}}catch(e){{}}</script>
{content}
<script src="app.js?v={ASSET_V}"></script>
</body>
</html>
"""


def main():
    files = sorted(SRC.glob("*.md"))
    chapters = []
    cur_part = cur_vol = None
    for f in files:
        d = parse(f)
        if d["part"]:
            cur_part = d["part"]
        if d["vol"]:
            cur_vol = d["vol"]
        num = f.name[:3]
        d["slug"] = f"{num}.html"
        d["num"] = num
        # 按文件名分类，不写死文件号：章（三位序号-卷-章-回目）、附录、尾声与后记、序章
        if re.match(r"\d{3}-卷\d\d-章\d\d-", f.name):
            d["kind"] = "chapter"
        elif "附录" in f.name:
            d["kind"] = "app"
        elif num == "000":
            d["kind"] = "pre"
        else:
            d["kind"] = "tail"
        if d["kind"] == "chapter":
            d["group_part"], d["group_vol"] = cur_part, cur_vol
        else:
            d["group_part"], d["group_vol"] = None, None
        chapters.append(d)

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "img").mkdir(parents=True)
    for p in IMG_SRC.glob("*.jpg"):
        shutil.copy(p, OUT / "img" / p.name)
    shutil.copy(IMG_SRC / "icon.png", OUT / "img" / "icon.png")
    shutil.copy(Path(__file__).parent / "site" / "style.css", OUT / "style.css")
    shutil.copy(Path(__file__).parent / "site" / "app.js", OUT / "app.js")
    for name in ("interactive.css", "interactive.js"):
        shutil.copy(Path(__file__).parent / "site" / name, OUT / name)
    (OUT / ".nojekyll").write_text("")
    fig_src = ROOT / "图片"
    if fig_src.exists():
        (OUT / "img" / "fig").mkdir(parents=True, exist_ok=True)
        for p in fig_src.iterdir():
            if p.is_file():
                shutil.copy(p, OUT / "img" / "fig" / p.name)
    trailer = ROOT / "预告片" / "景_预告片.mp4"
    if trailer.exists():
        shutil.copy(trailer, OUT / "trailer.mp4")
    # 附录十二的交互版地图集（工具/地图/make.sh 生成）
    atlas = ROOT / "地图" / "景_地图集.html"
    if atlas.exists():
        shutil.copy(atlas, OUT / "atlas.html")
    # 三维附录的可维护源码；每次生成网站时同步到 docs/interactive/。
    interactive = ROOT / "互动"
    if interactive.exists():
        for folder in interactive.iterdir():
            if folder.is_dir() and (folder / "index.html").exists():
                shutil.copytree(folder, OUT / "interactive" / folder.name)
            elif folder.is_file() and folder.suffix in (".css", ".js"):
                shutil.copy(folder, OUT / "interactive" / folder.name)

    md = markdown.Markdown(extensions=["extra"])
    total = sum(c["chars"] for c in chapters)
    def cn_num(n):
        d = "零一二三四五六七八九"
        if n < 10:
            return d[n]
        if n < 20:
            return "十" + (d[n % 10] if n % 10 else "")
        return d[n // 10] + "十" + (d[n % 10] if n % 10 else "")

    n_app = sum(1 for c in chapters if c["kind"] == "app")
    app_cn = cn_num(n_app)
    ch_cn = cn_num(sum(1 for c in chapters if c["kind"] == "chapter"))

    # 章节页
    for i, c in enumerate(chapters):
        md.reset()
        body_html = md.convert(c["body"])
        if not SHOW_EPIGRAPH:
            body_html = re.sub(r"\A\s*<blockquote>.*?</blockquote>\s*", "", body_html, count=1, flags=re.S)
        else:
            # 章首题记单独标记，样式与正文里的引文分开
            body_html = re.sub(r"\A(\s*)<blockquote>", r'\1<blockquote class="epigraph">', body_html, count=1)
        if not SHOW_CHAPTER_NOTES:
            body_html = re.sub(r"<hr\s*/?>\s*<p>附注[：:].*\Z", "", body_html, flags=re.S)
        body_html = body_html.replace('src="../图片/', 'src="img/fig/')
        body_html = body_html.replace('href="../互动/', 'href="interactive/')
        body_html = nianbiao(body_html)
        # 普通表格外包一层：比正文栏宽时居中外扩，再宽就在框内横向滑动，不把整页撑宽
        body_html = re.sub(r"<table>.*?</table>", lambda m: '<div class="tbl">' + m.group(0) + "</div>", body_html, flags=re.S)
        body_html = re.sub(r'<p><img alt="([^"]*)" src="([^"]+)" ?/?></p>',
                           r'<figure class="fig"><a href="\2" target="_blank"><img src="\2" alt="\1" loading="lazy"></a><figcaption>\1</figcaption></figure>',
                           body_html)
        prev_c = chapters[i - 1] if i > 0 else None
        next_c = chapters[i + 1] if i + 1 < len(chapters) else None
        crumbs = "　".join(x for x in (c["group_part"], c["group_vol"]) if x)
        def pn(t, rel, word):
            if not t:
                return "<span></span>"
            lab = word + ("章" if t["kind"] == "chapter" else "篇")
            return f'<a href="{t["slug"]}" rel="{rel}"><small>{lab}</small><span>{html.escape(t["title"])}</span></a>'
        nav = '<nav class="pn">' + pn(prev_c, "prev", "上一") + '<a href="index.html#toc" class="up">目录</a>' + pn(next_c, "next", "下一") + "</nav>"
        # 卷名：每卷第一章是正文里的卷题（朗读会念）；其余各章只在章名上方提一行（不念）
        if c["vol"]:
            vol_head = f'<div class="vol-title">{html.escape(c["vol"])}</div>'
        elif c["group_vol"]:
            vol_head = f'<div class="vol-run">{html.escape(c["group_vol"])}</div>'
        else:
            vol_head = ""
        h1_cls = ' class="long"' if len(c["title"]) > 12 else ""
        head_part = ""
        if c["part"]:
            head_part = f'<div class="part-title">{html.escape(c["part"])}</div>'
        content = f"""
<header class="bar">
  <a href="index.html" class="brand">景</a>
  <span class="crumb">{html.escape(crumbs)}</span>
  <span class="tools"><button id="tts-btn" title="朗读本章" hidden>▶ 朗读</button><button data-act="smaller" title="字号减小">A−</button><button data-act="bigger" title="字号加大">A＋</button><button data-act="dark" title="日间/夜间">夜间</button></span>
</header>
<main class="reader" data-slug="{c['slug']}" data-title="{html.escape(c['title'])}">
  {head_part}
  {vol_head}
  <h1{h1_cls}>{html.escape(c['title'])}</h1>
  <article>
{body_html}
  </article>
  {f'<p class="ver">{html.escape(c["version"])}　·　本章约 {c["chars"]:,} 字</p>' if SHOW_VERSION else ''}
  {nav}
</main>
<div id="tts-bar" class="tts-bar" hidden>
  <button data-tts="prev" title="上一段">⏮</button>
  <button data-tts="toggle" class="tts-main" title="播放/暂停">❚❚</button>
  <button data-tts="next" title="下一段">⏭</button>
  <button data-tts="stop" title="停止">■</button>
  <label>语速<select data-tts="rate"><option value="0.8">0.8×</option><option value="1" selected>1.0×</option><option value="1.2">1.2×</option><option value="1.5">1.5×</option><option value="1.8">1.8×</option></select></label>
  <label class="tts-voice">声音<select data-tts="voice"></select></label>
  <label class="tts-auto"><input type="checkbox" data-tts="auto" checked>读完自动下一章</label>
  <span class="tts-tip">朗读时点任一段落，可从该段读起</span>
</div>
"""
        extra = ""
        if prev_c:
            extra += f'<link rel="prev" href="{prev_c["slug"]}">'
        if next_c:
            extra += f'<link rel="next" href="{next_c["slug"]}">'
        # 带声明的地图／模型附录使用全窗口模板，正文作为可打开的说明。
        viewer = re.search(r'<!--\s*interactive:\s*([a-z0-9-]+)\s*-->', c["body"])
        if viewer:
            scene = viewer.group(1)
            if not (interactive / scene / "index.html").is_file():
                raise ValueError(f"互动场景不存在: {scene}")
            explanation = re.sub(r'<iframe\b.*?</iframe>', '', body_html, flags=re.S)
            explanation = re.sub(r'<p><strong><a href="interactive/.*?</p>', '', explanation, flags=re.S)
            links = '<a href="index.html#toc">目录</a>'
            if prev_c:
                links += f'<a href="{prev_c["slug"]}" title="{html.escape(prev_c["title"])}">上一篇</a>'
            if next_c:
                links += f'<a href="{next_c["slug"]}" title="{html.escape(next_c["title"])}">下一篇</a>'
            content = f'''<header class="viewer-bar">
<a class="viewer-brand" href="index.html">景</a>
<h1>{html.escape(c["title"])}</h1>
<nav aria-label="附录导航">{links}<button id="viewer-info">使用说明</button><button id="viewer-fullscreen">全屏</button></nav>
</header>
<main class="viewer-stage"><iframe src="interactive/{scene}/index.html?embed=1" title="{html.escape(c["title"])}" allow="fullscreen" allowfullscreen></iframe></main>
<dialog id="viewer-explanation" aria-labelledby="viewer-info-title"><div class="dialog-heading"><h2 id="viewer-info-title">使用说明与依据</h2><button id="viewer-close">关闭说明</button></div><article>{explanation}</article></dialog>'''
            extra += '<link rel="stylesheet" href="interactive.css"><script src="interactive.js" defer></script>'
            (OUT / c["slug"]).write_text(page(f"{c['title']}｜景", content, extra, "interactive-page"), encoding="utf-8")
            continue
        (OUT / c["slug"]).write_text(page(f"{c['title']}｜景", content, extra), encoding="utf-8")

    # 目录
    toc = []
    last_part = last_vol = None
    part_vols = {"第一部": "Vol1", "第二部": "Vol2", "第三部": "Vol3"}
    open_vol = False
    apps, tails = [], []
    pre_html = ""
    for c in chapters:
        if c["kind"] == "pre":
            pre_html = f'<p class="toc-pre"><a href="{c["slug"]}">{html.escape(c["title"])}</a><span class="n">{c["chars"]:,}</span></p>'
            continue
        if c["group_part"] != last_part and c["group_part"]:
            if open_vol:
                toc.append("</ol></section>")
                open_vol = False
            pid = "p" + str(list(part_vols).index(c["group_part"][:3]) + 1)
            toc.append(f'<h2 class="toc-part" id="{pid}">{html.escape(c["group_part"])}</h2>')
            last_part = c["group_part"]
        if c["group_vol"] != last_vol:
            if open_vol:
                toc.append("</ol></section>")
                open_vol = False
            if c["group_vol"]:
                toc.append(f'<section class="toc-vol"><h3>{html.escape(c["group_vol"])}</h3><ol>')
                open_vol = True
            last_vol = c["group_vol"]
        if not c["group_vol"] and c["num"] != "000":
            (apps if c["kind"] == "app" else tails).append(c)
            continue
        li = f'<li><a href="{c["slug"]}">{html.escape(c["title"])}</a><span class="n">{c["chars"]:,}</span></li>'
        if open_vol:
            toc.append(li)
        else:
            toc.append(f'<ol class="toc-single">{li}</ol>')
    if open_vol:
        toc.append("</ol></section>")
    if tails or apps:
        toc.append('<div class="toc-gap"></div>')
        if tails:
            toc.append('<section class="toc-vol toc-tail"><h3>尾声　后记</h3><ol>')
            for c in tails:
                toc.append(f'<li><a href="{c["slug"]}">{html.escape(c["title"])}</a><span class="n">{c["chars"]:,}</span></li>')
            toc.append("</ol></section>")
        if apps:
            toc.append('<section class="toc-vol toc-app"><h3>附　录</h3><ol>')
            for c in apps:
                lab, _, rest = c["title"].partition("　")
                toc.append(f'<li><a href="{c["slug"]}"><b>{html.escape(lab)}</b><span class="t">{html.escape(rest or lab)}</span></a><span class="n">{c["chars"]:,}</span></li>')
            toc.append("</ol></section>")

    index = f"""
<header class="bar">
  <a href="index.html" class="brand">景</a>
  <span class="crumb">长篇小说　第一稿</span>
  <span class="tools"><a href="#toc">目录</a><a href="atlas.html">地图</a><a href="gallery.html">封面</a><button data-act="dark" title="日间/夜间">夜间</button></span>
</header>
<main class="home">
  <section class="hero">
    <div class="hero-text">
      <h1 class="big">景</h1>
      <p class="by">老铁　CLAUDE　著</p>
      <p class="blurb">大明天启三年，西安城外挖出一块唐碑。碑底下垫着一层沙，碑面上盖着两层烂透的毡子，碑座上砸缺的一角，又被人严丝合缝地嵌了回去：它不是倒下的，是有人一点一点放进土里的。碑上刻得下一千七百多个字，刻不下字背后的人：一个替郭子仪看路的胡僧，一个翻经立碑的儿子，一个亲手把碑埋进土里的徒孙。</p>
      <p class="blurb">天主教神父读了碑文，认定碑上的人是自己的弟兄。他们不知道，这些人属于一个早在五世纪就与罗马分途、此后又走了一千多年的教会，在西方，这个教会一直背着“聂斯托利派”的异端之名。</p>
      <p class="stat">三部　十二卷　{ch_cn}章，另有序章、尾声、后记和附录{app_cn}篇，约 {total/10000:.1f} 万字</p>
      <p class="cta"><a href="000.html" class="btn">从序章读起</a><a href="#" class="btn ghost" id="resume" hidden>继续上次阅读</a></p>
    </div>
    <img src="img/Main.jpg" alt="《景》封面：落日、驼队与墨书的景字" class="cover-main">
  </section>
  <section class="trailer">
    <video src="trailer.mp4" poster="img/Mockup.jpg" controls preload="none" playsinline></video>
    <p>预告片　75 秒</p>
  </section>
  <section class="vols">
    <a href="#p1"><img src="img/Vol1.jpg" alt="第一部"><span>第一部　阿罗诃</span></a>
    <a href="#p2"><img src="img/Vol2.jpg" alt="第二部"><span>第二部　弥施诃</span></a>
    <a href="#p3"><img src="img/Vol3.jpg" alt="第三部"><span>第三部　净风王</span></a>
  </section>
  <section class="toc" id="toc">
    <div class="toc-top"><h2 class="toc-head">目录</h2>{pre_html}</div>
    {''.join(toc)}
  </section>
  <section class="mock">
    <img src="img/Mockup.jpg" alt="三部合集">
  </section>
  <footer class="foot">第一稿</footer>
</main>
"""
    (OUT / "index.html").write_text(page("景｜老铁 CLAUDE 著", index), encoding="utf-8")

    gallery_items = [
        ("Main", "总封面"), ("Vol1", "第一部封面　阿罗诃"), ("Vol2", "第二部封面　弥施诃"),
        ("Vol3", "第三部封面　净风王"), ("Back1", "第一部封底"), ("Back2", "第二部封底"),
        ("Back3", "第三部封底"), ("Mockup", "三部合集"),
    ]
    g = "".join(
        f'<figure class="{"wide" if k=="Mockup" else ""}"><a href="img/{k}.jpg"><img src="img/{k}.jpg" alt="{t}" loading="lazy"></a><figcaption>{t}</figcaption></figure>'
        for k, t in gallery_items
    )
    gallery = f"""
<header class="bar">
  <a href="index.html" class="brand">景</a>
  <span class="crumb">封面与封底</span>
  <span class="tools"><a href="index.html#toc">目录</a><button data-act="dark" title="日间/夜间">夜间</button></span>
</header>
<main class="gallery">{g}</main>
"""
    (OUT / "gallery.html").write_text(page("封面｜景", gallery), encoding="utf-8")
    print(f"生成 {len(chapters)} 个章节页，共 {total:,} 字")


if __name__ == "__main__":
    main()
