import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Blocs & Reliques — Règles de confidentialité / Privacy policy",
  description:
    "Règles de confidentialité du jeu mobile Blocs & Reliques (Pierre Lune) : publicités Google AdMob, achats via Google Play ou l'App Store, progression enregistrée sur l'appareil.",
};

const CONTACT = "rayan@vigyra.eu";
const UPDATED_FR = "5 décembre 2026";
const UPDATED_EN = "December 5, 2026";
const GOOGLE_PARTNERS = "https://policies.google.com/technologies/partner-sites";
const GOOGLE_PRIVACY = "https://policies.google.com/privacy";
const GOOGLE_ADS_SETTINGS = "https://adssettings.google.com";

export default function BlocsReliquesPrivacy() {
  return (
    <InfoPage kicker="Blocs & Reliques · Pierre Lune" title="Règles de confidentialité">
      <p><i>English version below.</i></p>
      <p>Dernière mise à jour : {UPDATED_FR} (version 1.1 du jeu)</p>

      <h2>Qui sommes-nous ?</h2>
      <p>
        Blocs &amp; Reliques est un jeu mobile publié sur Google Play et sur l&apos;App Store par{" "}
        <b>Pierre Lune</b>, nom de studio de Rayan Omar TOBICHI, entrepreneur individuel (SIREN 107 666 208),
        Lille, France. Il est le responsable du traitement des données décrites ici. Contact :{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2>En bref</h2>
      <ul>
        <li>Pas de compte : nous ne te demandons ni nom, ni e-mail, ni numéro de téléphone.</li>
        <li>Ta progression reste <b>sur ton appareil</b>, et le jeu se joue aussi hors ligne.</li>
        <li>La version 1.0 (Android) ne contient ni publicité ni achat et ne collecte aucune donnée.</li>
        <li>À partir de la version 1.1 (Android et iPhone), le jeu affiche des <b>publicités Google AdMob</b> : Google traite pour cela certaines données de l&apos;appareil.</li>
        <li>Les <b>achats</b> passent par Google Play ou par l&apos;App Store : nous ne voyons jamais tes moyens de paiement.</li>
        <li>L&apos;achat « Sans pub » retire les publicités : le jeu ne charge alors plus aucune publicité.</li>
      </ul>

      <h2>Ce qui est enregistré sur ton appareil</h2>
      <p>
        Pour que tu puisses reprendre une partie, le jeu enregistre <b>uniquement sur ton appareil</b> : la partie en
        cours, tes records, ta série de défis du jour, tes réglages (son, langue, thème, animations), les thèmes
        débloqués et les achats déjà confirmés par la boutique de ton téléphone. Nous n&apos;y avons pas accès.
        Ces informations sont effacées si tu désinstalles le jeu (ou, sur Android, si tu supprimes ses données
        dans les paramètres).
      </p>
      <p>
        Si la sauvegarde de ton téléphone est activée (compte Google sur Android, iCloud sur iPhone), ces
        informations peuvent y être incluses, selon tes propres réglages. Nous n&apos;y avons pas accès non plus.
      </p>

      <h2>Publicités (Google AdMob)</h2>
      <p>
        Blocs &amp; Reliques propose des vidéos que tu choisis de regarder contre un bonus (une seconde chance,
        une relance, d&apos;autres reliques), et de temps en temps une publicité plein écran entre deux parties
        (jamais pendant une partie, jamais dans le défi du jour). Ces publicités sont fournies par{" "}
        <b>Google AdMob</b> (Google Ireland Ltd / Google LLC). Pour les afficher, les mesurer et lutter contre la
        fraude, le SDK Google Mobile Ads collecte et envoie à Google :
      </p>
      <ul>
        <li>l&apos;<b>identifiant publicitaire</b> de l&apos;appareil (sur iPhone, seulement si tu as autorisé le suivi) et des identifiants techniques de l&apos;appli ;</li>
        <li>l&apos;<b>adresse IP</b> (qui permet de déduire une position approximative, au niveau du pays ou de la ville) ;</li>
        <li>des informations sur l&apos;appareil (modèle, version du système, langue, type de réseau) ;</li>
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
        <b>Sur iPhone</b>, iOS te pose en plus sa propre question : « Autoriser Blocs &amp; Reliques à suivre
        tes activités ? ». Si tu refuses, l&apos;identifiant publicitaire de ton iPhone n&apos;est pas transmis
        et les publicités ne sont pas personnalisées ; le jeu fonctionne exactement de la même façon.
      </p>
      <p>
        Tu peux changer d&apos;avis à tout moment : dans le jeu, <b>Réglages → « Choix publicitaires »</b>. Tu peux
        aussi modifier ce choix dans les réglages du téléphone (Android : Google → Annonces ; iPhone :
        Confidentialité et sécurité → Suivi), et gérer tes préférences sur{" "}
        <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
      </p>

      <h2>Achats intégrés (Google Play, App Store)</h2>
      <p>
        Les achats (« Sans pub », thèmes Jardin d&apos;hiver, Confiserie et Donjon, « Pack Tout ») sont traités par{" "}
        <b>Google Play</b> sur Android et par l&apos;<b>App Store d&apos;Apple</b> sur iPhone. Le paiement se fait
        chez Google ou chez Apple : nous ne recevons ni tes coordonnées bancaires ni ton adresse e-mail. Le jeu
        reçoit seulement de la boutique la confirmation de l&apos;achat (produit acheté et numéro de commande),
        qu&apos;il garde sur ton appareil pour te livrer l&apos;achat et le restaurer.
      </p>

      <h2>Partage du résultat</h2>
      <p>
        Le bouton « Partager » du défi du jour copie seulement un court texte (une grille de carrés colorés et ton
        score). Rien n&apos;est envoyé : c&apos;est toi qui choisis où le coller.
      </p>

      <h2>Autorisations demandées</h2>
      <p>Sur Android :</p>
      <ul>
        <li><b>Internet et état du réseau</b> : pour les publicités et les achats. Le jeu lui-même se joue hors ligne.</li>
        <li><b>Identifiant publicitaire</b> et services publicitaires d&apos;Android : pour les publicités (voir plus haut).</li>
        <li><b>Facturation Google Play</b> : pour les achats.</li>
        <li>Des autorisations techniques ajoutées par les services Google (tâches en arrière-plan courtes, maintien de l&apos;appareil éveillé pendant une vidéo).</li>
      </ul>
      <p>Sur iPhone : seulement l&apos;autorisation de <b>suivi</b>, facultative, décrite plus haut.</p>
      <p>Le jeu ne demande ni ta position précise, ni tes contacts, ni tes photos, ni ton micro.</p>

      <h2>Durée de conservation</h2>
      <p>
        Les données sur ton appareil restent tant que le jeu est installé. Les données traitées par Google
        sont conservées selon les règles de Google indiquées ci-dessus. Nous ne conservons aucune donnée
        personnelle de notre côté.
      </p>

      <h2>Enfants</h2>
      <p>
        Blocs &amp; Reliques s&apos;adresse aux personnes de 13 ans et plus et n&apos;est pas conçu pour les
        enfants plus jeunes. Nous ne collectons sciemment aucune donnée concernant des enfants de moins de 13 ans.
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
        publication de cette version, et la date ci-dessus sera modifiée. La version 1.0 du jeu (Android) ne
        contient ni publicité ni achat et ne collecte aucune donnée : tout ce qui concerne les publicités et les
        achats s&apos;applique à partir de la version 1.1.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Privacy policy (English)</h2>
      <p>Last updated: {UPDATED_EN} (game version 1.1)</p>
      <p>
        Blocs &amp; Reliques is a mobile game published on Google Play and on the App Store by <b>Pierre Lune</b>, the studio name of
        Rayan Omar TOBICHI, sole proprietor (SIREN 107 666 208), Lille, France, who is the data controller. Contact:{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
      <ul>
        <li><b>No account</b>: we never ask for your name, email or phone number.</li>
        <li>
          Your <b>progress</b> (current run, records, daily streak, settings, unlocked themes, confirmed purchases) is
          stored <b>only on your device</b> and is deleted when you uninstall the game or clear its data. If your
          phone&apos;s backup is on (Google account on Android, iCloud on iPhone), it may be included, under your
          own settings.
        </li>
        <li>
          <b>Ads (Google AdMob)</b>: version 1.0 (Android) has no ads or purchases and collects no data. From
          version 1.1 (Android and iPhone) the game offers optional reward videos (second chance, bonus
          reroll, other relics) and occasional full-screen ads between runs, never during a run and never in the
          daily challenge. To serve and measure ads and prevent fraud, the Google Mobile Ads SDK collects and sends to
          Google the device advertising ID (on iPhone, only if you allowed tracking) and technical identifiers, the
          IP address (approximate location), device information (model, system version, language, network type), ad
          interactions and diagnostics. See{" "}
          <a href={GOOGLE_PARTNERS} target="_blank" rel="noreferrer">how Google uses data from partner apps</a> and{" "}
          <a href={GOOGLE_PRIVACY} target="_blank" rel="noreferrer">Google&apos;s privacy policy</a>. We only receive
          aggregate statistics.
        </li>
        <li>
          <b>Consent</b>: in the EEA, the UK and Switzerland the game asks for your choice at first launch using
          Google&apos;s consent form (IAB TCF). You can accept, refuse or customise. If you refuse, the game stays fully
          playable and ads are not personalised. On iPhone, iOS also asks whether you allow the app to track your
          activity; if you decline, your advertising ID is not shared and ads are not personalised. Change your mind
          any time in <b>Settings → “Ad choices”</b>, in your phone settings (Android: Google → Ads; iPhone:
          Privacy &amp; Security → Tracking) or at{" "}
          <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
        </li>
        <li>
          <b>Purchases (Google Play, App Store)</b>: “No ads”, the Winter Garden, Candy Shop and Dungeon themes and
          the “Everything pack” are handled by Google Play on Android and by Apple&apos;s App Store on iPhone. We
          never receive your payment details or email; the game only
          gets the purchase confirmation, kept on your device to deliver and restore the purchase. With “No ads”, the
          game no longer loads any ad.
        </li>
        <li>The “Share” button only copies a short result text; nothing is sent.</li>
        <li>
          <b>Permissions</b>: on Android, Internet and network state (ads and purchases), advertising ID and Android
          ad services (ads), Google Play billing (purchases), plus technical permissions added by Google services. On
          iPhone, only the optional tracking permission. No precise location, contacts, photos or microphone.
        </li>
        <li>The game is intended for people aged 13 and over; we do not knowingly collect data about children under 13.</li>
        <li>
          Under the GDPR you may ask to access, correct or erase data about you and object to its processing. We hold
          no data about you ourselves; ad-related requests go to Google (links above), and you can write to us for help.
          You may also lodge a complaint with your data protection authority (in France, the CNIL).
        </li>
        <li>If a future version changes what is described here, this page will be updated before that version is released.</li>
      </ul>
      <p>Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </InfoPage>
  );
}
