import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "LUNE — Règles de confidentialité / Privacy policy",
  description:
    "Règles de confidentialité du jeu mobile LUNE (Pierre Lune) : publicités Google AdMob, achats via Google Play, données enregistrées sur l'appareil.",
};

const CONTACT = "rayan@vigyra.eu";
const UPDATED_FR = "4 décembre 2026";
const UPDATED_EN = "December 4, 2026";
const GOOGLE_PARTNERS = "https://policies.google.com/technologies/partner-sites";
const GOOGLE_PRIVACY = "https://policies.google.com/privacy";
const GOOGLE_ADS_SETTINGS = "https://adssettings.google.com";

export default function LunePrivacy() {
  return (
    <InfoPage kicker="LUNE · Pierre Lune" title="Règles de confidentialité">
      <p><i>English version below.</i></p>
      <p>Dernière mise à jour : {UPDATED_FR} (version 1.1 du jeu)</p>

      <h2>Qui sommes-nous ?</h2>
      <p>
        LUNE est un jeu mobile publié sur Google Play par <b>Pierre Lune</b>, nom de studio de
        Rayan Omar TOBICHI, entrepreneur individuel (SIREN 107 666 208), Lille, France. Il est le
        responsable du traitement des données décrites ici. Contact :{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2>En bref</h2>
      <ul>
        <li>Pas de compte : nous ne te demandons ni nom, ni e-mail, ni numéro de téléphone.</li>
        <li>Ta progression reste <b>sur ton appareil</b>.</li>
        <li>Le jeu affiche des <b>publicités Google AdMob</b> : Google traite pour cela certaines données de l&apos;appareil.</li>
        <li>Les <b>achats</b> passent par Google Play : nous ne voyons jamais tes moyens de paiement.</li>
      </ul>

      <h2>Ce qui est enregistré sur ton appareil</h2>
      <p>
        Ta progression (scores, étoiles, lunes et traînées débloquées, missions, réglages, achats déjà
        livrés) est enregistrée <b>uniquement sur ton appareil</b>. Nous n&apos;y avons pas accès. Elle
        est effacée si tu désinstalles le jeu ou si tu supprimes ses données dans les paramètres Android.
      </p>

      <h2>Publicités (Google AdMob)</h2>
      <p>
        LUNE affiche des vidéos que tu choisis de regarder contre une récompense, et de temps en temps
        une publicité plein écran entre deux parties (jamais pendant une partie). Ces publicités sont
        fournies par <b>Google AdMob</b> (Google Ireland Ltd / Google LLC). Pour les afficher, les
        mesurer et lutter contre la fraude, le SDK Google Mobile Ads collecte et envoie à Google :
      </p>
      <ul>
        <li>l&apos;<b>identifiant publicitaire</b> de l&apos;appareil et des identifiants techniques de l&apos;appli ;</li>
        <li>l&apos;<b>adresse IP</b> (qui permet de déduire une position approximative, au niveau du pays ou de la ville) ;</li>
        <li>des informations sur l&apos;appareil (modèle, version d&apos;Android, langue) ;</li>
        <li>tes <b>interactions avec les publicités</b> (affichage, clic) et des données de diagnostic (plantages, performances).</li>
      </ul>
      <p>
        Ces données sont traitées par Google selon ses propres règles :{" "}
        <a href={GOOGLE_PARTNERS} target="_blank" rel="noreferrer">comment Google utilise les données des applis partenaires</a>{" "}
        et <a href={GOOGLE_PRIVACY} target="_blank" rel="noreferrer">règles de confidentialité de Google</a>.
        Nous ne recevons de Google que des statistiques globales (nombre de publicités affichées, revenus).
      </p>

      <h2>Ton consentement</h2>
      <p>
        Dans l&apos;Espace économique européen, au Royaume-Uni et en Suisse, le jeu te demande ton choix au
        premier lancement, grâce au formulaire de consentement de Google (conforme au cadre IAB TCF).
        Tu peux <b>accepter</b>, <b>refuser</b> ou choisir finement. Si tu refuses, le jeu reste entièrement
        jouable et les publicités affichées ne sont pas personnalisées.
      </p>
      <p>
        Tu peux changer d&apos;avis à tout moment : dans le jeu, <b>Réglages → « Choix des pubs »</b>. Tu peux
        aussi réinitialiser ou désactiver la personnalisation de l&apos;identifiant publicitaire dans les paramètres
        Android (Google → Annonces), et gérer tes préférences sur{" "}
        <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
      </p>

      <h2>Achats intégrés (Google Play)</h2>
      <p>
        Les achats (« Sans publicités », sacs d&apos;étoiles, Pack Galaxie) sont traités par{" "}
        <b>Google Play</b>. Le paiement se fait chez Google : nous ne recevons ni tes coordonnées bancaires
        ni ton adresse e-mail. Le jeu reçoit seulement de Google la confirmation de l&apos;achat (produit acheté et
        numéro de commande), qu&apos;il garde sur ton appareil pour te livrer l&apos;achat et le restaurer.
      </p>

      <h2>Autorisations demandées</h2>
      <ul>
        <li><b>Internet</b> : pour les publicités et les achats.</li>
        <li><b>Identifiant publicitaire</b> : pour les publicités (voir plus haut).</li>
        <li><b>Facturation Google Play</b> : pour les achats.</li>
        <li><b>Vibreur</b> : retours haptiques pendant le jeu (désactivables dans les réglages).</li>
      </ul>

      <h2>Durée de conservation</h2>
      <p>
        Les données sur ton appareil restent tant que le jeu est installé. Les données traitées par Google
        sont conservées selon les règles de Google indiquées ci-dessus. Nous ne conservons aucune donnée
        personnelle de notre côté.
      </p>

      <h2>Enfants</h2>
      <p>
        LUNE s&apos;adresse aux personnes de 13 ans et plus et n&apos;est pas conçu pour les enfants plus jeunes.
        Nous ne collectons sciemment aucune donnée concernant des enfants de moins de 13 ans.
      </p>

      <h2>Tes droits</h2>
      <p>
        Conformément au RGPD, tu peux demander l&apos;accès, la rectification ou l&apos;effacement de données te
        concernant, et t&apos;opposer à leur traitement. Comme nous ne détenons aucune donnée te concernant,
        les demandes portant sur les publicités sont à adresser à Google (liens ci-dessus) ; tu peux aussi
        nous écrire et nous t&apos;aiderons. Tu peux également déposer une réclamation auprès de la CNIL
        (<a href="https://www.cnil.fr" target="_blank" rel="noreferrer">cnil.fr</a>).
      </p>

      <h2>Modifications</h2>
      <p>
        Si une future version du jeu change ce qui est décrit ici, cette page sera mise à jour avant la
        publication de cette version, et la date ci-dessus sera modifiée.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Privacy policy (English)</h2>
      <p>Last updated: {UPDATED_EN} (game version 1.1)</p>
      <p>
        LUNE is a mobile game published on Google Play by <b>Pierre Lune</b>, the studio name of Rayan Omar TOBICHI,
        sole proprietor (SIREN 107 666 208), Lille, France, who is the data controller. Contact:{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
      <ul>
        <li><b>No account</b>: we never ask for your name, email or phone number.</li>
        <li>Your <b>progress</b> (scores, stars, unlocked items, settings, delivered purchases) is stored <b>only on your device</b> and is deleted when you uninstall the game or clear its data.</li>
        <li>
          <b>Ads (Google AdMob)</b>: the game shows optional reward videos and occasional full-screen ads between runs.
          To serve and measure ads and prevent fraud, the Google Mobile Ads SDK collects and sends to Google the device
          <b> advertising ID</b>, app identifiers, the <b>IP address</b> (approximate location), device information,
          ad interactions and diagnostics. See{" "}
          <a href={GOOGLE_PARTNERS} target="_blank" rel="noreferrer">how Google uses data from partner apps</a> and the{" "}
          <a href={GOOGLE_PRIVACY} target="_blank" rel="noreferrer">Google Privacy Policy</a>. We only receive aggregate statistics.
        </li>
        <li>
          <b>Consent</b>: in the EEA, the UK and Switzerland the game asks for your choice on first launch with Google&apos;s
          consent form (IAB TCF). You can accept, refuse or choose in detail; if you refuse, ads are not personalised and the
          game remains fully playable. Change your choice anytime in <b>Settings → “Ad choices”</b>, and manage your advertising
          ID in Android settings or at <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
        </li>
        <li>
          <b>In-app purchases</b> are processed by <b>Google Play</b>. We never receive your payment details or email; the game only
          receives the purchase confirmation (product and order number) and keeps it on your device to deliver and restore it.
        </li>
        <li><b>Permissions</b>: Internet and advertising ID (ads), Google Play billing (purchases), vibration (haptics).</li>
        <li>LUNE is intended for people aged 13 and over; we do not knowingly collect data from children under 13.</li>
        <li>Under the GDPR you may request access, correction or deletion and object to processing; ad-related requests go to Google, and we are happy to help. You may also complain to your data protection authority.</li>
      </ul>
      <p>If a future version changes this, this page will be updated before that version is released.</p>
      <p>Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </InfoPage>
  );
}
