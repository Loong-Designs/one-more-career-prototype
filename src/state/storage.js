/* 本机存储（localStorage）：本局日志、上一局日志、界面偏好（字号/语言/名片）、当前版本号；0.9 起还有中途存档（omc_run）和转世继承（omc_legacy，只有解锁）。
 * 不做存档迁移：发现版本号和当前不同，就清空本游戏的键并在开始页提示。 */
var K = { ver: "omc_version", log: "omc_last_log", prev: "omc_last_log_prev", prefs: "omc_ui_prefs", run: "omc_run", legacy: "omc_legacy" };

function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

/** 版本不同 → 清空旧键，返回 true（开始页会提示一次）。 */
export function checkVersion(ver) {
  var old = get(K.ver);
  if (old === ver) return false;
  var had = false;
  try {
    Object.keys(localStorage).forEach(function (k) { if (k.indexOf("omc_") === 0) { had = true; localStorage.removeItem(k); } });
  } catch (e) {}
  set(K.ver, ver);
  return had;
}
export function saveLog(log) { set(K.log, JSON.stringify(log)); }
export function loadPrevLog() { var s = get(K.prev); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
export function savePrevLog(log) { set(K.prev, JSON.stringify(log)); }
/** 打开页面时：上次没导出的那局挪到「上一局」，开始页可以导出。 */
export function rotateLastLog() { var s = get(K.log); if (s) set(K.prev, s); }
export function loadPrefs() { try { return JSON.parse(get(K.prefs) || "{}") || {}; } catch (e) { return {}; } }
export function savePrefs(p) { set(K.prefs, JSON.stringify(p)); }
export function loadLog() { var s = get(K.log); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
/** 中途存档：整局引擎状态（含随机数进度）+ 界面状态。版本号不同时 checkVersion 会一起清掉。 */
export function saveRun(o) { set(K.run, JSON.stringify(o)); }
export function loadRun() { var s = get(K.run); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
export function clearRun() { try { localStorage.removeItem(K.run); } catch (e) {} }
export function loadLegacy() { var s = get(K.legacy); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
export function saveLegacy(o) { set(K.legacy, JSON.stringify(o)); }
