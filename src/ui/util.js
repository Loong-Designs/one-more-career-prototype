/* 纯工具（无状态）：模板替换、转义、简单 HTML 片段。 */
export function fmt(s, v) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return v && v[k] !== undefined ? v[k] : ""; }); }
export function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
export function $(id) { return document.getElementById(id); }
export function pick(arr, i) { return arr[i % arr.length]; }
export function moneyNum(v) { return "¥" + Math.round(v); }
export function btn(act, label, sub, extra, disabled) {
  var cls = "btn", m = /\s*class="([^"]*)"/.exec(extra || "");
  if (m) { cls = m[1]; extra = extra.replace(m[0], ""); }
  return '<button class="' + cls + '" data-act="' + act + '"' + (extra || "") + (disabled ? " disabled" : "") + '><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : "") + "</button>";
}
export function card(title, body, cls) { return '<section class="card ' + (cls || "") + '">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</section>"; }
export function p(t, cls) { return '<p class="' + (cls || "") + '">' + esc(t) + "</p>"; }
