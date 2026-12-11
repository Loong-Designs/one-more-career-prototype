/* 0.10.0：匿名轻量统计（默认关闭）。
 * 只有 GOAT_CODE 填了才会发请求；为空时本模块什么都不发（连图片都不建）。
 * 发什么：开局 / 每 2 周到达 / 结局 / 发送反馈 / 最后活跃，带版本号、设备大类、?t 名字（如有）、本局随机编号。
 * 不用 cookie，不收集姓名、联系方式等个人信息；随机编号只存在本机 localStorage，每局一个。
 * 后端：GoatCounter 自定义事件（https://<code>.goatcounter.com/count，参数 p=路径、t=标题、e=true 表示事件），用 sendBeacon / 1×1 图片发送。 */
export const GOAT_CODE = "";   // ← 接入时只改这一处：填 GoatCounter 站点代码（例如 "omc-test"）；为空 = 完全不发请求

var ANON_KEY = "omc_anon";
function rid() {
  var a = "", c = "abcdefghijkmnpqrstuvwxyz23456789";
  try { var b = new Uint8Array(10); crypto.getRandomValues(b); for (var i = 0; i < b.length; i++) a += c[b[i] % c.length]; }
  catch (e) { for (var j = 0; j < 10; j++) a += c[Math.floor(Math.random() * c.length)]; }
  return a;
}
/** 本局匿名编号：每次新开一局换一个（存在 localStorage，读档继续时沿用）。 */
export function newRunId() { var id = rid(); try { localStorage.setItem(ANON_KEY, id); } catch (e) {} return id; }
export function runId() { try { return localStorage.getItem(ANON_KEY) || newRunId(); } catch (e) { return rid(); } }
/** 设备大类：phone / tablet / desktop（只看屏幕宽度和是否触屏，不读设备型号）。 */
export function deviceClass() {
  try {
    var w = Math.min(screen.width, screen.height), touch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
    return touch ? (w < 600 ? "phone" : "tablet") : "desktop";
  } catch (e) { return "unknown"; }
}
export function enabled() { return !!String(GOAT_CODE || "").trim(); }
/** 发一个事件。name：start / week / end / send / active。extra：{ w, lv, end } 之类的小字段（只放计数和枚举，不放文字内容）。 */
export function track(name, ctx, extra) {
  if (!enabled()) return false;
  var code = String(GOAT_CODE).trim().replace(/[^a-z0-9-]/gi, "");
  if (!code) return false;
  var parts = ["v=" + (ctx.version || ""), "d=" + deviceClass(), "id=" + (ctx.id || "")];
  if (ctx.tester) parts.push("t=" + ctx.tester);
  for (var k in (extra || {})) if (extra[k] !== undefined && extra[k] !== null) parts.push(k + "=" + extra[k]);
  var url = "https://" + code + ".goatcounter.com/count?e=true&p=" + encodeURIComponent("omc/" + name) +
    "&t=" + encodeURIComponent(parts.join(" ")) + "&rnd=" + Math.random().toString(36).slice(2, 8);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(url)) return true;
    var img = new Image(); img.src = url; return true;
  } catch (e) { return false; }
}
