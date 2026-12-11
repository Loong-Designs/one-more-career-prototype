/* 0.10.0 / 规则 v1.8：按职级分开的事件（初级 / 独立 / 高级 / 小组长各 7 个）。
 * tier：[最低档, 最高档]，档位 0 初级 / 1 刚独立 / 2 高级（独立满 4 周）/ 3 小组长。升一档出现新的一批，旧的逐步退出（EV_RETIRE 管基础事件）。
 * fx 键同 events.js；mo = 组里士气（只在小组长时有用）；M 是真实金额。显示文字在下面的 TEXT_V18（中英）。 */
export const EV_TIER = [
  // ---------- 初级（0–1） ----------
  { id: "jr_firstpr", kind: "routine", tier: [0, 1], opts: [
    { id: "fixall", fx: { E: -6, S: 1, Pr: 2, zhou: 1 } },
    { id: "askwhy", fx: { E: -3, S: 1, Pr: 1, C: 1, zhou: 1 }, help: true },
    { id: "minimal", fx: { E: -1, S: 2, zhou: -1 }, no: true } ] },
  { id: "jr_oncall", kind: "routine", tier: [0, 1], opts: [
    { id: "getup", fx: { E: -7, S: 2, Pr: 2, zhou: 1 } },
    { id: "morning", fx: { E: -2, S: 1, Pr: 1, C: 1 } },
    { id: "mute", fx: { S: -1, zhou: -1 }, no: true },
    { id: "checklist", fx: { E: -5, S: 0, Pr: 2, C: 1 }, need: "细节控" } ] },
  { id: "jr_lunch", kind: "opp", tier: [0, 1], opts: [
    { id: "go", fx: { E: -1, S: -3, C: 2, chen: 1, M: -35 } },
    { id: "bento", fx: { S: 0, C: 0 } },
    { id: "invite", fx: { E: -2, S: -3, C: 3, chen: 1, lin: 1, M: -35 }, need: "老好人" } ] },
  { id: "jr_acronym", kind: "routine", tier: [0, 1], opts: [
    { id: "ask", fx: { S: 2, C: 1, Pr: 1, lin: 1 } },
    { id: "glossary", fx: { E: -4, Pr: 2, C: 2 } },
    { id: "nod", fx: { S: 1 }, no: true } ] },
  { id: "jr_env", kind: "routine", tier: [0, 1], opts: [
    { id: "reinstall", fx: { E: -6, S: 1, Pr: 1 } },
    { id: "askzhou", fx: { E: -2, S: 1, C: 1, Pr: 1 }, help: true },
    { id: "forum", fx: { E: -2, S: 1 }, risk: { p: 0.5, good: { Pr: 2 }, bad: { S: 3, prog: -3 } } } ] },
  { id: "jr_praise", kind: "opp", tier: [0, 1], opts: [
    { id: "thanks", fx: { S: -3, C: 1 } },
    { id: "share", fx: { E: -3, S: -2, C: 2, Pr: 1, chen: 1 } },
    { id: "keep", fx: { S: -5 }, need: "玻璃心" } ] },
  { id: "jr_ticket", kind: "opp", tier: [0, 1], opts: [
    { id: "take", fx: { E: -5, S: 2, Pr: 2, lin: 1, prog: 2 } },
    { id: "pair", fx: { E: -3, S: 0, Pr: 1, C: 1, zhou: 1 } },
    { id: "pass", fx: { S: -1 }, no: true } ] },
  // ---------- 独立（1–2） ----------
  { id: "ind_owner", kind: "opp", tier: [1, 2], opts: [
    { id: "own", fx: { E: -5, S: 2, Pr: 1, C: 2, lin: 1 } },
    { id: "loopzhou", fx: { E: -2, S: 0, C: 1, zhou: 1 } },
    { id: "quick", fx: { E: -2, S: 1, prog: 2 }, risk: { p: 0.6, good: { C: 1 }, bad: { S: 2, prog: -4 } }, need: "急性子" } ] },
  { id: "ind_handover", kind: "routine", tier: [1, 2], opts: [
    { id: "read", fx: { E: -7, S: 1, Pr: 2 } },
    { id: "ask_old", fx: { E: -3, S: 1, Pr: 1, C: 1, M: -60 } },
    { id: "patch", fx: { E: -2, S: 2 }, risk: { p: 0.5, good: { Pr: 1 }, bad: { S: 3, prog: -4 } } } ] },
  { id: "ind_launchnight", kind: "routine", tier: [1, 2], opts: [
    { id: "stay", fx: { E: -8, S: 1, Pr: 1, C: 2, lin: 1 } },
    { id: "script", fx: { E: -5, S: 0, Pr: 2 } },
    { id: "trust", fx: { S: -1 }, risk: { p: 0.7, good: {}, bad: { S: 4, lin: -1 } } } ] },
  { id: "ind_intern", kind: "routine", tier: [1, 2], opts: [
    { id: "review", fx: { E: -5, S: 0, Pr: 1, C: 2, chen: 1 }, help: true },
    { id: "lgtm", fx: { E: -1, S: 1 }, risk: { p: 0.6, good: {}, bad: { S: 3, C: -1 } } },
    { id: "pair", fx: { E: -7, S: -1, C: 3, chen: 1 }, need: "老好人" } ] },
  { id: "ind_api", kind: "routine", tier: [1, 2], opts: [
    { id: "doit", fx: { E: -5, S: 1, C: 2, chen: 1, prog: -2 } },
    { id: "nextweek", fx: { E: -1, S: 1, C: 1 }, no: true },
    { id: "compat", fx: { E: -6, S: 0, Pr: 2, C: 2, chen: 1 } } ] },
  { id: "ind_demo", kind: "opp", tier: [1, 2], opts: [
    { id: "demo", fx: { E: -5, S: 3, Pr: 1, C: 1, lin: 2 } },
    { id: "rehearse", fx: { E: -7, S: 1, Pr: 1, C: 1, lin: 1 } },
    { id: "credit", fx: { E: -4, S: 2, C: 3, lin: 1, zhou: 1 } } ] },
  { id: "ind_window", kind: "opp", tier: [1, 2], opts: [
    { id: "walk", fx: { E: 2, S: -4 } },
    { id: "coffee", fx: { S: -3, C: 1, M: -18 } },
    { id: "work", fx: { E: -2, Pr: 1 } } ] },
  // ---------- 高级（2–3） ----------
  { id: "sr_design", kind: "opp", tier: [2, 3], opts: [
    { id: "full", fx: { E: -8, S: 2, Pr: 3, lin: 1 } },
    { id: "lean", fx: { E: -4, S: 1, Pr: 1, C: 1 } },
    { id: "invite", fx: { E: -5, S: 1, Pr: 2, C: 2, zhou: 1 } } ] },
  { id: "sr_incident", kind: "routine", tier: [2, 3], opts: [
    { id: "own", fx: { E: -5, S: 3, Pr: 1, C: 2, lin: 1 } },
    { id: "facts", fx: { E: -4, S: 1, Pr: 2, C: 1 } },
    { id: "blame", fx: { E: -1, S: 1, C: -2, chen: -1 }, no: true } ] },
  { id: "sr_interview", kind: "opp", tier: [2, 3], opts: [
    { id: "yes", fx: { E: -5, S: 1, C: 2, lin: 1 } },
    { id: "prep", fx: { E: -7, S: 0, Pr: 1, C: 2, lin: 1 } },
    { id: "no", fx: { S: -1 }, no: true } ] },
  { id: "sr_debt", kind: "routine", tier: [2, 3], opts: [
    { id: "propose", fx: { E: -4, S: 1, Pr: 1, lin: 1 }, risk: { p: 0.5, good: { prog: 4, C: 1 }, bad: { S: 2 } } },
    { id: "quiet", fx: { E: -6, S: 1, Pr: 2, prog: -2 } },
    { id: "later", fx: { S: 2 }, no: true } ] },
  { id: "sr_mentee", kind: "routine", tier: [2, 3], opts: [
    { id: "teach", fx: { E: -6, S: 1, C: 3, lin: 1 }, help: true },
    { id: "docs", fx: { E: -3, S: 0, C: 2, Pr: 1 } },
    { id: "busy", fx: { E: -1, S: 2, C: -1 }, no: true } ] },
  { id: "sr_headhunter", kind: "opp", tier: [2, 3], opts: [
    { id: "listen", fx: { S: -2, E: -1 } },
    { id: "decline", fx: { S: 0, C: 0 } },
    { id: "tell_lin", fx: { S: 1, lin: 1 }, risk: { p: 0.5, good: { lin: 1 }, bad: { S: 2, lin: -1 } }, need: "直来直去" } ] },
  { id: "sr_standup", kind: "routine", tier: [2, 3], opts: [
    { id: "propose", fx: { E: -3, S: 2, C: 2, lin: 1 } },
    { id: "async", fx: { E: -4, S: 0, Pr: 1, C: 2 } },
    { id: "endure", fx: { E: -2, S: 2 } } ] },
  // ---------- 小组长（3） ----------
  { id: "ld_1on1", kind: "routine", tier: [3, 3], opts: [
    { id: "listen", fx: { E: -4, S: 1, C: 1, mo: 8 }, help: true },
    { id: "lighten", fx: { E: -2, S: 2, mo: 6, prog: -3 } },
    { id: "later", fx: { S: 1, mo: -4 }, no: true } ] },
  { id: "ld_priority", kind: "routine", tier: [3, 3], opts: [
    { id: "pick", fx: { E: -3, S: 2, C: 1, lin: 1 } },
    { id: "both", fx: { E: -6, S: 4, prog: 3, mo: -6 } },
    { id: "ask_lin", fx: { E: -2, S: 1, C: 1 }, risk: { p: 0.6, good: { lin: 1 }, bad: { lin: -1, S: 2 } } } ] },
  { id: "ld_teambuild", kind: "opp", tier: [3, 3], opts: [
    { id: "dinner", fx: { E: -3, S: -3, C: 2, mo: 8 } },
    { id: "vote", fx: { E: -2, S: -1, C: 2, mo: 6 } },
    { id: "own_pocket", fx: { E: -3, S: -3, C: 2, mo: 10, M: -150 } } ] },
  { id: "ld_conflict", kind: "routine", tier: [3, 3], opts: [
    { id: "decide", fx: { E: -3, S: 2, C: 1, mo: -2, prog: 2 } },
    { id: "meet", fx: { E: -5, S: 1, C: 3, mo: 4 } },
    { id: "wait", fx: { S: 2, mo: -5 }, no: true } ] },
  { id: "ld_report", kind: "routine", tier: [3, 3], opts: [
    { id: "write", fx: { E: -4, S: 1, C: 1, lin: 1 } },
    { id: "template", fx: { E: -6, S: 0, Pr: 1, C: 2 } },
    { id: "brief", fx: { E: -1, S: 1, lin: -1 }, no: true } ] },
  { id: "ld_convert", kind: "opp", tier: [3, 3], opts: [
    { id: "support", fx: { E: -4, S: 1, C: 2, mo: 6, lin: 1 } },
    { id: "honest", fx: { E: -3, S: 2, C: 1, lin: 1 } },
    { id: "skip", fx: { S: -1, mo: -3 }, no: true } ] },
  { id: "ld_credit", kind: "opp", tier: [3, 3], opts: [
    { id: "share", fx: { S: -2, C: 2, mo: 8 } },
    { id: "thanks", fx: { S: -2, lin: 1 } },
    { id: "names", fx: { E: -2, S: -2, C: 3, mo: 10, lin: 1 }, need: "老好人" } ] }
];
// 基础事件（events.js 里的 12 日常 + 6 机会）最多出现到哪一档；没列的一直都在
export const EV_RETIRE = { newbie: 1, ops_data: 1, mentor: 1, ui_bug: 2, tracking: 2, api_q: 2, doc: 2, pipeline: 2, cross: 2, hack: 2 };
export const REQ_TIER = { jr_firstpr: "zhou", jr_oncall: "zhou", jr_lunch: "chen", jr_acronym: "lin", jr_env: "zhou", jr_praise: "chen", jr_ticket: "lin",
  ind_owner: "lin", ind_handover: "zhou", ind_launchnight: "lin", ind_intern: "chen", ind_api: "chen", ind_demo: "lin",
  sr_design: "lin", sr_incident: "lin", sr_interview: "lin", sr_debt: "zhou", sr_mentee: "lin", sr_standup: "lin",
  ld_priority: "lin", ld_report: "lin", ld_convert: "lin", ld_credit: "lin" };
export const DL_TIER = ["jr_oncall", "jr_env", "ind_launchnight", "ind_api", "sr_incident", "ld_priority"];

export const TEXT_V18 = {
  zh: {
    jr_firstpr: { t: "第一次提的合并请求，老周留了二十三条评论", o: { fixall: ["一条条改完，再请他看一遍", "费精力，改完心里有底"], askwhy: ["约他十分钟，问清楚每条背后的原因", "省点力，还学到了门道"], minimal: ["只改必须改的，其余回「下次注意」", "省事，老周可能觉得你没用心"], } },
    jr_oncall: { t: "第一次跟着值班，凌晨两点手机响了", o: { getup: ["爬起来跟着看日志", "很累，但第一次看清线上是怎么出事的"], morning: ["睡着没接，早上找老周问处理过程", "睡够了，学到的少一点"], mute: ["翻个身继续睡，当没看见", "省力，老周心里会记一笔"], checklist: ["跟着处理，顺手整理一份值班清单", "费精力，以后谁值班都用得上"] } },
    jr_lunch: { t: "隔壁桌的同事约你中午一起去吃新开的面馆", o: { go: ["一起去（AA ¥35）", "花点钱，聊得挺开心"], bento: ["带了饭，说下次吧", "不花钱，也不亏什么"], invite: ["一起去，顺便把组里新来的也叫上（AA ¥35）", "花点钱，大家都熟了一点"] } },
    jr_acronym: { t: "周会上大家满嘴缩写，你一个都没听懂", o: { ask: ["当场问「这个是什么意思」", "有点紧张，林总记住你肯问"], glossary: ["会后自己整理一份缩写表发到群里", "费精力，第二天好几个人来道谢"], nod: ["先点头，回去再搜", "不丢脸，就是心里有点虚"] } },
    jr_env: { t: "你把本地环境搞坏了，项目跑不起来", o: { reinstall: ["从头重装一遍", "很费精力，顺便搞懂了每一步"], askzhou: ["厚着脸皮去问老周", "省力，他三分钟就帮你找到了"], forum: ["照着网上的帖子试", "可能一下就好，也可能越弄越乱"] } },
    jr_praise: { t: "测试在群里说：「这次的 bug 修得很干净。」", o: { thanks: ["回个「谢谢」的表情", "心里一暖"], share: ["顺手写两句是怎么查到的", "费点精力，大家觉得你靠谱"], keep: ["偷偷截图存起来", "今天心情特别好"] } },
    jr_ticket: { t: "林总问你：要不要接一个完整的小需求，自己从头做到尾？", o: { take: ["接下来", "有压力，但这是你自己的第一块"], pair: ["接，但请老周先帮你过一遍思路", "稳一点，老周愿意带你"], pass: ["觉得还没准备好，先不接", "轻松，但错过了一次机会"] } },
    ind_owner: { t: "产品第一次直接来找你对需求，没先去找老周", o: { own: ["自己对完，把结论写进文档", "累一点，这块从此算你的"], loopzhou: ["对完拉老周看一眼", "稳妥，老周觉得你懂分寸"], quick: ["当场拍板，马上开做", "快，但可能理解错了"] } },
    ind_handover: { t: "前同事离职，留下一个没人看得懂的模块交给你", o: { read: ["花两天把代码读通", "很累，但这下真成你的了"], ask_old: ["请他喝杯咖啡问清楚（¥60）", "花点钱，省下好多弯路"], patch: ["先能跑就行，有问题再说", "省力，迟早要还"] } },
    ind_launchnight: { t: "你负责的功能今晚上线，需要有人盯着", o: { stay: ["留下来盯到最后", "很累，林总看到你在"], script: ["写个监控脚本，出事会提醒你", "费精力，以后也省心"], trust: ["按流程走，回家等消息", "大概率没事，万一有事就被动了"] } },
    ind_intern: { t: "实习生请你帮看他写的第一段代码", o: { review: ["认真看，写清楚为什么这样改", "费精力，他很感激"], lgtm: ["扫一眼就点了通过", "省事，但可能埋了坑"], pair: ["拉他一起改一遍", "很费精力，组里的气氛都好了点"] } },
    ind_api: { t: "隔壁组要你的接口改个字段，下周就要用", o: { doit: ["先帮他们改了", "打断手上的迭代，陈然记着这份情"], nextweek: ["说清楚排期，下周再改", "省力，对方有点着急"], compat: ["做一个新旧都能用的版本", "费精力，以后少扯皮"] } },
    ind_demo: { t: "林总让你在部门例会上演示你做的功能", o: { demo: ["直接上，边讲边演示", "紧张，讲好了很加分"], rehearse: ["前一晚自己预演三遍", "很累，但讲得稳"], credit: ["演示时把老周和测试的功劳都讲到", "大家都记住了你"] } },
    ind_window: { t: "你的新工位靠窗，楼下的桂花开了", o: { walk: ["午休下楼走一圈", "精力回来一点，心情也好"], coffee: ["买杯咖啡坐在窗边喝完（¥18）", "小小的奖励"], work: ["没顾上看，继续写代码", "多做了一点"] } },
    sr_design: { t: "你写的技术方案要上部门评审会", o: { full: ["把每种方案的利弊都写清楚", "很费精力，评审会上没人挑得出毛病"], lean: ["只写主方案，其余口头讲", "省力，被问住了几次"], invite: ["会前先请老周帮你挑刺", "稳妥，老周很乐意"] } },
    sr_incident: { t: "线上出了一次事故，复盘会上要你来讲", o: { own: ["先说自己哪里没做到", "压力不小，林总觉得你担得起"], facts: ["只讲时间线和改进措施", "稳妥，大家都听明白了"], blame: ["强调是上游先出的问题", "省心一时，陈然那边不太高兴"] } },
    sr_interview: { t: "HR 请你下周去当一场面试官", o: { yes: ["答应下来", "费点精力，林总觉得你能帮团队"], prep: ["答应，还认真准备了一套题", "更费精力，组里能接着用"], no: ["说最近太忙，推掉", "轻松，少了一次机会"] } },
    sr_debt: { t: "你想推一次技术债清理，但谁都排不出时间", o: { propose: ["在周会上正式提出来", "可能批下来，也可能被搁置"], quiet: ["自己挤时间一点点改", "费精力，拖慢一点手上的迭代"], later: ["算了，下次再说", "省事，心里一直惦记着"] } },
    sr_mentee: { t: "新人分到你名下，第一天就问了二十个问题", o: { teach: ["一个个讲，下班前再陪他过一遍", "费精力，林总看在眼里"], docs: ["把常见问题写成文档发给他", "一次写好，以后都能用"], busy: ["说先自己看看文档", "省力，他有点失落"] } },
    sr_headhunter: { t: "猎头打电话来，说有个机会想跟你聊聊", o: { listen: ["听听也无妨", "没什么损失，知道了自己值多少"], decline: ["客气地说暂时不考虑", "不费什么事"], tell_lin: ["跟林总直说有人找过你", "坦诚，可能被重视，也可能被多想"] } },
    sr_standup: { t: "早会越开越长，林总点名问你有什么想法", o: { propose: ["提议改成十分钟站会", "有点冒头，大家挺支持"], async: ["建议改成每天群里写进展", "费点精力，组里都轻松了"], endure: ["说「我觉得还行」", "不得罪人，继续站着开"] } },
    ld_1on1: { t: "组员约你一对一，说最近有点累", o: { listen: ["好好听他说完，帮他理一理手上的事", "费精力，他走的时候轻松多了"], lighten: ["把他一部分活挪给自己", "组里松一口气，迭代慢一点"], later: ["说这周太忙，改天再聊", "省事，组里气氛有点闷"] } },
    ld_priority: { t: "两个需求同时压过来，组里只做得完一个", o: { pick: ["自己定先做哪个，去跟两边解释", "压力不小，林总觉得你有担当"], both: ["两个都接，让大家加把劲", "进度多一点，组里很累"], ask_lin: ["请林总拍板", "可能很快定下来，也可能被说一句「你自己定」"] } },
    ld_teambuild: { t: "组里的团建批下来了，大家在群里讨论去哪儿", o: { dinner: ["定一家口碑好的餐馆，一起吃顿饭", "大家都很开心"], vote: ["发个投票让大家选", "省心，结果大家都挺满意"], own_pocket: ["再自掏腰包加个蛋糕（¥150）", "花点钱，组里的气氛特别好"] } },
    ld_conflict: { t: "两个组员为一个接口设计在群里争起来了", o: { decide: ["听完两边，直接拍板", "快，有一个人不太服气"], meet: ["拉个会让他们把理由摆出来", "费精力，最后两个人都认了"], wait: ["先不管，等他们自己吵完", "省事，组里气氛有点紧"] } },
    ld_report: { t: "林总要你每周交一份组里的进展", o: { write: ["认真写，风险也写清楚", "费点精力，林总很放心"], template: ["做个模板，让组员各自填", "一开始费事，以后省心"], brief: ["写三行交差", "省事，林总追问了好几次"] } },
    ld_convert: { t: "实习生要不要转正，林总要你写意见", o: { support: ["写清楚他这几个月做成的事，推荐转正", "费点精力，组里很受鼓舞"], honest: ["好的、要改进的都写", "公允，林总觉得你看人准"], skip: ["拖到最后一天随便写几句", "省事，组里有人觉得你不上心"] } },
    ld_credit: { t: "上线庆功会上，林总只点名表扬了你", o: { share: ["接过话，说这是大家一起做的", "组里都听到了"], thanks: ["笑着说谢谢", "林总很满意"], names: ["把每个人做了什么都讲一遍", "很费心思，组员都记住了"] } }
  },
  en: {
    jr_firstpr: { t: "Your first merge request comes back with twenty-three comments from Zhou", o: { fixall: ["Fix every one, then ask him to look again", "Takes energy; you'll know you got it right"], askwhy: ["Ask him for ten minutes to explain the reasons", "Less work, and you learn how he thinks"], minimal: ["Fix only the must-haves; reply \"noted\" to the rest", "Easy; Zhou may think you didn't care"] } },
    jr_oncall: { t: "Your first on-call shadow shift: your phone rings at 2 a.m.", o: { getup: ["Get up and follow along in the logs", "Exhausting, but now you see how prod breaks"], morning: ["Sleep through it; ask Zhou how it was handled in the morning", "Well rested, but you learn less"], mute: ["Roll over and pretend you didn't see it", "Easy; Zhou will remember"], checklist: ["Follow along and write an on-call checklist", "Takes energy; everyone on call will use it"] } },
    jr_lunch: { t: "The person at the next desk asks you to try the new noodle place for lunch", o: { go: ["Go together (split, ¥35)", "Costs a little; a really nice chat"], bento: ["You brought lunch, so: next time", "Free, nothing lost"], invite: ["Go, and bring the new hire along too (split, ¥35)", "Costs a little; everyone's a bit closer"] } },
    jr_acronym: { t: "At the team meeting everyone talks in acronyms, and you don't get a single one", o: { ask: ["Ask right then: \"What does that stand for?\"", "A bit nerve-racking; Lin notices you ask"], glossary: ["Write up an acronym list after the meeting and share it", "Takes energy; several people thank you the next day"], nod: ["Nod along and look them up later", "No embarrassment, just a little uneasy"] } },
    jr_env: { t: "You broke your local setup and the project won't run", o: { reinstall: ["Reinstall everything from scratch", "Takes a lot of energy; you learn every step"], askzhou: ["Swallow your pride and ask Zhou", "Easy; he finds it in three minutes"], forum: ["Try what some forum post says", "Might fix it at once, might make it worse"] } },
    jr_praise: { t: "QA posts in the group chat: \"That bug fix was really clean.\"", o: { thanks: ["Reply with a \"thanks\" emoji", "A warm little moment"], share: ["Add a couple of lines on how you tracked it down", "A bit of effort; people see you as reliable"], keep: ["Quietly screenshot it", "Your mood is great all day"] } },
    jr_ticket: { t: "Lin asks: want to take a whole small feature and build it end to end?", o: { take: ["Take it", "Some pressure, but it's your first piece"], pair: ["Take it, but ask Zhou to go over the plan first", "Steadier; Zhou is happy to help"], pass: ["You don't feel ready; say not yet", "Relaxed, but a chance missed"] } },
    ind_owner: { t: "For the first time, the PM comes straight to you about a spec instead of Zhou", o: { own: ["Work it out yourself and write the decision down", "More work; this area is now yours"], loopzhou: ["Work it out, then have Zhou take a look", "Safe; Zhou thinks you know your place"], quick: ["Decide on the spot and start right away", "Fast, but you may have misunderstood"] } },
    ind_handover: { t: "A colleague leaves and hands you a module nobody understands", o: { read: ["Spend two days reading it through", "Exhausting, but now it's really yours"], ask_old: ["Buy them a coffee and ask (¥60)", "Costs a little; saves a lot of detours"], patch: ["Just keep it running and deal with problems later", "Easy now; you'll pay later"] } },
    ind_launchnight: { t: "Your feature goes live tonight and someone has to watch it", o: { stay: ["Stay until it's done", "Exhausting; Lin sees you there"], script: ["Write a monitoring script that pings you if anything breaks", "Takes energy; peace of mind later"], trust: ["Follow the process and go home", "Probably fine; if not, you're caught off guard"] } },
    ind_intern: { t: "The intern asks you to look at the first code he's written", o: { review: ["Review it properly and explain each change", "Takes energy; he's grateful"], lgtm: ["Skim it and approve", "Easy, but there may be a trap in it"], pair: ["Sit with him and rework it together", "Takes a lot of energy; the whole team feels better"] } },
    ind_api: { t: "The next team needs a field changed in your API by next week", o: { doit: ["Just change it for them", "Interrupts your sprint; Chen Ran remembers the favor"], nextweek: ["Explain your schedule and do it next week", "Easy; they're a bit anxious"], compat: ["Build a version that works for old and new", "Takes energy; fewer arguments later"] } },
    ind_demo: { t: "Lin asks you to demo your feature at the department meeting", o: { demo: ["Just go for it, talking as you click", "Nerve-racking; a big plus if it goes well"], rehearse: ["Rehearse three times the night before", "Tiring, but you're steady"], credit: ["Credit Zhou and QA during the demo", "Everyone remembers you"] } },
    ind_window: { t: "Your new desk is by the window, and the osmanthus downstairs is in bloom", o: { walk: ["Take a walk downstairs at lunch", "A bit of energy back, and a better mood"], coffee: ["Buy a coffee and drink it by the window (¥18)", "A small treat"], work: ["No time to look; keep coding", "You get a bit more done"] } },
    sr_design: { t: "Your design doc goes to the department review", o: { full: ["Lay out the pros and cons of every option", "Takes a lot of energy; nobody can poke holes in it"], lean: ["Write up the main option and talk through the rest", "Less work; you get stumped a few times"], invite: ["Ask Zhou to poke holes in it first", "Safe; Zhou is glad to"] } },
    sr_incident: { t: "There was a production incident, and you have to present at the postmortem", o: { own: ["Start with what you didn't do well", "Real pressure; Lin thinks you can carry it"], facts: ["Stick to the timeline and the fixes", "Safe; everyone understands"], blame: ["Stress that the upstream team broke it first", "Easier for now; Chen Ran isn't pleased"] } },
    sr_interview: { t: "HR asks you to be an interviewer next week", o: { yes: ["Say yes", "Some effort; Lin sees you helping the team"], prep: ["Say yes and prepare a proper set of questions", "More effort; the team can reuse it"], no: ["Say you're too busy", "Relaxed; one chance fewer"] } },
    sr_debt: { t: "You want to clean up some tech debt, but nobody can find the time", o: { propose: ["Propose it formally at the team meeting", "It may get approved, or shelved"], quiet: ["Chip away at it in your own time", "Takes energy; slows your sprint a little"], later: ["Forget it for now", "Easy, but it keeps nagging at you"] } },
    sr_mentee: { t: "A new hire is assigned to you and asks twenty questions on day one", o: { teach: ["Answer each one, and go over it again before you leave", "Takes energy; Lin notices"], docs: ["Write the common answers into a doc for him", "Write it once, use it forever"], busy: ["Tell him to read the docs first", "Easy; he's a little let down"] } },
    sr_headhunter: { t: "A headhunter calls about an opportunity", o: { listen: ["No harm in listening", "Nothing lost; now you know what you're worth"], decline: ["Politely say not right now", "No effort"], tell_lin: ["Tell Lin straight out that someone called", "Honest; you may be valued more, or overthought"] } },
    sr_standup: { t: "Morning meetings keep getting longer, and Lin asks what you think", o: { propose: ["Suggest a ten-minute stand-up", "You stick your neck out; people back you"], async: ["Suggest writing updates in the group chat instead", "A bit of effort; everyone's more relaxed"], endure: ["Say \"It's fine, I think\"", "Offends no one; the standing goes on"] } },
    ld_1on1: { t: "Someone on your team asks for a one-on-one and says they're worn out", o: { listen: ["Hear them out and help sort their workload", "Takes energy; they leave much lighter"], lighten: ["Take part of their work yourself", "The team breathes easier; the sprint slows"], later: ["Say this week's too busy, another time", "Easy; the team feels a bit flat"] } },
    ld_priority: { t: "Two requests land at once, and the team can only finish one", o: { pick: ["Decide yourself and explain to both sides", "Real pressure; Lin sees you owning it"], both: ["Take both and ask everyone to push", "A bit more progress; the team is worn out"], ask_lin: ["Ask Lin to decide", "May settle it fast, or you'll hear \"your call\""] } },
    ld_teambuild: { t: "The team outing is approved, and everyone's debating where to go", o: { dinner: ["Book a well-reviewed restaurant for a meal together", "Everyone's happy"], vote: ["Post a poll and let everyone choose", "Easy; people are pleased with the result"], own_pocket: ["Add a cake out of your own pocket (¥150)", "Costs a little; the team mood is great"] } },
    ld_conflict: { t: "Two people on your team are arguing in the chat over an API design", o: { decide: ["Hear both sides and decide", "Fast; one of them isn't convinced"], meet: ["Call a meeting so they can lay out their reasons", "Takes energy; in the end both agree"], wait: ["Leave it and let them argue it out", "Easy; the team feels tense"] } },
    ld_report: { t: "Lin wants a weekly progress report from your team", o: { write: ["Write it properly, risks included", "Some effort; Lin feels reassured"], template: ["Make a template for everyone to fill in", "Extra work at first, easier later"], brief: ["Send three lines and call it done", "Easy; Lin follows up several times"] } },
    ld_convert: { t: "Should the intern get a full-time offer? Lin wants your opinion", o: { support: ["Write up what he got done these months and recommend him", "Some effort; the team is encouraged"], honest: ["Write both the good and what to improve", "Fair; Lin thinks you judge people well"], skip: ["Put it off and dash something off on the last day", "Easy; someone on the team thinks you don't care"] } },
    ld_credit: { t: "At the launch celebration, Lin praises only you by name", o: { share: ["Jump in and say it was a team effort", "The whole team hears it"], thanks: ["Smile and say thanks", "Lin is pleased"], names: ["Go through what each person did", "Takes thought; your team remembers"] } }
  }
};
