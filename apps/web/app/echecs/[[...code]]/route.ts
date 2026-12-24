// Boum Échecs (leboum.fr/echecs et leboum.fr/echecs/CODE) : page autonome.
// Le jeu lui-même est dans public/echecs, ses salons dans server/echecs.
const PAGE = String.raw`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Boum Échecs : les échecs entre potes</title><meta name="description" content="Une seule de tes pièces est la bonne, les autres sont des pièges. Échecs en équipe de 1v1 à 16v16, sans compte.">
<meta name="theme-color" content="#1b4be0"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/echecs/style.css?6"></head>
<body>
<main id="home" class="v">
  <header class="hero"><a class="back" href="/">← Tous les jeux</a>
    <img class="k1" src="/echecs/p/kosal/wN.svg" alt=""><h1>Boum Échecs</h1><img class="k2" src="/echecs/p/kosal/bN.svg" alt="">
    <p class="lead">Une seule de tes pièces est la bonne. Les autres sont des pièges.</p></header>
  <div class="wrap">
    <div class="nom"><label for="name">Ton pseudo</label><input id="name" maxlength="14" placeholder="ex. Camille" autocomplete="nickname"></div>
    <div class="cols">
      <section><h2>En ligne</h2><button class="big" id="quick">Trouver une partie</button><p class="hint">Ça démarre dès deux joueurs. Les 16 pièces de chaque camp sont partagées entre ceux qui sont là.</p>
        <h3>Salons ouverts <small id="online"></small></h3><div id="rooms"></div></section>
      <section><h2>Entre potes</h2><button class="big alt" id="host">Créer un salon privé</button>
        <form id="jf"><label for="code">Tu as un code ?</label><div class="line"><input id="code" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters"><button>Rejoindre</button></div></form></section>
      <section><h2>Tout seul</h2><div class="seg" id="qsize" role="group" aria-label="Format"></div><div class="seg" id="qlvl" role="group" aria-label="Niveau"></div><p class="hint" id="lvlh"></p><button class="big alt" id="solo">Jouer avec des bots</button></section>
    </div>
    <section class="how"><h2>Comment on joue</h2><ol><li>Stockfish cherche le meilleur coup en secret. Si la pièce est à toi, c'est ton tour.</li><li>Quelques-unes de tes pièces s'allument. Une seule est la bonne.</li><li>Trouve-la, puis trouve sa case. Stockfish dira tout à la fin.</li></ol></section>
    <section class="ps0"><h2>Tes pièces</h2><div id="pset" role="group" aria-label="Style des pièces"></div></section>
    <p class="foot">Moteur : Stockfish 19 (GPL 3). Pièces Kosal par <a href="https://github.com/philatype/kosal">Philatype</a> (CC BY 4.0), pièces classiques par Colin M. L. Burnett (GPL 2).</p>
  </div>
</main>
<main id="lobby" class="v" hidden>
  <header class="top"><button class="ghost" data-leave>← Quitter</button><b>Boum Échecs</b></header>
  <div id="lmain"></div><div id="lcode" hidden></div>
</main>
<main id="game" class="v" hidden>
  <div id="hud"><div class="hp l" id="hpA"><i></i><span></span></div><div class="tm"><b class="sec"></b></div><div class="hp r" id="hpB"><i></i><span></span></div></div>
  <div class="side l"><div id="tA" class="ros"></div><div id="solob" hidden></div>
    <div id="chat" hidden><div id="clog"></div><form id="cf"><input id="cin" maxlength="140" placeholder="Message à ton équipe" aria-label="Message à ton équipe"><button>Envoyer</button></form></div></div>
  <div id="bwrap"><div id="board"></div></div>
  <div class="side r"><div id="tB" class="ros"></div><div id="news"></div><div id="ems"></div></div>
  <div id="call"><div id="msg" role="status" aria-live="polite"></div><b class="sec s2"></b><nav id="bar"></nav></div>
</main>
<main id="end" class="v" hidden></main>
<div id="promo" hidden></div><div id="toast" role="alert"></div>
__HOST__<script src="/echecs/app.js?5"></script></body></html>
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
