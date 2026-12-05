import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Blocs & Reliques — Règles de confidentialité / Privacy policy",
  description:
    "Règles de confidentialité du jeu mobile Blocs & Reliques (Pierre Lune) : aucune donnée collectée, jeu entièrement hors ligne.",
};

const CONTACT = "rayan@vigyra.eu";
const UPDATED_FR = "5 décembre 2026";
const UPDATED_EN = "December 5, 2026";

export default function BlocsReliquesPrivacy() {
  return (
    <InfoPage kicker="Blocs & Reliques · Pierre Lune" title="Règles de confidentialité">
      <p><i>English version below.</i></p>
      <p>Dernière mise à jour : {UPDATED_FR} (version 1.0 du jeu)</p>

      <h2>Qui sommes-nous ?</h2>
      <p>
        Blocs &amp; Reliques est un jeu mobile publié sur Google Play par <b>Pierre Lune</b>, nom de studio de
        Rayan Omar TOBICHI, entrepreneur individuel (SIREN 107 666 208), Lille, France. Contact :{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2>En bref</h2>
      <ul>
        <li><b>Aucune donnée collectée</b> : pas de compte, pas de publicité, pas de mesure d&apos;audience, pas de traceur.</li>
        <li>Le jeu fonctionne <b>entièrement hors ligne</b> : l&apos;application ne demande même pas l&apos;accès à Internet.</li>
        <li>Ta progression reste <b>sur ton appareil</b>.</li>
      </ul>

      <h2>Ce qui est enregistré sur ton appareil</h2>
      <p>
        Pour que tu puisses reprendre une partie, le jeu enregistre uniquement sur ton appareil : la partie en
        cours, tes records, ta série de défis du jour et tes réglages (son, animations). Nous n&apos;y avons pas
        accès. Ces informations sont effacées si tu désinstalles le jeu ou si tu supprimes ses données dans les
        paramètres Android.
      </p>
      <p>
        Si la sauvegarde Android est activée sur ton téléphone, ces informations peuvent être incluses dans la
        sauvegarde de ton compte Google, gérée par Android selon tes propres réglages, pour que tu les retrouves
        sur un nouvel appareil. Nous n&apos;y avons pas accès non plus.
      </p>

      <h2>Partage du résultat</h2>
      <p>
        Le bouton « Partager » du défi du jour copie seulement un court texte (une grille de carrés colorés et ton
        score). Rien n&apos;est envoyé : c&apos;est toi qui choisis où le coller.
      </p>

      <h2>Permissions</h2>
      <p>Aucune.</p>

      <h2>Enfants</h2>
      <p>
        Blocs &amp; Reliques s&apos;adresse aux personnes de 13 ans et plus. Le jeu ne collecte aucune donnée,
        y compris celles des enfants.
      </p>

      <h2>Tes droits</h2>
      <p>
        Conformément au RGPD, tu peux nous écrire pour toute question sur tes données. Comme nous ne détenons
        aucune donnée te concernant, il n&apos;y a rien à consulter ni à effacer de notre côté. Tu peux aussi
        déposer une réclamation auprès de la CNIL (
        <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">cnil.fr</a>).
      </p>

      <h2>Modifications</h2>
      <p>
        Si une future version du jeu change ce qui est décrit ici (par exemple en ajoutant des publicités ou des
        achats), cette page sera mise à jour avant la publication de cette version, et la date ci-dessus sera
        modifiée.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Privacy policy (English)</h2>
      <p>Last updated: {UPDATED_EN} (game version 1.0)</p>
      <p>
        Blocs &amp; Reliques is a mobile game published on Google Play by <b>Pierre Lune</b>, the studio name of
        Rayan Omar TOBICHI, sole proprietor (SIREN 107 666 208), Lille, France. Contact:{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
      <ul>
        <li><b>No data is collected</b>: no account, no ads, no analytics, no trackers.</li>
        <li>The game works <b>fully offline</b>; the app does not even request Internet access. It requests no permissions.</li>
        <li>Your <b>progress</b> (current run, records, daily streak, settings) is stored <b>only on your device</b> and is deleted when you uninstall the game or clear its data. If Android backup is on, it may be included in your Google account backup, under your own settings.</li>
        <li>The “Share” button only copies a short result text; nothing is sent.</li>
        <li>The game is intended for people aged 13 and over; it collects no data from anyone, children included.</li>
        <li>If a future version changes this, this page will be updated before that version is released.</li>
      </ul>
      <p>Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </InfoPage>
  );
}
