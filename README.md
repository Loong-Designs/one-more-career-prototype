# 再上一次班 · One More Career（测试版）

一个关于「打工人一周一周过日子」的小游戏原型。试玩地址：<https://fordbzd.github.io/one-more-career/>

- 纯静态网页：浏览器原生 ES modules，**无框架、无构建步骤**，iPhone Safari 可直接玩。
- 规则唯一来源是 `src/engine/sim.js`（确定性，固定种子可复现）；批量模拟也在 Node 里跑同一份引擎。
- 当前版本见 `src/version.js`（0.9.1 / 规则 v1.5）。
- 0.9.1（在 0.9.0 最小化完整版上：提交问卷后致谢或失败提示会出现在屏幕正中，并询问是否再开一局）。0.9.0 = 最小化完整版：开始页（继续 / 新游戏 / 语言 / 设置）→ 角色创建（专业、可选 MBTI、公司类型、投简历）→ 工位 → 周报（每 4 周带月报）→ 家 → 下一周；
  中途存档可继续；名片弹层；升小组长后面试挑 2–3 个组员；纸人细节场景（可跳过）；结束页 + 转世（只继承解锁）；中文 / English。
  「计算机 + 大厂 + 跳过 MBTI」就是 0.8.1 的标准开局，自动试玩和对拍都走这条。

## 目录结构

```
index.html              入口：样式 + src/main.js（都带 ?v=版本 防缓存混用）
docs/
  scene_design.md       场景设计（只保留最新版本）
src/
  version.js            版本号唯一来源
  main.js               模块入口
  engine/
    sim.js              规则引擎（周循环、事件、金钱、晋升、士气……）
    policies.js         自动策略（均衡 / 随机 / 硬扛 / 加噪声），供自动试玩和批量模拟
  content/
    params.js           数值参数（D1/D2/off 三档动态难度）
    events.js           事件池、小确幸、剧情
    text_zh.js          全部中文文案（含问卷）
    text_en.js          英文文案（与 text_zh.js 同结构，tools/text_keys.mjs 检查键是否对齐）
    text_v09.js         0.9 新增文案（开始页、创建、组员、细节场景、名片、月报、转世），zh/en 同文件
    profile.js          专业 / 公司类型 / MBTI 对数值的轻微影响；候选组员模板
  ui/
    app.js              场景界面：渲染、输入、周报、自动试玩钩子
    scene_svg.js        桌面/家里的 SVG 场景
    detail.js           细节场景（纸人占位）与头像
    util.js             小工具（格式化、转义、按钮）
  state/storage.js      localStorage：版本检查、日志、偏好、中途存档、转世继承
  telemetry/feedback.js 试玩日志打包与「发送反馈」（Web3Forms）
styles/main.css
tools/
  serve.mjs             本地静态服务器（ES modules 不能用 file:// 打开）
  sim.mjs               Node 批量模拟
  smoke.sh              无头 Chrome 自动试玩冒烟
  ui_vs_engine.sh       界面自动试玩 vs 纯引擎结果对拍
  engine_sig.mjs        纯引擎跑一局输出签名（对拍用）
  cdp_run.cjs           通过 Chrome 调试端口截图/点按钮/取值
  bump_version.mjs      改版本号（同时改所有 ?v=）
tests/
  golden.test.mjs       引擎金样：2700 局逐周状态哈希
  rules.test.mjs        规则小测（搬家重算房租、花钱分档、商城物品、首付、存档续玩一致、面试招人）
  golden_v15.json
  run_all.sh            全部自测
```

## 设计文档

- [场景设计](docs/scene_design.md)：主场景、细节场景、跳转和实现状态（相对当前版本）。只保留最新版本。

## 本地运行

需要 Node 18+（无依赖，不用 `npm install`）。

```bash
node tools/serve.mjs 8080        # 打开 http://127.0.0.1:8080/
```

常用 URL 参数：`?seed=7` 固定种子，`?debug=1` 调试面板，`?autoplay=1` 自动试玩（点真实按钮），
`&autopol=random|projfirst`，`&stopat=N` 停在第 N 周周报、`&stopweek=N` 停在第 N 周开头，`&stopdetail=interview` 停在某个细节场景，`&stophire=1` 停在挑组员，
`&readdetail=1` 自动试玩时把细节场景点完而不是跳过，`?lang=en` 英文，`?nosave=1` 不写中途存档，`?mocksend=ok|fail` 发送自测（不真发）。

## 测试

```bash
npm test                         # = bash tests/run_all.sh：金样 + 冒烟 + 界面对拍（需要 google-chrome）
node tests/golden.test.mjs       # 只跑引擎金样（约 1 秒）
node tests/rules.test.mjs        # 规则小测
bash tools/smoke.sh 7            # 单局冒烟；线上：bash tools/smoke.sh 7 "" https://fordbzd.github.io/one-more-career/
bash tools/ui_vs_engine.sh 1 30  # 种子 1..30 的界面结果必须与引擎一致
```

## 批量模拟

```bash
node tools/sim.mjs 300 D1                 # 4 种策略各 300 局，输出精力/压力/待办/观察期/晋升/存款等统计
node tools/sim.mjs 300 D1 --set rent_up_accept=60 # 临时改参数做对比（参数名见 params.js）
node tools/sim.mjs 300 D1 --json           # 机器可读输出
node tools/sim.mjs 1000 D1 --mix           # 专业 × 公司 9 种开局均匀混合（--major=math|arts --company=startup|stable 单看一种）
```

速度约 2500–3800 局/秒（6 种策略各 1000 局约 2 秒）。输出含期末存款分位、后期每周净变化、出门/买物品次数、首付达成率。`--goal=N` 临时换首付目标做对比；`KEEP='{"keep":2000,"shop_keep":1800}'` 调「均衡」机器人的花钱习惯。

## 改规则的流程

1. 改 `src/engine/sim.js` 或 `src/content/params.js`。
2. `node tools/sim.mjs 300` 看数值分布。
3. 规则有意变化时：`node tests/golden.test.mjs --write` 重生成金样，并在 `src/version.js` 提升 `RULES`；
   纯重构时金样必须 0 不一致。
4. `node tools/bump_version.mjs 0.9.0 "一句话说明"` 改版本号（存档版本不同会自动重置并提示）。
5. `npm test`，然后推到 main，GitHub Pages 自动发布。

## 规则变更记录

- 0.9.1：结束页提交反馈后，致谢或失败提示出现在屏幕正中（不再滚到页顶看不见），并询问是否再开一局。规则未改。
- v1.5（0.9.0）：升小组长后招 2–3 个组员（自动策略固定挑前两名），组员给冲刺加一点推进、影响初始士气；团队突发事件点名到组员；
  初创公司上线有 ¥200 奖金。金样因此重写（tests/golden_v15.json）。标准开局的模拟数值与 0.8.1 基本一致。
