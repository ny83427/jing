#!/usr/bin/env python3
"""《景》预告片第三版（75 秒，无旁白）：碑文定格、地图路线与公有领域图像。
用法（在本目录运行）：
  bash make_v3.sh                      # 一键生成 out/景_预告片.mp4
  python3 trailer_v3.py still 6 30 66   # 导出指定秒数的静帧检查
  python3 trailer_v3.py chunk 0 2250 out/v.mp4   # 渲染指定帧段
素材与授权见 素材/来源.md。字体 fonts/ 由 make_v3.sh 下载，不入库。
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import trailer as T
from trailer import W, H, FPS, BAR, ease, fade, text_img, draw_text, paste_alpha, glow, lotus_cross, vgrad, Dust, SERIF, SERIF_B, BRUSH, IVORY, GOLD

DUR = 75.0
PH = H - 2 * BAR          # 画面区高度 804
ASSET = os.path.join(HERE, "素材")
GEO = json.load(open(os.path.join(ASSET, "geo.json")))
REPO_IMG = os.path.join(HERE, "..", "..", "图片") + os.sep
RED = (205, 70, 52); GOLDL = (232, 182, 92); BLUE = (120, 170, 220); GREY = (150, 145, 135)

def lerp(a, b, u): return a + (b - a) * u
def clamp01(x): return max(0.0, min(1.0, x))

# ---------- 素材 ----------
MAPA = Image.open(os.path.join(ASSET, "tA.png")).convert("RGB")   # 3x
MAPB = Image.open(os.path.join(ASSET, "tB.png")).convert("RGB")   # 2x

def catmull(pts, n=24):
    P = [np.array(p, float) for p in pts]
    P = [P[0]] + P + [P[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            u = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3))
    out.append(P[-2])
    return np.array(out)

ROUTES = {k: catmull(v) for k, v in GEO["routes"].items()}
def partial(arr, u):
    """按弧长取前 u 部分"""
    if u <= 0: return arr[:1]
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(arr, axis=0).T))]
    L = seg[-1] * min(u, 1)
    i = np.searchsorted(seg, L)
    if i >= len(arr): return arr
    a = arr[:i]; f = (L - seg[i - 1]) / max(seg[i] - seg[i - 1], 1e-9)
    return np.vstack([a, arr[i - 1] + (arr[i] - arr[i - 1]) * f])

def map_view(base, scale, focus, z):
    """base 为 scale 倍的 1920x820 底图；focus 为 svg 坐标；z 为放大倍数（1=全图）。返回画面区图像及坐标变换。"""
    bw, bh = base.size
    cw = bw / z; ch = cw * PH / W
    if ch > bh: ch = bh; cw = ch * W / PH
    cx = min(max(focus[0] * scale, cw / 2), bw - cw / 2)
    cy = min(max(focus[1] * scale, ch / 2), bh - ch / 2)
    x0, y0 = cx - cw / 2, cy - ch / 2
    im = base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, PH), Image.BICUBIC)
    k = W / cw
    tf = lambda p: ((p[0] * scale - x0) * k, (p[1] * scale - y0) * k)
    return im.convert("RGBA"), tf, k

def draw_routes(im, items, tf):
    """items: [(route_key, u, color, width)]"""
    glowL = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(glowL)
    lineL = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lineL)
    heads = []
    for key, u, col, w in items:
        if u <= 0: continue
        pts = [tf(p) for p in partial(ROUTES[key], u)]
        if len(pts) < 2: continue
        g.line(pts, fill=col + (150,), width=int(w * 4), joint="curve")
        d.line(pts, fill=col + (255,), width=int(w), joint="curve")
        if u < 1: heads.append((pts[-1], col))
    glowL = glowL.filter(ImageFilter.GaussianBlur(9))
    im.alpha_composite(glowL); im.alpha_composite(lineL)
    for (x, y), col in heads:
        paste_alpha(im, HEADG, (x - 60, y - 60), 1)
        ImageDraw.Draw(im).ellipse((x - 5, y - 5, x + 5, y + 5), fill=(255, 240, 210, 255))
HEADG = glow(60, (255, 220, 160), 1.8, 0.9)

def frame_canvas(pic):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    img.alpha_composite(pic, (0, BAR))
    return img

# ---------- 文字 ----------
_tc = {}
def T_(s, size, path=SERIF, color=IVORY, sp=0.35, shadow=True):
    k = (s, size, path, color, sp, shadow)
    if k not in _tc: _tc[k] = text_img(s, size, path, color, sp, shadow)
    return _tc[k]

SUBS = [  # 旁白字幕 (start, end, text)
    (0.8, 5.5, "明朝天启年间，长安城外，挖出了一块石碑。"),
    (7.0, 11.6, "碑上写的，是一条路：从长安，一直到泰西封。"),
    (14.8, 19.0, "天宝末年，安禄山起兵。"),
    (19.0, 23.5, "一个吐火罗来的僧人，跟着郭子仪的大军，从灵州走回了长安。"),
    (29.6, 36.0, "仗打完了，他们在长安住下来，门口点一盏灯，立起了这块碑。"),
    (38.6, 41.6, "会昌五年，寺毁了，碑埋了。"),
    (41.6, 45.0, "他们被送还本处：一路往西，一路往北。"),
    (50.8, 54.9, "一块碑，一盏灯，一条走了一百年的路。"),
]
VO_AT = [0.8, 7.0, 14.8, 29.6, 38.6, 50.8]

# ---------- 镜头 ----------
STELE = Image.open(REPO_IMG + "序章-景教碑-1.jpg").convert("L")
def sepia(gray, dark=(10, 8, 6), light=(214, 196, 160)):
    a = np.asarray(gray, np.float32)[..., None] / 255
    rgb = np.array(dark) * (1 - a) + np.array(light) * a
    return Image.fromarray(rgb.astype(np.uint8), "RGB")
_st = STELE.crop((0, 0, 393, 640))
_st = _st.resize((int(393 * PH * 1.25 / 640), int(PH * 1.25)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
STELE_IMG = sepia(_st).convert("RGBA")
DUST1 = Dust(120, 3, (230, 200, 150), (0.8, 2.2), ((-5, 5), (-12, -3)), region=(0, W, 0, PH), alpha=(25, 110))

def shot_stele(t):
    pic = Image.new("RGBA", (W, PH), (6, 5, 4, 255))
    pic.alpha_composite(glow(700, (120, 85, 40), 2.0, 0.35).resize((1400, 900)), (W // 2 - 700, -40))
    s = 1.0 + 0.10 * ease(t / 7.0)
    im = STELE_IMG.resize((int(STELE_IMG.width * s), int(STELE_IMG.height * s)), Image.BICUBIC)
    y = -int((im.height - PH) * (0.15 + 0.55 * ease(t / 7.0)))
    paste_alpha(pic, im, (W / 2 - im.width / 2, y), 1)
    DUST1.draw(pic, t, 1.0)
    return pic

def shot_map_road(t):            # 6.4 – 15.0，局部时间
    u = ease(clamp01((t - 0.4) / 4.6))
    ca = GEO["tA"]["pts"]["changan"]
    focus = (lerp(ca[0], 960, u), lerp(ca[1], 410, u))
    pic, tf, k = map_view(MAPA, 3, focus, lerp(2.6, 1.0, u))
    draw_routes(pic, [("A_road", ease(clamp01((t - 1.6) / 5.6)), GOLDL, 3.2)], tf)
    return pic

def shot_war(t):                 # 18.4 – 23.9
    u = ease(clamp01(t / 5.5))
    pic, tf, k = map_view(MAPB, 2, (960 + 60 * u, 410), lerp(1.0, 1.12, u))
    draw_routes(pic, [("B_enemy", ease(clamp01((t - 0.2) / 1.8)), GREY, 2.4),
                      ("B_war", ease(clamp01((t - 1.0) / 2.0)), RED, 3.4),
                      ("B_back", ease(clamp01((t - 2.9) / 2.4)), RED, 3.4)], tf)
    return pic

def shot_exile(t):               # 42.0 – 50.8
    pA = GEO["tA"]["pts"]
    u1 = ease(clamp01((t - 0.2) / 3.0)); u2 = ease(clamp01((t - 2.9) / 1.6))
    fx = lerp(pA["changan"][0] - 80, pA["xizhou"][0], u1); fy = lerp(pA["changan"][1] - 30, pA["xizhou"][1] + 40, u1)
    focus = (lerp(fx, 960, u2), lerp(fy, 410, u2))
    z = lerp(2.1, 1.0, u2)
    pic, tf, k = map_view(MAPA, 3, focus, z)
    draw_routes(pic, [("A_exile", ease(clamp01((t - 0.3) / 2.7)), GOLDL, 3.4),
                      ("A_west", ease(clamp01((t - 3.1) / 3.4)), GOLDL, 3.0),
                      ("A_north", ease(clamp01((t - 3.1) / 2.0)), BLUE, 3.0)], tf)
    a = fade(t, 4.6, 7.4, 0.6, 0.3)
    if a > 0:
        r = ROUTES["A_west"]; m = tf(r[int(len(r) * 0.45)])
        draw_text(pic, T_("一路往西", 30, SERIF_B, GOLDL, 0.4), m[1] + 46, a, cx=m[0])
        s = tf(GEO["tA"]["pts"]["steppe"])
        draw_text(pic, T_("一路往北", 30, SERIF_B, BLUE, 0.4), s[1] - 70, a, cx=s[0] + 20)
    return pic

def mural_bg(seed):
    r = np.random.default_rng(seed)
    small = r.random((27, 64, 1))
    n = np.asarray(Image.fromarray((small[..., 0] * 255).astype(np.uint8)).resize((W, PH), Image.BICUBIC), np.float32)[..., None] / 255
    fine = r.random((PH, W, 1)) * 0.12
    base = np.array([116, 84, 54]) * (1 - n) + np.array([176, 140, 96]) * n
    arr = np.clip(base * (0.9 + fine), 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGB").convert("RGBA").filter(ImageFilter.GaussianBlur(1.2))

SLOTS = {
    "A": (mural_bg(11), "唐　章怀太子墓壁画《客使图》局部", "第一部　阿罗诃", "755 — 765"),
    "B": (mural_bg(12), "敦煌藏经洞出土　景教人物绢画（约九世纪）", "第二部　弥施诃", "765 — 818"),
    "C": (mural_bg(13), "莫高窟第156窟《张议潮统军出行图》局部", "第三部　净风王", "821 — 852"),
}
def shot_slot(key, t, dur=4.0):
    bg, cap, part, yrs = SLOTS[key]
    s = 1.0 + 0.06 * (t / dur)
    im = bg.resize((int(W * s), int(PH * s)), Image.BICUBIC)
    pic = im.crop(((im.width - W) // 2, (im.height - PH) // 2, (im.width - W) // 2 + W, (im.height - PH) // 2 + PH))
    shade = Image.new("RGBA", (W, PH), (0, 0, 0, 110)); pic.alpha_composite(shade)
    d = ImageDraw.Draw(pic)
    for i in range(0, W - 240, 28):
        d.line((120 + i, 90, 120 + i + 14, 90), fill=(230, 200, 140, 170), width=2)
        d.line((120 + i, PH - 90, 120 + i + 14, PH - 90), fill=(230, 200, 140, 170), width=2)
    for j in range(0, PH - 180, 28):
        d.line((120, 90 + j, 120, 90 + j + 14), fill=(230, 200, 140, 170), width=2)
        d.line((W - 120, 90 + j, W - 120, 90 + j + 14), fill=(230, 200, 140, 170), width=2)
    draw_text(pic, T_("待换图（公有领域图像，由作者提供）", 28, SERIF, (240, 225, 195), 0.3), PH / 2 + 60, 0.9)
    draw_text(pic, T_(cap, 40, SERIF_B, (250, 238, 214), 0.25), PH / 2 + 2, 1.0)
    a = fade(t, 0.3, dur - 0.1, 0.6, 0.3)
    draw_text(pic, T_(part, 58, SERIF_B, IVORY, 0.45), 200, a)
    draw_text(pic, T_(yrs, 30, SERIF, (220, 205, 175), 0.3), 270, a)
    return pic

RUB = Image.open(REPO_IMG + "序章-景教碑-2.jpg").convert("L")
_rb = RUB.crop((60, 140, 1080, 140 + 1020))
RUB_IMG = sepia(_rb.resize((1800, 1800), Image.LANCZOS), dark=(16, 12, 9), light=(206, 190, 160)).convert("RGBA")
def shot_rubbing(t, dur=5.4):
    u = t / dur
    y = int(lerp(200, 700, ease(u)))
    pic = RUB_IMG.crop((0, y, 1800, y + int(1800 * PH / W))).resize((W, PH), Image.BICUBIC)
    pic.alpha_composite(Image.new("RGBA", (W, PH), (0, 0, 0, 120)))
    a = fade(t, 2.6, dur, 0.7, 0.4)
    if a > 0:
        band = Image.new("RGBA", (W, 200), (8, 6, 4, int(200 * a))).filter(ImageFilter.GaussianBlur(30))
        pic.alpha_composite(band, (0, int(PH / 2 - 100)))
    draw_text(pic, T_("“刻完了，它就不是我的了。”", 60, SERIF_B, IVORY, 0.3), PH / 2, a)
    return pic

QUOTE = [(0.2, 2.6, "“丢人的是谎，不是气。”", 0), (2.8, 5.6, "“子孙保得住么？”", -40), (4.0, 5.6, "“保不住。”", 50)]
def shot_quotes(t):
    pic = Image.new("RGBA", (W, PH), (5, 4, 3, 255))
    pic.alpha_composite(glow(500, (90, 60, 30), 2.2, 0.3), (W // 2 - 500, PH // 2 - 500))
    for a0, a1, s, dy in QUOTE:
        draw_text(pic, T_(s, 64, SERIF_B, IVORY, 0.3), PH / 2 + dy, fade(t, a0, a1, 0.5, 0.4))
    return pic

TITLE = {}
DUST2 = Dust(90, 11, (230, 200, 150), (0.8, 2), ((-4, 4), (-8, -2)), region=(0, W, 0, PH), alpha=(20, 90))
def shot_title(t):
    if not TITLE:
        TITLE["bg"] = vgrad(PH, W, [(0, (8, 7, 6)), (0.5, (20, 17, 13)), (1, (8, 7, 6))])
        TITLE["halo"] = glow(330, (200, 160, 100), 1.6, 0.45)
        TITLE["cross"] = lotus_cross(300)
        TITLE["lamp"] = glow(160, (255, 200, 120), 1.8, 0.9)
        TITLE["title"] = text_img("景", 300, BRUSH, (238, 230, 210), 0, shadow=True)
    pic = TITLE["bg"].copy()
    # 前 4 秒：一盏灯
    la = fade(t, 0.0, 4.6, 0.8, 0.8)
    paste_alpha(pic, TITLE["lamp"], (W / 2 - 160, PH / 2 - 160 + 30), la * (0.85 + 0.15 * math.sin(t * 9)))
    if la > 0:
        ImageDraw.Draw(pic).ellipse((W / 2 - 5, PH / 2 + 18, W / 2 + 5, PH / 2 + 40), fill=(255, 236, 200, int(255 * la)))
    tt = t - 3.8
    if tt > 0:
        a = ease(tt / 1.2)
        paste_alpha(pic, TITLE["halo"], (620 - 330, PH / 2 - 330), a)
        paste_alpha(pic, TITLE["cross"], (620 - 150, PH / 2 - 150 + (1 - a) * 30), a)
        at = ease((tt - 0.9) / 1.0)
        paste_alpha(pic, TITLE["title"], (1180 - TITLE["title"].width / 2, PH / 2 - TITLE["title"].height / 2 - 40 + (1 - at) * 20), at)
        draw_text(pic, T_("第一部 阿罗诃　·　第二部 弥施诃　·　第三部 净风王", 28, SERIF, (200, 186, 160), 0.25), PH / 2 + 160, fade(tt, 1.8, 99, 0.8, 0.1), cx=1180)
        draw_text(pic, T_("老铁　CLAUDE　著", 32, SERIF, (190, 176, 150), 0.5), PH / 2 + 220, fade(tt, 2.3, 99, 0.8, 0.1), cx=1180)
        draw_text(pic, T_("ny83427.github.io/jing", 24, SERIF, (140, 128, 108), 0.12, shadow=False), PH - 40, fade(tt, 2.8, 99, 0.8, 0.1))
    DUST2.draw(pic, t, 0.8)
    return pic

# ---------- 真实图像 ----------
def grade(im, dark=0.78, sat=0.82, warm=(1.04, 1.0, 0.92)):
    a = np.asarray(im.convert("RGB"), np.float32)
    g = a.mean(2, keepdims=True)
    a = g + (a - g) * sat
    a = a * np.array(warm) * dark
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB")
IMG = {}
def img(name):
    if name not in IMG:
        im = Image.open(os.path.join(ASSET, name)).convert("RGB")
        if im.width > 3000: im = im.resize((3000, int(im.height * 3000 / im.width)), Image.LANCZOS)
        IMG[name] = grade(im)
    return IMG[name]
def kenburns(name, t, dur, r0, r1):
    """r0/r1: (cx, cy, w) 归一化：中心与取景宽度（相对图宽）"""
    im = img(name); u = ease(clamp01(t / dur)) * 0.85 + 0.15 * clamp01(t / dur)
    cx, cy, w = [lerp(a, b, u) for a, b in zip(r0, r1)]
    cw = w * im.width; ch = cw * PH / W
    if ch > im.height: ch = im.height; cw = ch * W / PH
    x0 = min(max(cx * im.width - cw / 2, 0), im.width - cw); y0 = min(max(cy * im.height - ch / 2, 0), im.height - ch)
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, PH), Image.BICUBIC).convert("RGBA")

def card(pic, t, dur, l1, l2=None, y=110, cx=W / 2):
    a = fade(t, 0.5, dur - 0.2, 0.7, 0.5)
    if a <= 0: return
    yy = np.arange(PH)[:, None]
    al = np.exp(-((yy - (y + 30)) / 150.0) ** 2) * 165 * a
    band = np.zeros((PH, 1, 4), np.uint8); band[..., 3] = al.astype(np.uint8)
    pic.alpha_composite(Image.fromarray(band, "RGBA").resize((W, PH)))
    draw_text(pic, T_(l1, 58, SERIF_B, IVORY, 0.5), y, a, rise=-8 * ease(t / 3), cx=cx)
    if l2: draw_text(pic, T_(l2, 38, SERIF, (215, 202, 176), 0.5), y + 82, fade(t, 1.2, dur - 0.2, 0.7, 0.5), cx=cx)

def S(name, dur, r0, r1, l1=None, l2=None):
    def f(t):
        pic = kenburns(name, t, dur, r0, r1)
        if l1: card(pic, t, dur, l1, l2)
        return pic
    return f

def shot_stele2(t):
    pic = shot_stele(t)
    card(pic, t, 6.0, "明　天启年间", "景教碑出土于长安城外", y=PH / 2 - 40, cx=400)
    return pic
def shot_road2(t):
    pic = shot_map_road(t)
    card(pic, t, 7.0, "长　安　　　泰　西　封", None, y=90)
    return pic
def shot_war2(t):
    pic = shot_war(t)
    card(pic, t, 5.5, "朔方军东出　收复两京", None, y=90)
    return pic
def shot_rub2(t, dur=5.0):
    u = t / dur; y = int(lerp(200, 650, ease(u)))
    pic = RUB_IMG.crop((0, y, 1800, y + int(1800 * PH / W))).resize((W, PH), Image.BICUBIC)
    pic.alpha_composite(Image.new("RGBA", (W, PH), (0, 0, 0, 90)))
    card(pic, t, dur, "建中二年　立碑长安", None, y=PH / 2 - 20)
    return pic
def shot_exile2(t):
    pic = shot_exile(t)
    return pic

CREDIT = "图像：维基共享资源。章怀太子墓壁画、敦煌景教绢画、莫高窟第156窟壁画为公有领域；大秦寺塔 J. Coster, CC BY-SA 3.0；玉门关 ScareCriterion12, CC BY-SA 4.0"
def shot_title2(t):
    pic = shot_title(t - 0.0)
    draw_text(pic, T_(CREDIT, 20, SERIF, (120, 110, 94), 0.05, shadow=False), PH - 12, fade(t, 4.5, 99, 0.8, 0.1))
    return pic

WENKAI = os.path.join(HERE, "fonts/WenKai.ttf")
CITY = Image.open(os.path.join(ASSET, "city.png")).convert("RGB")
YN = (366.5, 958.7)

def shot_open(t):
    pic = shot_stele(t)
    card(pic, t, 4.6, "明　天启年间", "长安城外　一块石碑出土", y=PH / 2 - 40, cx=400)
    return pic

COLS = ["為公爪牙", "作軍耳目"]
def shot_zhuaya(t):                       # 10.4 秒
    # 0–3.2：拓本推近；之后叠化到放大的八个字
    u = ease(clamp01(t / 3.4))
    w = lerp(1800, 520, u); y0 = lerp(300, 760, u); x0 = lerp(0, 980, u)
    rb = RUB_IMG.crop((int(x0), int(y0), int(x0 + w), int(y0 + w * PH / W))).resize((W, PH), Image.BICUBIC)
    rb.alpha_composite(Image.new("RGBA", (W, PH), (0, 0, 0, int(60 + 120 * clamp01((t - 2.6) / 1.0)))))
    pic = rb
    if t > 2.6:
        bg = Image.new("RGBA", (W, PH), (8, 7, 6, 255))
        rng = np.random.default_rng(3)
        tex = Image.fromarray((rng.random((PH // 4, W // 4)) * 40).astype(np.uint8)).resize((W, PH), Image.BICUBIC)
        bg.alpha_composite(Image.merge("RGBA", (tex, tex, tex, tex.point(lambda v: v))))
        a = ease(clamp01((t - 2.6) / 1.0))
        pic = Image.blend(pic, bg, a)
        size = 104
        for ci, col in enumerate(COLS):
            x = W / 2 + 90 - ci * 180
            for k, ch in enumerate(col):
                idx = ci * 4 + k
                ca = ease(clamp01((t - 3.2 - idx * 0.32) / 0.5))
                if ca <= 0: continue
                im = T_(ch, size, WENKAI, (236, 226, 204), 0, shadow=False)
                yy = PH / 2 - 2 * (size + 14) + k * (size + 14) + 6
                paste_alpha(pic, GL_CH, (x - 90, yy - 40), ca * 0.5)
                paste_alpha(pic, im, (x - im.width / 2, yy), ca)
        a2 = fade(t, 7.0, 10.6, 0.8, 0.4)
        draw_text(pic, T_("—— 大秦景教流行中国碑", 26, SERIF, (170, 156, 130), 0.3), PH / 2 + 2 * (size + 14) + 20, a2 * 0.9, cx=W / 2 + 330)
        draw_text(pic, T_("僧伊斯　郭子仪帐下", 44, SERIF_B, IVORY, 0.5), PH / 2 - 30, a2, cx=420)
    return pic
GL_CH = glow(90, (200, 160, 100), 2.0, 0.35)

def shot_jj(t):                           # 9.4 秒
    u = ease(clamp01((t - 0.6) / 7.2))
    pA = GEO["tA"]["pts"]
    pic, tf, k = map_view(MAPA, 3, (lerp(pA["lingzhou"][0] - 200, 960, ease(clamp01(t / 4.5))), 410), lerp(1.7, 1.0, ease(clamp01(t / 4.5))))
    draw_routes(pic, [("A_jj", u, GOLDL, 3.2)], tf)
    r = partial(ROUTES["A_jj"], u); hx, hy = tf(r[-1])
    la = fade(t, 0.8, 9.2, 0.5, 0.4)
    if u < 1:
        draw_text(pic, T_("景净　十岁", 30, SERIF_B, (250, 226, 170), 0.3), hy - 34, la, cx=hx)
    else:
        draw_text(pic, T_("七五六年秋　抵泰西封", 28, SERIF_B, (250, 226, 170), 0.3), hy + 44, fade(t, 7.9, 9.3, 0.5, 0.3), cx=hx + 60)
    card(pic, t, 9.4, "伊斯之子景净　十岁", "代父回本部述职", y=90)
    return pic

def shot_lamp(t):                         # 5.4 秒
    u = ease(clamp01(t / 5.4))
    z = lerp(1.0, 2.6, u)
    cw = CITY.width / z; ch = cw * PH / W
    cx = lerp(CITY.width / 2, YN[0], u); cy = lerp(CITY.height / 2, YN[1], u)
    x0 = min(max(cx - cw / 2, 0), CITY.width - cw); y0 = min(max(cy - ch / 2, 0), CITY.height - ch)
    pic = CITY.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, PH), Image.BICUBIC).convert("RGBA")
    lx = (YN[0] - x0) * W / cw; ly = (YN[1] - y0) * W / cw
    la = ease(clamp01((t - 1.6) / 1.0))
    if la > 0:
        fl = 0.85 + 0.15 * math.sin(t * 11) * math.sin(t * 7.3)
        paste_alpha(pic, LAMPG, (lx - 220, ly - 220), la * fl)
        ImageDraw.Draw(pic).ellipse((lx - 6, ly - 10, lx + 6, ly + 8), fill=(255, 240, 205, int(255 * la)))
    card(pic, t, 5.4, "长安　义宁坊", "门楣下　一盏灯", y=PH - 200)
    return pic
LAMPG = glow(220, (255, 190, 110), 1.6, 0.95)

HEAD = STELE_IMG.crop((0, 0, STELE_IMG.width, 360))
def shot_libei(t, dur=5.4):
    u = ease(clamp01(t / dur))
    pic = Image.new("RGBA", (W, PH), (6, 5, 4, 255))
    pic.alpha_composite(glow(520, (130, 95, 50), 2.0, 0.35), (W // 2 - 520, PH // 2 - 560))
    s_ = lerp(1.55, 1.85, u)
    im = HEAD.resize((int(HEAD.width * s_), int(HEAD.height * s_)), Image.BICUBIC)
    paste_alpha(pic, im, (W / 2 + 180 - im.width / 2, 20 - (s_ - 1.55) * 120), 1)
    card(pic, t, dur, "建中二年　景净撰文", "立碑长安", y=PH / 2 - 40, cx=400)
    return pic

def shot_bury(t, dur=3.4):
    pic = RUB_IMG.crop((0, 400, 1800, 400 + int(1800 * PH / W))).resize((W, PH), Image.BICUBIC)
    u = clamp01(t / (dur - 0.4))
    rng = np.random.default_rng(int(t * 8))
    dark = Image.new("RGBA", (W, PH), (14, 11, 8, int(255 * (0.3 + 0.6 * u))))
    pic.alpha_composite(dark)
    DUST3.draw(pic, t, 1.0)
    card(pic, t, dur, "碑埋土中", None, y=PH / 2 - 30)
    return pic
DUST3 = Dust(260, 5, (150, 120, 80), (1.0, 3.0), ((-6, 6), (30, 60)), region=(0, W, 0, PH), alpha=(40, 160))

def shot_title3(t):
    pic = shot_title(t + 1.6)
    draw_text(pic, T_(CREDIT, 19, SERIF, (120, 110, 94), 0.05, shadow=False), PH - 12, fade(t, 4.0, 99, 0.8, 0.1))
    return pic
CREDIT = "图像：维基共享资源。章怀太子墓壁画、莫高窟第156窟壁画、《拉布拉福音书》为公有领域；大秦寺塔 J. Coster, CC BY-SA 3.0；玉门关 ScareCriterion12, CC BY-SA 4.0"

SHOTS = [
    (0.0, 4.4, shot_open),
    (4.0, 14.4, shot_zhuaya),
    (14.0, 19.4, S("05_cave156.jpg", 5.4, (0.30, 0.66, 0.60), (0.60, 0.62, 0.48), "天宝十四载", "安禄山起兵范阳")),
    (19.0, 25.4, lambda t: (lambda p: (card(p, t, 6.4, "伊斯随朔方军　收复两京", None, y=90), p)[1])(shot_war(t))),
    (25.0, 34.4, shot_jj),
    (34.0, 38.4, S("08_crucifixion.jpg", 4.4, (0.50, 0.17, 0.30), (0.50, 0.26, 0.80))),
    (38.0, 43.4, shot_lamp),
    (43.0, 48.4, shot_libei),
    (48.0, 52.4, S("04_pagoda.jpg", 4.4, (0.50, 0.58, 1.0), (0.50, 0.30, 1.0), "会昌五年　敕毁诸寺")),
    (52.0, 55.4, shot_bury),
    (55.0, 58.4, S("07_yumen.jpg", 3.4, (0.50, 0.55, 0.85), (0.52, 0.52, 0.66), "西出玉门")),
    (58.0, 64.4, shot_exile),
    (64.0, 68.4, S("09_pentecost.jpg", 4.4, (0.50, 0.14, 0.36), (0.50, 0.36, 0.92), "三一净风")),
    (68.0, 75.0, shot_title3),
]
VIG = None
def frame(t):
    global VIG
    if VIG is None: VIG = T.vignette_layer()
    act = [(s, e, f) for s, e, f in SHOTS if s <= t < e]
    pic = None
    for s, e, f in act:
        im = f(t - s)
        if pic is None: pic = im; continue
        a = clamp01((t - s) / 0.4)          # 叠化 0.4 秒
        pic = Image.blend(pic.convert("RGBA"), im.convert("RGBA"), ease(a))
    img = frame_canvas(pic.convert("RGBA"))
    img.alpha_composite(VIG)
    T.letterbox(img)
    for a0, a1, s in []:
        a = fade(t, a0, a1, 0.25, 0.25)
        if a > 0: draw_text(img, T_(s, 34, SERIF, (232, 222, 200), 0.12, shadow=False), H - BAR / 2, a)
    out = T.grain(img, t, 3)
    g = min(clamp01(t / 0.8), clamp01((DUR - t) / 1.0))
    if g < 1:
        out = Image.blend(Image.new("RGB", out.size, (0, 0, 0)), out, g)
    return out

def render_range(i0, i1, path):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for i in range(i0, i1):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    if sys.argv[1] == "still":
        for t in sys.argv[2:]:
            frame(float(t)).save(os.path.join(HERE, f"out/still_{t}.jpg"), quality=88)
    elif sys.argv[1] == "chunk":
        i0, i1, path = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        render_range(i0, i1, path)
