/* All player-facing text (English). Same keys as text_zh.js; only values are translated.
 * {x} are placeholders. Chinese keys (focus, talents, disturbance types, expense names) are internal ids. */
const TEXT = {
  title: "One More Career",
  subtitle: "A workplace sim · Test build",
  intro: [
    "You step into the office elevator. Again.",
    "This time you're a junior developer at an internet company. Your desk is in the corner by the door, and your business card says nothing but your name and \"Software Engineer\".",
    "Each week you can only get to a handful of things: push the sprint forward, deal with odd jobs, work with people, lead a team, look after yourself. What you do — and what you let slide — is up to you.",
    "No scores, no stats. You'll only sense how far you've come from your weekly reports, how people treat you, and how you feel."
  ],
  talentIntro: "You, in a nutshell: ",
  talent: {
    "结果导向": ["Results-driven", "You keep your eyes on the outcome, so pushing the sprint takes less out of you. When something needs a clear goal, you tend to skip the detours."],
    "细节控": ["Detail-obsessed", "You get the details right, and reviewers trust your work. The cost: you're a little slower, and it wears you out."],
    "老好人": ["People-pleaser", "You like helping people, so relationships rarely go cold. The cost: saying no really gets to you."],
    "急性子": ["Impatient", "In sprint weeks you're in turbo mode and you jump on things right away. The cost: you wind yourself up, and rushing goes wrong more often."],
    "玻璃心": ["Thin-skinned", "You care a lot about what people think. Under stress you get distracted and nervous in front of others — but once someone believes in you, that bond grows faster than anyone's."],
    "拖延体质": ["Last-minute type", "You only catch fire right before a deadline (sprint weeks are your thing) and run half a step behind otherwise. Leaving things undone makes you anxious."],
    "直来直去": ["Straight talker", "You don't beat around the bush. Zhou and your peers like that — but you're no good at telling Lin what he wants to hear. Sometimes it earns trust, sometimes it annoys him."],
    "运气不错": ["Lucky", "Luck tends to be on your side: risky options work out more often, and some problems just go away on their own."]
  },
  talNote: {
    "结果导向": { unlock: "You went straight for what mattered.", fx: "You went straight for what mattered." },
    "细节控": { unlock: "You couldn't help going over the details one more time.", fx: "You couldn't help going over the details one more time." },
    "老好人": { unlock: "You went the extra mile and saw it through.", no: "Saying no kept nagging at you afterwards.", help: "You were glad to help, and they won't forget it." },
    "急性子": { unlock: "You dove right in and knocked it out.", fx: "You dove right in." },
    "玻璃心": { unlock: "You found the safe way to do it, and felt much better.", fx: "You kept wondering what people would think, and it got to you." },
    "拖延体质": { unlock: "You left it to the last night and did it in one go.", fx: "You left it to the last minute again, and the panic set in." },
    "直来直去": { unlock: "You just said it.", fx: "You just said it." },
    "运气不错": { unlock: "As luck would have it, this went smoother than expected.", fx: "As luck would have it, this went smoother than expected." }
  },
  start: "Start week 1",
  testNote: "This is a test build: everything you do is logged. When you finish, please send the log back.",

  week: "Week {w}",
  focus: {
    "冲刺周": ["Sprint week (release crunch)", "There's a release to hit: pushing the sprint goes further, and everyone's on edge."],
    "评审周": ["Review week", "Lots of review meetings: time spent with people this week makes a bigger impression."],
    "救火周": ["Firefighting week (production issues)", "Odd jobs everywhere. Leave them and they pile up into bigger trouble."],
    "平静周": ["Quiet week", "A rare calm week. Rest does you more good."]
  },
  levels: ["Junior developer", "Developer who owns features", "Team lead (trial)"],
  office: [
    "Your desk is in the corner by the door. Your business card says \"Software Engineer\".",
    "You've moved to a desk by the window. Your card now says \"Senior\", and you own features on your own.",
    "You have a small meeting table and a few teammates you picked yourself. Your card says \"Team Lead (trial)\"."
  ],
  stages: ["settling in", "finding your rhythm", "on the verge of a breakthrough"],
  stageHint: ["still learning the ropes", "your pace has steadied", "the next step feels close"],

  energy: "Energy", stress: "Stress", money: "Cash", skill: "Skill", collab: "Teamwork",
  energyT: ["running on empty", "worn out", "doing okay", "full of energy"],
  stressT: ["relaxed", "a bit tense", "wound up", "about to crack"],
  skillT: ["can fix small issues with someone guiding you", "can finish a small feature on your own", "can own a complete feature", "can lead others through complex features"],
  collabT: ["people don't really know you yet", "colleagues start pulling you into discussions", "people from other teams come to you too", "everyone's happy to work with you"],
  npc: { zhou: "Zhou", lin: "Lin", chen: "Chen Ran" },
  npcRole: { zhou: "Senior dev, your code reviewer", lin: "Tech lead, signs off on releases", chen: "Backend dev on another team" },
  npcRoleChen9: "Newly promoted head of the platform team, approves resources",
  relT: ["distant", "cool", "neutral", "approving", "trusting"],
  project: "Current sprint",
  projectNames: ["Order page redesign", "Coupon API", "Push notification rewrite", "Search suggestions", "Membership center", "Payment callback cleanup", "Data dashboard", "Canary release tool"],
  progT: ["just started", "past halfway", "almost shipped"],
  progBlocked: { zhou: "stuck in code review", lin: "stuck in release review", chen: "stuck waiting for resources" },
  launches: ["haven't shipped anything yet", "shipped once", "shipped twice", "shipped several times"],
  team: "Your team",
  moraleChip: ["Team morale is low", "Team morale is so-so", "The team is fired up"],
  moraleHelp: "Morale is how motivated your people are. You only see a rough read, never a number. When they're fired up, they help push your sprint every week; when it's so-so, they help half as much; when it's low, they don't help and trouble starts brewing (it shows up in your folder — ignore it and it lands on you). Morale slips a little each week. \"Lead the team\" on your computer (one-on-ones, splitting work, feedback) lifts it, and so does sorting out team trouble.",
  trialWeek: "Team lead trial, week {k}/4",
  moraleT: ["morale is low", "morale is so-so", "fired up"],

  block: {
    zhou: "Your sprint is parked at \"code review\". Who can unblock it: Zhou (right now he's \"{rel}\" toward you; he needs to be \"approving\"). What to do: spend time with Zhou, or handle his review comments.",
    lin: "Your sprint is parked at \"release review\". Who can unblock it: Lin (right now he's \"{rel}\" toward you; he needs to be \"approving\"). What to do: spend time with Lin, or deal with the release plan.",
    chen: "Your sprint is parked at \"resource request\". Who can unblock it: Chen Ran — he approves platform resources now, and he still remembers what happened in week 3. What to do: talk to Chen Ran (it may take more than one try; the better you work with everyone, the easier it gets)."
  },
  blockTitle: "Stuck",
  capHit: "You've pushed this sprint as far as it'll go this week. More pushing is just spinning your wheels — do something else.",
  capLeave: "A colleague is out, so the sprint can't move fast this week.",
  crisisAp: "Monday morning went to clearing the backlog of odd jobs, so you have a bit less free time this week.",
  brokeBanner: "Your wallet's almost empty. Anything that costs money is out of reach, and it's weighing on you.",

  obsTitle: "Performance watch (weeks {a}–{b})",
  obsIntro: "Lin went over the review results with you: the department has put you on its performance watch list. For the next 4 weeks they'll look at delivery, approval and how you're holding up.",
  obsGoals: ["Delivery: ship once during the watch, or clearly move the sprint forward", "Lin's approval", "Steady state: two weeks in a row full of energy and relaxed"],
  obsGoalsShort: ["Delivery", "Lin's approval", "Steady"],
  focusShort: { "冲刺周": "pushing the sprint goes further", "评审周": "talking to people leaves a bigger impression", "救火周": "lots of odd jobs — clear your to-dos", "平静周": "rest does you more good" },
  promo: {
    title: "Promoted",
    pay: "Monthly pay: {a} → {b} (+{p}%)",
    now: "Your new salary of {m} was paid out this week — no waiting for payday.",
    firstWeek: "First week in the new role: {lv} · pay {m}/month"
  },
  obsNeed3: "You need all three.", obsNeed2: "You talked to Lin: two out of three will do.",
  obsDone: "Done", obsNot: "Not yet",
  obsExits: "Ways out: talk to Lin (he can lower the bar); once Zhou approves of you, ask him to coach you — it takes the edge off; and if it still doesn't work out, you'll be moved to another team and start fresh.",

  act: {
    project: ["Push the sprint", "Code, integrate, hand off to QA"],
    event: ["Handle things", "Up to two at a time"],
    interact: ["Talk to someone", "Zhou / Lin / Chen Ran: see what's happened lately"],
    manage: ["Lead the team", "One-on-ones, splitting work, feedback"],
    personal: ["Take a break", "Rest a while, spend to unwind, see a doctor"]
  },
  noEvents: "Nothing on your plate right now",
  personal: {
    rest: ["Leave on time and get some proper rest", "Free"],
    restp: ["Treat yourself (a massage, a nice meal)", "Costs a bit, recovers more"],
    treat: ["Go see a doctor", "Costs a fair bit, fixes you right up"],
    housing: ["Move somewhere closer to work and nicer to live in", "A big one-off deposit; you'll recover better every week after"],
    noMoney: "Not enough cash"
  },
  worsenedTag: "Overdue now",
  carriedTag: "Missed last week",

  ev: {
    generic: ["QA filed a UI bug and says it must be fixed this week", "The PM suddenly wants a new tracking event", "Someone from the next team over asks what an API field means", "Users say a page is loading slowly", "You need to write the tech doc for last week's feature", "A new hire asks in the group chat how to set up the dev environment", "Ops wants some data — by end of day", "The pipeline's red again and nobody's claimed it"],
    opp: ["The tech talk series needs a speaker", "You're invited to sit in on an architecture review", "There's a small cross-team request — do it well and people will notice", "Lin is looking for someone to put together the team's coding standards"],
    team: "Someone on your team is complaining that the work isn't split fairly, and it's festering",
    lucky: "(luckily)",
    review: { zhou: "Zhou left a long list of review comments on your code", lin: "Lin wants you to write up a release plan" },
    chain: "Chen Ran's API optimization is almost done, but he's on leave this week. Lin asks in the group chat: \"Who's on this one?\"",
    expense: "{name} — that'll cost you",
    expName: { "电脑坏了": "Your computer at home died", "看病/牙科": "Your tooth is killing you — time for the dentist", "房租上涨补差": "Your landlord wants to raise the rent", "手机屏幕碎了": "You cracked your phone screen", "朋友婚礼随礼": "A good friend is getting married — wedding gift time" },
    disturb: {
      "跨组救火": "Lin: \"The team next door is on fire in production. Can you go help them out?\"",
      "需求突变": "The PM changed the requirements. Part of what you've written has to be torn down and redone.",
      "关键同事请假": "{who} is suddenly out for a week, and someone needs to pick up his work.",
      "线上故障": "A production alert goes off in the middle of the night, and {who} @'s you in the group chat."
    }
  },
  daily: {
    ui_bug: { t: "QA filed a UI bug and says it must be fixed this week", o: { fix: ["Fix it right away, and fix it properly", "Takes energy"], defer: ["Explain to QA and schedule it for next sprint", "Easy, but the nagging gets to you"], sweep: ["Hunt down every bug like it while you're at it", "Takes more energy, but you'll sleep better"] } },
    tracking: { t: "The PM suddenly wants a new tracking event", o: { add: ["Just add it — and get on the PM's good side", "Interrupts your sprint"], spec: ["Ask the PM to write up the requirement first", "Less work, but lots of back-and-forth"], push: ["Tell them straight: \"Nobody's going to look at this data\"", "Honest — Lin may think you're not a team player"] } },
    api_q: { t: "Someone from the next team over asks what an API field means", o: { explain: ["Explain it on the spot", "Takes some energy; they'll remember you for it"], link: ["Reply \"It's in the docs\" with a link", "Easy, but comes off a bit cold"], trace: ["Help them untangle their whole call chain", "Takes a lot of energy; you'll get a lot closer"] } },
    slow: { t: "Users say a page is loading slowly", o: { profile: ["Do a proper performance investigation", "Takes energy, you'll learn something"], cache: ["Slap a cache on it for now", "Easy, but it may not hold"], refactor: ["Refactor the whole thing while you're in there", "Rushing in, but the sprint moves forward"] } },
    doc: { t: "You need to write the tech doc for last week's feature", o: { write: ["Write it properly", "Takes energy; feels good once it's done"], later: ["Leave it for now, get to it when you can", "It'll keep nagging at you"], overnight: ["Leave it to the last night and write it in one go", "Exhausting and risky, but you'll get it done"] } },
    newbie: { t: "A new hire asks in the group chat how to set up the dev environment", o: { pair: ["Hop on a call and walk them through it", "Takes some energy; Lin notices"], doclink: ["Toss them a doc", "Easy, but they'll probably ask again"], record: ["Record a detailed setup guide while you're at it", "Takes energy, saves time later"] } },
    ops_data: { t: "Ops wants some data — by end of day", o: { sql: ["Just write them a query", "Quick, but they'll be back"], tool: ["Build them a self-serve query page", "Takes energy, interrupts the sprint"], tomorrow: ["Tell them you'll have it tomorrow", "No effort, but they're not thrilled"], mvp: ["Ask what they need it for first, then build the smallest thing that works", "Right on target, no rework"] } },
    pipeline: { t: "The pipeline's red again and nobody's claimed it", o: { fix: ["Find the cause and fix it", "Takes energy"], ping: ["Shout in the group chat to find whose commit it was", "Easy, but nobody may answer"], callout: ["Name the person who broke it and tell them to fix it", "Blunt — someone won't be happy"], lucky_find: ["Go with your gut and check the upstream config first", "A gamble — you might find it right away"] } },
    meeting: { t: "You got pulled into a meeting that has little to do with you", o: { go: ["Go and listen, and show your face", "Eats up time"], skip: ["Reply \"I'll skip this one and read the notes\"", "Peaceful, but a bit aloof"], notes: ["Just read the notes and ask if something comes up", "Middle ground"], ask_first: ["Quietly ask about the agenda first, then decide how to take part", "Safe"] } },
    big_cr: { t: "A colleague sends you a huge code review", o: { deep: ["Review it carefully, section by section", "Takes energy"], lgtm: ["Skim it and hit approve", "Easy, but you may miss things"], line: ["Review it line by line and write up suggestions", "Very tiring; Zhou notices"] } },
    estimate: { t: "Lin asks how long the next feature will take", o: { pad: ["Give a conservative estimate", "Less pressure, but Lin thinks you play it too safe"], tight: ["Give the optimistic estimate", "Lin likes it, but you'll have to hustle"], blunt: ["Say it straight: \"With the people we have, it can't be done\"", "A gamble: it may earn his trust, or annoy him"] } },
    fair: { t: "A teammate complains the work isn't split fairly", o: { listen: ["Hear them out and help them find a way", "Takes some energy"], rebalance: ["Propose redividing the work", "A lot of effort, and it touches other people's work"], steady: ["Say \"Let's leave it for now and adjust next sprint\"", "Easy, but they may not be satisfied"], mediate: ["Get both sides to sit down and talk it out", "Very tiring, but the team gets along better"] } },
    talk: { t: "The tech talk series needs a speaker", o: { speak: ["Sign up to give the talk", "Nerve-racking, but great exposure"], prep: ["Just help prepare the materials", "Safe, little exposure"], decline: ["Sit this one out", "No pressure, no payoff"], rehearse: ["Sign up, but ask Zhou to do a dry run with you first", "Takes time, but you'll feel ready"] } },
    arch: { t: "You're invited to sit in on an architecture review", o: { speak: ["Go, and speak up in the meeting", "Nervous, but people will remember you"], listen: ["Go, but just listen", "Safe, and you'll learn something"], sharp: ["Go, and ask a pointed question", "A gamble"] } },
    cross: { t: "There's a small cross-team request — do it well and people will notice", o: { take: ["Take it on and do it well", "Takes energy, slows your own sprint"], advise: ["Just give some advice, don't take it", "Easy"], fast: ["Knock it out in half a day", "A rush, but very satisfying"] } },
    norms: { t: "Lin is looking for someone to put together the team's coding standards", o: { lead: ["Volunteer for it", "Takes energy; Lin will remember"], opine: ["Offer a few suggestions", "Easy, makes a so-so impression"], full: ["Put together a really thorough version", "Very tiring; Lin and Zhou will both be pleased"] } },
    mentor: { t: "Zhou offers to walk you through his design thinking", o: { deep: ["Ask for a full one-on-one", "Takes energy, you'll learn a lot"], quick: ["Just ask about a few key points", "Easy, you'll learn a little"], ask_all: ["Come with specific questions and goals", "Efficient; you both get something out of it"] } },
    hack: { t: "The company hackathon is looking for people", o: { join: ["Sign up", "Tiring, no telling how it'll go"], watch: ["Watch from the sidelines", "Easy"], lucky_team: ["Get pulled into a team of really nice people", "Lucky — easy and fun"] } }
  },
  unlockTag: "〔{t}〕",
  choiceTitle: "Handle things",
  autoHandle: "(handled as usual)",
  confirm: "Do it",
  choice: {
    chain: { help: "Say it's Chen Ran's work — you're just wrapping it up for him", steal: "Say you're on it (and take the credit for now)", silent: "Stay quiet" },
    disturb: {
      "跨组救火": { take: "Go help (takes a bit more of your week and wears you out; Lin will remember)", pass: "Politely decline and focus on your sprint (Lin will be a little disappointed)" },
      "需求突变": { take: "Accept it and redo the work (the sprint slips back, but you'll learn)", pass: "Push back hard (more stress, and Lin's not happy)" },
      "关键同事请假": { take: "Take over his work (takes a bit more of your week, tiring; he'll remember)", pass: "Don't take it (your sprint slows this week and stress goes up)" },
      "线上故障": { take: "Get up and deal with it (takes a bit more of your week, tiring)", pass: "Wait until morning (hurts the sprint, more stress)" }
    },
    expense: { pay: "Pay to sort it out", skip: "Make do for now (it bugs you and wears you out)", cant: "Not enough cash — you'll have to make do" },
    rent: { accept: "Accept the raise as is (+{a}/week)", haggle: "Haggle with the landlord for less (+{b}/week, takes some energy)" },
    late: "It's already overdue — all you can do is clean up"
  },

  fb: {
    project: "{p} moved forward.",
    projectNone: "The sprint didn't move.",
    launch: "\"{p}\" shipped!",
    event: "Handled: {list}.",
    eventOne: "Handled \"{e}\".",
    chain: {
      help: "You replied in the group chat: it's Chen Ran's API optimization, you're just wrapping it up for him. Lin acknowledged it.",
      steal: "You wrote in the group chat: \"I'm on it this week.\" Lin replied: \"Okay, keep an eye on it.\" Chen Ran is still on leave and didn't see it.",
      silent: "You watched Lin ask \"Who's on this one?\" and didn't answer. The question just hung there."
    },
    worsenHandle: "\"{e}\" sat too long and turned into a mess, so you spent the time cleaning it up.",
    reviewHandle: "Handled \"{e}\": you made the changes, and {n} noticed.",
    expensePay: "Handled \"{e}\": you paid up.",
    rentAccept: "You told the landlord fine, raise it. From next week you pay {m} more per week, folded into living costs.",
    rentHaggle: "You haggled with the landlord for ages and got the raise down: {m} more per week, folded into living costs. You're a bit worn out.",
    expenseSkip: "Handled \"{e}\": you're making do for now and didn't spend anything.",
    disturbTake: "Handled \"{e}\": you took it on.",
    disturbPass: "Handled \"{e}\": you passed this time.",
    interact: "You had a chat with {n}.",
    manage: "You did one-on-ones and split up the work.",
    rest: "You got some proper rest.",
    restp: "You treated yourself.",
    treat: "You went to the doctor.",
    housing: "You moved into your new place.",
    chenTry: "You talked to Chen Ran. He's still a bit cold.",
    dailyPick: "Handled \"{t}\": {o}.",
    riskGood: "It went better than expected.",
    riskBad: "It didn't go smoothly — something went wrong.",
    chenFixed: "You and Chen Ran cleared the air. He was quiet for a moment: \"Fine. I'll approve your resources.\""
  },

  report: "Week {w} · Weekly report",
  repActs: "This week you: {list}.",
  repNoAct: "You didn't do anything this week.",
  actName: { project: "pushed the sprint", event: "handled things", interact: "talked to people", manage: "led the team", rest: "rested", housing: "moved", treat: "saw a doctor" },
  times: ["", "", " twice", " three times", " four times", " five times"],
  repProg: "{p}: {a} → {b}.",
  repRel: "{n} toward you: {a} → {b}.",
  repE: "Energy: {a} → {b}.", repS: "Stress: {a} → {b}.", repM: "Cash: {a} → {b}.",
  repSkill: "You realize you {b} now.", repCollab: "You can feel it: {b}.",
  repStage: "You've reached a new phase — {s}: {h}.",
  repNext: "Keep an eye on next week:",
  notes: {
    sick: "You got sick.",
    recovered: "You're feeling better.",
    ot_after: "Last week's overtime comes due this week.",
    housing: "You moved into a new place close to work. You finally sleep well at night.",
    launch: "\"{p}\" shipped.",
    worsenS: "\"{e}\" sat untouched, and it's eating at you.",
    worsenRel: "\"{e}\" sat untouched, and {n} isn't happy about it.",
    worsenProg: "\"{e}\" sat untouched and slowed the sprint down.",
    worsenDD: "You ignored \"{e}\", and {n} took note.",
    crisis: "Everything you let pile up last week showed up at once. You'll need some time to sort through it.",
    decay: "You haven't talked to {n} in a while, and things have cooled a little.",
    team_trouble: "Team morale is too low, and trouble is starting to brew.",
    payday: "Payday.",
    chain_expired: "Back in week 3, Lin asked who was on the API optimization. Two weeks have passed and you never said anything.",
    luck_save: "You never got to \"{e}\", but it happened to sort itself out.",
    dp_reached: "Your savings hit the down payment. The progress bar in your banking app is full.",
    rent_reset: "You moved, and the new landlord isn't raising your rent. Starting next week, you no longer pay the extra.",
    rent_default: "The landlord wanted to raise the rent and you didn't reply this week, so he went ahead at full price: from next week you pay {m} more per week, folded into living costs.",
    exp_default: "You didn't get to \"{e}\" this week, so you're making do — it bugs you and wears you out.",
    team_left: "Nobody picked up that team issue, and in the end it landed on you.",
    luck_save_expense: "You didn't deal with \"{e}\" this week, and nobody chased it, so it's on hold for now.",
    chen_w6: {
      help: "Three weeks ago, you told the group chat the API optimization was Chen Ran's work and you were just wrapping it up. He's back this week and came to find you: \"Thanks for that. I heard.\"",
      steal: "Three weeks ago, you spoke up in the group chat and said you were on the API optimization. Chen Ran is back this week. He passed you in the hallway, glanced at you, and said nothing — but he clearly knows."
    },
    chen_promoted: {
      help: "Chen Ran was promoted to head of the platform team; every resource request goes through him now. He remembers week 3, when you told everyone the API optimization was his work.",
      steal: "Chen Ran was promoted to head of the platform team; every resource request goes through him now. In week 3, you took over the API optimization in the group chat — he hasn't forgotten.",
      fixed: "Chen Ran was promoted to head of the platform team; every resource request goes through him now. You two have long since cleared the air about week 3.",
      none: "Chen Ran was promoted to head of the platform team; every resource request goes through him now. In week 3, when Lin asked who was on the API optimization, you said nothing. He doesn't seem to bring it up."
    },
    chen_bonus: "In week 3, you spoke up for Chen Ran in the group chat. Now he's letting you use a ready-made component from the platform team, and your sprint just got a lot faster.",
    chen_block: "Chen Ran is sitting on your resource request. In week 3, you said you were the one on the API optimization — he remembers.",
    chen_fixed: "You and Chen Ran finally cleared the air about the API optimization in week 3.",
    obs_start: "Lin went over the review results with you: the department has put you on its performance watch list. For the next 4 weeks they'll look at delivery, approval and how you're holding up.",
    obs_lowered: "You talked to Lin: the bar for the watch period has been lowered.",
    obs_mentor: "Zhou pulled you aside and showed you a few tricks. You feel less panicked.",
    obs_success: "You're off the watch list. Lin said: \"This past month, I've seen what you can do.\"",
    obs_fail: "You didn't make it through the watch period. You've been moved to another team; the sprint starts over, and you'll have to rebuild your relationships.",
    promote1: "You passed your promotion review: you're now a \"developer who owns features\".",
    promote2: "Lin called you in: \"Starting next month, try leading a few people.\" Your four-week team lead trial begins.",
    eval_miss: "You didn't pass this promotion review. Lin said {list}.",
    missing: { proj: "you don't have a launch to show yet", recog: "you need more of the key people to vouch for you", recogWho: "{n} needs to think a bit more highly of you", recogWhos: "{list} need to think a bit more highly of you", recogLin: "he wants to see a bit more from you himself", recogLinAndOthers: "he wants to see a bit more from you himself, and {list} need to think more highly of you too", P: "your technical skills need to be more solid", C: "you're not working closely enough with people", S: "you're wound too tight" }
  },
  milestone: "Milestones",
  ms: {
    first_launch: "First launch: you can now ship a feature on your own.",
    recog1: "The first time someone spoke up for you in a meeting.",
    recog2: "Two key people believe in you.",
    promote1: "Your first promotion.",
    promote2: "Leading people for the first time.",
    obs_success: "Out of the rut: you went through a performance watch and came out the other side.",
    chen_fixed: "Made peace: you and Chen Ran cleared the air.",
    housing: "Found a decent place to live.",
    dp: "Saved up a down payment."
  },
  nextWeek: "On to next week",
  toEnding: "This chapter of your career comes to a close",
  hints: {
    block: "Your sprint is stuck — {n} is the one who can unblock it.",
    sick: "You're still sick.",
    tired: "You're worn out. Next week, make resting on the cushion on your desk a priority.",
    exhausted: "You're running on empty. Push any harder and something will break — rest first next week.",
    stressed: "Too much stress. Keep this up and you might get sick.",
    pile: "A few things you missed last week are still waiting for you.",
    broke: "Money's tight.",
    morale: "Team morale is slipping. Try \"Lead the team\" on your computer."
  },

  ending: "Wrap-up",
  endReason: {
    trial_done: "Your four-week trial is over. Lin called you into the meeting room and said just one thing: \"This team is yours now.\"",
    not_promoted_16: "It's week 16. This chapter of your career stops here, for now.",
    window_end: "This stretch of time has come to an end."
  },
  endWhere: "You made it to: {lv}.",
  endLaunch: "Along the way, you {l}.",
  endPeople: "Zhou is \"{z}\" toward you, Lin is \"{l}\", Chen Ran is \"{c}\".",
  endChen: {
    help: "In week 3, you spoke up for Chen Ran in the group chat. He never forgot.",
    steal: "In week 3, you jumped in and took over the API optimization in the group chat. He didn't forget.",
    fixed: "There was a knot between you and Chen Ran over the API optimization in week 3. You talked it through in the end.",
    none: "In week 3, when Lin asked who was on the API optimization, you said nothing."
  },
  endObs: { success: "You went through a performance watch and came out of it.", fail: "You went through a performance watch, got moved to another team, and found your feet again.", none: "" },
  endSick: "You got sick along the way.",
  endHousing: "You found yourself a decent place to live.",
  endTeam: "In the end, your team was {m}.",
  endDp: "You saved up a down payment. The test build doesn't have buying a home yet — but you put that money together yourself, week by week.",
  endThanks: "Thanks for playing this far. Please answer the short questions below (about two minutes), then tap \"Send feedback to the developer\".",
  exportHint: "When you're done, please fill in the survey, then tap \"Send feedback to the developer\". If sending doesn't work, download or copy the log instead.",
  exportDownload: "Download log file",
  exportDownloadSub: "Recommended. Just send us this file.",
  exportCopy: "Copy log text (backup)",
  exportCopySub: "Only if downloading doesn't work. Pasting into chat may cut it off.",
  copied: "Copied to clipboard. To send it in a chat, use \"Download log file\" instead so it doesn't get cut off.",
  copyFail: "Couldn't copy automatically. Use \"Download log file\" instead, or long-press the text below to select and copy it (pasting into chat may cut it off).",
  survey: {
    title: "A few questions now that you've played",
    intro: "There are no right answers — just go with how it felt. When you're done, tap \"Send feedback to the developer\"; the survey goes out together with the log.",
    textHint: "Write as much or as little as you like — a sentence or two is fine.",
    done: "Survey saved. It'll be exported with the log.",
    progress: "{n}/{t} answered. You can export now, but it's better to finish first.",
    incomplete: "The survey isn't finished, but the log was exported. If you have time, finish it and export again.",
    q: [
      { id: "q1", type: "scale", text: "In this run, how many weeks did you hesitate over where to spend your time?", opts: ["Almost none", "A few weeks", "About half", "Most weeks", "Almost every week"] },
      { id: "q2", type: "scale", text: "Did you ever feel \"no need to think, just tap this\"?", opts: ["Never", "Occasionally", "About half the time", "Often", "All the time"] },
      { id: "q3", type: "scale", text: "There are no scores in this game. Without numbers, could you feel that you'd changed or grown since the start?", opts: ["Not at all", "A little", "Somewhat", "Fairly clearly", "Very clearly"] },
      { id: "q4", type: "scale", text: "While playing, how much did you want to see actual scores or points?", opts: ["Not at all", "Not really", "Don't care", "Somewhat", "Very much"] },
      { id: "q5", type: "scale", text: "Did anything make you feel \"this person remembers what I did before\"?", opts: ["Not at all", "Vaguely", "Somewhat", "Fairly clearly", "Very strongly"] },
      { id: "q6", type: "scale", text: "If you hit a \"performance watch\" period, which feeling was closest?", opts: ["I wanted to quit right there", "I felt like giving up", "Uncomfortable, but I kept going", "Stressed, but I wanted to turn it around", "It didn't bother me"] },
      { id: "q7", type: "scale", text: "During that time, did you know what to do? (If you didn't hit it, answer for your lowest or most stuck moment.)", opts: ["No idea at all", "Not really", "Some sense of direction", "Fairly clear", "Very clear"] },
      { id: "q8", type: "scale", text: "After finishing, do you want to play again — or keep playing a fuller version later?", opts: ["Not at all", "Not really", "Maybe", "Fairly keen", "Very keen"] },
      { id: "q9", type: "scale", text: "At the start there's a line, \"You, in a nutshell: ...\". Did it affect your choices later?", opts: ["Didn't notice it", "Noticed, no effect", "A little", "Quite a bit", "Clearly shaped my choices"] },
      { id: "q10", type: "scale", text: "When money was tight or a sudden expense came up, how did it feel?", opts: ["Annoying, wanted to skip", "A bit annoying", "Fine", "Kind of interesting", "Interesting — I weighed it carefully"] },
      { id: "q11", type: "scale", text: "Were there weeks when things suddenly piled up and wrecked your plans?", opts: ["Never", "Once", "A few times", "Often", "Very memorably"] },
      { id: "q12", type: "text", text: "Think back without scrolling up: in what ways were you better at the end than at the start? How could you tell? (People's attitudes, what you could do, lines in the reports, etc.)" },
      { id: "q13", type: "text", text: "Which characters do you remember? Roughly how did they feel about you? Did anything from early on come back later?" },
      { id: "q14", type: "text", text: "If you went through a \"performance watch\", what were you thinking? Was there a moment you wanted to quit? What got you out (or didn't)?" },
      { id: "q15", type: "text", text: "Any words you didn't understand, things that didn't feel like a real workplace, or anything that made you uncomfortable? Anything else, too." },
      { id: "q16", type: "scale", text: "The game takes place at your desk: the computer, phone, folder, calendar, coffee cup (to talk to people) and cushion (to rest) are all tappable. Could you tell where to tap?", opts: ["Couldn't find anything", "Not easily", "So-so", "Fairly easily", "Very easily"] },
      { id: "q17", type: "scale", text: "Did the office scene feel alive — did it pull you in?", opts: ["Not at all", "A little", "So-so", "Fairly", "Very much"] },
      { id: "q18", type: "text", text: "Did rent raises and living costs make you feel your money was really shrinking? Which moment hit hardest? (Skip if you didn't run into them.)" },
      { id: "q19", type: "text", text: "Was anything in the interface annoying, hard to find, or hard to read?" },
      { id: "q20", type: "text", text: "Later on, when you had money, was there anything to spend it on? Down payment goal, weekend outings, the phone shop — which felt worth it, and which did you never want?" }
    ]
  },
  restart: "Play again", restartConfirm: "Give up this run and start over?",
  menu: "Menu", menuExport: "Export log (anytime)", close: "Close",

  pickIntro: "Tick what you want to handle this time — up to {n}, or just 1. Some are ticked by default; change them if you like. Anything left unticked waits.",
  pickDefault: "Default",
  pickCount: "{k} / {n} selected",
  tagChain: "Chen Ran is waiting on you", tagReview: "Review", tagDeadline: "Deadline", tagOppWeek: "Opportunity · this week only", tagRoutine: "Routine",
  tagExpense: "Living cost {m}",
  tagRent: "Rent raise",
  expDefault: "If you skip it this week: counts as \"make do\" (more tired, more annoyed)",
  rentDefault: "If you skip it this week: the landlord raises it at full price (+{m}/week)",
  moneyNow: "Savings",
  toWeekend: "Head home for the weekend",
  weekend: {
    intro: "Work's done. How will you spend the weekend? Just pick one — it doesn't cost any actions.",
    opts: {
      rest: ["Rest at home", "Sleep in, plan nothing"],
      social: ["See friends or family", "Go out for a meal and a chat"],
      learn: ["Learn something", "Read some tech articles, or build a little something of your own"],
      cook: ["Tidy up and cook", "Clean the place up and make a meal — cheaper than takeout"],
      feast: ["Go out for a really good meal", "Find a nicer restaurant and order whatever you want"],
      trip: ["Get out of town", "Go somewhere nearby for two days, no work chat"]
    },
    outTitle: "Go out",
    outIntro: "Where your money goes is up to you. None of this is required.",
    outBack: "Not this time",
    outLocked: "After a promotion you'll feel like going farther",
    result: {
      rest: "You lay around at home for two days. Monday morning, you woke up feeling a little looser.",
      social: "You had dinner with friends and talked until late. The work stuff felt a little farther away.",
      learn: "You spent half a day on an article you'd been meaning to read, and tried out one of its tricks.",
      cook: "You cleaned the whole place and made a simple meal. Clean flat, slightly better mood."
    },
    resultN: {
      feast: [
        "You finally went to that place you'd been eyeing and ordered all your favorites. The bill stung a little, but you walked out warm all over.",
        "You sat by the window and had a proper dinner on your own, phone face down. By the end, this week didn't seem so big.",
        "You rounded up a few friends and said dinner's on you. Everyone left happy — you too."
      ],
      trip: [
        "An hour on the train took you to a little town you'd only ever seen on a map. At dusk you sat by the river and thought about nothing.",
        "You booked a guesthouse out of town, slept in, and climbed a small hill in the afternoon. On the way back, not a single work message.",
        "You grabbed a bag and just went. The photos weren't great, but back in your rented room, Monday didn't seem so bad."
      ]
    },
    spent: " You spent {m}."
  },
  shop: {
    tab: "Shop",
    intro: "A little browsing after work. Buying things costs no actions; it's one-off and the effect builds over time.",
    owned: "Owned",
    noMoney: "Can't afford",
    locked: "You'll want this after a promotion",
    buy: "Buy",
    flash: "Bought: {n}",
    items: {
      kbd: ["Mechanical keyboard", "Feels great; pushing the sprint is less tiring."],
      lamp: ["Desk lamp", "Easier on the eyes at night; you recover a bit better every week."],
      phones: ["Noise-cancelling headphones", "Put them on when it's loud; a bit less stress every week."],
      bed: ["A better mattress", "Sound sleep: a bit more energy and less stress every week."]
    }
  },
  dp: {
    title: "Down payment goal",
    sub: "Once your savings reach this number, you've saved the down payment. No need to set money aside and nothing is deducted — spend elsewhere and the bar goes back down.",
    reached: "Down payment saved (week {w})",
    goalLine: "{a} / {b}"
  },
  joy: {
    soy: "When you got to your desk this morning, there was a still-warm soy milk waiting, with a sticky note under it: \"Got an extra.\" Zhou's handwriting.",
    tester_thanks: "QA replied in the group chat about the little bug you fixed: \"That was quick. Thanks.\"",
    newbie_thanks: "The new hire came by to thank you for your setup guide: \"Followed it, done in ten minutes.\"",
    milktea: "Friday afternoon someone ordered bubble tea for the team, and yours was exactly the flavor you always get.",
    lin_stable: "In the weekly meeting, Lin mentioned in passing: \"This release went out really smoothly.\" He didn't name names, but you know he meant your part.",
    chen_reuse: "Chen Ran stopped by your desk: \"That API last time — I borrowed your approach.\"",
    canteen: "The canteen had your favorite dish today, and the line was short.",
    sunset: "It was still light when you left work. Outside, the breeze was just right.",
    pothos: "Someone watered the pothos by your window, and its leaves are standing up again.",
    metro_seat: "You actually got a seat on the subway and finished the last few pages of your book.",
    old_code: "You came across code you wrote last month and spotted a few places you'd write more clearly now.",
    idea_adopted: "A small suggestion you made in a meeting got adopted, and the PM put your initials in the doc."
  },
  story: {
    zhou_rollback: "Zhou told you about his first solo launch, back when he started: he got a config wrong and was dragged out of bed at midnight to roll it back. \"After that I got into the habit of reading through a checklist before every launch.\" He smiled. \"Want a copy?\"",
    zhou_lunch: "You went to the canteen with Zhou at lunch. He asked how things were going, listened, and only said: \"Slow is fine. Just don't carry it all on your own.\"",
    lin_schedule: "Lin had you sit in on a small planning meeting, without speaking. Afterwards he asked: \"That order we put things in — did you see why?\" You talked for a bit, and for the first time you realized planning isn't just about workload.",
    chen_help: "Chen Ran said: \"You covered for me that time. I haven't forgotten.\" Then he pointed out an edge case you'd missed in one of your review comments.",
    chen_steal: "Chen Ran didn't say much, and kept it to work. As he left he said, \"It's fine. It's all in the past.\" His tone was flat.",
    chen_none: "Chen Ran chatted politely about recent requests and didn't say much else.",
    help_record: "You were stuck on a problem and mentioned it while chatting with Zhou. \"I've run into that before,\" he said, and forwarded you some old debugging notes."
  },
  obsFore: {
    w3_end: "Department notice: next month every team will do a delivery review, and everyone will get a one-on-one.",
    w4_start: "Lin stopped you in the hallway: \"Let's find time to chat next week. Just the routine review — don't worry.\"",
    w4_end: "Your one-on-one with Lin is set for next Monday.",
    w5_report: "From this week you're in a performance watch period (weeks 5–8). It's a standard step after the department review. They'll look at three things: delivery, Lin's approval, and whether you're holding steady.",
    w5_pile: "You've still got a few things you never got to. Better sort them out over the next few weeks."
  },
  energyLife: {
    ok: ["The pace was steady this week. You even had time for a show after work."],
    low: ["You had to redo one change twice this week, and spent part of the afternoon staring blankly at the screen.", "Someone said your name in a meeting and it took you a beat to react.", "On the way home you couldn't remember what you had for lunch."],
    zero: ["You fixed the same little mistake three times.", "Your alarm went off twice before you got up, and your head was still foggy when you got to the office.", "You realized you'd barely said a word all day."]
  },
  energyCare: ["Zhou glanced at you and slid your water cup closer: \"Take a break.\"", "You fell asleep on your desk at lunch. When you woke up, someone had left a packet of biscuits next to you."],
  leftSoft: "You didn't get to \"{e}\" this week, and it quietly fizzled out.",
  leftSoftWho: "You didn't get to \"{e}\" this week, and it quietly fizzled out. With {n}, it just slid by.",
  leftDl: "\"{e}\" blew past its deadline. Nobody brought it up again, but it was noted.",
  leftDlWho: "\"{e}\" blew past its deadline. {n} didn't bring it up again, but you could tell it was noted.",
  moneyFlow: { shop: "shopping −{m}", line: "Savings: {a} → {b} ({list}).", pay: "pay {m}", living: "living costs −{m}", rent: "rent raise −{m}", restp: "treating yourself −{m}", housing: "moving −{m}", treat: "doctor −{m}", expense: "expenses −{m}", transfer: "team transfer costs −{m}", shortfall: "scraped through a {m} shortfall", promo_pay: "new salary paid in promotion week {m}", fxOut: "other spending −{m}", fxIn: "other income +{m}", launch_bonus: "launch bonus +{m}" }
};
export default TEXT;
