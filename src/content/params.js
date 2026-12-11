/* 数值参数（规则 v1.6）。原由 Python 模拟器导出，0.8 起这里就是唯一来源，直接改这里。
 * 金额已是真实金额（×10 后）。D1 = 默认（轻度动态难度）；D2 = 动态难度更强；off = 关闭动态难度（对照用）。
 * 改完跑 tests/run_all.sh；数值有意改变时更新 tests/golden_v15.json（见 README）。 */
import { EV_POOL, JOY_POOL, STORY_POOL } from "./events.js?v=0.10.0";
import { CANDIDATES } from "./profile.js?v=0.10.0";
import { EV_TIER, EV_RETIRE, REQ_TIER, DL_TIER } from "./events_v18.js?v=0.10.0";

const BASE = {
  name: "v1.6-D1",
  ap: [3,3,4],
  e_start: 80,
  s_start: 20,
  p_start: 20,
  c_start: 20,
  m_start: 1000,
  e_regen: 16,
  s_regen: 2,
  proj_gain: 19.5,
  proj_E: 12,
  proj_S: 8,
  proj_P: 2,
  cap_base: 18,
  cap_c: 0.25,
  dim_after: 2,
  dim_mult: 0.5,
  dim_extra_S: 2,
  event_E: 7,
  event_S: 2,
  event_slots: 2,
  new_events: [1,2],
  firefight_extra: 2,
  opp_prob: 0.35,
  worsen_S: 4,
  worsen_rel: 1,
  worsen_prog: 5,
  crisis_threshold: 4,
  crisis_S: 5,
  inter_gain: 3,
  inter_E: 8,
  inter_S: 0,
  inter_C: 3,
  review_event_gain: 1,
  gate_need: 4,
  decay_weeks: 3,
  rest_E: 30,   // v1.7：免费休息 +30 / −16（旧 +25 / −12），和「花钱放松」+35 / −18 拉近
  rest_S: 16,
  restp_E: 35,
  restp_S: 18,
  restp_cost: 200,
  calm_mult: 1.3,
  sprint_mult: 1.3,
  review_mult: 1.5,
  sprint_S: 3,
  focus_w: [0.2,0.25,0.25,0.3],
  manage_E: 8,
  manage_S: 2,
  morale_gain: 15,
  morale_decay: 8,
  sub_out: 4,
  morale_start: 60,
  expense: 150,
  pay: [1200,1650,2100],
  pay_every: 4,
  treat_cost: 400,
  sick_hi: 0.5,
  sick_lo: 0.25,
  sick_S: 75,
  sick_eff: 0.7,
  sick_S_up: 5,
  eff_E: [[60,1],[30,0.85],[0,0.6]],
  eff_S: [[75,0.7],[50,0.9],[0,1]],
  eval1: {"start":8,"every":2,"proj":1,"recog":2,"P":35,"C":30,"S":75},
  eval2: {"min_stage_weeks":4,"every":1,"proj":3,"recog":2,"P":48,"C":42,"S":72},   // v1.6：小组长评估更严（旧：proj 2 / P45 / C40 / S75）
  obs_start: 5,
  obs_len: 4,
  obs_S: 4,
  obs_prog: 40,
  obs_state_S: 40,
  obs_state_E: 60,
  transfer_cost: 300,
  overtime_E: 40,
  overtime_S: 15,
  steal_lin: 2,
  steal_prog: 8,
  dd_on: true,
  dd_E: 30,
  dd_S: 55,
  dd_streak: 2,
  dd_from: 4,
  dd_p0: 0.95,
  dd_step: 0.1,
  dd_cap: 0.98,
  dd_max_per_week: 2,
  dd_take_r: 2,
  dd_take_E: 14,
  dd_rework: 22,
  dd_pass_S: 8,
  dd_ignore_S: 10,
  dd_pace: 12,
  dd_pass_rel: 1,
  a3: true,
  exp_p: 0.15,
  exp_pool: [["电脑坏了",400],["看病/牙科",300],["房租上涨补差",350],["手机屏幕碎了",250],["朋友婚礼随礼",200]],
  exp_skip_S: 5,
  exp_skip_E: 6,
  housing_cost: 800,
  housing_regen: 6,
  housing_S: 2,
  broke_M: 200,
  broke_S: 2,
  daily_on: true,
  talents: ["结果导向","细节控","老好人","急性子","玻璃心","拖延体质","直来直去","运气不错"],
  tal_fx: {
    "结果导向": {
      "pE": 2
    },
    "细节控": {
      "pm": 0.97,
      "review": 1
    },
    "老好人": {
      "no": [
        3,
        1
      ],
      "help": 1,
      "decay": 1
    },
    "急性子": {
      "sprint": 1.4,
      "pS": 2,
      "risk": -0.1
    },
    "玻璃心": {
      "glass": true
    },
    "拖延体质": {
      "pm_nonsprint": 0.92,
      "sprint": 1.45,
      "worsenS": 1
    },
    "直来直去": {
      "inter": {
        "zhou": 1,
        "chen": 1,
        "lin": -1
      }
    },
    "运气不错": {
      "luck": true,
      "risk": 0.15,
      "lucky_save": 0.25
    }
  },
  v11: true,
  requester: Object.assign({
    "ui_bug": "zhou",
    "tracking": "lin",
    "api_q": "chen",
    "slow": "zhou",
    "doc": "zhou",
    "newbie": "lin",
    "ops_data": "lin",
    "pipeline": "chen",
    "meeting": "lin",
    "big_cr": "chen",
    "estimate": "lin",
    "fair": "chen",
    "talk": "lin",
    "arch": "lin",
    "cross": "chen",
    "norms": "lin",
    "mentor": "zhou",
    "hack": "chen"
  }, REQ_TIER),
  soft_leave_rel: 3,
  deadline_ids: ["ui_bug","ops_data","pipeline","slow"].concat(DL_TIER),
  exp_cd: 5,
  linger_weeks: 1,
  opp_linger: 0,
  dl_leave_rel: 2,
  default_opp_first: true,
  wk_social_S: 30,
  joy_p: 0.7,
  joy_gap: 1,
  story_p: 0.5,
  weekend_opts: {
    "rest": {
      "E": 5,
      "S": -3
    },
    "social": {
      "S": -14,
      "E": 6,
      "M": -80
    },
    "learn": {
      "prog": 3,
      "E": -4,
      "Pr": 1
    },
    "cook": {
      "E": 3,
      "S": -7,
      "M": -50
    },
    // v1.4 花钱换小确幸：Ml = 按职级（0 初级 / 1 独立 / 2 小组长）的花费；min_level = 最低职级
    "feast": {
      "E": 8,
      "S": -14,
      "Ml": [150, 200, 300]
    },
    "trip": {
      "E": 16,
      "S": -26,
      "Ml": [0, 650, 900],
      "min_level": 1
    }
  },
  ev_floor_from: 6,
  ev_floor_n: 2,
  promo_pay_now: true,
  promo_E: 10,
  promo_S: 10,
  v13: true,
  v14: true,
  // v1.4 持久物品（手机商城，一次性，不占行动点）：fx 里 e_regen/s_regen 是每周额外恢复，proj_E 是推进迭代少累多少（负数 = 少耗）
  shop_items: {
    kbd: { cost: 300, min_level: 0, fx: { proj_E: -1 } },
    lamp: { cost: 400, min_level: 0, fx: { e_regen: 1 } },
    phones: { cost: 600, min_level: 1, fx: { s_regen: 2 } },
    bed: { cost: 1200, min_level: 1, fx: { e_regen: 1, s_regen: 1 } }
  },
  dp_goal: 3500,      // 首付目标（手机银行里的进度条；存款第一次达到就算攒够，不扣钱，测试版不做贷款）
  rent_name: "房租上涨补差",
  rent_up_accept: 40,
  rent_up_haggle: 20,
  rent_haggle_E: 4,
  rent_haggle_S: 3,
  team_leave_S: 3,
  team_fix_morale: 5,
  money_scale: 10,
  tight_M: 300,
  a3_cutoff: 16,
  weeks: 20,
  // v1.5 下属面试：候选 5 人，挑 2–3 人
  cand_pool: CANDIDATES,
  cand_n: 5,
  hire_min: 2,
  hire_max: 3,
  hire3_mo: 4,
  team_out_k: 1,
  // ---------- v1.6（0.9.2）：话题聊天 / 新手期 / 林总鼓励 / 后期加难 / 调组后放宽 ----------
  // 旧版（v1.5）对照：PARAMS 里的 V15 = 把下面这些改回旧值，用于模拟对比和金样回归（tests/golden.test.mjs 会检查）。
  v16: true,
  v17: true,             // v1.7（0.9.3）：免费休息加强；推进迭代被卡住时不能选（界面灰掉，自动策略也不选）
  topic_weeks: 3,        // 话题保留几周
  inter_gain_nt: 1,      // 没有话题的闲聊：关系 +1（有话题 = inter_gain 3）
  inter_C_nt: 1,
  friction_bonus: 1,     // 把没顾上的事说开：额外 +1
  grace_w: 4,            // 新手期：前 4 周
  grace_mult: 0.5,       // 新手期里，事情没处理的惩罚减半
  grace_leave_rel: 1,    // 新手期里，事情不了了之时关系最多 −1
  grace_e: 3,            // 新手期里，每周多恢复一点精力
  enc_to: 10, enc_max: 2, enc_gap: 2,          // 林总鼓励：第 2–10 周，最多 2 次，间隔 ≥2 周
  enc_E: 25, enc_S: 58, enc_pile: 3, enc_pace: 12,          // 触发条件：精力太低 / 压力太高 / 堆了事 / 进度落后
  enc_tired_E: 10, enc_tired_S: 4, enc_tense_S: 10, enc_slow_prog: 8,
  transfer_keep: 0.75,   // 调组后关系保留比例（旧：0.5）
  transfer_block: 1,     // 调组后几周内不评估（旧：2）
  transfer_recog: 1,     // 调组后（还是初级时）晋升评估只要 1 个人认可（旧：2）
  expense_lv: [135, 160, 190],     // 生活开销按职级上涨（旧：150 不变）
  new_events_lv: [[1, 2], [2, 3], [2, 3]],   // 职级越高，新事越多（旧：[1,2]）
  proj_lv: [1, 1.2, 0.95],         // 推进速度按职级：独立级有经验，快一点；小组长要带人、自己写得慢一点（旧：1 不变）
  morale_decay_v16: 10,            // 小组长试岗期士气掉得更快（旧：8）
  // ---------- v1.8（0.10.0）：推进迭代三种做法 / 事件按职级分开 / 前两周不掉关系 ----------
  v18: true,
  pm: {
    safe: { g: 0.95, S: -2 },                                  // 稳妥：进度少一点，压力小，没风险
    bold: { g: 1.3, cap: 1.1, E: 3, S: 5, Pr: 1, risk: 0.3, bad_prog: 10, bad_S: 3 },   // 冒进：进度多、学得多，更累更紧，三成概率出岔子返工
    help: { g: 1.15, E: -4, S: -2, rel: 1 },                    // 找人帮忙：省力、稳当，欠个人情（帮忙的人关系 −1），每周一次
    help_need: 3                                                // 老周或陈然的关系至少到这一档才愿意帮（内部值，界面只说「谁愿意帮你」）
  },
  grace_norel_w: 2,      // 第 1–2 周没处理的事不掉关系
  sr_after: 4,           // 独立满 4 周后算「高级」档事件
  ev_tier: EV_TIER,      // 各职级专属事件
  ev_retire: EV_RETIRE,  // 基础事件最多出现到哪一档（0 初级 / 1 独立 / 2 高级 / 3 小组长）
  ev_pool: EV_POOL,
  joy_pool: JOY_POOL,
  story_pool: STORY_POOL,
};

// v1.5 旧规则（对照用）：把 v1.6 新增 / 修改的参数改回旧值
const V15 = Object.assign({}, BASE, { name: "v1.5-compat", v16: false, v17: false, v18: false, rest_E: 25, rest_S: 12, pay: [1100, 1500, 2000], expense_lv: null, new_events_lv: null, proj_lv: null,
  eval2: { "min_stage_weeks": 4, "every": 1, "proj": 2, "recog": 2, "P": 45, "C": 40, "S": 75 } });
// v1.6（0.9.2）旧规则：只把 v1.7 改的东西改回去（免费休息 +25/−12；推进被卡住时策略仍会选它）
// v1.7（0.9.3）旧规则：v1.8 的改动全部挂在 v18 开关上
export const V17_OVERRIDE = { v18: false };
export const V16_OVERRIDE = Object.assign({ v17: false, rest_E: 25, rest_S: 12 }, V17_OVERRIDE);
export const V15_OVERRIDE = Object.assign({ v16: false, pay: [1100, 1500, 2000], expense_lv: null, new_events_lv: null, proj_lv: null,
  eval2: V15.eval2 }, V16_OVERRIDE);
export const PARAMS = {
  D1: BASE,
  D2: Object.assign({}, BASE, {"name":"v1.4-D2","dd_p0":0.7,"dd_cap":0.95,"dd_take_E":10,"dd_rework":14,"dd_pass_S":5,"dd_ignore_S":7}),
  off: Object.assign({}, BASE, {"name":"v1.4-off","dd_on":false,"dd_E":50,"dd_S":45,"dd_p0":0.5,"dd_step":0.15,"dd_cap":0.95,"dd_take_E":6,"dd_rework":8,"dd_pass_S":3,"dd_ignore_S":5}),
};
export default PARAMS;
