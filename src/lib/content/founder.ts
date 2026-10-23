/**
 * Fakten zur Gründerseite `/ueber/erman-karabacak` (Kundenvorlage vom 2026-10-22,
 * `Erman_Karabacak_Immonation.html` + Begleitdokument). Der Fließtext steht in
 * `messages/{de,en}.json` unter `FounderPage`; hier liegt nur, was kein Satz ist.
 *
 * `linkedinUrl` steuert beide LinkedIn-Knöpfe und `sameAs` im Person-Schema; `null`
 * blendet sie aus.
 *
 * Die Praxis-Story der Vorlage („Aus reinem Boden wurde ein Zuhause") ist bewusst nicht
 * übernommen: Ort und Anzahl der Wohneinheiten standen dort nur als Platzhalter und
 * ließen sich nicht belegen (Entscheidung 2026-10-23).
 *
 * Porträt: `assets/Team/Erman_Karabacak_A_3-2_Teamseite.jpg`, als 4:5-Ausschnitt und
 * als 1200×630-Social-Card abgeleitet (siehe `public-derivative-map.csv`).
 */

export const FOUNDER = {
  givenName: 'Erman',
  familyName: 'Karabacak',
  portrait: { src: '/images/team/erman-karabacak.webp', width: 960, height: 1200 },
  socialImage: '/images/team/erman-karabacak-og.jpg',
  linkedinUrl: 'https://www.linkedin.com/in/erman-karabacak-72bb73211/' as string | null,
} as const
