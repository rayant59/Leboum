// Boum Échecs (leboum.fr/echecs et leboum.fr/echecs/CODE) : page autonome.
// Le jeu lui-même est dans public/echecs, ses salons dans server/echecs.
const PAGE = String.raw`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Boum Échecs : les échecs entre potes</title><meta name="description" content="Stockfish choisit la pièce, à toi de trouver la case. De 1v1 à 16v16, sans compte.">
<meta name="theme-color" content="#14102A"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/echecs/style.css?4"></head>
<body>
<main id="home" class="v">
  <a class="back" href="/">← Tous les jeux</a><header class="hero"><h1>B<em>ou</em>m Échecs</h1><p class="lead">Une armée, plusieurs cerveaux. Stockfish dit quelle pièce doit bouger, jamais où. Si c'est la tienne, à toi de trouver la case.</p><div id="row16" aria-hidden="true"></div></header>
  <div class="cols">
    <section class="card"><label class="f" for="name">Ton pseudo</label><input id="name" maxlength="14" placeholder="ex. Camille" autocomplete="nickname">
      <h2>Trouver une partie</h2><div class="seg" id="qsize" role="group" aria-label="Format"></div>
      <button class="big" id="quick">Trouver une partie</button><button class="big alt" id="solo">Jouer seul avec des bots</button><p class="hint">S'il manque des joueurs, des bots prennent les places vides après 25 secondes. Un pote en retard ? Il remplace un bot. Chaque bot a son caractère : tête brûlée, froussard, gourmand…</p></section>
    <section class="card"><h2>Entre potes</h2><button class="big alt" id="host">Créer un salon privé</button>
      <form id="jf"><label class="f" for="code">Tu as un code ?</label><div class="line"><input id="code" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters"><button>Rejoindre</button></div></form>
      <h2 class="mt">Salons ouverts <small id="online"></small></h2><div id="rooms"></div></section>
  </div>
  <p class="foot">Moteur : Stockfish 19 (GPL 3). Pièces : Colin M.L. Burnett (GPL 2+).</p>
</main>
<main id="lobby" class="v" hidden>
  <header class="top"><button class="ghost" data-leave>← Quitter</button><div id="lcode"></div></header>
  <div id="lmain"></div>
</main>
<main id="game" class="v" hidden>
  <div id="call" role="status" aria-live="polite"></div>
  <aside id="tA" class="roster"></aside>
  <div class="mid"><div id="bwrap"><div id="board"></div></div><div id="solob" hidden></div><div id="bar"></div><div id="news"></div></div>
  <aside id="tB" class="roster"></aside>
  <div id="chat" hidden><div id="clog"></div><form id="cf"><input id="cin" maxlength="140" placeholder="Message à ton équipe" aria-label="Message à ton équipe"><button>Envoyer</button></form></div>
</main>
<main id="end" class="v" hidden></main>
<div id="promo" hidden></div><div id="toast" role="alert"></div>
__HOST__<script src="/echecs/app.js?3"></script></body></html>
`;

export const dynamic = "force-dynamic";

export function GET(_req: Request, { params }: { params: { code?: string[] } }) {
  const code = params.code ?? [];
  if (code.length > 1 || (code[0] && !/^[A-Za-z]{4}$/.test(code[0]))) {
    return new Response("Page introuvable", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const host = process.env.NEXT_PUBLIC_WS_HOST ?? "";
  const tag = host ? `<script>window.WS_HOST=${JSON.stringify(host).replace(/</g, "\\u003c")}</script>` : "";
  return new Response(PAGE.replace("__HOST__", tag), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
