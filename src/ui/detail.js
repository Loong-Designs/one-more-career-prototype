/* 0.9 细节场景（纸人 / 多层立绘占位）：背景层 + 扁平人物剪影 + 对话框。纯展示，不改规则。
 * 换正式美术时只换本文件：placeSvg（背景层）、figure（人物层）、avatarSvg（头像）。 */
import { esc } from "./util.js?v=0.10.0";

export var COLORS = { zhou: "#6b8f71", lin: "#4d6d9a", chen: "#a56b62", hr: "#8e7cc3", friend: "#d08b4f", family: "#b5835a",
  xu: "#5b8bd6", tang: "#d0664f", he: "#e0a13a", song: "#4f9a8a", luo: "#8a6bbf", fang: "#e57fa0", gu: "#6f7f8f", jiang: "#3f9fc0", bai: "#9a7a52", ye: "#7bb35a" };
export var STYLE_COLORS = { paper: "#7a8794", sky: "#5c9bd6", mint: "#4fae8c", night: "#34406b", gold: "#b88a1e", amber: "#d9822b" };

// 背景层：几块色块就能看出是哪儿（办公区 / 会议室 / 走廊 / 家 / 饭馆 / 户外）
function placeSvg(place) {
  var h = "";
  if (place === "meeting") {
    h += '<rect width="390" height="420" fill="#e9eef3"/><rect y="300" width="390" height="120" fill="#cfd7df"/>';
    h += '<rect x="40" y="40" width="200" height="120" rx="6" fill="#fff" stroke="#b7c3cf"/><path d="M60 130 l40 -40 l30 25 l40 -50 l50 45" fill="none" stroke="#6aa7d8" stroke-width="4"/>';
    h += '<rect x="270" y="30" width="90" height="170" fill="#bcd6ec"/><rect x="270" y="30" width="90" height="170" fill="none" stroke="#9fb3c4" stroke-width="6"/>';
    h += '<rect x="20" y="318" width="350" height="22" rx="8" fill="#8d6e55"/>';
  } else if (place === "corridor") {
    h += '<rect width="390" height="420" fill="#efe9df"/><path d="M0 330 L390 330 L390 420 L0 420z" fill="#d8cdbd"/>';
    h += '<path d="M120 60 L270 60 L250 300 L140 300z" fill="#dcd3c5"/><rect x="170" y="140" width="50" height="160" fill="#b9a58c"/>';
    h += '<rect x="30" y="80" width="60" height="80" fill="#cfe4f6" stroke="#b9aa98" stroke-width="4"/><rect x="300" y="80" width="60" height="80" fill="#cfe4f6" stroke="#b9aa98" stroke-width="4"/>';
  } else if (place === "home") {
    h += '<rect width="390" height="420" fill="#f2e9dc"/><rect y="320" width="390" height="100" fill="#cdb79b"/>';
    h += '<rect x="230" y="50" width="120" height="110" fill="#ffe3b3" stroke="#c9b394" stroke-width="6"/><path d="M290 50 v110 M230 105 h120" stroke="#c9b394" stroke-width="4"/>';
    h += '<rect x="20" y="230" width="170" height="70" rx="14" fill="#a8b7a0"/><rect x="30" y="210" width="60" height="40" rx="10" fill="#c3cfbb"/>';
  } else if (place === "cafe") {
    h += '<rect width="390" height="420" fill="#f4e2c9"/><rect y="310" width="390" height="110" fill="#b98a5e"/>';
    for (var i = 0; i < 5; i++) h += '<circle cx="' + (50 + i * 75) + '" cy="60" r="10" fill="#ffd27a" opacity="0.9"/><path d="M' + (50 + i * 75) + ' 0 v50" stroke="#8a6a4a"/>';
    h += '<rect x="40" y="300" width="310" height="18" rx="6" fill="#7a5638"/><circle cx="120" cy="292" r="12" fill="#fff"/><circle cx="260" cy="292" r="12" fill="#fff"/>';
  } else if (place === "outdoor") {
    h += '<rect width="390" height="420" fill="#cfe7f7"/><circle cx="300" cy="90" r="34" fill="#ffd27a"/>';
    h += '<path d="M0 300 L90 180 L170 270 L260 160 L390 290 L390 420 L0 420z" fill="#9cc49a"/><path d="M0 340 Q200 300 390 350 L390 420 L0 420z" fill="#7fae7c"/>';
  } else { // office
    h += '<rect width="390" height="420" fill="#efe6da"/><rect y="320" width="390" height="100" fill="#d9c7b1"/>';
    h += '<rect x="250" y="40" width="120" height="140" fill="#cfe4f6" stroke="#b9aa98" stroke-width="6"/>';
    h += '<rect x="20" y="250" width="200" height="16" fill="#c49a70"/><rect x="60" y="190" width="90" height="60" rx="4" fill="#3d4652"/><rect x="66" y="196" width="78" height="46" fill="#7fb3d9"/>';
    h += '<rect x="300" y="250" width="40" height="70" rx="6" fill="#8fbf8a"/>';
  }
  return h;
}

// 人物层：头 + 头发 + 身体，扁平剪影。dim = 不在说话的人淡一点
export function figure(x, y, scale, color, dim, back, hair) {
  var s = scale || 1, o = dim ? 0.55 : 1, hc = "#3a3330";
  var g = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" opacity="' + o + '">';
  if (!back && hair === 1) g += '<path d="M-38 20 Q-40 75 -30 86 L30 86 Q40 75 38 20z" fill="' + hc + '"/>';   // 长发（在身体后面）
  g += '<path d="M-58 150 Q-58 70 0 66 Q58 70 58 150 Z" fill="' + color + '"/>';
  g += '<rect x="-12" y="48" width="24" height="22" fill="#e8c9a8"/>';
  g += '<circle cx="0" cy="22" r="34" fill="' + (back ? hc : "#f0d3b4") + '"/>';
  if (!back) {
    g += '<path d="M-35 18 Q-30 -18 0 -14 Q32 -18 35 18 Q26 0 0 2 Q-22 0 -35 18z" fill="' + hc + '"/>';
    if (hair === 2) g += '<circle cx="0" cy="-16" r="13" fill="' + hc + '"/>';   // 发髻
    if (hair === 3) g += '<rect x="-30" y="16" width="24" height="15" rx="6" fill="none" stroke="#3a3330" stroke-width="2.5"/><rect x="6" y="16" width="24" height="15" rx="6" fill="none" stroke="#3a3330" stroke-width="2.5"/><path d="M-6 22 h12" stroke="#3a3330" stroke-width="2.5"/>';   // 眼镜
    g += '<circle cx="-12" cy="24" r="3.2" fill="#3a3330"/><circle cx="12" cy="24" r="3.2" fill="#3a3330"/>';
    g += '<path d="M-8 38 Q0 ' + (dim ? 40 : 44) + ' 8 38" fill="none" stroke="#a0644f" stroke-width="2.5" stroke-linecap="round"/>';
  }
  g += "</g>";
  return g;
}
// 每个角色一个固定发型（占位美术，避免人人长一样）
export var HAIR = { zhou: 3, lin: 0, chen: 0, hr: 1, friend: 2, family: 1, xu: 0, tang: 1, he: 2, song: 3, luo: 0, fang: 1, gu: 3, jiang: 0, bai: 2, ye: 1 };
var WALL = { meeting: "#e9eef3", corridor: "#efe9df", home: "#f2e9dc", cafe: "#f4e2c9", outdoor: "#cfe7f7", office: "#efe6da" };

export function avatarSvg(id, label, size) {
  var c = COLORS[id] || "#888", z = size || 44;
  return '<svg class="avatar" viewBox="0 0 44 44" width="' + z + '" height="' + z + '" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="' + c + '"/>' +
    '<path d="M8 42 Q8 28 22 27 Q36 28 36 42z" fill="#fff" opacity="0.85"/><circle cx="22" cy="17" r="8" fill="#fff" opacity="0.92"/>' +
    '<text x="22" y="21" text-anchor="middle" font-size="9" fill="' + c + '" font-family="sans-serif" font-weight="700">' + esc(String(label || "").slice(0, 1)) + "</text></svg>";
}

/** d = { place, cast: [ids 除了 you], lines: [[who, text]], i, youColor }；names(who) → 显示名 */
export function renderDetail(d, names, labels) {
  var line = d.lines[d.i] || d.lines[d.lines.length - 1], who = line[0];
  var cast = d.cast.slice(), h = '<div class="detail-layer" data-act="detail_next"><div class="detail-stage" style="background:' + (WALL[d.place] || WALL.office) + '"><svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';
  h += placeSvg(d.place);
  // 说话的候选人（面试）只画当前这一位，避免一排人挤在画面里
  if (d.focusCast) cast = who === "you" ? [d.cast[0]] : [who];
  var n = cast.length;
  cast.forEach(function (c, k) {
    var x = n === 1 ? 250 : 170 + k * (180 / Math.max(1, n - 1));
    h += figure(x, 150, 1, COLORS[c] || "#888", who !== c, false, HAIR[c] || 0);
  });
  h += figure(70, 250, 1.35, d.youColor || "#5c9bd6", who !== "you", true);
  h += "</svg></div>";
  h += '<div class="detail-box" data-stop="1"><div class="detail-who">' + esc(names(who)) + "</div><p>" + esc(line[1]) + "</p>";
  h += '<div class="detail-actions"><button class="btn ghost" data-act="detail_skip">' + esc(labels.skip) + "</button>" +
    '<button class="btn primary" data-act="detail_next">' + esc(d.i >= d.lines.length - 1 ? labels.done : labels.next + " ▸") + "</button></div>";
  h += '<div class="detail-dots">' + d.lines.map(function (_, k) { return k === d.i ? "●" : "·"; }).join("") + "</div></div></div>";
  return h;
}
