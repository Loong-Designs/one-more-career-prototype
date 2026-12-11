# delivery.md 格式规范（v0.2）

> 视觉方每交付一批素材，都附一份 `delivery.md`。本文规定它的格式，**尤其是「文字区」和「热区」两节**——工程用 `tools/sync-delivery.mjs` 直接读这两节并写进素材清单（Q9），所以**格式要严格**。其余章节给人读，格式宽松。
> 总体交付流程见 [ui-art-handoff.md](ui-art-handoff.md)；规格见 [ui-art-requirements.md](ui-art-requirements.md)。

## 1. 模板

```markdown
# 交付 2026-12-20-01

## 本批素材（素材 ID → 状态）
- desk.bg.shell.lv0 → draft
- ui.card.computer → draft

## 与清单不一致的地方
- <素材ID>：<做了什么调整，为什么>

## 文字区
- desk.prop.calendar.base / month_week：[8, 20, 64, 70]
- desk.prop.nameplate.lv0 / name：[10, 6, 130, 28]
- ui.card.computer / content：[16, 28, 64, 52]

## 热区
- desk.bg.shell.lv0 / computer：[104, 300, 190, 150]

## 九宫格切线（frame9 素材）
- ui.card.computer：左 24 / 右 24 / 上 32 / 下 24（lu）

## 相邻档位的画面差别（每对一句话）
- desk.prop.stickies.s1 → s2：1 张 → 3 张，其中一张歪斜
- desk.prop.coffee.empties.e2 → e3：2 个杯 → 3 个杯，其中一个倒了

## 调色参考（Q6：每个时段 / 天气一句话 + 一个色值）
- time.morning：偏冷的淡蓝白，#DDEBFF，强度 20%

## 备注 / 需要工程配合的事
-
```

## 2. 「文字区」和「热区」的严格格式

每行一个矩形：

```
- <素材ID> / <区域名>：[x, y, w, h]
```

- **素材 ID**：清单里已有的 ID；**区域名**：清单该素材的 `text_rects`（或 `hotspots`）里**已登记**的名字（清单里每个需要文字区的素材都已登记了区域名和一个工程提案值）。没有登记的区域名先走变更申请。
- **坐标**：`[x, y, w, h]`，单位 **lu**（逻辑单位，@2x 图的像素 ÷ 2），**相对该图自身的左上角**；必须落在图内；允许小数。
- 冒号用全角「：」或半角「:」都可以；`/` 两侧的空格可有可无。
- 标题必须是 `## 文字区` 和 `## 热区`（含这几个字即可）。
- **frame9（九宫格）素材**：`content` 区域 = 内容放置的矩形（在九宫格拉伸后的**最小尺寸**下的位置）；拉伸规则请在「九宫格切线」里给出切线。
- 文字区底下的画面要**平静**（低对比、少细节），见需求文档 §2.4–§2.5。
- **frames 动画**：每帧文字区相同，只需给一次。

## 3. 工程怎么处理

1. 工程入库时运行 `node tools/sync-delivery.mjs <delivery.md>`：把矩形写进 `assets/manifest.json` 对应素材的 `text_rects` / `hotspots`（先用 `--dry-run` 预览）。
2. 运行 `node tools/check-manifest.mjs`：矩形必须在图内；状态为 `draft` / `final` 的素材，已登记的区域**不能留空**；动画必须有 `frames`。
3. 校验不通过时，工程回复具体条目和原因；**不会擅自改视觉方的图**。

## 4. 清单里的相关字段

| 字段 | 含义 |
|---|---|
| `text_rects` | `[{ "name": "month_week", "rect": [8, 20, 64, 70] }]`；`rect` 为 `null` 表示还没给（占位阶段允许） |
| `hotspots` | 同上，整图里可点物件的热区（如工位整图里的电脑） |
| `frames` | `kind: anim` 的帧数 |

占位图上会用**绿色虚线框**画出 `text_rects`、**青色虚线框**画出 `hotspots`，方便核对。
