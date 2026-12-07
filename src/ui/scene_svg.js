/* 场景画面：用内联 SVG 画工位和出租屋（简笔画，无图片）。只负责画，不改规则。
 * 换美术时只需要替换本文件（保持 deskSvg / homeSvg / cupSvg 的参数），热点位置在 app.js 的 deskHotspots。 */

function svgOpen() {
  return '<svg class="scene-svg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
}

function skyColors(light) {
  // light 0 早晨 … 1 傍晚
  if (light < 0.34) return ["#cfe4f6", "#f7fbff", "#ffe7b0"];
  if (light < 0.67) return ["#b9d7f2", "#e7f3fb", "#fff6de"];
  return ["#f0c9a0", "#f6dcc4", "#f3b27a"];
}

function deskSvg(o) {
  var lv = o.level || 0;
  var stress = o.stress || 0; // 0..3
  var cups = o.cups; // filled 0..4
  var light = o.light; // 0..1
  var off = !!o.monitorOff;
  var sky = skyColors(light);
  var h = svgOpen();
  h += '<defs>' +
    '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe6da"/><stop offset="1" stop-color="#e2d5c6"/></linearGradient>' +
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>' +
    '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7b48c"/><stop offset="1" stop-color="#c49a70"/></linearGradient>' +
    '<linearGradient id="wood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8895c"/><stop offset="1" stop-color="#9c7048"/></linearGradient>' +
    '</defs>';
  // wall + floor
  h += '<rect width="390" height="844" fill="url(#wall)"/>';
  h += '<rect y="318" width="390" height="526" fill="#d9c4aa"/>';

  // window on back wall, a bit larger after promotion (靠窗)
  var wx = lv >= 1 ? 168 : 206, ww = lv >= 1 ? 196 : 160, wy = 78, wh = 188;
  h += '<g class="win">';
  h += '<rect x="' + (wx - 8) + '" y="' + (wy - 8) + '" width="' + (ww + 16) + '" height="' + (wh + 16) + '" rx="6" fill="#8d7764"/>';
  h += '<rect x="' + wx + '" y="' + wy + '" width="' + ww + '" height="' + wh + '" fill="url(#sky)"/>';
  // sun
  h += '<circle cx="' + (wx + ww * 0.72) + '" cy="' + (wy + 42 + light * 28) + '" r="16" fill="' + sky[2] + '" opacity="0.95"/>';
  // clouds
  h += '<g class="anim cloud"><ellipse cx="' + (wx + 46) + '" cy="' + (wy + 58) + '" rx="28" ry="12" fill="#fff" opacity="0.85"/><ellipse cx="' + (wx + 68) + '" cy="' + (wy + 52) + '" rx="18" ry="10" fill="#fff" opacity="0.8"/></g>';
  h += '<line x1="' + (wx + ww / 2) + '" y1="' + wy + '" x2="' + (wx + ww / 2) + '" y2="' + (wy + wh) + '" stroke="#8d7764" stroke-width="5"/>';
  h += '<line x1="' + wx + '" y1="' + (wy + wh / 2) + '" x2="' + (wx + ww) + '" y2="' + (wy + wh / 2) + '" stroke="#8d7764" stroke-width="5"/>';
  h += '</g>';

  // whiteboard for team lead, left wall
  if (lv >= 2) {
    h += '<g class="obj-board">';
    h += '<rect x="16" y="92" width="132" height="96" rx="4" fill="#f7f7f4" stroke="#8a8f86" stroke-width="4"/>';
    h += '<line x1="30" y1="118" x2="120" y2="118" stroke="#6d8fbf" stroke-width="3"/>';
    h += '<line x1="30" y1="136" x2="104" y2="136" stroke="#c47b6a" stroke-width="3"/>';
    h += '<line x1="30" y1="154" x2="112" y2="154" stroke="#7aa37a" stroke-width="3"/>';
    h += '<rect x="28" y="168" width="36" height="8" rx="2" fill="#e7c15a"/>';
    h += '</g>';
  }

  // plant by window
  h += '<g transform="translate(18,' + (lv >= 1 ? 272 : 262) + ') scale(1.5)"><g class="anim plant">';
  h += '<rect x="8" y="28" width="22" height="18" rx="3" fill="#c9846a"/>';
  h += '<path d="M19 30 C10 8, 2 16, 8 28 Z" fill="#6f9b62"/>';
  h += '<path d="M19 30 C28 6, 40 14, 30 30 Z" fill="#5e8a55"/>';
  h += '<path d="M19 28 C18 4, 26 2, 22 26 Z" fill="#7eae6c"/>';
  h += '</g></g>';

  // desk top in 3/4: back edge higher and slightly inset
  h += '<polygon points="18,332 372,332 390,760 0,760" fill="url(#wood)"/>';
  h += '<polygon points="0,760 390,760 390,792 0,792" fill="url(#wood2)"/>';
  // subtle grain
  h += '<path d="M40 420 C120 410, 220 430, 340 416" stroke="#c39a6e" stroke-width="2" fill="none" opacity="0.45"/>';
  h += '<path d="M20 560 C140 548, 250 572, 370 552" stroke="#c39a6e" stroke-width="2" fill="none" opacity="0.35"/>';

  // monitor
  var mw = lv >= 1 ? 210 : 176;
  var mx = lv >= 1 ? 78 : 96;
  var my = 250;
  var mh = lv >= 1 ? 138 : 124;
  h += '<g class="obj-computer">';
  // stand
  h += '<rect x="' + (mx + mw / 2 - 10) + '" y="' + (my + mh - 4) + '" width="20" height="28" fill="#3c434a"/>';
  h += '<ellipse cx="' + (mx + mw / 2) + '" cy="' + (my + mh + 26) + '" rx="36" ry="8" fill="#3c434a"/>';
  h += '<rect x="' + mx + '" y="' + my + '" width="' + mw + '" height="' + mh + '" rx="8" fill="#2b3138"/>';
  if (off) {
    h += '<rect x="' + (mx + 8) + '" y="' + (my + 8) + '" width="' + (mw - 16) + '" height="' + (mh - 16) + '" rx="4" fill="#15191d"/>';
  } else {
    h += '<rect class="anim flicker" x="' + (mx + 8) + '" y="' + (my + 8) + '" width="' + (mw - 16) + '" height="' + (mh - 16) + '" rx="4" fill="#e7f1f8"/>';
    // code-like lines
    var lines = ["#7aa0c4", "#8fb59a", "#c4a46a", "#9aa7b5", "#7aa0c4"];
    for (var i = 0; i < 5; i++) {
      h += '<rect x="' + (mx + 20) + '" y="' + (my + 22 + i * 16) + '" width="' + (70 + (i % 3) * 28) + '" height="6" rx="2" fill="' + lines[i] + '" opacity="0.85"/>';
    }
  }
  // sticky notes on monitor grow with stress
  var stickies = stress <= 0 ? 0 : stress === 1 ? 1 : stress === 2 ? 3 : 5;
  var stickyPos = [[-6, 10], [mw - 18, 6], [mw - 8, 48], [-10, 62], [mw / 2 - 10, -12]];
  for (var s = 0; s < stickies; s++) {
    var sp = stickyPos[s];
    h += '<g transform="translate(' + (mx + sp[0]) + ',' + (my + sp[1]) + ') rotate(' + (s % 2 ? 8 : -7) + ')">';
    h += '<rect width="28" height="26" rx="2" fill="#f6e27a" stroke="#e0c85a"/>';
    h += '<line x1="5" y1="9" x2="22" y2="9" stroke="#c9b15a" stroke-width="1.5"/>';
    h += '<line x1="5" y1="15" x2="18" y2="15" stroke="#c9b15a" stroke-width="1.5"/>';
    h += '</g>';
  }
  h += '</g>';

  // promotion: second screen (laptop) on the left
  if (lv >= 1) {
    h += '<g class="obj-laptop"><rect x="14" y="356" width="62" height="40" rx="4" fill="#3a414a"/><rect x="19" y="361" width="52" height="30" rx="2" fill="#cfe0ee"/>';
    h += '<rect x="24" y="368" width="30" height="4" fill="#7aa0c4"/><rect x="24" y="378" width="38" height="4" fill="#8fb59a"/><rect x="8" y="396" width="74" height="7" rx="2" fill="#aab1b8"/></g>';
  }
  // keyboard
  var own = o.owned || {};
  if (own.kbd) {   // 买了机械键盘：深色底 + 彩色键帽 + 发光边
    var kx = mx + 22, ky = my + mh + 32, kw = mw - 44;
    h += '<g class="own-kbd"><rect x="' + kx + '" y="' + ky + '" width="' + kw + '" height="22" rx="4" fill="#2f353c" stroke="#8fb6e8" stroke-width="1.5"/>';
    var kc = ["#f2a65a", "#8fb6e8", "#e8e4dc", "#e8e4dc", "#8fc9a1", "#e8e4dc", "#e07a7a", "#e8e4dc"];
    for (var ki = 0; ki < 8; ki++) h += '<rect x="' + (kx + 5 + ki * ((kw - 10) / 8)) + '" y="' + (ky + 4) + '" width="' + ((kw - 10) / 8 - 3) + '" height="6" rx="1.5" fill="' + kc[ki] + '"/><rect x="' + (kx + 5 + ki * ((kw - 10) / 8)) + '" y="' + (ky + 12) + '" width="' + ((kw - 10) / 8 - 3) + '" height="6" rx="1.5" fill="' + kc[(ki + 3) % 8] + '" opacity="0.8"/>';
    h += '</g>';
  } else h += '<rect x="' + (mx + 28) + '" y="' + (my + mh + 34) + '" width="' + (mw - 56) + '" height="16" rx="3" fill="#d5d8dc" stroke="#b7bcc2"/>';
  if (own.lamp) {   // 护眼台灯
    h += '<g class="own-lamp"><ellipse cx="344" cy="506" rx="18" ry="5" fill="#000" opacity="0.1"/><rect x="334" y="498" width="20" height="8" rx="3" fill="#4a5058"/><rect x="342" y="440" width="4" height="60" fill="#4a5058"/>' +
      '<path d="M344 440 l-34 8 l8 -22 z" fill="#e9eef2" stroke="#4a5058" stroke-width="2"/><path d="M312 450 l-14 40 l34 -10 z" fill="#fff3b0" opacity="0.35"/></g>';
  }

  // calendar on the right of monitor
  var cx = 292, cy = 318;
  h += '<g class="obj-cal">';
  // torn pages behind
  var torn = o.torn || 0; // 0..3 pages already torn this month
  for (var t = 0; t < 3 - torn && t < 3; t++) {
    h += '<rect x="' + (cx + 4 + t * 2) + '" y="' + (cy + 6 + t * 2) + '" width="78" height="92" rx="4" fill="#f4efe6" stroke="#d9cfc2"/>';
  }
  h += '<rect x="' + cx + '" y="' + cy + '" width="78" height="96" rx="4" fill="#fffdf8" stroke="#cbbba8" stroke-width="2"/>';
  h += '<rect x="' + cx + '" y="' + cy + '" width="78" height="22" rx="4" fill="#d4654a"/>';
  h += '<rect x="' + cx + '" y="' + (cy + 16) + '" width="78" height="6" fill="#d4654a"/>';
  h += '<text x="' + (cx + 39) + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="11" fill="#fff" font-family="sans-serif">' + esc(o.monthLabel || "") + '</text>';
  h += '<text x="' + (cx + 39) + '" y="' + (cy + 62) + '" text-anchor="middle" font-size="26" fill="#3a332c" font-family="sans-serif" font-weight="700">' + esc(String(o.week || "")) + '</text>';
  h += '<text x="' + (cx + 39) + '" y="' + (cy + 82) + '" text-anchor="middle" font-size="11" fill="#6d6258" font-family="sans-serif">' + esc((o.lab || {}).week || "周") + '</text>';
  h += '</g>';

  // phone front-left
  h += '<g class="obj-phone">';
  h += '<rect x="28" y="500" width="78" height="128" rx="12" fill="#1e2430"/>';
  h += '<rect x="34" y="510" width="66" height="104" rx="6" fill="#d7e6f5"/>';
  h += '<circle cx="67" cy="622" r="4" fill="#3a4250"/>';
  // chat bubbles on screen
  h += '<rect x="40" y="522" width="36" height="14" rx="6" fill="#fff"/>';
  h += '<rect x="52" y="542" width="40" height="14" rx="6" fill="#b7e0c2"/>';
  h += '<rect x="40" y="562" width="32" height="14" rx="6" fill="#fff"/>';
  if (o.dp !== undefined && o.dp >= 0) {   // 手机屏幕上的首付进度条
    h += '<text x="40" y="591" font-size="8" fill="#3d5a73" font-family="sans-serif">' + esc((o.lab || {}).dp || "首付") + '</text><rect x="40" y="595" width="54" height="7" rx="3" fill="#fff" stroke="#9db4c7"/><rect x="40" y="595" width="' + Math.round(54 * Math.min(1, o.dp)) + '" height="7" rx="3" fill="' + (o.dp >= 1 ? "#4fa36a" : "#6aa7d8") + '"/>';
    if (o.dp >= 1) h += '<path d="M82 588 l7 -6 l7 6 v6 h-14 z" fill="#4fa36a"/>';
  }
  if (o.phoneGlow) {
    h += '<rect class="glow" x="24" y="496" width="86" height="136" rx="14" fill="none" stroke="#7eb6ff" stroke-width="3" opacity="0.9"/>';
  }
  h += '</g>';

  // folder + sticky notes center-front
  h += '<g class="obj-folder">';
  h += '<path d="M132 560 h46 l10 12 h78 v78 h-134 z" fill="#e2c48a" stroke="#c9a66a" stroke-width="2"/>';
  h += '<path d="M132 572 h134 v70 h-134 z" fill="#f3ddb0"/>';
  // sticky on folder, corner lifts if pending
  var lift = o.folderPending ? -10 : 0;
  h += '<g transform="translate(168,' + (548 + lift) + ') rotate(-8)">';
  h += '<rect width="54" height="46" rx="2" fill="#ffe58a" stroke="#e2c45e"/>';
  if (o.folderPending) h += '<path d="M40 0 L54 0 L54 14 Z" fill="#f3d36a" stroke="#d7b84e"/>';
  h += '<line x1="8" y1="16" x2="40" y2="16" stroke="#cbb45a"/>';
  h += '<line x1="8" y1="24" x2="34" y2="24" stroke="#cbb45a"/>';
  h += '</g>';

  h += '</g>';

  // coffee mug front-right + steam
  h += '<g class="obj-coffee">';
  h += '<ellipse cx="318" cy="612" rx="34" ry="10" fill="#000" opacity="0.08"/>';
  h += '<path d="M292 548 h52 v46 a26 16 0 0 1 -52 0 z" fill="#f7f4ef" stroke="#d9d0c6" stroke-width="2"/>';
  h += '<ellipse cx="318" cy="548" rx="26" ry="9" fill="#6b4632"/>';
  h += '<path d="M344 560 c18 2 18 28 0 32" fill="none" stroke="#e7e1da" stroke-width="6"/>';
  h += '<g class="anim steam" fill="none" stroke="#fff" stroke-width="2" opacity="0.7">';
  h += '<path d="M308 536 c-4 -10 6 -14 2 -24"/>';
  h += '<path d="M322 534 c-4 -10 6 -14 2 -24"/>';
  h += '</g>';
  // 0.9.2：咖啡杯 = 「找人聊」，杯边飘一个小对话气泡（有人有话说的感觉）
  h += '<g class="obj-chatbubble" transform="translate(-86 -2)"><path d="M346 520 h26 a8 8 0 0 1 8 8 v10 a8 8 0 0 1 -8 8 h-14 l-8 8 v-8 h-4 a8 8 0 0 1 -8 -8 v-10 a8 8 0 0 1 8 -8 z" fill="#fff" stroke="#d9d0c6" stroke-width="1.5"/>' +
    '<circle cx="353" cy="533" r="2.2" fill="#9a8f84"/><circle cx="360" cy="533" r="2.2" fill="#9a8f84"/><circle cx="367" cy="533" r="2.2" fill="#9a8f84"/></g>';
  h += '</g>';

  // 0.9.2：抱枕 + 叠好的小毯子 = 「休息」入口（左下，手机下面）。占位美术，之后可换。
  h += '<g class="obj-rest" transform="translate(0 28)">';
  h += '<ellipse cx="72" cy="702" rx="52" ry="9" fill="#000" opacity="0.08"/>';
  h += '<rect x="26" y="664" width="92" height="38" rx="17" fill="#9fb8a8" stroke="#86a091" stroke-width="2"/>';
  h += '<path d="M38 676 q34 -8 70 0" fill="none" stroke="#b9cfc0" stroke-width="2.5" stroke-linecap="round"/>';
  h += '<circle cx="72" cy="684" r="3" fill="#86a091"/>';
  h += '<g transform="rotate(-5 72 658)"><rect x="40" y="640" width="62" height="26" rx="8" fill="#e8c9a0" stroke="#d3b283" stroke-width="2"/>' +
    '<rect x="40" y="648" width="62" height="4" fill="#d9ad7a"/><rect x="40" y="657" width="62" height="4" fill="#d9ad7a"/></g>';
  h += '<g class="anim steam" fill="#7d94a6" font-family="sans-serif" font-weight="700" opacity="0.8"><text x="100" y="636" font-size="12">z</text><text x="110" y="624" font-size="9">z</text></g>';
  h += '</g>';

  // drink left by colleague (trace), only sometimes — always a small cup as colleague trace? Design: sticky notes, drink left. Show a small paper cup if joy or story? Show always subtle second cup when stress mid, or when colleague trace. I'll show a small takeaway cup when o.traceDrink.
  if (o.traceDrink) {
    h += '<g transform="translate(236,470)">';
    h += '<path d="M0 8 h22 l-3 28 h-16 z" fill="#f4efe8" stroke="#d5cbbf"/>';
    h += '<rect x="-2" y="4" width="26" height="6" rx="2" fill="#e7d3b0"/>';
    h += '</g>';
  }

  // clutter papers by stress
  if (stress >= 1) {
    h += '<g opacity="0.95">';
    h += '<rect x="118" y="470" width="46" height="34" rx="2" fill="#fbfaf6" stroke="#ddd4c8" transform="rotate(-12 141 487)"/>';
    h += '</g>';
  }
  if (stress >= 2) {
    h += '<rect x="96" y="652" width="44" height="30" rx="2" fill="#fffdf8" stroke="#e0d6ca" transform="rotate(14 118 667)"/>';
    h += '<rect x="262" y="640" width="36" height="26" rx="2" fill="#f7f1e4" stroke="#e0d6ca" transform="rotate(-16 280 653)"/>';
  }
  if (stress >= 3) {
    h += '<rect x="16" y="430" width="58" height="40" rx="2" fill="#fff" stroke="#ddd" transform="rotate(8 45 450)"/>';
    h += '<rect x="300" y="470" width="40" height="30" rx="2" fill="#f6e27a" transform="rotate(-18 320 485)"/>';
    h += '<rect x="300" y="690" width="44" height="30" rx="2" fill="#fbfaf6" stroke="#ddd4c8" transform="rotate(-10 322 705)"/>';
    h += '<circle cx="282" cy="438" r="9" fill="none" stroke="#b58a62" stroke-width="3" opacity="0.6"/>';
  }

  if (own.phones) {   // 降噪耳机
    h += '<g class="own-phones"><path d="M276 690 c0 -34 54 -34 54 0" fill="none" stroke="#3a4048" stroke-width="6"/><rect x="268" y="684" width="16" height="26" rx="7" fill="#556070"/><rect x="322" y="684" width="16" height="26" rx="7" fill="#556070"/></g>';
  }
  // nameplate front edge
  var plate = o.plate || "开发工程师";
  h += '<g class="obj-plate">';
  h += '<rect x="128" y="700" width="134" height="28" rx="3" fill="#f3efe6" stroke="#b9aa98"/>';
  h += '<text x="195" y="719" text-anchor="middle" font-size="13" fill="#3e342c" font-family="sans-serif">' + esc(plate) + '</text>';
  h += '</g>';
  // 0.7.3 升职瞬间：名牌边的金色徽章 + 一张「恭喜」小卡（升职当周和下一周）
  if (o.promoNew) {
    h += '<g class="obj-promo">';
    h += '<path d="M110 712 l-8 26 l10 -6 l6 10 l4 -26z" fill="#c0392b"/><path d="M118 712 l8 26 l-10 -6 l-6 10 l-4 -26z" fill="#a93226"/>';
    h += '<circle cx="114" cy="708" r="13" fill="#f1c232" stroke="#b8860b" stroke-width="2"/><text x="114" y="713" text-anchor="middle" font-size="13" fill="#7a4e00" font-family="sans-serif">★</text>';
    h += '<g transform="rotate(-4 318 700)"><rect x="288" y="682" width="62" height="38" rx="4" fill="#fffaf0" stroke="#e0a100" stroke-width="2"/>';
    h += '<text x="319" y="699" text-anchor="middle" font-size="12" fill="#7a4e00" font-family="sans-serif">' + esc((o.lab || {}).congrats || "恭喜升职") + '</text>';
    h += '<text x="319" y="713" text-anchor="middle" font-size="10" fill="#a07a30" font-family="sans-serif">' + esc((o.lab || {}).from || "— 组里") + '</text></g>';
    h += '</g>';
  }

  h += '</svg>';
  return h;
}

function homeSvg(o) {
  var better = !!o.housing;
  var h = svgOpen();
  h += '<defs><linearGradient id="hwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (better ? "#f6efe4" : "#e9e4dc") + '"/><stop offset="1" stop-color="' + (better ? "#efe2d0" : "#ded7cc") + '"/></linearGradient>' +
    '<linearGradient id="hfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (better ? "#d9b68a" : "#cdbba3") + '"/><stop offset="1" stop-color="' + (better ? "#c99f73" : "#bfa98d") + '"/></linearGradient></defs>';
  h += '<rect width="390" height="844" fill="url(#hwall)"/>';
  // window (bigger with curtains after moving)
  var wx = better ? 214 : 236, ww = better ? 150 : 120;
  h += '<rect x="' + (wx - 8) + '" y="86" width="' + (ww + 16) + '" height="150" rx="4" fill="#8aa0b2"/>';
  h += '<rect x="' + wx + '" y="94" width="' + ww + '" height="134" fill="#d5e7f6"/>';
  h += '<g class="anim cloud"><ellipse cx="' + (wx + 40) + '" cy="140" rx="26" ry="11" fill="#fff" opacity="0.85"/></g>';
  h += '<line x1="' + (wx + ww / 2) + '" y1="94" x2="' + (wx + ww / 2) + '" y2="228" stroke="#8aa0b2" stroke-width="4"/>';
  if (better) {
    h += '<rect x="' + (wx - 22) + '" y="80" width="24" height="168" rx="4" fill="#e3a98c"/><rect x="' + (wx + ww - 2) + '" y="80" width="24" height="168" rx="4" fill="#e3a98c"/>';
    h += '<rect x="132" y="150" width="52" height="46" rx="3" fill="#fff" stroke="#9b7b5c" stroke-width="3"/><path d="M137 188 l12 -16 l10 10 l8 -8 l12 14 z" fill="#9cc19a"/><circle cx="170" cy="162" r="4" fill="#f3c46b"/>';
  } else {
    // cheap rental: bare wall, a crack and a socket
    h += '<rect x="150" y="262" width="18" height="14" rx="2" fill="#f6f3ee" stroke="#cbc2b5"/>';
  }
  // front door (出门)：左墙上的门，旁边挂着外套
  h += '<g class="obj-door"><rect x="36" y="92" width="86" height="204" rx="4" fill="' + (better ? "#b98b62" : "#a88a6e") + '" stroke="#7d6249" stroke-width="3"/><rect x="48" y="106" width="62" height="78" rx="3" fill="none" stroke="#7d6249" stroke-width="2" opacity="0.6"/><circle cx="106" cy="200" r="5" fill="#e3c26a"/>' +
    '<path d="M126 150 q10 -8 20 0 l4 40 h-28 z" fill="#7a95b0"/><rect x="134" y="140" width="4" height="10" fill="#6d6258"/></g>';
  // floor + baseboard
  h += '<polygon points="0,300 390,300 390,844 0,844" fill="url(#hfloor)"/>';
  h += '<rect x="0" y="294" width="390" height="8" fill="' + (better ? "#c9ab88" : "#c2b5a3") + '"/>';
  if (better) h += '<ellipse cx="196" cy="640" rx="150" ry="60" fill="#efe0c6" opacity="0.9"/>';
  // bed (rest)
  h += '<g class="obj-bed">';
  h += '<rect x="14" y="376" width="176" height="34" rx="6" fill="' + (better ? "#a77b56" : "#b9a58e") + '"/>';
  h += '<rect x="14" y="404" width="176" height="150" rx="8" fill="#f2ede6" stroke="#d6cbbd"/>';
  h += '<rect x="26" y="414" width="68" height="34" rx="10" fill="#fff" stroke="#e2d9cc"/><rect x="104" y="414" width="68" height="34" rx="10" fill="#fff" stroke="#e2d9cc"/>';
  var hown = o.owned || {};
  h += '<rect x="14" y="466" width="176" height="88" rx="8" fill="' + (hown.bed ? "#5f8fa8" : better ? "#8eabc8" : "#c9b8a4") + '"/>';
  if (hown.bed) h += '<rect x="14" y="484" width="176" height="6" fill="#e9f1f5" opacity="0.7"/><rect x="14" y="508" width="176" height="6" fill="#e9f1f5" opacity="0.7"/><rect x="14" y="532" width="176" height="6" fill="#e9f1f5" opacity="0.7"/>';
  h += '<rect x="14" y="466" width="176" height="12" rx="4" fill="' + (better ? "#a9c1d8" : "#d8cab9") + '"/>';
  h += '</g>';
  // sofa (social) + phone on cushion
  var sofa = better ? "#c9846a" : "#b9a08a", sofa2 = better ? "#d89a82" : "#cbb39f";
  h += '<g class="obj-social">';
  h += '<rect x="214" y="430" width="154" height="52" rx="12" fill="' + sofa + '"/>';
  h += '<rect x="222" y="474" width="138" height="56" rx="10" fill="' + sofa2 + '"/>';
  h += '<rect x="204" y="458" width="24" height="86" rx="10" fill="' + sofa + '"/><rect x="354" y="458" width="24" height="86" rx="10" fill="' + sofa + '"/>';
  h += '<line x1="291" y1="478" x2="291" y2="526" stroke="' + sofa + '" stroke-width="2"/>';
  h += '<rect x="244" y="486" width="18" height="30" rx="4" fill="#1e2430"/><rect x="246" y="489" width="14" height="22" rx="2" fill="#9cc4e8"/>';
  h += '</g>';
  // small desk + open book + lamp (learn)
  h += '<g class="obj-learn">';
  h += '<rect x="146" y="612" width="96" height="10" rx="3" fill="#a57c58"/><rect x="152" y="622" width="8" height="60" fill="#8d6648"/><rect x="228" y="622" width="8" height="60" fill="#8d6648"/>';
  h += '<path d="M160 612 l22 -10 l22 10 z" fill="#f7f3ea" stroke="#d9cfc3"/><path d="M182 602 l22 10 l22 -10 v-2 l-22 8 z" fill="#efe8dc"/>';
  h += '<rect x="220" y="580" width="4" height="32" fill="#6d6258"/><path d="M210 580 h24 l-6 -16 h-12 z" fill="#f0c86a"/>';
  h += '</g>';
  // kitchen counter + stove + pot (cook)
  h += '<g class="obj-cook">';
  h += '<rect x="14" y="612" width="118" height="100" rx="6" fill="#e9e1d6" stroke="#cdbfae"/><rect x="14" y="612" width="118" height="12" rx="4" fill="#d6cabb"/>';
  h += '<circle cx="46" cy="650" r="15" fill="#4a4540"/><circle cx="46" cy="650" r="9" fill="#6b645d"/>';
  h += '<circle cx="98" cy="650" r="15" fill="#4a4540"/><circle cx="98" cy="650" r="9" fill="#6b645d"/>';
  h += '<rect x="80" y="626" width="36" height="20" rx="4" fill="#c4c9cf"/><rect x="114" y="632" width="14" height="4" rx="2" fill="#555"/>';
  h += '<rect x="22" y="680" width="44" height="24" rx="3" fill="#ddd2c4"/><rect x="74" y="680" width="50" height="24" rx="3" fill="#ddd2c4"/>';
  h += '</g>';
  // plant on floor
  h += '<g transform="translate(306,600) scale(1.6)"><g class="anim plant">';
  h += '<rect x="6" y="26" width="20" height="16" rx="3" fill="#c9846a"/>';
  h += '<path d="M16 28 C6 6, 0 16, 8 28 Z" fill="#6f9b62"/>';
  h += '<path d="M16 28 C28 4, 36 16, 24 28 Z" fill="#5e8a55"/>';
  h += '<path d="M16 26 C15 2, 22 0, 19 24 Z" fill="#7eae6c"/>';
  h += '</g></g>';
  if (better) {
    // floor lamp
    h += '<rect x="372" y="330" width="4" height="120" fill="#6d6258"/><path d="M360 330 h28 l-6 -20 h-16 z" fill="#f5d98a"/>';
  } else {
    // takeout boxes on the floor
    h += '<rect x="290" y="720" width="34" height="24" rx="3" fill="#f4f1ec" stroke="#d6cec3"/><rect x="300" y="706" width="30" height="20" rx="3" fill="#efe9e0" stroke="#d6cec3"/>';
  }
  h += '</svg>';
  return h;
}


function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
}

function cupSvg(filled, n) {
  var h = '<span class="cups" aria-label="精力">';
  for (var i = 0; i < n; i++) {
    var on = i < filled;
    h += '<svg class="cup" viewBox="0 0 20 22" width="18" height="20" aria-hidden="true">' +
      '<path d="M3 4 h11 v9 a5.5 4 0 0 1 -11 0 z" fill="' + (on ? "#6b4632" : "#efe8df") + '" stroke="#6d6258" stroke-width="1.2"/>' +
      '<path d="M14 7 c5 0 5 8 0 8" fill="none" stroke="#6d6258" stroke-width="1.2"/>' +
      '</svg>';
  }
  h += '</span>';
  return h;
}

export { deskSvg, homeSvg, cupSvg };
