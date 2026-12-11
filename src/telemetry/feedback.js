/* 反馈发送：把问卷摘要 + 日志 JSON 经 Web3Forms 发给开发者。页面和仓库里都不写收件邮箱；
 * Access Key 在 index.html 的 WEB3FORMS_KEY（Web3Forms 的 key 本来就设计成可以放在前端）。
 * ?mocksend=ok|fail 只模拟结果，不真发。 */
import { VERSION, VERSION_SHORT } from "../version.js?v=0.10.0";
import T from "../content/text_zh.js?v=0.10.0";
import { fmt, esc, btn, p } from "../ui/util.js?v=0.10.0";

/** ctx: { G (getter), T (getter, 当前语言包), lang(), Q, exportText(), uiLog(), save(), render(), flash(msg) }
 * 邮件标题和摘要固定用中文（收件筛选按标题），界面按当前语言。 */
export function createFeedback(ctx) {
  function L(zh, en) { return ctx.lang && ctx.lang() === "en" ? en : zh; }
  var WEB3_URL = "https://api.web3forms.com/submit";
  var WEB3_PLACEHOLDER = "PASTE_KEY_HERE";
  var WEB3_MAX = 90 * 1024;
  function feedbackKey() {
    var k = (typeof window.WEB3FORMS_KEY === "string") ? window.WEB3FORMS_KEY : "";
    return String(k).trim();
  }
  function keyConfigured() { var k = feedbackKey(); return !!(k && k !== WEB3_PLACEHOLDER); }
  // 0.10.0：有 ?t=名字 时，标题里写「名字·种子N」；没有就照旧「种子N」
  function testerId() { var m = ctx.G.log.meta || {}; return m.tester ? m.tester + "·种子" + m.seed : ("种子" + m.seed); }
  function endingKey() { return (ctx.G.sim && ctx.G.sim.ended) || (ctx.G.log.end && ctx.G.log.end.ended) || "未结束"; }
  function endingLabel() { var e = endingKey(); return (T.endReason && T.endReason[e]) || String(e); }
  function weeksReached() { return (ctx.G.log.weeks && ctx.G.log.weeks.length) || (ctx.G.sim ? ctx.G.sim.w : 0); }
  var NOTE_MAX = 300;   // 0.9.3：中途发送时的留言框，最多 300 字
  function curNote() { return ctx.G.sendWithNote ? String(ctx.G.noteDraft || "").trim().slice(0, NOTE_MAX) : ""; }
  function feedbackSummary() {
    var lines = ["再上一次班 测试反馈", "版本：" + VERSION, "测试者：" + testerId(), "种子：" + (ctx.G.log.meta && ctx.G.log.meta.seed), "结局：" + endingLabel() + "（" + endingKey() + "）", "进行周数：" + weeksReached(), "", "问卷："];
    var sv = ctx.G.log.survey || {}, i, m0 = ctx.G.log.meta || {};
    lines.splice(6, 0, "语言：" + (ctx.lang ? ctx.lang() : "zh") + "　开局：" + JSON.stringify({ major: m0.major, company: m0.company, mbti: m0.mbti, fails: m0.resume_fails }));
    if (curNote()) lines.splice(7, 0, "玩家留言：" + curNote());
    // 0.10.0：结局页短问卷 + 月报快评
    var qf = sv.quick_fun, qc = sv.quick_change, qa = sv.quick_again, AG = { "1": "想", "2": "说不好", "3": "不想了" };
    if (qf || qc || qa) lines.push("短问卷：好玩 " + (qf || "（未填）") + "/5　还想再玩：" + (AG[qa] || "（未填）") + "　最想改：" + (qc && String(qc).trim() ? String(qc).trim() : "（未填）"));
    (ctx.G.log.month_ratings || []).forEach(function (r) { lines.push("月报快评 第" + r.m + "月：" + (r.score ? r.score + "/5" : "—") + (r.note ? "　" + r.note : "")); });
    ((ctx.T.survey && ctx.T.survey.q) || []).forEach(function (q) { var v = sv[q.id]; lines.push(q.id + "：" + (v != null && String(v).trim() !== "" ? String(v) : "（未填）")); });
    return lines.join("\n");
  }
  function trimLogForMail(log) {
    var o = JSON.parse(JSON.stringify(log)), u = o.ui || {}, taps = u.taps || [];
    if (taps.length) {
      var counts = {};
      taps.forEach(function (x) { var k = x.obj || "?"; counts[k] = (counts[k] || 0) + 1; });
      u.taps_n = taps.length;
      u.taps_by_obj = counts;
      delete u.taps;
      o.ui = u;
    }
    (o.weeks || []).forEach(function (w) {
      delete w.visible_start;
      delete w.visible_end;
      (w.actions || []).forEach(function (a) { delete a.feedback; delete a.offered_list; });
    });
    o._trimmed = "已去掉 ui.taps 明细、visible_* 快照、行动反馈原文；保留 first_tap / mode_ms / 问卷 / 每周 hidden 与选择。完整日志请看本机导出。";
    return o;
  }
  function buildMailPayload() {
    var full = JSON.parse(ctx.exportText()), packed = JSON.stringify(full), trimmed = false;
    function bodyOf(logObj, flag) {
      return {
        access_key: feedbackKey(),
        subject: "再上一次班 测试反馈 " + VERSION_SHORT + " - " + testerId() + " - " + endingLabel(),
        from_name: "再上一次班 测试反馈",
        name: testerId(),
        message: feedbackSummary(),
        player_note: curNote(),
        log: JSON.stringify(logObj),
        log_bytes: JSON.stringify(logObj).length,
        log_trimmed: flag
      };
    }
    var payload = bodyOf(full, "none");
    if (JSON.stringify(payload).length <= WEB3_MAX) return payload;
    trimmed = true;
    payload = bodyOf(trimLogForMail(full), "trimmed");
    if (JSON.stringify(payload).length <= WEB3_MAX) return payload;
    payload = bodyOf({
      meta: full.meta, survey: full.survey, end: full.end, player_notes: full.player_notes, month_ratings: full.month_ratings, ui: trimLogForMail(full).ui,
      weeks_n: (full.weeks || []).length,
      weeks: (full.weeks || []).map(function (w) { return { w: w.w, actions: (w.actions || []).map(function (a) { return a.a; }), weekend: w.weekend, hidden_end: w.hidden_end, report: w.report }; }),
      _trimmed: "日志仍超限，只保留问卷、结局、每周行动摘要与期末快照。"
    }, "trimmed-minimal");
    return payload;
  }
  function recordSend(rec) {
    var u = ctx.uiLog();
    u.sends = u.sends || [];
    rec.t = Date.now();
    rec.w = ctx.G.sim ? ctx.G.sim.w : 0;
    u.sends.push(rec);
    ctx.save();
  }
  function noteBox() {
    var V = ctx.T.v17.note;
    return '<label class="field notebox">' + esc(V.label) + '<textarea id="sendnote" maxlength="' + NOTE_MAX + '" rows="3" placeholder="' + esc(V.ph) + '">' + esc(ctx.G.noteDraft || "") + "</textarea></label>" + p(V.sub, "muted small");
  }
  /** opts.note：中途发送（菜单里）才带留言框；问卷末尾的发送流程不变。 */
  function renderSendBox(opts) {
    var st = ctx.G.sendState || "idle";
    var withNote = !!(opts && opts.note);
    var h = '<div class="sendbox">';
    if (st === "sent") {
      h += p(L("已发送，谢谢！", "Sent — thank you!"), "send-ok");
      h += btn("send_again", L("再次发送", "Send again"));
    } else if (st === "sending") {
      h += '<button class="btn primary" disabled>' + L("正在发送…", "Sending…") + "</button>";
    } else {
      if (withNote) h += noteBox();
      h += btn("send_feedback", L("发送反馈给开发者", "Send feedback to the developer"), L("填完问卷后点一下即可，不用再自己发文件。", "Tap once after the survey — no need to send any files yourself."), (withNote ? ' data-note="1"' : "") + ' class="btn primary"');
      if (st === "failed" || st === "fallback") {
        h += p(ctx.G.sendNote || L("现在还不能直接发到邮箱，请用下面任一方式把日志发出去。", "Can't send by email right now. Please send the log another way below."), "badtxt");
        h += sendFallbacks();
      }
    }
    h += "</div>";
    return h;
  }
  function sendFallbacks() {
    var h = '<div class="send-fallbacks">';
    if (typeof navigator.share === "function") h += btn("share_log", L("用系统分享发出去（可用邮件）", "Share via your phone (email works)"), L("iPhone 上一般会打开分享菜单，可选邮件。", "On iPhone this opens the share sheet; pick Mail."));
    h += btn("download", L("下载日志文件", "Download log file"));
    h += btn("copy", L("复制日志文本", "Copy log text"));
    h += "</div>";
    return h;
  }
  function shareLog() {
    var text = ctx.exportText(), name = "再上一次班-日志-" + (ctx.G.log.meta.seed) + ".json";
    var file, data = { title: name, text: "再上一次班测试日志" };
    try { file = new File([text], name, { type: "application/json" }); } catch (e) { file = null; }
    var go = function (payload) {
      return navigator.share(payload).then(function () { ctx.flash(L("已打开分享菜单", "Share sheet opened")); recordSend({ ok: true, via: "share" }); }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        ctx.flash(L("分享没成功，请改用下载或复制。", "Sharing didn't work. Please download or copy instead."));
        recordSend({ ok: false, via: "share", err: String(e && e.message || e) });
      });
    };
    if (file && navigator.canShare) {
      try { if (navigator.canShare({ files: [file] })) { data.files = [file]; return go(data); } } catch (e) {}
    }
    if (file) { data.files = [file]; return go(data).catch(function () { delete data.files; data.text = "再上一次班测试日志\n\n" + text; return go(data); }); }
    data.text = "再上一次班测试日志\n\n" + text;
    return go(data);
  }
  function postFeedback(withNote) {
    ctx.G.sendWithNote = !!withNote;
    var note = curNote();
    if (note) {   // 留言同时写进日志（log.player_notes），summarize.py 读日志就能看到；同一周同一句不重复记
      var pn = ctx.G.log.player_notes = ctx.G.log.player_notes || [], last = pn[pn.length - 1], w0 = ctx.G.sim ? ctx.G.sim.w : 0;
      if (!last || last.text !== note || last.w !== w0) pn.push({ w: w0, phase: ctx.G.phase, at: new Date().toString(), text: note });
      ctx.save();
    }
    if (ctx.G.sendState === "sending") return;
    if (ctx.G.sendState === "sent") return;
    if (!keyConfigured() && !ctx.Q.mocksend) {
      ctx.G.sendState = "fallback";
      ctx.G.sendNote = L("当前还不能直接发到邮箱，请用下面任一方式把日志发出去。", "Can't send by email right now. Please send the log another way below.");
      recordSend({ ok: false, via: "placeholder" });
      ctx.render();
      return;
    }
    var payload;
    try { payload = buildMailPayload(); } catch (e) { ctx.G.sendState = "failed"; ctx.G.sendNote = L("准备日志时出错。", "Something went wrong preparing the log."); recordSend({ ok: false, via: "build", err: String(e) }); ctx.render(); return; }
    ctx.G.sendState = "sending";
    ctx.render();
    var mock = ctx.Q.mocksend;
    if (mock) window.__lastMockPayload = payload;   // 仅 ?mocksend 自测：看将要发送的内容（不发送）
    var run = mock ? Promise.resolve({ ok: mock === "ok", status: mock === "ok" ? 200 : 500, json: function () { return Promise.resolve({ success: mock === "ok", message: mock === "ok" ? "ok" : "mock fail" }); } })
      : fetch(WEB3_URL, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
    run.then(function (res) {
      return res.json().then(function (j) { return { res: res, j: j }; }).catch(function () { return { res: res, j: {} }; });
    }).then(function (x) {
      var ok = !!(x.res && x.res.ok && x.j && x.j.success !== false);
      if (ok) {
        ctx.G.sendState = "sent"; ctx.G.sendNote = ""; if (note) ctx.G.noteDraft = "";
        recordSend({ ok: true, via: mock ? "mock" : "web3forms", trimmed: payload.log_trimmed, bytes: payload.log_bytes });
        if (ctx.onSent) try { ctx.onSent(); } catch (e2) {}
      } else {
        ctx.G.sendState = "failed";
        ctx.G.sendNote = L("发送没成功", "Sending failed") + (x.j && x.j.message ? " (" + x.j.message + ")" : "") + L("。请用下面的方式把日志发出去。", ". Please send the log another way below.");
        recordSend({ ok: false, via: mock ? "mock" : "web3forms", trimmed: payload.log_trimmed, bytes: payload.log_bytes, err: (x.j && x.j.message) || ("http " + (x.res && x.res.status)) });
      }
      ctx.render();
    }).catch(function (e) {
      ctx.G.sendState = "failed";
      ctx.G.sendNote = L("发送没成功（网络或接口不可用）。请用下面的方式把日志发出去。", "Sending failed (network or service unavailable). Please send the log another way below.");
      recordSend({ ok: false, via: mock ? "mock" : "web3forms", err: String(e && e.message || e) });
      ctx.render();
    });
  }

  return { renderSendBox: renderSendBox, postFeedback: postFeedback, shareLog: shareLog, buildMailPayload: buildMailPayload };
}
