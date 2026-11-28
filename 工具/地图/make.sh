#!/usr/bin/env bash
# 重新生成附录十二的全部地图。用法：在仓库根目录运行  bash 工具/地图/make.sh
# 需要 node（18 以上）；生成 PNG 还需要 google-chrome 或 chromium（没有就跳过 PNG）。
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
cd "$HERE"
[ -d node_modules ] || npm install --silent
mkdir -p ne
for f in ne_10m_rivers_lake_centerlines ne_10m_lakes ne_10m_lakes_historic ne_10m_geography_regions_polys; do
  [ -f "ne/$f.geojson" ] || curl -sSfL -o "ne/$f.geojson" "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/$f.geojson"
done
node chap.js            # 从正文检索各地名出现的章节
node build_svgs.js      # 图一至图六、图八
node city.js            # 图七 长安城
node build_page.js "$ROOT/地图/景_地图集.html"   # 交互版地图集
node gen_md.js "$HERE/out/附录12-草稿.md"        # 附录正文草稿（不覆盖 正文/101，需要时手工比对）

# 嵌入样式，写成独立 SVG，放进 图片/（网站正文用）
python3 - "$HERE" "$ROOT" <<'PY'
import re, sys
here, root = sys.argv[1], sys.argv[2]
css = open(f"{here}/mapcss.css", encoding="utf-8").read()
names = {"m1":"图1-全书总图","m2":"图2-第一部战场","m3":"图3-本部之路","m3b":"图4-海道","m4a":"图5-会昌出走上","m4b":"图6-会昌出走下","m6":"图7-长安城","m5":"图8-京畿"}
for k, v in names.items():
    s = open(f"{here}/out/{k}.svg", encoding="utf-8").read()
    s = re.sub(r"(<svg[^>]*>)", lambda m: m.group(1) + "<style>" + css + "</style>", s, count=1)
    open(f"{root}/图片/附录12-{v}.svg", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n' + s)
PY
cp "$ROOT"/图片/附录12-*.svg "$ROOT/地图/"

# 两倍分辨率 PNG，放进 地图/
CHROME="$(command -v google-chrome || command -v chromium || command -v chromium-browser || true)"
if [ -n "$CHROME" ]; then
  TMP="$(mktemp -d)"
  for f in "$ROOT"/图片/附录12-*.svg; do
    b="$(basename "$f" .svg)"
    read -r W H < <(grep -o 'viewBox="0 0 [0-9]* [0-9]*"' "$f" | head -1 | tr -d '"' | awk '{print $3, $4}')
    cp "$f" "$TMP/v.svg"
    echo "<html><body style='margin:0'><img src='v.svg' width='$W' height='$H'></body></html>" > "$TMP/v.html"
    (cd "$TMP" && "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir="$TMP/p$RANDOM" \
      --force-device-scale-factor=2 --window-size="$W,$H" --screenshot="$TMP/v.png" "$TMP/v.html" >/dev/null 2>&1)
    mv "$TMP/v.png" "$ROOT/地图/$b.png"
  done
  rm -rf "$TMP"
fi
echo "完成。记得再运行 python3 工具/build_site.py 重新生成网站。"
