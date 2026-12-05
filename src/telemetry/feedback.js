/* 反馈发送：把问卷摘要 + 日志 JSON 经 Web3Forms 发给开发者。页面和仓库里都不写收件邮箱；
 * Access Key 在 index.html 的 WEB3FORMS_KEY（Web3Forms 的 key 本来就设计成可以放在前端）。
 * ?mocksend=ok|fail 只模拟结果，不真发。 */
import { VERSION, VERSION_SHORT } from "../version.js?v=0.8.1";
import T from "../content/text_zh.js?v=0.8.1";
import { fmt, esc, btn, p } from "../ui/util.js?v=0.8.1";

/** ctx: { G (getter), Q, exportText(), uiLog(), save(), render(), flash(msg) } */
export function createFeedback(ctx) {
  var WEB3_URL = "https://api.web3forms.com/submit";
  var WEB3_PLACEHOLDER = "PASTE_KEY_HERE";
  var WEB3_MAX = 90 * 1024;
  function feedbackKey() {
    var k = (typeof window.WEB3FORMS_KEY === "string") ? window.WEB3FORMS_KEY : "";
    return String(k).trim();
  }
  function keyConfigured() { var k = feedbackKey(); return !!(k && k !== WEB3_PLACEHOLDER); }
  function testerId() { var m = ctx.G.log.meta || {}; return m.tester || ("种子" + m.seed); }
  function endingKey() { return (ctx.G.sim && ctx.G.sim.ended) || (ctx.G.log.end && ctx.G.log.end.ended) || "未结束"; }
  function endingLabel() { var e = endingKey(); return (T.endReason && T.endReason[e]) || String(e); }
  function weeksReached() { return (ctx.G.log.weeks && ctx.G.log.weeks.length) || (ctx.G.sim ? ctx.G.sim.w : 0); }
  function feedbackSummary() {
    var lines = ["再上一次班 测试反馈", "版本：" + VERSION, "测试者：" + testerId(), "种子：" + (ctx.G.log.meta && ctx.G.log.meta.seed), "结局：" + endingLabel() + "（" + endingKey() + "）", "进行周数：" + weeksReached(), "", "问卷："];
    var sv = ctx.G.log.survey || {}, i;
    ((T.survey && T.survey.q) || []).forEach(function (q) { var v = sv[q.id]; lines.push(q.id + "：" + (v != null && String(v).trim() !== "" ? String(v) : "（未填）")); });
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
      meta: full.meta, survey: full.survey, end: full.end, ui: trimLogForMail(full).ui,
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
  function renderSendBox() {
    var st = ctx.G.sendState || "idle";
    var h = '<div class="sendbox">';
    if (st === "sent") {
      h += p("已发送，谢谢！", "send-ok");
      h += btn("send_again", "再次发送");
    } else if (st === "sending") {
      h += '<button class="btn primary" disabled>正在发送…</button>';
    } else {
      h += btn("send_feedback", "发送反馈给开发者", "填完问卷后点一下即可，不用再自己发文件。", ' class="btn primary"');
      if (st === "failed" || st === "fallback") {
        h += p(ctx.G.sendNote || "现在还不能直接发到邮箱，请用下面任一方式把日志发出去。", "badtxt");
        h += sendFallbacks();
      }
    }
    h += "</div>";
    return h;
  }
  function sendFallbacks() {
    var h = '<div class="send-fallbacks">';
    if (typeof navigator.share === "function") h += btn("share_log", "用系统分享发出去（可用邮件）", "iPhone 上一般会打开分享菜单，可选邮件。");
    h += btn("download", "下载日志文件");
    h += btn("copy", "复制日志文本");
    h += "</div>";
    return h;
  }
  function shareLog() {
    var text = ctx.exportText(), name = "再上一次班-日志-" + (ctx.G.log.meta.seed) + ".json";
    var file, data = { title: name, text: "再上一次班测试日志" };
    try { file = new File([text], name, { type: "application/json" }); } catch (e) { file = null; }
    var go = function (payload) {
      return navigator.share(payload).then(function () { ctx.flash("已打开分享菜单"); recordSend({ ok: true, via: "share" }); }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        ctx.flash("分享没成功，请改用下载或复制。");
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
  function postFeedback() {
    if (ctx.G.sendState === "sending") return;
    if (ctx.G.sendState === "sent") return;
    if (!keyConfigured() && !ctx.Q.mocksend) {
      ctx.G.sendState = "fallback";
      ctx.G.sendNote = "当前还不能直接发到邮箱，请用下面任一方式把日志发出去。";
      recordSend({ ok: false, via: "placeholder" });
      ctx.render();
      return;
    }
    var payload;
    try { payload = buildMailPayload(); } catch (e) { ctx.G.sendState = "failed"; ctx.G.sendNote = "准备日志时出错。"; recordSend({ ok: false, via: "build", err: String(e) }); ctx.render(); return; }
    ctx.G.sendState = "sending";
    ctx.render();
    var mock = ctx.Q.mocksend;
    var run = mock ? Promise.resolve({ ok: mock === "ok", status: mock === "ok" ? 200 : 500, json: function () { return Promise.resolve({ success: mock === "ok", message: mock === "ok" ? "ok" : "mock fail" }); } })
      : fetch(WEB3_URL, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
    run.then(function (res) {
      return res.json().then(function (j) { return { res: res, j: j }; }).catch(function () { return { res: res, j: {} }; });
    }).then(function (x) {
      var ok = !!(x.res && x.res.ok && x.j && x.j.success !== false);
      if (ok) {
        ctx.G.sendState = "sent"; ctx.G.sendNote = "";
        recordSend({ ok: true, via: mock ? "mock" : "web3forms", trimmed: payload.log_trimmed, bytes: payload.log_bytes });
      } else {
        ctx.G.sendState = "failed";
        ctx.G.sendNote = "发送没成功" + (x.j && x.j.message ? "（" + x.j.message + "）" : "") + "。请用下面的方式把日志发出去。";
        recordSend({ ok: false, via: mock ? "mock" : "web3forms", trimmed: payload.log_trimmed, bytes: payload.log_bytes, err: (x.j && x.j.message) || ("http " + (x.res && x.res.status)) });
      }
      ctx.render();
    }).catch(function (e) {
      ctx.G.sendState = "failed";
      ctx.G.sendNote = "发送没成功（网络或接口不可用）。请用下面的方式把日志发出去。";
      recordSend({ ok: false, via: mock ? "mock" : "web3forms", err: String(e && e.message || e) });
      ctx.render();
    });
  }

  return { renderSendBox: renderSendBox, postFeedback: postFeedback, shareLog: shareLog, buildMailPayload: buildMailPayload };
}
