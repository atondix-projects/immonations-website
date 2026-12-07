import type { CatalogSection } from '@/components/site/templates/catalog-page'

type DistrictValuation = {
  title: string
  description: string
  lede: string
  answer: string
  sections: CatalogSection[]
  source: { label: string; url: string }
  faq: { question: string; answer: string }[]
}

export const DISTRICT_VALUATIONS: Readonly<Record<string, DistrictValuation>> = {
  'nuernberg:boxdorf': {
    title: 'Immobilienbewertung in Nürnberg-Boxdorf',
    description:
      'Ein Haus in Boxdorf bewerten lassen. Immonation prüft Grundstück, Zustand und Lage im Knoblauchsland vor Ort und sucht passende Vergleichsobjekte.',
    lede: 'Rund sieben von zehn Wohnungen in Boxdorf liegen laut Nürnberger Bezirksdatenblatt 2024 in Ein- oder Zweifamilienhäusern. Wenn Sie hier ein Haus verkaufen möchten, spielen Grundstück, Zuschnitt und Modernisierungen bei der Bewertung eine große Rolle.',
    answer:
      'Beim Termin in Boxdorf schauen wir uns Haus und Grundstück gemeinsam an. Wurde ein Dachgeschoss ausgebaut oder ein Anbau ergänzt, prüfen wir, was davon als Wohnfläche angesetzt werden kann. So lässt sich das Haus mit passenden Objekten vergleichen.',
    source: {
      label: 'Stadt Nürnberg, Bezirksdatenblatt Boxdorf 2024',
      url: 'https://www.nuernberg.de/imperia/md/statistik/dokumente/bezirksdatenblatt/nbg/2024/78-boxdorf.pdf',
    },
    sections: [
      {
        title: 'Wohnstruktur in Boxdorf',
        text: 'Das Bezirksdatenblatt zählt 846 Wohnungen in Ein- und Zweifamilienhäusern. Für den Verkauf eines Hauses ist es deshalb sinnvoll, beim Vergleich auf denselben Haustyp zu achten und Grundstücksgröße, nutzbare Außenfläche und Zustand getrennt zu betrachten.',
      },
      {
        title: 'Lage im Knoblauchsland',
        text: 'Der statistische Bezirk reicht über den Ortsteil hinaus bis zu den landwirtschaftlichen Flächen Richtung Schmalau. Für Ihr Objekt zählt die konkrete Straße. Wir schauen, wie Haus, Garten und Zufahrt liegen, wie nah die nächste größere Straße ist und welche Wege im Alltag anfallen.',
      },
      {
        title: 'Unterlagen für die Hausbewertung',
        text: 'Bringen Sie nach Möglichkeit einen Grundriss, die Wohnflächenberechnung und eine Liste der Modernisierungen mit. Bei einem Anbau oder einer zweiten Wohneinheit helfen die genehmigten Pläne, damit die Nutzung bei der Bewertung richtig berücksichtigt wird.',
      },
    ],
    faq: [
      {
        question: 'Gibt es einen veröffentlichten Quadratmeterpreis für Boxdorf?',
        answer:
          'Der Immonation-Preisatlas führt für Boxdorf keine eigene Preisspanne. Bei der Bewertung ziehen wir geeignete Vergleichsobjekte heran und prüfen das konkrete Haus samt Grundstück.',
      },
      {
        question: 'Kann ich auch ein Zweifamilienhaus in Boxdorf bewerten lassen?',
        answer:
          'Ja. Wir prüfen, wie die Einheiten geschnitten und erschlossen sind, welche Flächen dokumentiert sind und ob eine Einheit vermietet ist.',
      },
    ],
  },
  'nuernberg:st-jobst': {
    title: 'Immobilienbewertung in Nürnberg-St. Jobst',
    description:
      'Eigentumswohnung in St. Jobst bewerten lassen. Immonation prüft Mikrolage, Wohnungszustand und Unterlagen der Eigentümergemeinschaft.',
    lede: 'Rund um die Äußere Sulzbacher Straße und die Tafelstraße beschreibt die Stadt Nürnberg mehrgeschossige Wohnbebauung. Wer in St. Jobst eine Eigentumswohnung verkaufen möchte, sollte neben der Wohnung auch den Zustand des Gebäudes und geplante Arbeiten kennen.',
    answer:
      'Für die Bewertung schauen wir auf Etage, Ausrichtung, Grundriss und Modernisierungen. Bei einer Eigentumswohnung kommen das Hausgeld, anstehende Sanierungen und die Rücklage der Eigentümergemeinschaft hinzu. Diese Informationen helfen, passende Verkäufe zum Vergleich auszuwählen.',
    source: {
      label: 'Stadt Nürnberg, Stadtteilanalyse zu St. Jobst und Umgebung',
      url: 'https://www.nuernberg.de/imperia/md/jugendhilfeplanung/dokumente/analyse/27_analyse.pdf',
    },
    sections: [
      {
        title: 'Wohnlagen rund um die Tafelstraße',
        text: 'Die Stadt nennt für St. Jobst mehrgeschossige Mehrfamilienhäuser, unter anderem rund um die Äußere Sulzbacher Straße und die Tafelstraße. Bei der Besichtigung prüfen wir, ob sich die Wohnräume zur Straße oder zum Hof öffnen, wie hell sie liegen und ob Balkon oder Aufzug vorhanden sind.',
      },
      {
        title: 'Was die Eigentümergemeinschaft geplant hat',
        text: 'Wirtschaftsplan, Protokolle der Eigentümerversammlungen und die Angabe zur Rücklage zeigen, welche Kosten Käufer einplanen müssen. Ein bereits beschlossener Heizungstausch oder eine geplante Fassadensanierung kann bei der Einordnung einer Wohnung eine Rolle spielen.',
      },
      {
        title: 'Passende Vergleichswohnungen',
        text: 'Für den Vergleich suchen wir Wohnungen mit ähnlichem Baualter, ähnlicher Größe und vergleichbarem Zustand. Ein Stellplatz, ein Balkon oder ein Aufzug kann den Vergleich verändern. Das gilt auch, wenn eine Wohnung vermietet ist.',
      },
    ],
    faq: [
      {
        question: 'Welche Unterlagen helfen bei der Bewertung einer Wohnung in St. Jobst?',
        answer:
          'Am besten helfen Grundriss, Wohnflächenberechnung, Teilungserklärung, Energieausweis und die aktuellen Unterlagen der Eigentümergemeinschaft.',
      },
      {
        question: 'Gibt es eigene Preiswerte für St. Jobst im Preisatlas?',
        answer:
          'Im Immonation-Preisatlas gibt es für St. Jobst keine eigene Preisspanne. Wir wählen für Ihre Wohnung passende Vergleichsobjekte anhand von Lage, Gebäude und Ausstattung.',
      },
    ],
  },
  'schwabach:wolkersdorf': {
    title: 'Immobilienbewertung in Schwabach-Wolkersdorf',
    description:
      'Haus oder Grundstück in Wolkersdorf bewerten lassen. Immonation prüft Straßenlage, Garten, Grundstückszuschnitt und die Unterlagen zum Objekt.',
    lede: 'In den städtischen Planungsunterlagen zum Unteren Grund treffen am nördlichen Rand von Wolkersdorf bebaute Bereiche auf freie Landschaft. Für die Bewertung eines Hauses kommt es darauf an, wie Gebäude und Garten auf dem Grundstück liegen und wie das Grundstück erschlossen ist.',
    answer:
      'Wir bewerten in Wolkersdorf das Haus und seine konkrete Lage. Für einen Vergleich prüfen wir unter anderem Zufahrt, Garten, Gebäudezustand und die Ausrichtung zur Straße. Bei einem Grundstück klären wir anhand der Unterlagen, welche Nutzung bei der Bewertung zugrunde gelegt werden kann.',
    source: {
      label: 'Stadt Schwabach, Planungsunterlagen zum Unteren Grund',
      url: 'https://www.schwabach.de/images/referate/referat_4/downloads/stadtplanung/bebauungsplanverfahren/W_30_21/OeA/Begruendung.pdf#page=4',
    },
    sections: [
      {
        title: 'Hauptstraße und nördlicher Ortsrand',
        text: 'Die Stadt beschreibt im Entwurf zum Unteren Grund eine Mischung aus Wohn- und Geschäftsgebäuden südlich und südwestlich des Plangebiets. Nach Norden und Osten grenzt es an freie Landschaft. Bei der Bewertung schauen wir deshalb auf die Lage des konkreten Grundstücks und darauf, wo Wohnräume und Garten liegen.',
      },
      {
        title: 'Ein Haus mit Garten in Wolkersdorf verkaufen',
        text: 'Eines der veröffentlichten Immonation-Suchprofile nennt Wolkersdorf als mögliche Lage für ein Einfamilienhaus mit großem Garten. Beim Verkauf schauen wir, wie viel Platz tatsächlich nutzbar ist, wie der Garten vom Haus aus erreicht wird und welche Aufteilung zu den Suchkriterien passt.',
      },
      {
        title: 'Was bei einem Grundstück zu prüfen ist',
        text: 'Ein Lageplan hilft, Zuschnitt, Zufahrt und Grundstücksgrenzen zu beurteilen. Für die mögliche Bebauung prüfen wir die für das Flurstück geltenden Unterlagen. Bei einer geplanten Teilung oder Erweiterung kann eine Auskunft der Stadt sinnvoll sein.',
      },
    ],
    faq: [
      {
        question: 'Gibt es eine veröffentlichte Preisspanne für Wolkersdorf?',
        answer:
          'Für Wolkersdorf führt der Immonation-Preisatlas keine eigene Preisspanne. Die Bewertung stützt sich auf das konkrete Objekt, seine Mikrolage und geeignete Vergleichsobjekte.',
      },
      {
        question: 'Welche Unterlagen sollte ich für ein Grundstück bereithalten?',
        answer:
          'Hilfreich sind Flurstücksnummer, Lageplan und vorhandene Auskünfte zur Erschließung oder Bebauung. Bei einem bebauten Grundstück helfen zusätzlich Grundrisse und Angaben zu Modernisierungen.',
      },
    ],
  },
}
