# UI 与美术素材需求 v0.1

> **版本**：v0.1 需求清单（2026-12）。**视觉方可以提出修改**——哪里画不出来、哪里有更好的表达、哪里数量不合理，都请按 [ui-art-handoff.md](ui-art-handoff.md) 提变更申请。
> **分工**：视觉方决定**画成什么样**（风格、笔触、配色、构图、角色长相）；工程决定**画面要表达什么状态、素材怎么命名、怎么交付、技术上限是多少**。本文不规定美术风格。
> **配套文件**：素材清单 [`assets/manifest.json`](../assets/manifest.json)（表格视图 [`manifest.csv`](../assets/manifest.csv)）、占位图 `assets/placeholder/`、交付约定 [ui-art-handoff.md](ui-art-handoff.md)、场景流程 [scene-design.md](scene-design.md)、技术架构 [architecture.md](architecture.md)。
> 标注「**估算**」「**提案**」的数字是工程设定，尚未在真机验证，可被实测或视觉方的理由推翻。

## 0. 先读这几条

1. 这是一款**手机竖屏**的职场生活模拟游戏。沉浸感核心 =**陪伴感 + 不显示冰冷数字 + 画面有生活气息**。
2. **画面要替玩家说话**：精力、压力、同事关系、项目压力、一周的心情，都不用数字，而是用角色姿势、桌面杂乱度、灯光、窗外天气、同事神情、家里的物件来表达。**唯一显示数字的是金钱。**
3. **画面里不烤文字**（游戏字标除外）。所有可读文字由程序用 DOM 叠加，因为游戏有三种语言（简体、繁体、英文）。
4. 游戏的规则核心只输出「语义状态」（如 精力=很低、压力=很高、与老周的关系=冷淡），由一张数据表把它们翻译成画面。**你画的每一个变体，都是在回答「这个状态看起来是什么样」**；所以相邻档位必须看得出差别。
5. 所有素材用**素材 ID**命名和加载。占位图已经就位，正式图按同一个 ID 替换即可，不需要改代码。
6. 优先级：**P1 = 垂直切片（初级到小组长一整条线）必须有**；P2 = 内容完整所需；P3 = 以后。其中 `spike: true` 的 36 张是**最先要的最小集**（用来在真机上验证画面方案）。

**关于原型**：测试版原型（[试玩](https://loong-designs.github.io/one-more-career-prototype/)）的画面是程序员画的简笔画占位，布局可参考（工位、家、纸娃娃场景的大致安排），但**不是美术目标**。

---

## 1. 视觉原则（为什么这样要求）

| 原则 | 对画面的含义 |
|---|---|
| **陪伴感** | 工位和家是一直存在的常驻场景，不是事件弹窗的背景。要有待机的小动作和环境变化：窗外光线、天气、季节、桌上物件、同事的走动。玩家挂机看着也舒服。 |
| **不显示冰冷数字** | 精力、压力、关系、进度都不出现数值、进度条、血条样的东西（金钱除外）。状态要「看得出来」，但不是「读出来」。 |
| **画面代替文字** | 周报、月报、结局这类汇总，做成相册 / 便签墙 / 照片 / 桌历，文字只做注解。 |
| **有生活气息（lived-in）** | 桌上有用过的杯子、便签、半吃的零食；家里有生活的痕迹。凌乱不等于脏和丑，是「在认真过日子」。 |
| **有苦有甜** | 基调是日常的、明亮的、略带温柔的幽默。**坏状态也要有温度**：过劳的桌子是「忙的痕迹」，不是羞辱；同事冷淡是「各忙各的」，不是敌意。所有负面状态在设计上都要有「能好转」的视觉出口。 |
| **可感知性** | 相邻两档的画面必须一眼能区分，**且不能只靠颜色**（见 §2.5）。 |

---

## 2. 技术约束

### 2.1 逻辑分辨率、适配与安全区（**提案**，待真机校准）

- 只做**竖屏**；首发不支持横屏。
- **逻辑单位 lu**：设计宽度固定 **390 lu**，任何设备都按宽度等比缩放。`1 lu = 1 CSS pt`。（原型也是 390 宽。）
- **整屏画布**：**390 × 932 lu**（@2x = 780 × 1864 px）。整屏背景、整屏叠层都用这个尺寸。
- **关键区**：**390 × 693 lu**，垂直居中（y 从 119.5 到 812.5）。**所有可点物件、角色面部、需要玩家看到的状态线索都必须在关键区内。** 关键区上下各 119.5 lu 是「出血区」：高屏手机（20:9、21:9）会显示，矮屏手机（16:9、4:3 外观的旧机）会裁掉。出血区只放氛围（天花板、地板延伸、窗外）。
  - 参考：16:9 设备可见 390×693 lu；iPhone 14 约 390×844；20:9 约 390×867；21:9 约 390×910。932 可覆盖到约 21.8:9。
  - 个别场景若需要「顶对齐」或「底对齐」而非居中，请在变更申请里提出，工程支持逐场景声明对齐方式。
- **设备安全区**（刘海、圆角、手势条、状态栏）由程序按系统值处理；典型值：顶部 24–59 lu、底部 0–34 lu。**关键内容不要贴着画布的上下边缘。**
- **被 DOM 盖住的区域**（提案）：顶部约 60 lu 是 HUD（金钱等）；点物件后弹出的底部卡片最多盖住屏幕下部约 40%；纸娃娃场景的对话框盖住下部约 35%。工程可通过 `camera` 通道在弹出卡片时把场景整体上移，所以**被点击的物件最好在关键区的上 2/3**；这一点需要和视觉方共同定（见 §7 Q4）。

### 2.2 尺寸与倍率

- 交付的标准倍率是 **@2x**：`px = lu × 2`。清单里每条素材的 `size_lu`、`scale`、`px` 已写好。
- 整屏**柔和叠层**（光线、暗角：低频渐变）允许用 **@1x**（清单里 `scale: 1`），程序放大使用，可显著省内存。
- **@1x 低档图集**由素材管线从 @2x 自动缩小生成，视觉方不需要另出，除非某张图缩小后会糊到看不清（届时在变更申请里说明）。
- 单张图任意一边不超过 **2048 px**（低端 GPU 的安全纹理尺寸）。整屏图 1864 px 满足。
- **道具**：紧裁到内容，四周留 2 px 透明边距；`anchor`（0–1，相对图自身）已在清单里给出默认值，视觉方可调整。
- **角色部件**：**同一个视图下所有部件使用同一张画布、同一个原点，不要各自裁切**（见 §5）。这样对位靠画布，不靠数字。
- 九宫格素材（`kind: frame9`）：请在交付说明里给出四边切线（单位 lu）。

### 2.3 格式

- **交付**：PNG，RGBA，sRGB，**直通 alpha（非预乘）**。程序的素材管线负责打图集、转 WebP 和压缩，**视觉方不需要自己打图集或压缩**。
- **源文件**：任意分层格式（PSD / CSP / Procreate / Krita / Affinity 等），**图层名使用素材 ID 的后缀**，方便对应。源文件放 `art/`（见 §2.9）。
- **逐帧动画（L1）**：PNG 序列，`<id>.f00@2x.png`、`<id>.f01@2x.png` …，帧率 8–12 fps，帧数 4–8，同一动画所有帧同画布同原点。
- **骨骼动画（L2，Spine）**：P3；是否使用取决于垂直切片结束时的决定。需要时会指定 Spine 版本，要求导出 JSON + atlas。
- **音频**不在本文范围。

### 2.4 不烤文字

- 画面里**不出现任何可读的字**（汉字、字母、数字）。便签、屏幕、招牌、书脊、日历都用线条、色块、涂鸦示意。
- **例外**：游戏字标 `brand.logo.<locale>`，三种语言各出一张。
- **有文字的物件**（桌历、名牌、名片、相纸、手机界面）要给出**文字区**（一个矩形，单位 lu，相对图自身左上角），程序把文字叠上去。请在交付说明里写出（工程也会在清单里记录）。文字区底下的画面要**平静**（低对比、少细节），保证文字可读。
- **数字也属于文字**：桌历上的日期、周数、金额，一律程序叠加。
- **金钱图标**不要带货币符号（¥ / $ / NT$ 由地区决定，程序叠加）。
- 手势、符号、颜色的含义要**跨地区通用**，避免宗教、政治和只在某一地区才懂的符号。

### 2.5 色彩、对比与无障碍

- **不只靠颜色传达状态**：每个档位的差别要同时有**形状 / 数量 / 姿态 / 位置**上的差异（例如压力 = 便签数量 + 桌面杂乱度 + 光线，而不只是整屏变灰）。这是色盲友好和可感知性测试的前提。
- **文字对比**：DOM 文字叠在画面上时，目标对比度 ≥ 4.5:1（正文）/ 3:1（大字）。凡是会放文字的位置，视觉方应提供平静的底色区，或者与工程商量加半透明衬底。
- **闪烁和快速运动**：任何元素不得每秒闪烁超过 3 次；程序有「减少动态」开关，打开后动画停止，**静止画面也必须能表达状态**。
- **文字缩放**：玩家可调字号，所以不要让画面里的构图依赖固定的文字长度（英文比中文长 30–50%，繁体与简体字形不同）。
- 人物表现：多样、不刻板；不把任何人物性感化（见 §8）。

### 2.6 大小与内存预算（**全部为估算**，垂直切片真机实测后修订）

| 项目 | 初始预算（估算） |
|---|---|
| 帧率 | 活动场景 30 FPS；静止时降帧或停渲染 |
| 单张整屏图（@2x，压缩后） | ≤ 250 KB |
| 单个角色半身部件（压缩后） | ≤ 60 KB |
| 一个场景（含 P1 全部状态变体）下载量 | ≤ 3 MB |
| 一个场景同时常驻的 GPU 纹理 | 高档 ≤ 64 MB（约 11 张整屏 @2x RGBA）；低档（@1x）≤ 16 MB |
| 同屏整屏层数 | ≤ 6 张（含 @1x 光线叠层） |
| 同屏角色 | ≤ 5 个（含主角），每个 ≤ 12 个部件 |
| 全部素材首装包 | 总包约 100 MB 以内，其余按 bundle 首次使用时下载 |
| 不使用 | 遮罩、全屏滤镜（性能代价大）；Pixi 内文字 |

说明：并非所有状态变体同时常驻内存——Director 只加载当前档位及相邻档位用到的图。以 P1 清单为例，工位场景把 lv0 的所有状态变体全加载大约 59 MB（@2x），所以「只加载需要的」是必须的，也是整屏叠层选 @1x 的原因。预算超标时先**合并图层**或**降低叠层数量**，再考虑缩小尺寸。

### 2.7 命名规范

**素材 ID**：全小写，段与段用 `.` 分隔，每段只含 `[a-z0-9_]`。校验正则：`^[a-z0-9_]+(\.[a-z0-9_]+)+$`。

```
<domain>.<scene或对象>.<物件>.<变体>        例：desk.prop.stickies.s2
char.<who>.<view>.<slot>.<name>            例：char.pc.bust.eyes.half
```

- **domain**：`brand` `ui` `fx` `common` `start` `create` `card` `desk` `home` `stage` `char` `event` `report` `promo` `review` `team` `ending` `shop` `adprompt` `daily` `phone`。
- **变体后缀约定**：
  - 职级 `lv0` `lv1` `lv2`（初级 / 独立 / 小组长）
  - 精力 `e1` `e2` `e3`；压力 `s1` `s2` `s3`；待办 `t0` … `t3`（数字越大越重）
  - 时间 `morning` `noon` `evening` `night`；天气 `clear` `cloudy` `rain`；季节 `spring` `summer` `autumn` `winter`
  - 关系 `cold` `neutral` `warm`；组内士气 `low` `normal` `high`
  - 住所 `basic` `better` `owned`
- **语言**：`zh_hans` `zh_hant` `en`（下划线，不用连字符）。
- **文件名** = `<素材ID>@<倍率>x.png`，例如 `desk.prop.stickies.s2@2x.png`；`rig` 是 `<素材ID>.json`。
- **图层 z 序**写在清单的 `layer` 字段：场景用 `L10_shell` … `L50_fx`（数字小的在后面），角色用 `C05_hair_back` … `C70_held`。
- **bundle**（加载分组，写在清单里，不影响命名）：`boot` `ui` `scene-common` `scene-desk` `scene-home` `scene-create` `scene-promo` `stage` `chars` `chars-team` `event-art` `report` `meta`。

### 2.8 工程如何加载（视觉方需要知道的部分）

代码只认素材 ID：`asset("desk.prop.stickies.s2")` → 查 `assets/manifest.json` 的 `file` → 加载。**替换占位图 = 把正式图放进 `assets/final/<bundle>/`，并把清单里该条的 `file` 改成新路径、`status` 改成 `draft` 或 `final`。** 不改代码。校验工具：`node tools/check-manifest.mjs`（检查 ID 规范、文件存在、PNG 尺寸 = `px`）。

### 2.9 目录与交付

```
art/<bundle>/…              源文件（分层，图层名 = 素材 ID 后缀），可选提交
assets/manifest.json        清单（唯一来源）
assets/manifest.csv         清单表格视图（工具生成，不手改）
assets/placeholder/<bundle>/<id>@<n>x.png    占位图（工具生成）
assets/final/<bundle>/<id>@<n>x.png          视觉方交付的导出图（draft / final）
```

- **源文件 vs 导出文件**：视觉方保留源文件（可提交到 `art/`，也可自己保管）；**必交付的是导出的 PNG**，加一份交付说明。
- 视觉方若**没有仓库访问权限**：把导出的 PNG（保持 `<bundle>/<id>@2x.png` 的目录结构）打包成压缩包，连同交付说明交给项目负责人，由工程助手入库并更新清单。详见 [ui-art-handoff.md](ui-art-handoff.md)。

---

## 3. 语义状态词表与状态 → 画面

### 3.1 词表（**草案**）

权威词表将由规则核心的 `describe()` 和 `content/visual-map` 定义；下表是 v0.1 草案，档位阈值来自测试版（可调）。**如果某个状态你觉得画不出清晰的 N 档，请提出，我们会合并档位。**

| 状态 | 取值 | 含义 | 主要通道 |
|---|---|---|---|
| `level` | `L0` 初级 / `L1` 独立 / `L2` 小组长（试岗） | 职级。**升职要看得见** | 场景布局、工牌、名牌、屏幕数量、白板 |
| `energy` | `E0` 耗尽 / `E1` 很低 / `E2` 正常 / `E3` 充沛 | 精力 | 主角姿势、空杯数量、毯子、表情、家里的主角姿势 |
| `stress` | `S0` 平静 / `S1` 忙 / `S2` 紧绷 / `S3` 压垮 | 压力 | 便签数、桌面杂乱度、光线、表情、家里的凌乱 |
| `todo` | `T0` … `T3` | 待办堆积 | 文件夹堆 |
| `proj` | `idle` / `building` / `near_launch` / `launched` | 项目阶段（含「刚上线」庆祝） | 屏幕内容、桌面小庆祝 |
| `rel.<npc>` | `cold` / `neutral` / `warm`（可再加 `close`） | 与某个同事的关系态度 + 最近事件标记 | 同事神情与座位朝向、纸娃娃表情 |
| `morale`（小组长） | `low` / `normal` / `high` | 组内士气 | 组员座位姿态、组员头像表情 |
| `mood` | 标记：`proud` `anxious` `relieved` `joyful` `tired` `sick` | 当下情绪 / 状态 | 主角表情和姿势 |
| `time` | `morning` `noon` `evening` `night` | 时段（随一周推进） | 窗外、整屏光线 |
| `weather` | `clear` `cloudy` `rain` | 天气 | 窗外、氛围 |
| `season` | `spring` `summer` `autumn` `winter` | 季节（随月份） | 窗外远景、植物、衣着（P2） |
| `housing` | `basic` / `better` / `owned`（待定） | 住所档次 | 家的整体 |
| `owned.<item>` | `kbd` `lamp` `phones` `bed` | 商城买的物件 | 桌面 / 家里出现该物件 |
| `savings_goal` | `DP0` … `DP3` | 首付目标进度 | 家里的挂画 / 钥匙 / 户型图（金额在 DOM） |
| `eval` | `none` `upcoming` `pass` `near` `miss` | 评估状态 | 桌历标记、结果章、缺什么图标 |
| `week_mood` | `sunny` `partly` `cloudy` `rain` `storm` `rainbow` | 这一周的整体心情 | 周报里的「天气」 |
| `phase` | `weekday` / `weekend` / `report` | 一周里的阶段 | 工位 / 家 / 周报 |
| `money` | **真实金额** | 钱 | **唯一显示数字，DOM** |

### 3.2 状态 → 画面：需求总表

「必须」= 画面上必须有这条表达；「怎么画」由视觉方定。每个档位至少要在**一个**以上的通道里和相邻档位不同。

| 状态 | 工位（desk） | 家（home） | 纸娃娃场景 / 其他 |
|---|---|---|---|
| **精力** `E3→E0` | 主角姿势：`typing`（有劲）→ `idle` → `slump`（瘫坐）→ `head_down`（趴桌）；桌上**空杯**数量 `e1→e3` 递增；`E1` 以下抱枕旁的毯子摊开；表情：精神 → 眼皮沉重 | 主角窝沙发（`E≤1`）/ 躺床上（`E0`） | 主角半身表情 `tired`；角色眼睛 `half` |
| **压力** `S0→S3` | 显示器边**便签**数 `s1→s3`；桌面纸张杂乱度 `s1→s3`；`S2` 起光线偏冷偏暗，`S3` 更暗、边角压暗；`S3` 长期时植物蔫了（P2，要有恢复路径） | 家里凌乱度 `s1→s3` | 主角 `furrowed` 眉、`frown` 嘴 |
| **待办** `T0→T3` | 文件夹越堆越高 | — | — |
| **项目阶段** | 屏幕内容：专注 / 即将上线 / 上线庆祝（P2） | — | 周报里 `launch` 快照 |
| **关系** `rel.<npc>` | 附近工位的老周、陈然：冷淡（背对 / 低头）→ 普通（忙自己的）→ 亲近（朝向你、带笑） | — | 纸娃娃里该角色的表情基线与动作；NPC 半身 `neutral / smile / worried` |
| **士气**（小组长） | 组员工位姿态 `low / normal / high`（P2） | — | 面试和组内事件里组员表情 `low / smile` |
| **时间** | 窗外 + 整屏光线：早晨 / 中午 / 傍晚（P1），夜间（P2） | 同左 | 纸娃娃背景叠同一套光线 |
| **天气 / 季节** | 窗外：晴（P1），阴 / 雨（P2）；季节：窗外远景 + 植物（P2） | 同左 | — |
| **职级** | 3 套工位布局：初级（格子间）→ 独立（靠窗、桌面更大、第二块屏）→ 小组长（角落、白板）；名牌、工牌随职级变化 | — | 工牌 `badge.lv0–2`；名片徽记 |
| **钱（通过物件体现）** | 商城买的键盘 / 台灯 / 耳机出现在桌上 | 租房档次 `basic→better`；好床垫 `bed.upgraded`；首付目标挂画 `dp0→dp3`（P2） | 出门吃饭 / 出游的背景（P2：餐厅） |
| **评估** | 评估前一周桌历上**圈出来** | — | 结果章 `pass / near / miss`；缺什么：`launch / approval / state` 图标 |
| **一周的心情** | — | — | 周报：用「天气」图标 `sunny … rainbow` |
| **每日局数** | — | — | 打卡盖章（`daily.stamp.*`），不是数字 |

**关于「最少可辨识差异」**：每一对相邻档位，请在交付说明里写一句「这两档的画面差别是什么」（例：`stickies.s1` 与 `s2`：1 张 → 3 张，且 s2 有一张歪斜）。工程会据此写可感知性测试。

---

## 4. 场景与界面清单

每个场景的格式：**目的 / 必须表达的状态 / 图层（后 → 前）/ DOM 文字 / 素材前缀与数量**。素材数量见 `assets/manifest.json`（P1 / P2 / P3）。

### S01 开始页 `start`
- **目的**：进入游戏。「继续」「新游戏」，以及语言、设置、商店入口。
- **状态**：`level`、`time`（继续时显示玩家当前的工位，体现陪伴感；兜底用静态背景）。
- **图层**：`start.bg` ← `brand.logo.<locale>`。
- **DOM 文字**：按钮、版本号、「上过几次班」。
- **素材**：`start.bg`、`brand.logo.zh_hans / zh_hant / en`。P1 共 4。

### S02 角色创建 / 开局 `create`
- **目的**：选专业、（可选）MBTI、投简历选公司类型、设置名片。
- **状态**：无语义状态，是选择界面；要有「刚开始工作」的新鲜感。
- **图层**：`create.bg`；选项插图 `create.major.cs / math / arts`（计算机 / 数学统计 / 文科转码）、`create.company.big / startup / stable`（大厂 / 初创 / 老牌公司）；MBTI 八个字母的图形化图标（P2，字母由 DOM 标）；简历纸 / 被拒便签（P2；被拒最多 2 次，要有安慰感）。
- **DOM 文字**：选项名称、说明、MBTI 字母。
- **素材**：P1 7，P2 10。

### S03 工位 `desk`（常驻场景，最重要）
- **目的**：玩家大部分时间所在。点物件办事（电脑、文件夹、咖啡杯、抱枕、手机、名牌、桌历，见 [scene-design.md](scene-design.md)）。
- **状态**：几乎全部——`level`、`energy`、`stress`、`todo`、`proj`、`rel`、`morale`、`time`、`weather`、`season`、`owned.*`、`eval`。
- **图层（后 → 前）**：

| z | 层 | 例 |
|---|---|---|
| `common.sky.*` | 窗外（垫在房间后面） | `common.sky.morning.clear`（`.tree.<season>` 为窗外远景，P2） |
| `L10_shell` | 房间底图（窗洞透明） | `desk.bg.shell.lv0/1/2` |
| `L12_npc` | 附近工位的同事、组员 | `desk.npc.zhou/chen.cold/neutral/warm`；`desk.npc.team.slotN.<morale>`（P2） |
| `L11_pc` | 主角（坐姿） | `char.pc.seat.pose.typing/idle/slump/head_down` |
| `L20_wall` | 墙上、窗边的物件 | `desk.prop.whiteboard.lv2`、`desk.prop.plant.healthy` |
| `L30_surface` | 桌面（前景大家具） | `desk.surface.lv0/1/2` |
| `L40_props` / `L41_screen` | 显示器、屏幕内容、第二块屏 | `desk.prop.monitor.lv0/1/2`、`desk.prop.screen.work/off`、`desk.prop.laptop.lv1` |
| `L42_front` | 键盘、商城物品 | `desk.prop.keyboard.basic`、`desk.item.kbd/lamp/phones` |
| `L43_clutter` | 随压力/精力增加的杂物 | `desk.prop.stickies.s1–s3`、`desk.clutter.paper.s1–s3`、`desk.prop.coffee.empties.e1–e3` |
| `L44_interact` | 可点物件 | `desk.prop.folder.t0–t3`（待办）、`desk.prop.coffee.cup`（找人聊）、`desk.prop.cushion.rest`（休息）、`desk.prop.phone.idle/notify`、`desk.prop.calendar.base`、`desk.prop.nameplate.lv0–2` |
| `L45_fx` | 小提示 | `desk.prop.chatbubble`、`desk.prop.calendar.eval_mark`、`fx.hotspot.ring` |
| `common.light.*` | 整屏光线叠层 | 时段 `time.*`、压力 `stress.s2/s3` |
| `L50_fx` | 庆祝 / 热气等动画（P2） | `desk.fx.promo_confetti`、`desk.fx.steam` |

- **DOM 文字**：桌历的月份和周数（叠在 `calendar.base` 的文字区）、名牌上的名字和职级、HUD 里的金钱、卡片和对话。
- **要求**：每个**可点物件**的外轮廓要清晰（点击热区按图的不透明区域算）；可点物件之间留出手指大小的间距（建议每个可点区域 ≥ 44 × 44 lu）。
- **素材**：P1 51（含 spike 19），P2 27，P3 1。

### S04 事件卡片 `event`
- **目的**：日常事件。卡片 = 头图 + 文字 + 选项。
- **状态**：事件类别；类别通过头图体现。
- **图层**：`ui.frame.card`（九宫格）← `event.header.<类别>`。类别：`work` `collab` `boss` `peer` `team` `life` `money` `health` `joy`（小确幸）。
- **DOM 文字**：全部叙述和选项。
- **说明**：通用类别头图要耐看、耐重复；每类 P2 再出 2 个变体（`.b` `.c`）。**特定事件的专属插图**（`event.art.<事件id>`）只给少量重点事件，待内容定稿后再列，**暂未枚举**。
- **素材**：P1 9，P2 18。

### S05 周报 / 月报 `report`
- **目的**：下班后用画面汇总这一周，并给出提升提示。
- **状态**：`week_mood`、本周发生的事（`week_event`）、小阶段进度（三格）、`eval`（评估前提醒）、里程碑。
- **图层**：`report.bg.board`（软木板 / 相册桌面等，视觉方定）← `report.prop.polaroid`（相纸，九宫格）← 照片 `report.snap.<kind>`（`launch` `praised` `chat` `overtime` `rest` `outing`；P2：`review_pass` `meal` `sick` `learn` `quiet` `conflict` `mentor` `newhire`）← 心情「天气」`report.mood.sunny/partly/cloudy/rain/storm/rainbow` ← 三格进度 `report.progress.cell.empty/half/full` ← 评估提醒 `report.flag.eval_warn`。月报（每 4 周）用 `report.month.page`（月历 / 相册页）。
- **DOM 文字**：旁白、本周总结、存款变化（金额）、提升提示。
- **素材**：P1 19，P2 9。

### S06 家 `home`（常驻场景）
- **目的**：周末休息感，花钱改善生活、休息、处理非工作事件。
- **状态**：`housing`、`owned.bed`、`stress`（凌乱度）、`energy`（主角姿势）、`savings_goal`、`time`、`weather`、`season`、`flag=sick`。
- **图层**：`common.sky.*` ← `home.bg.shell.basic/better` ← 家具与可点物件 ← 杂物 ← `common.light.*`。可点物件：门（出门）`home.prop.door.*`、床（休息）`home.prop.bed.basic/better/upgraded`、沙发（联系朋友 / 家人）`home.prop.sofa.*`、小书桌（学点东西）`home.prop.study`、厨房（做饭）`home.prop.kitchen`；装饰：`home.prop.plant`、`home.prop.floorlamp.better`、`home.prop.takeout.basic`；杂乱：`home.clutter.s1–s3`；P2：`home.prop.medicine`（生病）、`home.prop.dream_poster.dp0–dp3`（首付目标）、主角窝沙发 / 躺床。
- **DOM 文字**：金额、卡片、对话。
- **素材**：P1 17，P2 7，P3 1（`home.bg.shell.owned`，是否做取决于设计）。

### S07 重要节点：纸娃娃场景 `stage`
- **目的**：短暂切入的重要场面，平均每周 1–2 个，可跳过。
- **场合**：入职第一天、观察期谈话 / 结果、领导约谈 / PIP、升职仪式、评估没过、上线、会议汇报、陈然线、面试下属、周末（朋友、家人、出门吃饭 / 出游）。每类 2–3 个变体，所以**背景和角色表情要能复用重组**。
- **状态**：`rel.<npc>`、`mood`、`time`、`place`。
- **图层**：`stage.bg.<place>`（`office` `meeting` `corridor` `home` `cafe` `outdoor`；P2：`restaurant` `street_night` `hospital`）← 角色半身 `char.<who>.bust.<expr>` ← `common.light.*` ← 对话框（DOM，用 `ui.frame.dialog`）。一幕最多 3 个人（主角 + 最多 2 个）；说话者在前、不说话者淡一点（程序处理）。
- **DOM 文字**：台词、说话者姓名、跳过 / 下一句按钮。
- **要求**：下方约 35% 会被对话框盖住，**重点放在中上部**。
- **素材**：背景 P1 6，P2 3；角色见 §5。

### S08 下属面试与组员 `team`
- **目的**：升小组长当周面试 5 个候选人（共 10 个模板），挑 2–3 个；之后组员出现在组内事件里。
- **状态**：`morale`；候选人的**岗位**（前端 `fe` / 后端 `be` / 测试 `qa` / 数据 `data` / 客户端 `app`）和**性格**（`steady` 稳 / `driven` 拼 / `warm` 暖 / `quiet` 静 / `picky` 挑剔 / `cheerful` 开朗）。
- **图层**：`stage.bg.meeting` ← 候选人半身 `char.sub_<id>.bust.<neutral|smile|low>` + `team.card.candidate`（九宫格）+ 岗位图标 `team.role.*`（P1）、性格图标 `team.pers.*`（P2，可选）。
- **DOM 文字**：姓名、岗位、性格说明。
- **要求**：10 个人**每个都要有明显区分度**（发型、体型、年龄、穿着、配饰），不要性感化；互动是正常共事，**没有暧昧或骚扰剧情**。
- **素材**：P1 16，P2 26（主要是组员的另两种表情）。

### S09 晋升与评估 `promo`
- **目的**：升职仪式、评估结果、评估没过时说明差什么。
- **状态**：`level`、`eval`（`pass` / `near` / `miss`）；差什么：上线次数 `launch` / 前辈认可 `approval` / 状态稳定 `state`。
- **图层**：纸娃娃场景（meeting）+ 小物：`promo.prop.cert.lv1/lv2`（任命 / 新工牌 / 新名片）、结果章 `review.stamp.pass/near/miss`、缺什么图标 `review.icon.launch/approval/state`；工位切换布局时 `desk.fx.promo_confetti`（P2）。
- **DOM 文字**：说明文字。
- **要求**：`miss` 要**温和、给出路感**（不是红叉惩罚）。
- **素材**：P1 8。

### S10 结局与转世 `ending`
- **目的**：「这一世」总结，像一本相册；带到下一世；转世。
- **状态**：结局类型（`ending=promoted | steady | tired_rest | home_goal`，**暂定**，结局设计未定稿）；带走的东西（名片样式、前世记忆）。
- **图层**：`ending.bg.album` ← `ending.snap.<类型>` ← 带走的东西图标 `ending.carry.*`（P2）；转世过渡 `ending.bg.rebirth`（P2，「新的一天开始上班」的感觉）。
- **DOM 文字**：总结文字、名片、按钮。
- **素材**：P1 5，P2 3。

### S11 设置 `settings` / S12 语言 `language`
- **目的**：字号、声音、语言、隐私与同意。
- **图层**：全部 DOM + `ui.icon.*`；语言名用各语言自己的文字（DOM）。**不需要专门画面**（P3 可加背景）。

### S13 商店 `shop`
- **目的**：永久解锁完整内容、去广告、外观（桌面皮肤、名片样式、服装、家居）。
- **状态**：已拥有标记。
- **图层**：`shop.bg` ← 商品插图 `shop.product.unlock_full / remove_ads`、类别图标 `shop.cat.desk / card / outfit / home` ← `shop.badge.owned`。
- **DOM 文字**：商品名、说明、**价格（来自应用商店）**。
- **要求**：外观**只改外貌**，不暗示能力提升；不要用制造焦虑的视觉手法（倒计时、闪烁、红色警告）。**具体外观商品暂未枚举**，等设计定稿后再加（P3）。
- **素材**：P1 8。

### S14 激励广告提示 `adprompt`
- **目的**：免费局数用完后，提示可以看广告多上一次班。
- **图层**：`adprompt.illust.extra_run` + `ui.icon.ad_video`。
- **要求**：语气温和，不诱导、不愧疚、不倒计时。
- **素材**：P1 1。

### S15 每日局数 `daily`
- **目的**：让玩家看到今天还能上几次班，用「打卡盖章」表达，**不显示冷冰冰的数字**。
- **图层**：`daily.card.bg`（打卡卡片）+ `daily.stamp.filled / empty`（P2：`bonus` 广告得来的一次）。
- **素材**：P1 3，P2 1。

### S16 名片 `card`（弹层）
- **目的**：展示与自定义职级和身份。
- **状态**：`level`、样式（默认 `paper / sky / mint`；转世解锁 `night / gold / amber`，P2）。
- **图层**：`card.style.<样式>`（整张名片背景）← 职级徽记 `card.emblem.lv0–2` ← `card.frame.overlay`（共用外框 / 高光，P2）。
- **DOM 文字**：公司、职级、姓名、一句话、专业、MBTI、天赋。
- **素材**：P1 6，P2 4。

### S17 手机 `phone`（弹层）
- **目的**：消息（只读）、银行（存款、首付目标、换租房）、商城。
- **图层**：`phone.frame`（九宫格）+ `phone.app.msg / bank / mall` + 首付目标插图 `phone.bank.goal_house`（P2）。内部列表、进度条、金额都是 DOM。
- **素材**：P1 4，P2 1。

### S18 公共层 `common` 与 UI `ui`
- **公共层**：`common.sky.<time>.<weather>`（窗外）、`common.sky.tree.<season>`、`common.light.time.*`、`common.light.stress.s2/s3`、`common.light.lamp_glow`。P1 8，P2 15。
- **UI**：九宫格框 `ui.frame.card / dialog / sheet`；图标 `ui.icon.*`（P1 共 14：`settings` `close` `back` `next` `skip` `money` `lock` `check` `namecard` `sound_on` `sound_off` `language` `menu` `ad_video`；P2 另有 9 个）；`fx.hotspot.ring`（可点提示光环）。**按钮、输入框、进度条等控件用 CSS 画，视觉方给出配色和圆角、描边等规范即可**（P2 可出按钮皮肤）。

> **转场**（昼夜过渡、场景切换、升职动画）暂未列入清单：先由程序做淡入淡出和位移；视觉方有想法时在变更申请里提出。

---

## 5. 角色规格

### 5.1 角色名册

| 角色 | 戏份 | 说明（**设计意图，长相由视觉方提案**） |
|---|---|---|
| 主角 `pc` | 全程 | 普通职场新人；可轻度自定义（P3）。工位坐姿 `seat`、半身 `bust` |
| 老周 `zhou` | 全程 | 带你的前辈，代码评审的放行人；可靠、话不多 |
| 林总 `lin` | 约谈 / 评估 / 鼓励 | 上司；评估的人，也会在你状态不好时鼓励你 |
| 陈然 `chen` | 全程 | 同级同事；有帮忙也有竞争；陈然线 |
| HR `hr` | 面试环节 | 面试下属时出场 |
| 朋友 `friend` | 周末 | 约出门 |
| 家人 `family` | 偶发周末 | — |
| 组员候选 ×10 `sub_xu` `sub_tang` `sub_he` `sub_song` `sub_luo` `sub_fang` `sub_gu` `sub_jiang` `sub_bai` `sub_ye` | 小组长起 | 每人一个岗位和一个性格，见 S08 |

约束：性别、年龄、体型、肤色请**多样、不刻板**，由视觉方提案并经项目负责人确认（§7 Q8）。名字（老周 / 林总 / 陈然）本身不带性别，台词不依赖性别。

### 5.2 视图（view）

| 视图 | 画布（lu） | 用在 | 说明 |
|---|---|---|---|
| `bust` 半身 | 300 × 420（@2x 600 × 840），锚点底部居中 | 纸娃娃场景、面试、名片预览、头像裁切 | P1 全部角色；表情靠部件组合 |
| `seat` 坐姿 | 200 × 260（@2x 400 × 520），锚点底部居中 | 工位里的主角 | P1 先出**成品姿势**（含服装），P1 之后再拆层 |
| `full` 全身 | 待定 | 户外 / 咖啡馆的远景（可选） | P3，**不在 P1/P2 范围** |
| 头像 `avatar` | 44 – 96 lu 方形 | 消息列表、候选人卡片 | **由 `bust` 的头部区域裁切**，不单独画；`rig.json` 需给出 `avatar_crop` 矩形 |

### 5.3 主角纸娃娃：槽位（`char.pc.bust.*`）

同一视图下所有部件**同画布、同原点**；`C` 后的数字是 z 序（小的在后）。

| 槽位 | 层 | z | P1 | P2 | 说明 |
|---|---|---|---|---|---|
| 长发后层 | `hair_back` | C05 | `long_back` | — | 长发在身体后面的那部分 |
| 身体 | `body` | C10 | `base` | 肤色变体 | 底模（衣服之下的中性身体） |
| 头 | `head` | C20 | `base` | `tone2` `tone3` | 不含眼眉口 |
| 眼 | `eyes` | C30 | `open` `half` `closed`（spike）、`wide` `happy` `sad` | — | `open`/`closed` 同时用于眨眼 |
| 眉 | `brows` | C32 | `neutral`（spike）、`raised` `worried` `furrowed` | `relaxed` | |
| 嘴 | `mouth` | C34 | `flat` `smile` `frown`（spike）、`open` | `grin` `o` `smirk` | |
| 服装 | `outfit` | C40 | `work`（spike）、`casual` | 外观商品（P3） | 外观商品**只改外貌** |
| 发型 | `hair` | C50 | `short`（spike）、`long` | `bun` `curly` `bald_cap` `ponytail` | 与 `long_back` 配套 |
| 配饰 | `acc` | C60 | `badge.lv0/1/2` | `glasses` `earbuds` `scarf` | 工牌随职级变化 |
| 手持物 | `held` | C70 | — | `coffee` `phone` `paper` | 与视觉方商量放在哪一层 |

### 5.4 表情表（**草案**；表情 = 眼 + 眉 + 嘴的组合，由 `rig.json` 的 `expressions` 定义）

| 表情 | 眼 | 眉 | 嘴 | 服务的状态 | 阶段 |
|---|---|---|---|---|---|
| `neutral` 平静 | open | neutral | flat | 默认 | P1 |
| `smile` 微笑 | open | neutral | smile | 关系好、小确幸 | P1 |
| `tired` 疲惫 | half | worried | flat | `energy ≤ E1` | P1 |
| `stressed` 紧绷 | open | furrowed | frown | `stress ≥ S2` | P1 |
| `happy` 开心 | happy | raised | grin | `mood=joyful` | P2 |
| `relieved` 松口气 | half → closed | relaxed | smile | `mood=relieved`（上线后） | P2 |
| `anxious` 焦虑 | wide | worried | o | `mood=anxious`（评估前） | P2 |
| `annoyed` 不耐烦 | half | furrowed | flat | 冲突 | P2 |
| `surprised` 惊讶 | wide | raised | o | 事件 | P2 |
| `proud` 自豪 | open | raised | smirk | `mood=proud`（被表扬、升职） | P2 |
| `sad` 难过 | sad | worried | frown | 评估没过、被拒 | P2 |

**NPC** 的半身可以是**成品**（不拆层）。P1 每人 3 张：`neutral` `smile` `worried`（HR、朋友、家人 2 张：`neutral` `smile`）；老周 / 林总 / 陈然的 P2 再加 `tired` `annoyed` `surprised` `proud`。组员候选 P1 只出 `neutral`；`smile`（士气高）和 `low`（士气低）是 P2。若视觉方认为 NPC 也走纸娃娃拆层更省，请提变更申请。

### 5.5 姿势表

| 姿势 | 视图 | 状态 | 阶段 |
|---|---|---|---|
| `typing` 敲代码 | seat | `E3/E2` 且 `S≤1`，默认 | **P1（spike）** |
| `idle` 发呆 / 歇会儿 | seat | `E2` | **P1（spike）** |
| `slump` 瘫坐 | seat | `E1` | **P1（spike）** |
| `head_down` 趴桌 | seat | `E0` | **P1（spike）** |
| `tense` 缩肩紧绷 | seat | `S≥2` | P2 |
| `stretch` 伸懒腰 | seat | `mood=relieved` | P2 |
| `phone` 看手机 | seat | 点手机 | P2 |
| `coffee` 端杯 | seat | 点咖啡杯找人聊 | P2 |
| `sick` 生病 | seat | `flag=sick` | P2 |
| `happy` 开心 | seat | `mood=joyful` | P2 |
| 家里：窝沙发 `home.pc.seat.sofa`、躺床 `home.pc.seat.bed` | home | `E≤1` / `E0` | P2 |

### 5.6 动画档位

| 档 | 内容 | 谁来做 | 阶段 |
|---|---|---|---|
| **L0**（默认） | 静态部件 + 表情换帧；代码做呼吸（身体轻微缩放 / 上下 1–2 px）、眨眼（在 `open`/`closed` 间切换，每 3–6 秒）、轻晃 | 视觉方只需交付**部件拆分合理**的素材；动效由程序做 | **P1 就用** |
| **L1** | 少数动作用逐帧：打字 `typing`、端杯 `sip`、叹气 `sigh`（4–8 帧，8–12 fps） | 视觉方画帧 | P2 |
| **L2** | 骨骼 / 网格形变（Spine）：主角的待机、打字、庆祝等 | 视觉方做 Spine 工程 | P3；**是否使用在垂直切片结束时决定**，P1 / P2 不依赖它 |

**最先要的**（`spike: true`）：一个工位场景（`lv0`）+ 主角坐姿 4 个姿势 + 主角半身分层部件（底模、头、短发、眼 3 个、眉 1 个、嘴 3 个、工作服）+ 便签 / 杂乱 / 空杯各三档 + 窗外晨景、傍晚光、两档压力光。目的是在真机上验证「分层场景 + 分层角色 + 状态变化」的方案是否流畅、好看。

### 5.7 `rig.json`（角色锚点文件，每个视图一个）

由视觉方与工程共同维护，视觉方负责数值。**占位版已生成**（`char.pc.bust.rig`、`char.pc.seat.rig`），格式示例：

```json
{
  "id": "char.pc.bust.rig",
  "canvas_lu": [300, 420], "unit": "lu", "scale_export": 2,
  "slots": [
    { "slot": "hair_back", "z": 5,  "anchor": [0.5, 1] },
    { "slot": "body",      "z": 10, "anchor": [0.5, 1] }
  ],
  "expressions": { "tired": { "eyes": "half", "brows": "worried", "mouth": "flat" } },
  "blink": { "open": "open", "closed": "closed" },
  "avatar_crop": [60, 40, 180, 180]
}
```

### 5.8 角色内容规则

- 不把任何角色性感化；服装符合日常职场和居家；不出现擦边姿势。
- 下属、同事的表现是**正常共事**：没有暧昧、骚扰、权力压迫的视觉暗示。
- 负面表情（紧绷、疲惫、难过）要有人味，而不是丑化。
- 同一角色在不同场景（`bust` / `seat`）要能认出是同一个人。

---

## 6. 素材清单与占位图

### 6.1 清单（`assets/manifest.json`）

| 字段 | 含义 |
|---|---|
| `id` | 素材 ID（唯一，见 §2.7） |
| `bundle` | 加载分组 |
| `scene` | 所属场景（`desk` `home` `stage` `report` …） |
| `layer` | 图层 / z 序 |
| `kind` | `bg` `prop` `overlay` `icon` `illus` `char` `char_part` `frame9` `card` `logo` `fx` `anim` `rig` `spine` |
| `size_lu` / `scale` / `px` | 逻辑尺寸、导出倍率（默认 2）、导出像素（= size_lu × scale） |
| `anchor` | 锚点（0–1） |
| `alpha` | `opaque`（不透明背景）/ `alpha`（带透明）/ `overlay`（光线 / 特效叠层） |
| `priority` | `P1` 垂直切片 / `P2` 内容完整 / `P3` 以后 |
| `spike` | `true` = 第一批最小验证集 |
| `status` | `todo`（还没有任何文件）/ `placeholder`（占位图）/ `draft`（视觉方初稿）/ `final` |
| `file` | 当前使用的文件路径（占位图或正式图） |
| `states` | 它服务的语义状态 |
| `notes` | 说明 |

### 6.2 数量（v0.1）

| | 数量 |
|---|---|
| **总计** | **396** |
| P1（垂直切片） | **231**（其中 spike 36） |
| P2（内容完整） | **163** |
| P3（以后） | **2**（另有未枚举的族，见下） |

P1 按场景分布（共 231）：工位 51（含主角 4 个坐姿）、角色（主角半身部件 + rig）26、纸娃娃场景 21（背景 6 + NPC 半身 15）、组员 16（候选人半身 10 + 岗位图标 5 + 卡片 1）、报告 19、家 17、UI 18、公共层 8、创建 7、事件头图 9、名片 6、晋升评估 8、结局 5、商店 8、手机 4、开始页 4、每日 3、广告提示 1。

**尚未枚举（等设计定稿再加，不在 v0.1 的数字里）**：特定事件的专属插图、具体外观商品（桌面皮肤 / 名片样式 / 服装 / 家居）、转场动画、音频相关图、商店宣传图和应用图标（上架时单独要求）、`full` 全身视图、更多发型和主角自定义。

### 6.3 占位图

- 位置：`assets/placeholder/<bundle>/<id>@<n>x.png`，P1 全部已生成（231 个，合计约 1 MB）。
- 外观：**斜纹底 + 品红 / 黑虚线边 + 白底标签**（写着 `PLACEHOLDER`、素材 ID、像素尺寸），一眼看出是占位，**不会被误当成正式素材**。整屏背景是实色底；道具和角色是半透明（叠在场景上能看出层关系）；光线 / 特效叠层只有边框和标签。
- 尺寸与清单一致（`px`）；`rig` 的占位是一个最小的 JSON。
- 生成：`node tools/gen-placeholders.mjs`（`--priority P2`、`--id <素材ID>`、`--clean`），无第三方依赖。
- 替换：见 §2.8。工具**不会覆盖** `status` 为 `draft` / `final` 的条目。

---

## 7. 待视觉方回应的问题

| # | 问题 | 为什么重要 |
|---|---|---|
| Q1 | **主角在工位里怎么呈现**：背影 / 侧后 / 三分之四 / 正面？ | 精力靠姿势，压力靠表情；背影看不到脸，姿势要更夸张。影响 `seat` 视图是否需要拆出脸 |
| Q2 | **三个职级的工位**是三套整图，还是同一间房换局部（更省）？ | 清单现在按三套整图列；若可拆成共用的房间 + 职级差异部件，素材量会少很多 |
| Q3 | **镜头 / 视角**：沿用原型的俯视三分之四桌面，还是别的？ | 影响所有道具的画法和可点区域 |
| Q4 | **底部卡片盖住下部约 40%** 怎么办：场景上移，还是把可点物件摆到上半部？ | 影响整屏构图和关键区 |
| Q5 | **服装 × 姿势**：每套服装要给每个姿势都画一遍吗？（外观商品会放大这个量）| 建议：P1 只有一套默认服装；外观服装只覆盖半身 `bust`，工位坐姿只出少数几套 |
| Q6 | **光线叠层**用图还是用程序调色？| 若程序调色足够，可取消 `common.light.*`，省内存 |
| Q7 | **NPC 半身**是成品还是拆层？ | 成品省事但表情少；拆层表情多但每人要多出部件 |
| Q8 | **角色的性别、年龄、体型、肤色**提案 | 需要项目负责人确认；见 §5.1 |
| Q9 | **文字区**（桌历、名牌、名片、相纸）的矩形怎么给？| 建议写在交付说明里，工程同步进清单 |
| Q10 | **季节**表现到什么程度（窗外远景 / 植物 / 衣着）？| P2 / P3 的量差很大 |
| Q11 | **产能**：396 条是否现实？哪些可以合并、复用或延后？| 美术产能是最大的排期风险，欢迎你直接砍 |
| Q12 | **周报做成相册 / 便签墙 / 桌面**哪一种？| 决定 `report.*` 全部的画法 |
| Q13 | 是否需要 **L1 / L2 动画**，哪些场面最值得做？| 影响是否购买骨骼动画软件 |

---

## 8. 内容红线（美术侧）

- 不出现修仙 / 飞升 / 灵气相关的画面或用语。
- 不做管理 / 经营玩法的画面（没有资源条、分配面板、培养树）。
- 无擦边内容；不对任何角色性感化；没有对下属的暧昧或骚扰暗示。
- 负面状态必须有「好转的出路」的视觉暗示；评估没过、被拒、生病都不能做成纯惩罚。
- 外观商品只改外貌；任何画面都不暗示「付费 = 更强」。
- 不使用真实公司品牌、商标、真人肖像和受版权保护的素材。
- 画面里不出现可读文字（字标除外）。
