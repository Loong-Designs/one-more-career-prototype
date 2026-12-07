/* 开局与下属的数值数据（0.9 起）。显示文字在 text_zh.js / text_en.js 的 create / people 里（按 id 对应）。
 * 原则：每个选择只带一点点可读的差异；「计算机 + 大厂 + 不选 MBTI」= 0.8.1 的默认局（金样/对拍用它）。 */

// 专业：只改开局的能力/协作起点（都是开发岗，干的活一样）
export const MAJORS = {
  cs:   {},                                  // 计算机：基准
  math: { p_start: 26, c_start: 16 },        // 数学/统计：技术底子好一点，和人打交道慢一点
  arts: { p_start: 15, c_start: 27, inter_C: 4 }   // 文科转码：写代码要多补，但会说话、合作起来顺
};

// 公司类型：工资、机会多少、节奏
export const COMPANIES = {
  big:     {},                                                                // 大厂：基准（工资最高，按部就班）
  startup: { pay: [1100, 1480, 1950], opp_prob: 0.45, eval1_start: 7, launch_bonus: 200 },   // 初创：底薪低一点，每次上线有奖金；机会多，第 7 周就有第一次评估
  stable:  { pay: [1160, 1550, 2050], s_regen: 3, opp_prob: 0.28 }          // 老牌公司：工资略低，节奏慢、压力小一点，机会也少一点
};

// MBTI 只影响「你这个人」从哪几个性格里抽（抽签仍只用一次随机数），不改数值。
const LETTER_TALENTS = {
  E: ["直来直去", "老好人"], I: ["细节控", "玻璃心"],
  S: ["细节控", "结果导向"], N: ["急性子", "运气不错"],
  T: ["结果导向", "直来直去"], F: ["老好人", "玻璃心"],
  J: ["细节控", "结果导向"], P: ["拖延体质", "急性子", "运气不错"]
};
export const MBTI_LETTERS = [["E", "I"], ["S", "N"], ["T", "F"], ["J", "P"]];
export function mbtiTalents(mbti, all) {
  if (!mbti || mbti.length !== 4) return null;
  var cnt = {};
  mbti.split("").forEach(function (c) { (LETTER_TALENTS[c] || []).forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; }); });
  var best = all.filter(function (t) { return (cnt[t] || 0) >= 2; });
  if (!best.length) best = all.filter(function (t) { return cnt[t]; });
  return best.length ? best : null;
}

export function profileParams(P, major, company) {
  var m = MAJORS[major] || {}, c = COMPANIES[company] || {};
  if (!Object.keys(m).length && !Object.keys(c).length) return P;
  var o = Object.assign({}, P, m, c);
  if (c.eval1_start) { o.eval1 = Object.assign({}, P.eval1, { start: c.eval1_start }); delete o.eval1_start; }
  o.name = P.name + "-" + (major || "cs") + "-" + (company || "big");
  return o;
}

// 下属候选人模板：mo = 入组时对组里士气的影响，out = 每周额外帮你推进多少（士气够时）。
// 都很小；没有分配、培养、资源。性格决定他们在事件和消息里怎么说话。
export const CANDIDATES = [
  { id: "xu",    role: "fe",   pers: "steady",   mo: 4,  out: 0 },
  { id: "tang",  role: "be",   pers: "driven",   mo: -4, out: 2 },
  { id: "he",    role: "qa",   pers: "warm",     mo: 6,  out: 0 },
  { id: "song",  role: "data", pers: "quiet",    mo: 0,  out: 1 },
  { id: "luo",   role: "app",  pers: "picky",    mo: -2, out: 1 },
  { id: "fang",  role: "fe",   pers: "cheerful", mo: 5,  out: 0 },
  { id: "gu",    role: "be",   pers: "quiet",    mo: 1,  out: 1 },
  { id: "jiang", role: "qa",   pers: "picky",    mo: -1, out: 1 },
  { id: "bai",   role: "app",  pers: "driven",   mo: -3, out: 2 },
  { id: "ye",    role: "data", pers: "warm",     mo: 5,  out: 0 }
];
