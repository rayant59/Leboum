import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "LUNE — Règles de confidentialité / Privacy policy",
  description: "Règles de confidentialité du jeu mobile LUNE (Pierre Lune). LUNE ne collecte aucune donnée personnelle.",
};

const CONTACT = "rayan@vigyra.eu";
const UPDATED_FR = "30 novembre 2026";
const UPDATED_EN = "November 30, 2026";

export default function LunePrivacy() {
  return (
    <InfoPage kicker="LUNE · Pierre Lune" title="Règles de confidentialité">
      <p><i>English version below.</i></p>
      <p>Dernière mise à jour : {UPDATED_FR}</p>

      <h2>Qui sommes-nous ?</h2>
      <p>
        LUNE est un jeu mobile publié sur Google Play par <b>Pierre Lune</b>, nom de studio de
        Rayan Omar TOBICHI, entrepreneur individuel (SIREN 107 666 208), Lille, France.
        Contact : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2>Données collectées : aucune</h2>
      <p>LUNE ne collecte, ne transmet et ne partage <b>aucune donnée personnelle</b>. Concrètement :</p>
      <ul>
        <li>Le jeu fonctionne <b>entièrement hors ligne</b> : il ne demande pas l&apos;accès à Internet et n&apos;envoie rien à nos serveurs ni à des tiers.</li>
        <li>Il n&apos;y a <b>ni compte, ni publicité, ni achat intégré, ni outil de statistiques ou de suivi</b>, et l&apos;identifiant publicitaire de l&apos;appareil n&apos;est pas utilisé.</li>
        <li>Ta progression (scores, étoiles, lunes débloquées, réglages) est enregistrée <b>uniquement sur ton appareil</b>. Elle est effacée si tu désinstalles le jeu ou si tu supprimes ses données dans les paramètres Android.</li>
        <li>La seule autorisation demandée est le <b>vibreur</b>, pour les retours haptiques pendant le jeu.</li>
      </ul>

      <h2>Enfants</h2>
      <p>LUNE ne collecte aucune donnée, y compris auprès des enfants.</p>

      <h2>Modifications</h2>
      <p>
        Si une future version du jeu change cette situation (par exemple en ajoutant de la publicité ou des achats),
        cette page sera mise à jour avant la publication de la version concernée, et la date ci-dessus sera modifiée.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Privacy policy (English)</h2>
      <p>Last updated: {UPDATED_EN}</p>
      <p>
        LUNE is a mobile game published on Google Play by <b>Pierre Lune</b>, the studio name of Rayan Omar TOBICHI,
        sole proprietor (SIREN 107 666 208), Lille, France. Contact: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
      <p>LUNE does <b>not collect, transmit or share any personal data</b>:</p>
      <ul>
        <li>The game works <b>fully offline</b>: it does not request Internet access and sends nothing to us or to any third party.</li>
        <li>There are <b>no accounts, no ads, no in-app purchases and no analytics or tracking tools</b>, and the device advertising ID is not used.</li>
        <li>Your progress (scores, stars, unlocked moons, settings) is stored <b>only on your device</b> and is deleted when you uninstall the game or clear its data in Android settings.</li>
        <li>The only permission requested is <b>vibration</b>, for haptic feedback during play.</li>
      </ul>
      <p>LUNE does not collect any data from children or anyone else. If a future version changes this, this page will be updated before that version is released.</p>
      <p>Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </InfoPage>
  );
}
