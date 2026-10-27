import type { Locale } from '@/i18n/routing'

export type LocationHubSlug = 'zirndorf' | 'nuernberg' | 'fuerth' | 'erlangen' | 'schwabach'

export type LocationHubCopy = {
  sections: ReadonlyArray<{ heading: string; body: string }>
  faq: ReadonlyArray<{ question: string; answer: string }>
}

/**
 * Handgeschriebene Stadttexte der fünf Stadtübersichten (2026-09-23).
 *
 * Jede Aussage stützt sich auf Daten, die das Projekt bereits führt: den Preisatlas
 * (`price-atlas-data.ts` — teuerste und günstigste Stadtteile), die Suchprofile
 * (`buyer-profile-records/`), die freigegebenen Verkaufsreferenzen (`references.ts`,
 * Ortsangabe nur auf Stadtebene) und die Kundenstimmen (`testimonials.ts`). Zahlen stehen
 * bewusst nicht im Fließtext, damit Text und Daten nicht auseinanderlaufen. Die Texte
 * überschneiden sich nicht wörtlich mit den lokalen Verkaufsseiten
 * (`src/content/local-sales/copy.ts`), auf die jede Übersicht verlinkt.
 */
const LOCATION_HUB_COPY: Record<LocationHubSlug, Record<Locale, LocationHubCopy>> = {
  zirndorf: {
    de: {
      sections: [
        {
          heading: 'Unser Firmensitz, unser Heimatmarkt',
          body: 'Von der Nürnberger Straße in Zirndorf aus beraten wir die ganze Region – die Zirndorfer Lagen kennen wir deshalb nicht nur aus Statistiken, sondern aus Besichtigungen. Zu den teuersten Lagen zählen Pinderpark, Alte Veste und das Zentrum; Anwanden, Lind und Banderbach liegen etwas günstiger. Die Spanne ist deutlich enger als in Nürnberg, dafür entscheiden Grundstück, Zustand und Energiestandard umso mehr.',
        },
        {
          heading: 'Wer in Zirndorf kauft',
          body: 'Die Nähe zu Fürth und Nürnberg bringt Käufer aus der ganzen Region: junge Familien, die ein Reihenhaus in Weiherhof, Wintersdorf oder Bronnamberg suchen, Ehepaare, die nach dem Auszug der Kinder in eine kleinere Wohnung in Zirndorf oder Leichendorf wechseln wollen, und Bauherren, die in den Ortsteilen ein Grundstück für ein Doppelhaus suchen.',
        },
        {
          heading: 'Was wir in Zirndorf verkauft haben',
          body: 'In Zirndorf haben wir Einfamilienhäuser, ein Reihenmittelhaus, eine Gartenwohnung und eine Gewerbeimmobilie verkauft. Markus Burkhardt erzählt weiter unten, wie sein Verkauf abgelaufen ist.',
        },
      ],
      faq: [
        {
          question: 'Welche Zirndorfer Lagen sind am teuersten?',
          answer:
            'Laut unserem Preisatlas führen Pinderpark, Alte Veste und das Zentrum. Anwanden, Lind und Banderbach liegen am unteren Ende; der Abstand ist aber kleiner als in den Großstädten der Region.',
        },
        {
          question: 'Kann ich zur Beratung ins Büro kommen?',
          answer:
            'Ja. Unser Büro liegt in der Nürnberger Straße 18 in Zirndorf. Vereinbaren Sie vorab einen Termin, dann nehmen wir uns die Zeit für Ihr Objekt.',
        },
        {
          question: 'Verkauft Immonation auch in den Zirndorfer Ortsteilen?',
          answer:
            'Ja. Für alle acht Ortsteile von Zirndorf-Stadt bis Lind gibt es eigene Seiten, und unsere Suchprofile decken jeden davon ab.',
        },
      ],
    },
    en: {
      sections: [
        {
          heading: 'Our head office, our home market',
          body: 'We advise the whole region from Nürnberger Straße in Zirndorf, so we know Zirndorf’s locations from viewings, not just statistics. Pinderpark, Alte Veste and the centre are among the most expensive areas; Anwanden, Lind and Banderbach are somewhat more affordable. The range is much narrower than in Nuremberg, which makes plot, condition and energy standard all the more decisive.',
        },
        {
          heading: 'Who buys in Zirndorf',
          body: 'Proximity to Fürth and Nuremberg brings buyers from across the region: young families looking for a terraced house in Weiherhof, Wintersdorf or Bronnamberg, couples who want to move into a smaller flat in Zirndorf or Leichendorf once their children have left, and self-builders looking for a plot for a semi-detached house in the outer districts.',
        },
        {
          heading: 'What we have sold in Zirndorf',
          body: 'In Zirndorf we have sold detached houses, a mid-terrace house, a garden flat and a commercial property. Further down, Markus Burkhardt describes how his sale went.',
        },
      ],
      faq: [
        {
          question: 'Which Zirndorf locations are the most expensive?',
          answer:
            'According to our price atlas, Pinderpark, Alte Veste and the centre lead. Anwanden, Lind and Banderbach are at the lower end, though the gap is smaller than in the region’s larger cities.',
        },
        {
          question: 'Can I come to the office for advice?',
          answer:
            'Yes. Our office is at Nürnberger Straße 18 in Zirndorf. Arrange an appointment in advance and we will take the time your property deserves.',
        },
        {
          question: 'Does Immonation also sell in Zirndorf’s outer districts?',
          answer:
            'Yes. Each of the eight districts, from Zirndorf-Stadt to Lind, has its own page, and our buyer search profiles cover every one of them.',
        },
      ],
    },
  },
  nuernberg: {
    de: {
      sections: [
        {
          heading: 'Ein Stadtmarkt aus vielen Teilmärkten',
          body: 'Nürnberg ist unser größter Markt – und der uneinheitlichste. Erlenstegen, St. Johannis und die Gärten hinter der Veste liegen bei Häusern wie bei Wohnungen an der Spitze, Gibitzenhof, Werderau oder Rangierbahnhof am anderen Ende. Dazwischen liegt fast eine Verdopplung des Quadratmeterpreises. Deshalb bewerten wir in Nürnberg nie nach Stadtdurchschnitt, sondern nach Stadtteil, Straße und Objekt.',
        },
        {
          heading: 'Wer in Nürnberg sucht',
          body: 'Die Nachfrage ist so breit wie die Stadt: Familien suchen Einfamilienhäuser im Osten und Süden oder Doppelhaushälften im Nordwesten, Paare Altbauwohnungen in St. Johannis oder Maxfeld, Ruheständler barrierearme Wohnungen in Mögeldorf oder St. Jobst und Kapitalanleger vermietete Zweizimmerwohnungen im Westen. Für jeden Stadtteil führen wir Suchprofile, die wir vor jedem Marktstart zuerst ansprechen.',
        },
        {
          heading: 'Was wir in Nürnberg verkauft haben',
          body: 'Nürnberg ist die Stadt mit den meisten unserer Referenzen: Eigentumswohnungen in der Altstadt und im Südosten, mehrere Reihenhäuser, eine Doppelhaushälfte und ein Einfamilienhaus. Weiter unten stehen alle mit Objektart und Bildern.',
        },
      ],
      faq: [
        {
          question: 'Wie groß sind die Preisunterschiede zwischen den Nürnberger Stadtteilen?',
          answer:
            'Groß: In den teuersten Stadtteilen liegt der Quadratmeterpreis laut unserem Preisatlas fast doppelt so hoch wie in den günstigsten. Die Werte je Stadtteil finden Sie im Preisatlas.',
        },
        {
          question: 'Gibt es für meinen Nürnberger Stadtteil eine eigene Seite?',
          answer:
            'Sehr wahrscheinlich. Die Übersicht „Regionen“ verlinkt alle Nürnberger Stadtteilseiten, und unsere Suchprofile decken jeden dieser Stadtteile ab.',
        },
        {
          question: 'Worauf kommt es beim Verkauf einer Nürnberger Eigentumswohnung an?',
          answer:
            'Neben Stadtteil, Baujahr, Etage und Hausgeld vor allem auf vollständige WEG-Unterlagen – Protokolle, Wirtschaftsplan, Rücklage. Fehlen sie, stockt die Finanzierung des Käufers.',
        },
      ],
    },
    en: {
      sections: [
        {
          heading: 'One city, many sub-markets',
          body: 'Nuremberg is our largest market and the least uniform one. Erlenstegen, St. Johannis and the Gärten hinter der Veste lead for houses and flats alike, with Gibitzenhof, Werderau and Rangierbahnhof at the other end – almost double the price per square metre in between. That is why we never value a Nuremberg property by the city average, but by district, street and property.',
        },
        {
          heading: 'Who is looking in Nuremberg',
          body: 'Demand is as broad as the city: families look for detached houses in the east and south or semi-detached houses in the north-west, couples for period flats in St. Johannis or Maxfeld, retirees for step-free flats in Mögeldorf or St. Jobst, and investors for let two-room flats in the west. We keep search profiles for every district and approach them first before any listing goes live.',
        },
        {
          heading: 'What we have sold in Nuremberg',
          body: 'Nuremberg accounts for more of our references than any other city: condominiums in the old town and the south-east, several terraced houses, a semi-detached house and a detached house. All of them are shown further down with property type and photos.',
        },
      ],
      faq: [
        {
          question: 'How large are the price differences between Nuremberg districts?',
          answer:
            'Large: according to our price atlas, the most expensive districts reach almost twice the price per square metre of the most affordable ones. You will find the figures per district in the price atlas.',
        },
        {
          question: 'Is there a page for my Nuremberg district?',
          answer:
            'Very likely. The Locations overview links every Nuremberg district page, and our buyer search profiles cover each of those districts.',
        },
        {
          question: 'What matters when selling a Nuremberg condominium?',
          answer:
            'Besides district, year of construction, floor and service charge, above all complete owners’ association documents – minutes, budget and reserve fund. Without them, the buyer’s financing stalls.',
        },
      ],
    },
  },
  fuerth: {
    de: {
      sections: [
        {
          heading: 'Fürth zwischen Gründerzeit und Stadtrand',
          body: 'Fürth reicht vom Gründerzeit-Altbau in Altstadt und Südstadt bis zu ruhigen Wohnlagen in Dambach, Burgfarrnbach oder Vach. Dambach führt bei Häusern wie bei Wohnungen; Hardhöhe, Ritzmannshof und Sack liegen am unteren Ende. Bei vielen Altbauten kommt der Denkmalschutz hinzu, der Käufer anzieht, aber in der Vorbereitung Sorgfalt verlangt.',
        },
        {
          heading: 'Wer in Fürth kauft',
          body: 'Fürth lebt von der Nähe zu Nürnberg. Pendlerpaare suchen Altbauwohnungen nahe der U1, Familien Doppelhaushälften und Reihenhäuser zwischen Dambach und Oberfürberg oder im Norden bei Stadeln und Vach, Kapitalanleger vermietete Wohnungen in Innenstadt und Hardhöhe. Wir sprechen Käufer aus Fürth und aus Nürnberg an.',
        },
        {
          heading: 'Was wir in Fürth verkauft haben',
          body: 'Unsere Fürther Referenzen reichen weit über die Wohnung hinaus: eine Altbauwohnung, eine renovierte Wohnung, ein Mehrfamilienhaus und ein medizinisches Versorgungszentrum. Gerade Anlage- und Gewerbeobjekte verlangen eine andere Käuferansprache als die selbstgenutzte Wohnung.',
        },
      ],
      faq: [
        {
          question: 'Welche Fürther Lagen sind am gefragtesten?',
          answer:
            'Laut unserem Preisatlas liegen Dambach, die Altstadt und die Innenstadt bei Häusern vorn, bei Wohnungen Dambach, Eigenes Heim und Unterfürberg.',
        },
        {
          question: 'Wie verkauft man ein denkmalgeschütztes Haus in Fürth?',
          answer:
            'Mit vollständigen Unterlagen zur Denkmaleigenschaft und zu bereits genehmigten Maßnahmen. Käufer fragen nach Auflagen und nach steuerlichen Abschreibungen; die Unterlagen dazu stellen wir vor dem Marktstart zusammen.',
        },
        {
          question: 'Verkauft Immonation in Fürth auch Mehrfamilien- und Gewerbeobjekte?',
          answer:
            'Ja. In Fürth haben wir ein Mehrfamilienhaus und ein medizinisches Versorgungszentrum verkauft. Solche Objekte bieten wir gezielt Kapitalanlegern an, auf Wunsch auch ohne öffentliches Inserat.',
        },
      ],
    },
    en: {
      sections: [
        {
          heading: 'Fürth, from period buildings to the edge of town',
          body: 'Fürth ranges from late-19th-century buildings in the old town and Südstadt to quiet residential areas in Dambach, Burgfarrnbach or Vach. Dambach leads for houses and flats alike; Hardhöhe, Ritzmannshof and Sack are at the lower end. Many period buildings are also listed, which attracts buyers but calls for care in preparation.',
        },
        {
          heading: 'Who buys in Fürth',
          body: 'Fürth thrives on its proximity to Nuremberg. Commuting couples look for period flats near the U1 line, families for semi-detached and terraced houses between Dambach and Oberfürberg or in the north around Stadeln and Vach, and investors for let flats in the city centre and Hardhöhe. We approach buyers from Fürth and from Nuremberg.',
        },
        {
          heading: 'What we have sold in Fürth',
          body: 'Our Fürth references go well beyond flats: a period apartment, a renovated apartment, an apartment building and a medical centre. Investment and commercial properties in particular call for a different buyer approach than an owner-occupied flat.',
        },
      ],
      faq: [
        {
          question: 'Which Fürth locations are most in demand?',
          answer:
            'According to our price atlas, Dambach, the old town and the city centre lead for houses, and Dambach, Eigenes Heim and Unterfürberg for flats.',
        },
        {
          question: 'How do you sell a listed house in Fürth?',
          answer:
            'With complete documents on its listed status and on works already approved. Buyers ask about conditions and tax depreciation; we assemble the documents for both before marketing starts.',
        },
        {
          question:
            'Does Immonation also sell apartment buildings and commercial property in Fürth?',
          answer:
            'Yes. In Fürth we have sold an apartment building and a medical centre. We offer such properties to investors in a targeted way, without a public listing if you prefer.',
        },
      ],
    },
  },
  erlangen: {
    de: {
      sections: [
        {
          heading: 'Der teuerste Markt der Region',
          body: 'Wissenschaft, Technologie und internationale Arbeitgeber treffen in Erlangen auf knappen Wohnraum. Häuser erzielen hier im Median mehr als in jeder anderen Stadt unseres Preisatlas, und auch die Bodenrichtwerte sind die höchsten unserer Städte. Burgberg, Röthelheimpark und Sieglitzhof führen; selbst Bruck, Häusling und Hüttendorf am unteren Ende liegen noch vergleichsweise hoch.',
        },
        {
          heading: 'Wer in Erlangen kauft',
          body: 'Viele Käufer kommen über den Beruf nach Erlangen: Familien aus der Forschung suchen ein Haus mit Garten in Büchenbach, Frauenaurach oder Tennenlohe, Eltern ein Apartment fürs Studium ihres Kindes, das später als Kapitalanlage dient, und Ehepaare nach dem Hausverkauf eine kleinere Wohnung am Burgberg. Pendelwege und Schulen zählen für sie oft mehr als der letzte Quadratmeter.',
        },
        {
          heading: 'Unsere Arbeit in Erlangen',
          body: 'In Erlangen haben wir eine Eigentumswohnung verkauft, im Erlanger Umland unter anderem eine Wohnung in Herzogenaurach und ein Reihenhaus in Adelsdorf. Weil die Preise hoch sind, prüfen Käufer hier besonders genau – vollständige Unterlagen und ein belastbarer Preis sind in Erlangen die Voraussetzung für einen zügigen Verkauf.',
        },
      ],
      faq: [
        {
          question: 'Warum ist Erlangen teurer als Nürnberg oder Fürth?',
          answer:
            'Weil die Stadt wenig Fläche hat und Universität, Klinikum und Technologieunternehmen dauerhaft Nachfrage erzeugen. Unser Preisatlas zeigt für Erlanger Häuser den höchsten Median unserer Städte.',
        },
        {
          question: 'Welche Erlanger Stadtteile sind am gefragtesten?',
          answer:
            'Laut unserem Preisatlas Burgberg, Röthelheimpark und Sieglitzhof – bei Häusern wie bei Wohnungen.',
        },
        {
          question: 'Was sollte ich vor dem Verkauf eines Erlanger Grundstücks klären?',
          answer:
            'Das Baurecht: Bebauungsplan, zulässige Geschossfläche, Erschließung und mögliche Teilung entscheiden bei den hohen Erlanger Bodenrichtwerten besonders stark über den Preis.',
        },
      ],
    },
    en: {
      sections: [
        {
          heading: 'The region’s most expensive market',
          body: 'In Erlangen, science, technology and international employers meet a shortage of housing. Houses here achieve a higher median than in any other city in our price atlas, and standard land values are the highest of our cities too. Burgberg, Röthelheimpark and Sieglitzhof lead; even Bruck, Häusling and Hüttendorf at the lower end remain comparatively high.',
        },
        {
          heading: 'Who buys in Erlangen',
          body: 'Many buyers come to Erlangen through work: families from research look for a house with a garden in Büchenbach, Frauenaurach or Tennenlohe, parents for an apartment for their child’s studies that later serves as an investment, and couples for a smaller flat on the Burgberg after selling their house. For them, commuting routes and schools often matter more than the last square metre.',
        },
        {
          heading: 'Our work in Erlangen',
          body: 'In Erlangen we have sold a condominium, and in the surrounding area a flat in Herzogenaurach and a terraced house in Adelsdorf, among others. Because prices are high, buyers here check especially carefully – complete documents and a well-founded price are what make a swift sale possible in Erlangen.',
        },
      ],
      faq: [
        {
          question: 'Why is Erlangen more expensive than Nuremberg or Fürth?',
          answer:
            'Because the city has little land, and the university, the university hospital and technology companies create steady demand. Our price atlas shows the highest median for houses in Erlangen of all our cities.',
        },
        {
          question: 'Which Erlangen districts are most in demand?',
          answer:
            'According to our price atlas, Burgberg, Röthelheimpark and Sieglitzhof – for houses and flats alike.',
        },
        {
          question: 'What should I clarify before selling a plot in Erlangen?',
          answer:
            'The building rights: with Erlangen’s high land values, the development plan, permitted floor area, utilities and possible subdivision weigh especially heavily on the price.',
        },
      ],
    },
  },
  schwabach: {
    de: {
      sections: [
        {
          heading: 'Schwabach: eigenständig, nah an Nürnberg',
          body: 'Schwabach ist eine eigene Stadt mit Altstadt und gewachsenen Ortsteilen, aber mit kurzen Wegen in den Nürnberger Süden. Unser Preisatlas führt für Schwabach noch keine Stadtteilwerte. Wir bewerten hier deshalb ausschließlich über Vergleichsverkäufe, Bodenrichtwerte und die Besichtigung vor Ort – und sagen Ihnen offen, wie belastbar die Datenlage für Ihre Lage ist.',
        },
        {
          heading: 'Wer in Schwabach sucht',
          body: 'Unsere Suchprofile für Schwabach decken alle sieben Stadtteilseiten ab. Eine Familie, die im Nürnberger Süden arbeitet, sucht ein Einfamilienhaus mit großem Garten in Limbach, Wolkersdorf oder Penzendorf. Ein Paar im Ruhestand sucht einen ebenerdigen Bungalow in Unterreichenbach oder Dietersdorf. Und ein regionales Family Office sucht ein Wohn- und Geschäftshaus in Altstadt oder Forsthof, auch unter Denkmalschutz.',
        },
        {
          heading: 'Was wir in Schwabach verkauft haben',
          body: 'In Schwabach haben wir eine Eigentumswohnung verkauft. Sandra Börschlein erzählt weiter unten, wie sie den Verkauf mit uns erlebt hat.',
        },
      ],
      faq: [
        {
          question: 'Gibt es für Schwabach Quadratmeterpreise im Preisatlas?',
          answer:
            'Noch nicht. Für Schwabach bewerten wir über Vergleichsverkäufe, Bodenrichtwerte und die Besichtigung. Die Einschätzung ist kostenlos und unverbindlich.',
        },
        {
          question: 'Kann ich ein Wohn- und Geschäftshaus in Schwabach diskret verkaufen?',
          answer:
            'Ja. Für solche Objekte führen wir Suchprofile von Kapitalanlegern und bieten sie auf Wunsch ohne öffentliches Inserat an.',
        },
        {
          question: 'Welche Schwabacher Stadtteile deckt Immonation ab?',
          answer:
            'Alle sieben mit eigener Seite: Altstadt, Limbach, Wolkersdorf, Penzendorf, Unterreichenbach, Dietersdorf und Forsthof. Objekte in anderen Ortsteilen bewerten wir ebenfalls.',
        },
      ],
    },
    en: {
      sections: [
        {
          heading: 'Schwabach: independent, close to Nuremberg',
          body: 'Schwabach is a town in its own right, with an old town and established districts, yet only a short trip from southern Nuremberg. Our price atlas does not yet include district figures for Schwabach. So here we value exclusively through comparable sales, standard land values and an on-site viewing – and tell you openly how solid the data is for your location.',
        },
        {
          heading: 'Who is looking in Schwabach',
          body: 'Our Schwabach search profiles cover all seven district pages. A family working in southern Nuremberg is looking for a detached house with a large garden in Limbach, Wolkersdorf or Penzendorf. A retired couple wants a single-storey bungalow in Unterreichenbach or Dietersdorf. And a regional family office is looking for a mixed-use building in the old town or Forsthof, listed status included.',
        },
        {
          heading: 'What we have sold in Schwabach',
          body: 'In Schwabach we have sold a condominium. Further down, Sandra Börschlein describes her experience of the sale with us.',
        },
      ],
      faq: [
        {
          question: 'Does the price atlas include figures for Schwabach?',
          answer:
            'Not yet. For Schwabach we value through comparable sales, standard land values and a viewing. The assessment is free and non-binding.',
        },
        {
          question: 'Can I sell a mixed-use building in Schwabach discreetly?',
          answer:
            'Yes. We keep investor search profiles for such properties and, on request, offer them without a public listing.',
        },
        {
          question: 'Which Schwabach districts does Immonation cover?',
          answer:
            'All seven with a page of their own: Altstadt, Limbach, Wolkersdorf, Penzendorf, Unterreichenbach, Dietersdorf and Forsthof. We also value properties in other parts of town.',
        },
      ],
    },
  },
}

/** Handgeschriebener Stadttext einer Stadtübersicht. Nur serverseitig. */
export function getLocationHubCopy(slug: LocationHubSlug, locale: Locale): LocationHubCopy {
  return LOCATION_HUB_COPY[slug][locale]
}
