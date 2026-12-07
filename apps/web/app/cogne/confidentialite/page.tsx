import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Cogne — Règles de confidentialité / Privacy policy",
  description:
    "Règles de confidentialité du jeu mobile Cogne (Pierre Lune) : compte en ligne anonyme, publicités Google AdMob, achats via Google Play ou l'App Store.",
};

const CONTACT = "rayan@vigyra.eu";
const UPDATED_FR = "7 décembre 2026";
const UPDATED_EN = "December 7, 2026";
const GOOGLE_PARTNERS = "https://policies.google.com/technologies/partner-sites";
const GOOGLE_PRIVACY = "https://policies.google.com/privacy";
const GOOGLE_ADS_SETTINGS = "https://adssettings.google.com";
const SUPABASE_PRIVACY = "https://supabase.com/privacy";

export default function CognePrivacy() {
  return (
    <InfoPage kicker="Cogne · Pierre Lune" title="Règles de confidentialité">
      <p><i>English version below.</i></p>
      <p>Dernière mise à jour : {UPDATED_FR} (version 1.1 du jeu)</p>

      <h2>Qui sommes-nous ?</h2>
      <p>
        Cogne est un jeu mobile de combats automatiques publié sur Google Play et sur l&apos;App Store par{" "}
        <b>Pierre Lune</b>, nom de studio de Rayan Omar TOBICHI, entrepreneur individuel (SIREN 107 666 208),
        Lille, France. Il est le responsable du traitement des données décrites ici. Contact :{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2>En bref</h2>
      <ul>
        <li>Pas d&apos;inscription : nous ne te demandons ni nom réel, ni e-mail, ni numéro de téléphone.</li>
        <li>Le jeu crée un <b>compte en ligne anonyme</b> pour t&apos;opposer aux brutes des autres joueurs et tenir le classement.</li>
        <li>Les <b>noms de tes brutes</b> et leur apparence sont visibles par les autres joueurs.</li>
        <li>Le jeu affiche des <b>vidéos publicitaires Google AdMob</b>, uniquement quand tu choisis d&apos;en regarder une.</li>
        <li>Les <b>achats</b> de gemmes passent par Google Play ou l&apos;App Store : nous ne voyons jamais tes moyens de paiement.</li>
        <li>Tu peux <b>supprimer ton compte en ligne</b> à tout moment depuis le jeu.</li>
      </ul>

      <h2>Ce qui est enregistré sur ton appareil</h2>
      <p>
        Le jeu enregistre sur ton appareil tes brutes, ta progression, ton or et tes gemmes, tes quêtes, tes
        réglages et le jeton de ton compte en ligne. Ces informations sont effacées si tu désinstalles le jeu (ou,
        sur Android, si tu supprimes ses données). Si la sauvegarde de ton téléphone est activée, elles peuvent y
        être incluses, selon tes propres réglages.
      </p>

      <h2>Le compte en ligne</h2>
      <p>
        Au premier lancement, le jeu crée un compte anonyme sur notre serveur. Il ne contient aucune donnée
        d&apos;identité : seulement un identifiant aléatoire, un code de récupération (pour retrouver tes brutes sur
        un autre appareil), tes brutes (nom que tu as choisi, apparence, niveau, compétences, armes, animaux),
        leurs trophées et leurs élèves, l&apos;historique de leurs combats contre d&apos;autres joueurs, et une copie de
        ta progression. Le serveur reçoit aussi, comme tout site, l&apos;adresse IP de la connexion, qui n&apos;est pas
        conservée avec ton compte.
      </p>
      <p>
        Ces données servent uniquement au jeu : trouver des adversaires, calculer les combats classés, tenir le
        classement, verser l&apos;expérience gagnée par tes élèves et restaurer ta progression. Les autres joueurs
        voient le nom, l&apos;apparence, le niveau, les trophées et l&apos;équipement de tes brutes. Choisis donc un nom
        qui ne révèle pas ton identité.
      </p>
      <p>
        <b>Clans et fiche publique</b> : si ta brute rejoint un clan, le nom du clan et la liste de ses membres (nom,
        apparence, niveau, trophées des brutes) sont visibles par les autres membres et dans le classement des clans.
        Chaque brute en ligne a une fiche publique (nom, apparence, niveau, statistiques, équipement, trophées, clan),
        consultable à l&apos;adresse leboum.fr/cogne/b/ suivie de son code, que tu peux partager depuis le jeu.
        Les réactions de clan sont des messages prédéfinis (aucun texte libre), visibles par les membres du clan.
        Quand tu partages un combat, les deux brutes et le combat sont enregistrés pour être rejoués par toute
        personne qui a le lien.
      </p>
      <p>
        <b>Statistiques anonymes</b> : le jeu envoie des compteurs d&apos;usage (par exemple « une partie ouverte »,
        « un combat joué »), sans identifiant, sans appareil et sans compte rattaché : le serveur ne garde que le
        nombre total de chaque événement par jour, pour savoir quelles parties du jeu sont utilisées.
      </p>
      <p>
        Le serveur est hébergé par <b>Supabase</b> dans l&apos;Union européenne (Paris), en tant que sous-traitant
        (<a href={SUPABASE_PRIVACY} target="_blank" rel="noreferrer">règles de Supabase</a>). Les données sont
        transmises de façon chiffrée.
      </p>
      <p>
        <b>Suppression</b> : dans le jeu, onglet « Mes brutes », bouton <b>« Supprimer mon compte en ligne »</b>. Ton
        compte, tes brutes en ligne, leurs trophées et leurs combats sont alors effacés immédiatement et
        définitivement du serveur. Tes brutes restent jouables hors ligne sur ton appareil. Tu peux aussi nous
        écrire à <a href={`mailto:${CONTACT}`}>{CONTACT}</a> en indiquant le code de récupération du compte à effacer.
      </p>

      <h2>Publicités (Google AdMob)</h2>
      <p>
        Cogne propose des vidéos que tu choisis de regarder pour gagner des combats supplémentaires dans la
        journée. Il n&apos;y a pas d&apos;autre publicité. Ces vidéos sont fournies par <b>Google AdMob</b> (Google
        Ireland Ltd / Google LLC). Pour les afficher, les mesurer et lutter contre la fraude, le SDK Google Mobile
        Ads collecte et envoie à Google :
      </p>
      <ul>
        <li>l&apos;<b>identifiant publicitaire</b> de l&apos;appareil (sur iPhone, seulement si tu as autorisé le suivi) et des identifiants techniques de l&apos;appli ;</li>
        <li>l&apos;<b>adresse IP</b> (qui permet de déduire une position approximative) ;</li>
        <li>des informations sur l&apos;appareil (modèle, version du système, langue, type de réseau) ;</li>
        <li>tes <b>interactions avec les publicités</b> et des données de diagnostic (plantages, performances).</li>
      </ul>
      <p>
        Ces données sont traitées par Google selon ses propres règles :{" "}
        <a href={GOOGLE_PARTNERS} target="_blank" rel="noreferrer">comment Google utilise les données des applis partenaires</a>{" "}
        et <a href={GOOGLE_PRIVACY} target="_blank" rel="noreferrer">règles de confidentialité de Google</a>.
        Nous ne recevons de Google que des statistiques globales.
      </p>

      <h2>Ton consentement</h2>
      <p>
        Dans l&apos;Espace économique européen, au Royaume-Uni et en Suisse, le jeu te demande ton choix au premier
        lancement grâce au formulaire de consentement de Google (cadre IAB TCF). Si tu refuses, le jeu reste
        entièrement jouable et les publicités ne sont pas personnalisées. Sur iPhone, iOS te demande aussi si tu
        autorises le suivi. Tu peux changer d&apos;avis à tout moment avec le bouton <b>« Choix publicitaires »</b>{" "}
        de l&apos;onglet « Mes brutes », dans les réglages de ton téléphone, ou sur{" "}
        <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
      </p>

      <h2>Achats</h2>
      <p>
        Les packs de gemmes sont vendus par Google Play sur Android et par l&apos;App Store sur iPhone. Nous ne
        recevons ni tes moyens de paiement ni ton adresse e-mail : le jeu ne reçoit que la confirmation de
        l&apos;achat. Les gemmes servent uniquement à des objets cosmétiques et à des emplacements de brutes : elles ne
        rendent pas plus fort.
      </p>

      <h2>Notifications et vibrations</h2>
      <p>
        Si tu l&apos;acceptes, le jeu programme sur ton téléphone un rappel quand tes combats du jour sont de nouveau
        disponibles. Ce rappel est créé par le téléphone lui-même : rien n&apos;est envoyé à un serveur. Les vibrations
        pendant les combats n&apos;utilisent aucune donnée.
      </p>

      <h2>Autorisations</h2>
      <p>
        Android : Internet et état du réseau (jeu en ligne, publicités, achats), identifiant publicitaire et
        services publicitaires d&apos;Android, facturation Google Play, notifications, vibration, ainsi que des
        autorisations techniques ajoutées par les services de Google. iPhone : notifications et, en option,
        suivi publicitaire. Le jeu n&apos;accède ni à ta position précise, ni à tes contacts, photos ou micro.
      </p>

      <h2>Âge</h2>
      <p>Le jeu est destiné aux personnes de 13 ans et plus. Nous ne collectons pas sciemment de données d&apos;enfants de moins de 13 ans.</p>

      <h2>Tes droits</h2>
      <p>
        Selon le RGPD, tu peux demander l&apos;accès, la rectification ou l&apos;effacement des données qui te concernent et
        t&apos;opposer à leur traitement. Le bouton de suppression du jeu efface tout ce que nous détenons. Pour les
        données publicitaires, adresse-toi à Google (liens ci-dessus). Tu peux aussi saisir l&apos;autorité de
        protection des données (en France, la CNIL).
      </p>

      <h2>Changements</h2>
      <p>Si une future version du jeu change ce qui est décrit ici, cette page sera mise à jour avant sa publication.</p>

      <h2>Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Privacy policy (English)</h2>
      <p>Last updated: {UPDATED_EN} (game version 1.0)</p>
      <p>
        Cogne is an auto-battle mobile game published on Google Play and on the App Store by <b>Pierre Lune</b>, the
        studio name of Rayan Omar TOBICHI, sole proprietor (SIREN 107 666 208), Lille, France, who is the data
        controller. Contact: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
      <ul>
        <li><b>No sign-up</b>: we never ask for your real name, email or phone number.</li>
        <li>
          <b>Anonymous online account</b>: at first launch the game creates an account on our server holding a random
          identifier, a recovery code, your brutes (the name you chose, look, level, skills, weapons, pets), their
          trophies and pupils, their fight history against other players and a copy of your progress. It is used only
          to find opponents, resolve ranked fights, run the leaderboard and restore your progress. Other players see
          your brutes&apos; names, looks, levels, trophies and gear, so pick a name that does not reveal who you are. The
          server is hosted by <a href={SUPABASE_PRIVACY} target="_blank" rel="noreferrer">Supabase</a> in the EU
          (Paris), as a processor; data is encrypted in transit.
        </li>
        <li>
          <b>Clans and public card</b>: if your brute joins a clan, the clan name and its member list (brute names, looks,
          levels, trophies) are visible to other members and in the clan leaderboard. Each online brute has a public card
          (name, look, level, stats, gear, trophies, clan) at leboum.fr/cogne/b/ followed by its code, which you can share
          from the game. Clan reactions are preset messages (no free text) visible to clan members. When you share a fight,
          both brutes and the fight are stored so anyone with the link can replay it.
        </li>
        <li>
          <b>Anonymous statistics</b>: the game sends usage counters (e.g. “game opened”, “fight played”) with no identifier,
          device or account attached; the server only keeps the total count of each event per day.
        </li>
        <li>
          <b>Deletion</b>: in the game, “Mes brutes” tab, tap <b>“Supprimer mon compte en ligne”</b> (delete my online
          account). Your account, online brutes, trophies and fights are erased from the server immediately and for
          good; your brutes stay playable offline on your device. You can also email us with the recovery code of the
          account to delete.
        </li>
        <li>
          <b>Ads (Google AdMob)</b>: only optional reward videos that you choose to watch for extra fights. The Google
          Mobile Ads SDK collects and sends to Google the advertising ID (on iPhone, only if you allowed tracking) and
          technical identifiers, the IP address (approximate location), device information, ad interactions and
          diagnostics. See <a href={GOOGLE_PARTNERS} target="_blank" rel="noreferrer">how Google uses data from partner apps</a>{" "}
          and <a href={GOOGLE_PRIVACY} target="_blank" rel="noreferrer">Google&apos;s privacy policy</a>.
        </li>
        <li>
          <b>Consent</b>: in the EEA, the UK and Switzerland the game asks for your choice at first launch using
          Google&apos;s consent form (IAB TCF). If you refuse, the game stays fully playable and ads are not
          personalised. Change your mind any time with the <b>“Choix publicitaires”</b> (ad choices) button, in your
          phone settings or at <a href={GOOGLE_ADS_SETTINGS} target="_blank" rel="noreferrer">adssettings.google.com</a>.
        </li>
        <li>
          <b>Purchases</b>: gem packs are sold by Google Play and the App Store. We never receive your payment
          details or email. Gems only buy cosmetics and brute slots, never strength.
        </li>
        <li><b>Notifications</b>: if you allow them, a reminder is scheduled on your phone itself; nothing is sent to a server.</li>
        <li>No precise location, contacts, photos or microphone.</li>
        <li>The game is intended for people aged 13 and over; we do not knowingly collect data about children under 13.</li>
        <li>
          Under the GDPR you may ask to access, correct or erase your data and object to its processing; you may also
          complain to your data protection authority (in France, the CNIL).
        </li>
      </ul>
      <p>Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </InfoPage>
  );
}
