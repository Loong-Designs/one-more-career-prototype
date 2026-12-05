#!/bin/bash
# 界面自动试玩（点真实按钮） vs 引擎直接跑同一策略：同种子结果应一致。用法：bash tools/ui_vs_engine.sh 起 止 [额外URL参数]
cd "$(dirname "$0")/.."
A=${1:-1}; B=${2:-20}; EXTRA=${3:-}
PORT=${PORT:-8765}
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || { node tools/serve.mjs $PORT >/dev/null 2>&1 & SRV=$!; sleep 0.5; }
pass=0; fail=0
for s in $(seq $A $B); do
  ui=$(google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=600000 --dump-dom "http://127.0.0.1:$PORT/?autoplay=1&seed=$s$EXTRA" 2>/dev/null | grep -o 'AUTOTEST[^<]*')
  en=$(node tools/engine_sig.mjs $s "$EXTRA")
  e1=${en%%|*}; e2=${en#*|}
  if [[ "$ui" == *"$e1"* && "$ui" == *"sig=$e2"* && "$ui" == *"errors=0"* ]]; then pass=$((pass+1)); else fail=$((fail+1)); echo "seed $s 不一致/报错: UI[$ui] 引擎[$en]"; fi
done
[ -n "$SRV" ] && kill $SRV
echo "通过 $pass 局，不一致或报错 $fail 局 （参数：$EXTRA）"
[ $fail -eq 0 ]
