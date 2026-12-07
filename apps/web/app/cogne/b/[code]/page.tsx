import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

// Fiche publique d'une brute de Cogne, partagée depuis le jeu : leboum.fr/cogne/b/CODE
const URL = "https://mpehqdwfeccpbruuvgxg.supabase.co/functions/v1/cogne";
// clé publique du jeu (la même que dans l'appli) : elle ne donne accès qu'à la fonction de jeu
const ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wZWhxZHdmZWNjcGJydXV2Z3hnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5OTQ1MzUsImV4cCI6MjExMDU3MDUzNX0.VhOx2wwLe9sknoS7gbaBLjlmkgAThPrbUmvsIEPy-Ic";
const PLAY = "https://play.google.com/store/apps/details?id=com.pierrelune.cogne";

type Card = {
  name: string; level: number; grade: number; w: number; l: number; trophies: number;
  weapons: string[]; skills: string[]; pets: string[];
  derived: { hp: number; str: number; agi: number; spd: number };
  clan: { name: string; code: string } | null;
};

const WEAPONS: Record<string, string> = { couteau: "Couteau", sabre: "Sabre", epee: "Épée", baton: "Bâton", fouet: "Fouet", lance: "Lance", trident: "Trident", faux: "Faux", hache: "Hache", masse: "Masse", etoiles: "Étoiles" };
const PETS: Record<string, string> = { chien: "Chien", loup: "Loup", ours: "Ours" };

async function getCard(code: string): Promise<Card | null> {
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  if (clean.length !== 6) return null;
  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
      body: JSON.stringify({ op: "card", code: clean }),
      next: { revalidate: 60 },
    });
    if (!r.ok) return null;
    return (await r.json()) as Card;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { code: string } }): Promise<Metadata> {
  const c = await getCard(params.code);
  if (!c) return { title: "Cogne — brute introuvable" };
  const title = `${c.name}, brute de niveau ${c.level} — Cogne`;
  const description = `${c.w} victoires, ${c.trophies} trophées. Crée ta brute et viens l'affronter dans Cogne.`;
  return { title, description, openGraph: { title, description } };
}

const box: React.CSSProperties = { background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 16, padding: "14px 16px" };

export default async function BruteCard({ params }: { params: { code: string } }) {
  const c = await getCard(params.code);
  if (!c) {
    return (
      <InfoPage kicker="Cogne · Pierre Lune" title="Brute introuvable">
        <p>Ce code ne correspond à aucune brute en ligne. Elle a peut-être été supprimée.</p>
        <p><a href={PLAY}>Télécharger Cogne sur Google Play</a></p>
      </InfoPage>
    );
  }
  const stats: [string, number][] = [["Vie", c.derived.hp], ["Force", c.derived.str], ["Agilité", c.derived.agi], ["Vitesse", c.derived.spd]];
  const gear = [...c.weapons.map((w) => WEAPONS[w] ?? w), ...c.pets.map((p) => PETS[p] ?? p)];
  return (
    <InfoPage kicker={`Cogne · fiche de brute${c.clan ? ` · clan ${c.clan.name}` : ""}`} title={c.name}>
      <p style={{ fontSize: 18 }}>
        Niveau <b>{c.level}</b> · {c.w} victoire{c.w > 1 ? "s" : ""} · {c.l} défaite{c.l > 1 ? "s" : ""} · 🏆 {c.trophies} trophées
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, margin: "18px 0" }}>
        {stats.map(([k, v]) => (
          <div key={k} style={{ ...box, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>{v}</div>
            <div style={{ fontSize: 13 }}>{k}</div>
          </div>
        ))}
      </div>
      <h2>Équipement</h2>
      <p>{gear.length ? gear.join(" · ") : "Mains nues"}</p>
      <h2>Compétences</h2>
      <p>{c.skills.length ? `${c.skills.length} compétence${c.skills.length > 1 ? "s" : ""}` : "Aucune pour l'instant"}</p>
      {c.clan ? (<><h2>Clan</h2><p>{c.clan.name} — code <b>{c.clan.code}</b> à entrer dans le jeu (Classement → Mon clan) pour le rejoindre.</p></>) : null}
      <div style={{ ...box, marginTop: 28 }}>
        <p style={{ margin: 0 }}>
          <b>Cogne</b> : crée ta brute, elle se bat toute seule dans l&apos;arène. Monte de niveau, choisis tes armes et tes
          compétences, défie les autres joueurs.
        </p>
        <p style={{ margin: "10px 0 0" }}><a href={PLAY}>Télécharger Cogne sur Google Play</a></p>
      </div>
    </InfoPage>
  );
}
