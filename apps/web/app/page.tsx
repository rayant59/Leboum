"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { GAME_CATEGORIES, generateRoomCode, isValidRoomCode, listedGames, sanitizeName } from "@subtitles-party/shared";
import { getPlayerName, setPlayerName } from "@/lib/identity";

const TAGLINES = [
  "...trouve le mot avant que ça explose",
  "...devine l'image pixel par pixel",
  "...devine ce que je dessine",
  "...démasque l'imposteur",
  "...imite le son le plus drôle",
];

const BASE_MAX = 8;

/** Vitrine de l'accueil : TOUS les jeux du catalogue (source unique, plus de liste recopiée). */
const GAMES = listedGames().map((g) => ({
  id: g.id,
  img: g.img,
  accent: g.accent,
  name: g.name,
  desc: g.tagline,
  // Sans Pass Soirée, un salon accueille 8 joueurs : on affiche la limite de base.
  players: `${g.minPlayers}–${Math.min(g.maxPlayers, BASE_MAX)}`,
  family: GAME_CATEGORIES[g.category],
}));

const DOT_COLORS = ["rgb(var(--c-gold) / 0.7)", "rgb(var(--c-magenta) / 0.6)", "rgb(var(--c-mint) / 0.6)", "rgb(var(--c-text) / 0.5)"];
const DOTS = Array.from({ length: 14 }, (_, i) => ({
  left: ((i * 67) % 100) + "%",
  size: (3 + (i % 3) * 2) + "px",
  color: DOT_COLORS[i % DOT_COLORS.length],
  opacity: (0.35 + (i % 3) * 0.12).toFixed(2),
  dx: (i % 2 ? 1 : -1) * (10 + (i % 4) * 8) + "px",
  dur: (11 + (i % 5) * 3) + "s",
  delay: (i * 0.9).toFixed(1) + "s",
}));

type Confetto = { id: string; left: string; color: string; size: string; h: string; delay: string; dur: string };

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [typed, setTyped] = useState(" ");
  const [confetti, setConfetti] = useState<Confetto[]>([]);

  const machine = useRef<{ ti: number; chars: number; phase: "type" | "hold" | "erase" }>({ ti: 0, chars: 0, phase: "type" });
  const holdT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ct = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setName(getPlayerName()), []);

  // Typewriter : tape la punchline, la tient, l'efface, passe à la suivante.
  useEffect(() => {
    const tick = setInterval(() => {
      const m = machine.current;
      const full = TAGLINES[m.ti];
      if (m.phase === "hold") return;
      if (m.phase === "type") {
        if (m.chars < full.length) { m.chars += 1; setTyped(full.slice(0, m.chars)); return; }
        m.phase = "hold";
        holdT.current = setTimeout(() => { m.phase = "erase"; }, 1900);
        return;
      }
      if (m.chars > 0) { m.chars -= 1; setTyped(full.slice(0, m.chars) || " "); return; }
      m.ti = (m.ti + 1) % TAGLINES.length; m.phase = "type";
    }, 55);
    return () => { clearInterval(tick); if (holdT.current) clearTimeout(holdT.current); };
  }, []);

  useEffect(() => () => { if (ct.current) clearTimeout(ct.current); }, []);

  function burst() {
    const colors = ["rgb(var(--c-gold))", "rgb(var(--c-magenta))", "rgb(var(--c-mint))", "rgb(var(--c-text))", "#9184d9"];
    setConfetti(
      Array.from({ length: 46 }, (_, i) => ({
        id: Date.now() + "-" + i,
        left: (Math.random() * 100).toFixed(1) + "%",
        color: colors[i % colors.length],
        size: (6 + Math.random() * 6).toFixed(0) + "px",
        h: (9 + Math.random() * 8).toFixed(0) + "px",
        delay: (Math.random() * 0.35).toFixed(2) + "s",
        dur: (1.5 + Math.random() * 1.1).toFixed(2) + "s",
      })),
    );
    if (ct.current) clearTimeout(ct.current);
    ct.current = setTimeout(() => setConfetti([]), 3200);
  }

  function go(roomCode: string, creating = false) {
    const clean = sanitizeName(name);
    if (!clean) { setError("Choisis un pseudo pour continuer."); return; }
    setPlayerName(clean);
    burst();
    if (creating) {
      try { sessionStorage.setItem(`boum:create:${roomCode}`, "1"); } catch {}
    }
    const href = creating ? `/room/${roomCode}?create=1` : `/room/${roomCode}`;
    setTimeout(() => router.push(href), 450);
  }
  const onCreate = () => go(generateRoomCode(), true);
  function onJoin() {
    const clean = sanitizeName(name);
    if (!clean) { setError("Choisis un pseudo pour continuer."); return; }
    const c = code.trim().toUpperCase();
    if (!isValidRoomCode(c)) { setError("Ce code de partie n'existe pas (4 lettres/chiffres)."); return; }
    go(c);
  }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", overflow: "hidden", backgroundColor: "rgb(var(--c-ink))", backgroundImage: "radial-gradient(130% 120% at 50% 38%, transparent 58%, rgba(6,4,14,0.5) 100%)", fontFamily: "'Inter', system-ui, sans-serif", color: "rgb(var(--c-text))" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
        @keyframes bm-caretBlink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
        @keyframes bm-fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @keyframes bm-letterPop { 0% { opacity: 0; transform: translateY(26px) scale(0.7) rotate(-8deg); } 60% { opacity: 1; transform: translateY(-6px) scale(1.08) rotate(2deg); } 100% { opacity: 1; transform: none; } }
        @keyframes bm-goldGlow { 0%,100% { text-shadow: 0 0 18px rgb(var(--c-gold) / 0.55), 0 0 2px rgb(var(--c-gold) / 0.4); } 50% { text-shadow: 0 0 34px rgb(var(--c-gold) / 0.85), 0 0 6px rgb(var(--c-gold) / 0.6); } }
        @keyframes bm-boumRing { 0% { opacity: 0; transform: scale(0.35); } 8% { opacity: 0.55; } 42% { opacity: 0; transform: scale(1.5); } 100% { opacity: 0; transform: scale(1.5); } }
        @keyframes bm-boumKick { 0%, 84%, 100% { transform: none; } 88% { transform: scale(1.035); } 93% { transform: scale(0.99); } }
        @keyframes bm-auroraA { 0% { transform: translate(-4%,-2%) scale(1); } 50% { transform: translate(6%,5%) scale(1.18); } 100% { transform: translate(-4%,-2%) scale(1); } }
        @keyframes bm-auroraB { 0% { transform: translate(3%,4%) scale(1.1); } 50% { transform: translate(-6%,-4%) scale(1); } 100% { transform: translate(3%,4%) scale(1.1); } }
        @keyframes bm-auroraC { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(-5%,6%) scale(1.22); } 100% { transform: translate(0,0) scale(1); } }
        @keyframes bm-driftUp { 0% { transform: translateY(0) translateX(0); opacity: 0; } 12% { opacity: var(--o,0.5); } 88% { opacity: var(--o,0.5); } 100% { transform: translateY(-110px) translateX(var(--dx,0)); opacity: 0; } }
        @keyframes bm-confettiFall { 0% { transform: translateY(-14vh) rotate(0deg); opacity: 1; } 100% { transform: translateY(114vh) rotate(760deg); opacity: 0.85; } }
        @keyframes bm-sheen { 0% { transform: translateX(-140%) skewX(-18deg); } 55%, 100% { transform: translateX(340%) skewX(-18deg); } }
        @keyframes bm-shimmerLine { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
        .mn-desc { text-wrap: pretty; }
        .mn-name:focus { outline: none; border-color: rgb(var(--c-gold)); box-shadow: 0 0 0 3px rgb(var(--c-gold) / 0.15); }
        .mn-code:focus { outline: none; border-color: rgb(var(--c-magenta)); box-shadow: 0 0 0 3px rgb(var(--c-magenta) / 0.15); }
        .mn-create:hover { filter: brightness(1.05); transform: translateY(-1px); }
        .mn-create:active { transform: translateY(4px); box-shadow: 0 1px 0 rgb(var(--c-gold-dark)); }
        .mn-join:hover { filter: brightness(1.05); transform: translateY(-1px); }
        .mn-join:active { transform: translateY(4px); box-shadow: 0 1px 0 rgb(var(--c-magenta-dark)); }
        .mn-card:hover { transform: translateY(-5px); border-color: rgb(var(--c-gold) / 0.5); box-shadow: 0 18px 36px -22px rgba(0,0,0,0.95); }
        .mn-card:hover .mn-card-img { transform: scale(1.07); }
        .mn-chess { max-width: 512px; margin: 16px auto 0; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; border-radius: 16px; border: 1px solid rgb(var(--c-gold) / 0.4); background: rgb(var(--c-ink-surface) / 0.7); padding: 14px 16px; text-decoration: none; transition: transform 0.2s, border-color 0.2s; opacity: 0; animation: bm-fadeUp 0.5s ease 0.86s both; }
        .mn-chess:hover { transform: translateY(-2px); border-color: rgb(var(--c-gold)); }
        .mn-chess:focus-visible { outline: 3px solid rgb(var(--c-gold)); outline-offset: 2px; }
        .mn-chess-board { display: grid; grid-template-columns: 34px 34px; border-radius: 8px; overflow: hidden; flex: none; }
        .mn-chess-board span { height: 34px; background: #E4DCF7; }
        .mn-chess-board span:nth-child(3) { background: #8B78CF; }
        .mn-chess-board span.on { background: rgb(var(--c-gold)); }
        .mn-chess-board img { display: block; width: 34px; height: 34px; }
        .mn-chess-go { border-radius: 10px; background: rgb(var(--c-gold)); color: rgb(var(--c-ink)); font-family: var(--font-display), sans-serif; font-weight: 700; font-size: 16px; padding: 10px 18px; text-align: center; }
        @media (max-width: 480px) { .mn-chess-go { flex: 1 1 100%; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; } }
      ` }} />

      {/* aurora */}
      <div aria-hidden style={{ position: "absolute", inset: "-10% -10% 0 -10%", pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-12%", left: "12%", width: 620, height: 620, borderRadius: "50%", filter: "blur(70px)", background: "radial-gradient(circle, rgb(var(--c-gold) / 0.16), transparent 62%)", animation: "bm-auroraA 17s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "-6%", right: "4%", width: 560, height: 560, borderRadius: "50%", filter: "blur(72px)", background: "radial-gradient(circle, rgb(var(--c-magenta) / 0.14), transparent 62%)", animation: "bm-auroraB 21s ease-in-out infinite" }} />
        <div style={{ position: "absolute", top: "34%", left: "46%", width: 480, height: 480, borderRadius: "50%", filter: "blur(78px)", background: "radial-gradient(circle, rgb(var(--c-mint) / 0.09), transparent 64%)", animation: "bm-auroraC 25s ease-in-out infinite" }} />
      </div>

      {/* drifting dots */}
      <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {DOTS.map((d, i) => (
          <div key={i} style={{ position: "absolute", left: d.left, bottom: -12, width: d.size, height: d.size, borderRadius: "50%", background: d.color, ["--o" as string]: d.opacity, ["--dx" as string]: d.dx, animation: `bm-driftUp ${d.dur} linear ${d.delay} infinite` }} />
        ))}
      </div>

      {/* confetti */}
      <div aria-hidden style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 60 }}>
        {confetti.map((c) => (
          <div key={c.id} style={{ position: "absolute", top: 0, left: c.left, width: c.size, height: c.h, background: c.color, borderRadius: 2, animation: `bm-confettiFall ${c.dur} cubic-bezier(0.3,0.5,0.7,1) ${c.delay} forwards` }} />
        ))}
      </div>

      <main style={{ position: "relative", zIndex: 1, padding: "40px 16px" }}>
        <div style={{ maxWidth: 728, margin: "0 auto" }}>
        {/* hero */}
        <header style={{ marginBottom: 32, textAlign: "center" }}>
          <div style={{ marginBottom: 20, display: "flex", justifyContent: "center", opacity: 0, animation: "bm-fadeUp 0.6s ease 0.05s both" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 6, background: "rgba(0,0,0,0.85)", padding: "6px 12px", fontFamily: "var(--font-mono), monospace", fontSize: 14, letterSpacing: "0.03em", boxShadow: "0 2px 0 rgba(0,0,0,0.4)", minHeight: 20, minWidth: "min(40ch, calc(100vw - 40px))", justifyContent: "flex-start" }}>
              <span style={{ color: "rgb(var(--c-text))", display: "inline-block", whiteSpace: "pre" }}>{typed}</span>
              <span style={{ display: "inline-block", height: 16, width: 2, background: "rgb(var(--c-gold))", animation: "bm-caretBlink 1.1s step-end infinite" }} />
            </span>
          </div>

          <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div aria-hidden style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", border: "1px solid rgb(var(--c-gold) / 0.5)", opacity: 0, animation: "bm-boumRing 5.4s cubic-bezier(0.2,0.7,0.3,1) 1.1s infinite" }} />
            <div aria-hidden style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", border: "1px solid rgb(var(--c-magenta) / 0.4)", opacity: 0, animation: "bm-boumRing 5.4s cubic-bezier(0.2,0.7,0.3,1) 1.32s infinite" }} />
            <div aria-hidden style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgb(var(--c-gold) / 0.18), transparent 65%)", opacity: 0, animation: "bm-boumRing 5.4s ease-out 1.05s infinite" }} />
            <h1 style={{ position: "relative", margin: 0, fontFamily: "var(--font-display), sans-serif", fontSize: 76, fontWeight: 800, lineHeight: 0.9, letterSpacing: "-0.03em", animation: "bm-boumKick 5.4s ease-in-out 1s infinite" }}>
              <span style={{ display: "inline-flex" }}>
                <span style={{ display: "inline-block", opacity: 0, animation: "bm-letterPop 0.62s cubic-bezier(0.34,1.56,0.64,1) 0.18s both" }}>B</span>
                <span style={{ display: "inline-block", color: "rgb(var(--c-gold))", opacity: 0, animation: "bm-letterPop 0.62s cubic-bezier(0.34,1.56,0.64,1) 0.27s both, bm-goldGlow 3s ease-in-out 1s infinite" }}>o</span>
                <span style={{ display: "inline-block", color: "rgb(var(--c-gold))", opacity: 0, animation: "bm-letterPop 0.62s cubic-bezier(0.34,1.56,0.64,1) 0.36s both, bm-goldGlow 3s ease-in-out 1.15s infinite" }}>u</span>
                <span style={{ display: "inline-block", opacity: 0, animation: "bm-letterPop 0.62s cubic-bezier(0.34,1.56,0.64,1) 0.45s both" }}>m</span>
              </span>
            </h1>
          </div>

          <p style={{ margin: "18px auto 0", maxWidth: 440, fontSize: 15.5, lineHeight: 1.5, color: "#C9C2E6", opacity: 0, animation: "bm-fadeUp 0.6s ease 0.35s both" }}>
            Le party-game français entre potes. Crée un salon, partage le code, et que le meilleur gagne la soirée.
          </p>
        </header>

        {/* create / join */}
        <div style={{ maxWidth: 512, margin: "0 auto", borderRadius: 16, border: "1px solid rgb(var(--c-ink-border))", background: "rgb(var(--c-ink-surface) / 0.7)", padding: 20, backdropFilter: "blur(6px)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 12px 34px -20px rgba(0,0,0,0.85)", opacity: 0, animation: "bm-fadeUp 0.6s ease 0.44s both" }}>
          <label style={{ display: "block", opacity: 0, animation: "bm-fadeUp 0.5s ease 0.56s both" }}>
            <span style={{ marginBottom: 6, display: "block", fontSize: 14, color: "rgb(var(--c-text-muted))" }}>Ton pseudo</span>
            <input
              className="mn-name"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(null); }}
              maxLength={20}
              placeholder="ex. Camille"
              style={{ width: "100%", boxSizing: "border-box", borderRadius: 8, border: "1px solid rgb(var(--c-ink-border))", background: "rgb(var(--c-ink-deep))", padding: "10px 14px", fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: 15, color: "rgb(var(--c-text))", outline: "none", transition: "border-color 0.15s, box-shadow 0.15s" }}
            />
          </label>

          <button
            className="mn-create"
            onClick={onCreate}
            style={{ position: "relative", overflow: "hidden", marginTop: 16, width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: 16, lineHeight: 1, border: "none", borderRadius: 14, padding: "13px 20px", background: "rgb(var(--c-gold))", color: "rgb(var(--c-ink-deep))", boxShadow: "0 5px 0 rgb(var(--c-gold-dark)), 0 10px 18px -8px rgba(0,0,0,.6)", transition: "transform .08s ease, filter .12s ease, box-shadow .12s ease", opacity: 0, animation: "bm-fadeUp 0.5s ease 0.62s both" }}
          >
            Créer un salon
            <span aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 42, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", animation: "bm-sheen 4.2s ease-in-out 1.6s infinite", pointerEvents: "none" }} />
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16, fontSize: 12, color: "rgb(var(--c-text-faint))", opacity: 0, animation: "bm-fadeUp 0.5s ease 0.7s both" }}>
            <span style={{ height: 1, flex: 1, background: "linear-gradient(90deg, transparent, rgb(var(--c-ink-border)))", animation: "bm-shimmerLine 4s ease-in-out infinite" }} />
            ou rejoins des amis
            <span style={{ height: 1, flex: 1, background: "linear-gradient(90deg, rgb(var(--c-ink-border)), transparent)", animation: "bm-shimmerLine 4s ease-in-out 2s infinite" }} />
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 16, opacity: 0, animation: "bm-fadeUp 0.5s ease 0.78s both" }}>
            <input
              className="mn-code"
              value={code}
              onChange={(e) => { setCode(e.target.value.toUpperCase().slice(0, 4)); setError(null); }}
              onKeyDown={(e) => e.key === "Enter" && onJoin()}
              placeholder="CODE"
              style={{ width: 128, boxSizing: "border-box", borderRadius: 8, border: "1px solid rgb(var(--c-ink-border))", background: "rgb(var(--c-ink-deep))", padding: "10px 14px", textAlign: "center", fontFamily: "var(--font-mono), monospace", fontSize: 18, letterSpacing: "0.3em", color: "rgb(var(--c-text))", outline: "none", transition: "border-color 0.15s, box-shadow 0.15s" }}
            />
            <button
              className="mn-join"
              onClick={onJoin}
              style={{ position: "relative", overflow: "hidden", flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "var(--font-display), system-ui, sans-serif", fontWeight: 700, fontSize: 16, lineHeight: 1, border: "none", borderRadius: 14, padding: "13px 20px", background: "rgb(var(--c-magenta))", color: "#2a0716", boxShadow: "0 5px 0 rgb(var(--c-magenta-dark)), 0 10px 18px -8px rgba(0,0,0,.6)", transition: "transform .08s ease, filter .12s ease, box-shadow .12s ease" }}
            >
              Rejoindre
              <span aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 42, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)", animation: "bm-sheen 4.2s ease-in-out 3.1s infinite", pointerEvents: "none" }} />
            </button>
          </div>

          {error && <p role="alert" style={{ margin: "12px 0 0", fontSize: 14, color: "rgb(var(--c-danger))", animation: "bm-fadeUp 0.3s ease both" }}>{error}</p>}


        </div>

        {/* Boum Échecs : jeu à part, avec ses propres salons (/echecs) */}
        <a
          href="/echecs"
          className="mn-chess"
          onClick={() => { const clean = sanitizeName(name); if (clean) setPlayerName(clean); }}
        >
          <span className="mn-chess-board" aria-hidden>
            {["wR", "wN", "wB", "wQ"].map((p, i) => (
              <span key={p} className={i === 1 ? "on" : ""}><img src={`/echecs/p/kosal/${p}.svg`} alt="" draggable={false} /></span>
            ))}
          </span>
          <span style={{ minWidth: 0, flex: "1 1 200px" }}>
            <span style={{ display: "block", fontFamily: "var(--font-mono), monospace", fontSize: 11, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "rgb(var(--c-mint))" }}>Nouveau · 1v1 à 16v16</span>
            <span style={{ display: "block", fontFamily: "var(--font-display), sans-serif", fontSize: 21, fontWeight: 800, color: "rgb(var(--c-text))" }}>Boum Échecs</span>
            <span style={{ display: "block", fontSize: 14, lineHeight: 1.4, color: "rgb(var(--c-text-muted))" }}>Une seule de tes pièces est la bonne. Les autres sont des pièges.</span>
          </span>
          <span className="mn-chess-go">Jouer</span>
        </a>

        {/* games showcase */}
        </div>
        {/* Vitrine : centrée par marges automatiques (plus de translateX(-50%),
            qui tombait sur un demi-pixel à certaines largeurs → texte flou qui « vibre »). */}
        <section style={{ maxWidth: 1180, margin: "48px auto 0" }}>
          <div style={{ marginBottom: 18, textAlign: "center", opacity: 0, animation: "bm-fadeUp 0.5s ease 0.95s both" }}>
            <h2 style={{ margin: 0, translate: "7px -15px", fontFamily: "var(--font-display), sans-serif", fontSize: 24, fontWeight: 800, color: "rgb(var(--c-text))" }}>
              {GAMES.length} jeux, <span style={{ color: "rgb(var(--c-gold))" }}>une seule soirée</span>
            </h2>
          </div>
          <div className="home-games">
            {GAMES.map((g, i) => {
              const delay = (1.05 + i * 0.05).toFixed(2) + "s";
              return (
                <div key={g.id} className="mn-card" style={{ minWidth: 0, borderRadius: 16, border: `1px solid color-mix(in srgb, ${g.accent} 33.3%, transparent)`, background: "rgb(var(--c-ink-surface) / 0.6)", padding: 12, transition: "transform 0.24s cubic-bezier(0.3,1.2,0.5,1), border-color 0.24s, box-shadow 0.24s", opacity: 0, animation: `bm-fadeUp 0.55s ease ${delay} both` }}>
                  <div style={{ position: "relative", marginBottom: 12, borderRadius: 12, overflow: "hidden", boxShadow: `0 8px 26px -14px ${g.accent}` }}>
                    <img className="mn-card-img" src={g.img} alt={g.name} draggable={false} style={{ display: "block", width: "100%", aspectRatio: "1 / 1", objectFit: "cover", transition: "transform 0.5s cubic-bezier(0.2,0.8,0.2,1)" }} />
                  </div>
                  <span style={{ display: "block", margin: "0 4px 2px", fontFamily: "var(--font-mono), monospace", fontSize: 10, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: g.family.tint }}>{g.family.label}</span>
                  <h3 style={{ margin: "0 4px", fontFamily: "var(--font-display), sans-serif", fontSize: 17, fontWeight: 700, color: "rgb(var(--c-text))" }}>{g.name}</h3>
                  <p style={{ margin: "4px 4px 0", fontSize: 13.5, color: "rgb(var(--c-text-muted))", lineHeight: 1.45 }}>{g.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <SiteFooter tagline={false} />
      </main>

    </div>
  );
}
