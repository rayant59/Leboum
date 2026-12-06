import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Cogne — Supprimer ton compte / Delete your account",
  description: "Comment supprimer ton compte en ligne du jeu Cogne (Pierre Lune) et les données associées.",
};

const CONTACT = "rayan@vigyra.eu";

export default function CogneAccountDeletion() {
  return (
    <InfoPage kicker="Cogne · Pierre Lune" title="Supprimer ton compte en ligne">
      <p><i>English version below.</i></p>

      <h2>Depuis le jeu (immédiat)</h2>
      <ol>
        <li>Ouvre Cogne.</li>
        <li>Touche le niveau de ta brute en haut à gauche de la cellule pour ouvrir <b>« Mes brutes »</b>.</li>
        <li>En bas de la carte « Compte en ligne », touche <b>« Supprimer mon compte en ligne »</b>, puis confirme.</li>
      </ol>

      <h2>Sans le jeu (par e-mail)</h2>
      <p>
        Écris à <a href={`mailto:${CONTACT}?subject=Cogne%20-%20suppression%20de%20compte`}>{CONTACT}</a> avec
        l&apos;objet « Cogne - suppression de compte » et le <b>code de récupération</b> du compte (onglet
        « Mes brutes », bouton « Afficher le code »). Le compte est supprimé sous 30 jours au plus tard.
      </p>

      <h2>Ce qui est supprimé</h2>
      <p>
        Tout ce que notre serveur détient : le compte et son code de récupération, tes brutes en ligne (nom,
        apparence, niveau, équipement), leurs trophées, leurs élèves, l&apos;historique de leurs combats et la copie de
        ta progression. Rien n&apos;est conservé après la suppression. Les données publicitaires sont gérées par
        Google (voir nos <a href="/cogne/confidentialite">règles de confidentialité</a>). Les brutes enregistrées
        sur ton téléphone restent jouables hors ligne ; désinstaller le jeu les efface.
      </p>

      <hr style={{ margin: "40px 0", border: 0, borderTop: "1px solid rgba(255,255,255,.12)" }} />

      <h2 id="en">Delete your account (English)</h2>
      <ol>
        <li>
          <b>In the game (immediate)</b>: open Cogne, tap your brute&apos;s level at the top left to open
          “Mes brutes”, then tap <b>“Supprimer mon compte en ligne”</b> (delete my online account) and confirm.
        </li>
        <li>
          <b>Without the game</b>: email <a href={`mailto:${CONTACT}`}>{CONTACT}</a> with the subject “Cogne - account
          deletion” and the account&apos;s recovery code. The account is deleted within 30 days.
        </li>
      </ol>
      <p>
        Deleted: the account and recovery code, your online brutes, their trophies, pupils, fight history and the copy
        of your progress. Nothing is kept afterwards. Brutes stored on your phone stay playable offline until you
        uninstall the game.
      </p>
    </InfoPage>
  );
}
