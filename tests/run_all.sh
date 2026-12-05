#!/bin/bash
# 全部自测：引擎金样（逐周哈希）+ 无头冒烟 + 界面与引擎对拍。用法：bash tests/run_all.sh  （或 npm test）
cd "$(dirname "$0")/.."
set -e
export PORT=${PORT:-8765}
curl -s -o /dev/null "http://127.0.0.1:$PORT/" || { node tools/serve.mjs $PORT >/dev/null 2>&1 & SRV=$!; trap 'kill $SRV' EXIT; sleep 0.5; }
echo "== 1/3 引擎金样 + 规则小测 =="; node tests/golden.test.mjs; node tests/rules.test.mjs
echo "== 2/3 冒烟（3 个种子 + 发送自测）=="
for s in 2 7 13; do bash tools/smoke.sh $s >/dev/null || { echo "冒烟失败 seed=$s"; exit 1; }; echo "seed $s ok"; done
bash tools/smoke.sh 5 "&mocksend=ok&autopol=random" >/dev/null && echo "random 策略 ok"
echo "== 3/3 界面 vs 引擎 =="; bash tools/ui_vs_engine.sh 1 8 | tail -1
bash tools/ui_vs_engine.sh 1 3 "&autopol=projfirst&ot=1" | tail -1
