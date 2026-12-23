// Stockfish pour Boum Échecs : un seul processus, lancé à la première position à
// analyser et arrêté dès qu'il ne sert plus. Les autres jeux gardent la priorité.
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const NATIF = path.join(__dirname, "moteur", "stockfish"); // compilé par Dockerfile.server
const natif = fs.existsSync(NATIF);
const CMD = natif ? [NATIF, []] : [process.execPath, ["--liftoff-only", "--max-semi-space-size=1", path.join(__dirname, "moteur", "stockfish-19-lite-single.js")]];
const BESOIN = natif ? 30 : 130; // Mo libres à avoir avant de lancer le moteur
const IDLE = +(process.env.ECHECS_IDLE_MS || 90000);
const queue = [];
let e = null, idle = null;

/** Mémoire encore libre dans le conteneur, en Mo (Infinity si pas de limite connue). */
function freeMb() {
  try { // cgroup v1
    const d = "/sys/fs/cgroup/memory/", n = (f) => +fs.readFileSync(d + f, "utf8"), max = n("memory.limit_in_bytes");
    if (max > 1e14) return Infinity;
    const cache = +(fs.readFileSync(d + "memory.stat", "utf8").match(/^total_inactive_file (\d+)/m) || [0, 0])[1];
    return (max - n("memory.usage_in_bytes") + cache) / 1048576;
  } catch {}
  try { // cgroup v2
    const max = fs.readFileSync("/sys/fs/cgroup/memory.max", "utf8").trim();
    if (max === "max") return Infinity;
    const cur = +fs.readFileSync("/sys/fs/cgroup/memory.current", "utf8");
    const cache = +(fs.readFileSync("/sys/fs/cgroup/memory.stat", "utf8").match(/^inactive_file (\d+)/m) || [0, 0])[1];
    return (+max - cur + cache) / 1048576;
  } catch { return Infinity; }
}
/** Assez de place pour le moteur sans mettre les autres salons en danger ? */
exports.available = () => {
  if (e) return true;
  const l = freeMb();
  if (l <= BESOIN) console.warn(`[echecs] moteur refusé : ${Math.round(l)} Mo libres, ${BESOIN} nécessaires`);
  return l > BESOIN;
};
exports.etat = () => ({ moteur: natif ? "natif" : "wasm", actif: !!e, libre: Math.round(Math.min(freeMb(), 99999)), serveur: Math.round(process.memoryUsage().rss / 1048576), attente: queue.length });

function boot() {
  const me = (e = { busy: null, buf: "" });
  me.p = spawn(CMD[0], CMD[1], { stdio: ["pipe", "pipe", "ignore"] });
  try { os.setPriority(me.p.pid, 10); } catch {}
  // Si la mémoire sature, c'est le moteur que le système arrête, pas le serveur de jeux.
  try { fs.writeFileSync(`/proc/${me.p.pid}/oom_score_adj`, "1000"); } catch {}
  me.p.on("error", () => {});
  me.p.stdin.on("error", () => {});
  me.p.stdout.on("data", (d) => {
    me.buf += d; let i;
    while ((i = me.buf.indexOf("\n")) >= 0) { const l = me.buf.slice(0, i).trim(); me.buf = me.buf.slice(i + 1); line(me, l); }
  });
  me.p.on("close", () => {
    if (e === me) e = null;
    const j = me.busy; me.busy = null;
    if (j) { clearTimeout(j.dog); j.tries = (j.tries || 0) + 1; if (j.tries < 3) queue.unshift(j); else j.res(null); }
    if (queue.length) setTimeout(pump, 300);
  });
  me.p.stdin.write("uci\nsetoption name Hash value 4\nsetoption name Contempt value 0\nisready\n");
}
function line(me, l) {
  const j = me.busy; if (!j) return;
  if (l.startsWith("info") && l.includes(" pv ") && !l.includes("bound")) {
    const s = l.match(/score (cp|mate) (-?\d+)/), k = l.match(/ multipv (\d+)/);
    if (s) j.lines[k ? k[1] - 1 : 0] = { cp: s[1] === "cp" ? +s[2] : +s[2] > 0 ? 10000 - 10 * s[2] : -10000 - 10 * s[2], uci: l.split(" pv ")[1].split(" ")[0] };
  } else if (l.startsWith("bestmove")) {
    me.busy = null; clearTimeout(j.dog); const b = l.split(" ")[1]; j.lines = j.lines.filter(Boolean);
    j.res(b && b !== "(none)" ? { best: b, cp: j.lines[0] ? j.lines[0].cp : 0, lines: j.lines } : null); pump();
  }
}
function pump() {
  clearTimeout(idle);
  if (!queue.length) { idle = setTimeout(exports.stop, IDLE); if (idle.unref) idle.unref(); return; }
  if (!e) boot();
  if (e.busy) return;
  const me = e, j = queue.shift(); me.busy = j; j.lines = [];
  j.dog = setTimeout(() => me.p.kill("SIGKILL"), 15000);
  me.p.stdin.write(`setoption name MultiPV value ${j.multi}\nposition fen ${j.fen}\ngo depth ${j.depth} movetime ${j.ms}${j.only ? " searchmoves " + j.only.join(" ") : ""}\n`);
}
exports.analyse = (fen, { depth = 14, ms = 400, multi = 1, only = null } = {}) =>
  new Promise((res) => { queue.push({ fen, depth, ms, multi, only, res }); pump(); });
exports.stop = () => { const me = e; e = null; if (me) me.p.kill(); };
process.on("exit", exports.stop);
