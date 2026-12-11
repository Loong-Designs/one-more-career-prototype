#!/bin/bash
# 无头 Chrome 自动试玩到收尾页（点真实按钮），检查无报错。
# 用法：bash tools/smoke.sh [seed=7] [额外URL参数] [基址=本地服务器]
#   线上：bash tools/smoke.sh 7 "" https://loong-designs.github.io/one-more-career-prototype/
cd "$(dirname "$0")/.."
SEED=${1:-7}; EXTRA=${2:-}; BASE=${3:-}
if [ -z "$BASE" ]; then
  PORT=${PORT:-8765}
  curl -s -o /dev/null "http://127.0.0.1:$PORT/" || { node tools/serve.mjs $PORT >/dev/null 2>&1 & SRV=$!; sleep 0.5; }
  BASE="http://127.0.0.1:$PORT/"
fi
OUT=$(google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=600000 --dump-dom "${BASE}?autoplay=1&seed=$SEED$EXTRA" 2>/dev/null)
echo "$OUT" | grep -o '<title>[^<]*</title>'
echo "$OUT" | grep -o 'AUTOTEST[^<]*'
echo "$OUT" | grep -o 'class="err"[^<]*' | head -3
[ -n "$SRV" ] && kill $SRV
echo "$OUT" | grep -q 'AUTOTEST.*errors=0' 
