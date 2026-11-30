export const COPY = {
  de: {
    eyebrow: 'Leichtathletik TSV Zirndorf',
    title: 'Wir stehen hinter dem TSV Zirndorf',
    lede: 'Seit Dezember 2025 gehört die Immonation GmbH zu den Partnern der Leichtathletikabteilung des TSV Zirndorf. Geschäftsführer Erman Karabacak ist persönlich Athletensponsor von Eni Kuske und Amelie Giese — und weil Spitzenleistung einen starken Unterbau braucht, fließt zusätzlich eine Zuwendung in die Nachwuchsarbeit. Bekannt gegeben hat die Partnerschaft der Verein selbst.',
    factsLabel: 'Die Partnerschaft auf einen Blick',
    facts: [
      { term: 'Seit', detail: 'Dezember 2025, bekannt gegeben vom Verein am 14. Dezember' },
      { term: 'Partner', detail: 'Leichtathletikabteilung des TSV Zirndorf' },
      // `detail` wird aus TSV_ATHLETES erzeugt — siehe `athleteDetail` unten.
      { term: 'Athletensponsoring', detail: '' },
      { term: 'Wofür', detail: 'Training, Wettkampfreisen, Equipment und die Nachwuchsarbeit' },
    ],
    quoteLabel: 'Warum wir das machen',
    quoteFootnote:
      'Zur Höhe der Unterstützung haben beide Seiten Stillschweigen vereinbart — deshalb steht hier keine Summe.',
    videoLabel: 'Der Sponsoringfilm',
    videoLede:
      'Eni Kuske, Amelie Giese und die Unterzeichnung der Vereinbarung mit dem TSV Zirndorf — 37 Sekunden, von Immonation produziert.',
    imagesLabel: 'Die Athletinnen und ihre Bilanz',
    imagesNote:
      'Die Autogrammkarten hat Immonation für den Verein produziert; sie tragen die Marke sichtbar. Die Erfolgskarten geben den Stand von Juli 2026 wieder. Für alle Aufnahmen liegen Veröffentlichungsfreigaben vor.',
    sourceLabel: 'Bekanntgabe des TSV Zirndorf im Original lesen',
    articleLabel: 'Ausführlicher Beitrag im Magazin',
  },
  en: {
    eyebrow: 'TSV Zirndorf athletics',
    title: 'We back TSV Zirndorf',
    lede: 'Since December 2025 Immonation GmbH has been one of the partners of the athletics division at TSV Zirndorf. Managing Director Erman Karabacak personally sponsors Eni Kuske and Amelie Giese — and because top performance needs a strong base beneath it, a further contribution goes to the youth programme. The partnership was announced by the club itself.',
    factsLabel: 'The partnership at a glance',
    facts: [
      { term: 'Since', detail: 'December 2025, announced by the club on 14 December' },
      { term: 'Partner', detail: 'Athletics division of TSV Zirndorf' },
      { term: 'Athlete sponsorship', detail: '' },
      {
        term: 'What it funds',
        detail: 'Training, travel to competitions, equipment, and the youth programme',
      },
    ],
    quoteLabel: 'Why we do it',
    quoteFootnote:
      'Both sides agreed to keep the size of the support confidential, so no figure appears here.',
    videoLabel: 'The sponsorship film',
    videoLede:
      'Eni Kuske, Amelie Giese, and the signing of the agreement with TSV Zirndorf — 37 seconds, produced by Immonation.',
    imagesLabel: 'The athletes and their record',
    imagesNote:
      'The autograph cards were produced by Immonation for the club and carry the brand visibly. The results cards show the standings as of July 2026. Publication releases are in place for all of this footage.',
    sourceLabel: 'Read the original announcement by TSV Zirndorf',
    articleLabel: 'Full account in the magazine',
  },
} as const
