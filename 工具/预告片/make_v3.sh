#!/usr/bin/env bash
# 生成《景》预告片第三版（75 秒）。在仓库根目录运行： bash 工具/预告片/make_v3.sh
# 依赖：python3（numpy、pillow、scipy、soundfile）、ffmpeg、Noto Serif CJK 字体；
#       重画底图（--maps）时还需要 node 和 google-chrome / chromium。
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$HERE"; mkdir -p fonts out
[ -f fonts/MaShanZheng.ttf ] || curl -sSfL -o fonts/MaShanZheng.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/MaShanZheng-Regular.ttf
[ -f fonts/WenKai.ttf ] || curl -sSfL -o fonts/WenKai.ttf https://github.com/lxgw/LxgwWenKai/releases/download/v1.510/LXGWWenKai-Medium.ttf

if [ "${1:-}" = "--maps" ]; then      # 可选：从 工具/地图 的数据重画三张暗色底图
  (cd ../地图 && [ -d node_modules ] || npm install --silent)
  node trailer_maps.js
  CHROME="$(command -v google-chrome || command -v chromium)"; TMP="$(mktemp -d)"
  for m in tA:3 tB:2; do id=${m%%:*}; sc=${m##*:}
    { echo "<html><head><style>body{margin:0;background:#000}"; cat 素材/dark.css; echo "</style></head><body>"; cat 素材/$id.svg; echo "</body></html>"; } > "$TMP/$id.html"
    "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir="$TMP/p$id" --force-device-scale-factor=$sc --window-size=1920,820 --screenshot="$HERE/素材/$id.png" "$TMP/$id.html" >/dev/null 2>&1
  done
  { echo "<html><head><style>body{margin:0;background:#000}"; cat 素材/citydark.css; echo "</style></head><body>"; cat ../地图/out/m6.svg; echo "</body></html>"; } > "$TMP/city.html"
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir="$TMP/pc" --force-device-scale-factor=2 --window-size=1309,1282 --screenshot="$HERE/素材/city.png" "$TMP/city.html" >/dev/null 2>&1
fi

python3 sound_v3.py &
N=2250; P=${JOBS:-6}; step=$((N/P)); : > out/list.txt
for i in $(seq 0 $((P-1))); do a=$((i*step)); b=$(( i==P-1 ? N : (i+1)*step ))
  python3 trailer_v3.py chunk $a $b out/part$i.mp4 & echo "file 'part$i.mp4'" >> out/list.txt; done
wait
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/mix_v3.wav -map 0:v -map 1:a \
  -c:v libx264 -crf 22 -preset slow -tune film -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/景_预告片.mp4
echo "完成：工具/预告片/out/景_预告片.mp4（确认后复制到 预告片/）"
