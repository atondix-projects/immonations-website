import type { CatalogSection } from '@/components/site/templates/catalog-page'
import { REFERENCE_STORIES_ANCHOR } from '@/lib/content/reference-stories'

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
  'erlangen:roethelheimpark': {
    title: 'Immobilienpreise in Erlangen-Röthelheimpark',
    description:
      'Preisspannen für Eigentumswohnungen und Häuser im Röthelheimpark. Was beim Vergleich rund um den ehemaligen Exerzierplatz und bei der Bewertung vor Ort zählt.',
    lede: 'Der ehemalige Exerzierplatz im Röthelheimpark ist nach Angaben der Stadt Erlangen ein Naturschutzgebiet. Beim Vergleich von Immobilien rund um diese Freifläche schauen wir darauf, wohin Wohnräume und Außenflächen ausgerichtet sind und wie der Zugang zum Haus liegt.',
    answer:
      'Im Preisatlas sind Eigentumswohnungen und Häuser im Röthelheimpark getrennt ausgewertet. Für eine Wohnung kommen Etage, Balkon und Zustand des Gemeinschaftseigentums hinzu. Bei einem Haus betrachten wir auch Grundstück, Zufahrt und nutzbare Außenflächen.',
    source: {
      label: 'Stadt Erlangen, Naturschutzgebiete im Stadtgebiet',
      url: 'https://erlangen.de/aktuelles/naturschutzgebiete-in-der-stadt',
    },
    sections: [
      {
        title: 'Wohnungen am ehemaligen Exerzierplatz vergleichen',
        text: 'Ein Blick ins Grün und der tatsächliche Weg ins Freie sind zwei unterschiedliche Merkmale. Halten Sie für die Besichtigung fest, auf welcher Seite die Wohnung liegt, wie Balkon oder Terrasse erreichbar sind und was davon laut Teilungserklärung zur Wohnung gehört.',
      },
    ],
    faq: [
      {
        question: 'Gilt dieselbe Preisspanne für Häuser und Wohnungen im Röthelheimpark?',
        answer:
          'Der Preisatlas weist für beide Objektarten eigene Preisspannen aus. Für eine einzelne Immobilie wählen wir Vergleichsverkäufe mit ähnlichem Baualter, ähnlicher Aufteilung und vergleichbarer Lage.',
      },
    ],
  },
  'nuernberg:moegeldorf': {
    title: 'Immobilienpreise in Nürnberg-Mögeldorf',
    description:
      'Preisspannen für Häuser und Eigentumswohnungen in Mögeldorf. Hinweise zur Grundstücks- und Gebäudebewertung und zum Vergleich mit Verkäufen im Stadtteil.',
    lede: 'Im statistischen Bezirk Mögeldorf lagen Ende 2025 rund 21 Prozent der Wohnungen in Ein- oder Zweifamilienhäusern. Der Preisatlas weist Häuser und Eigentumswohnungen deshalb als getrennte Vergleichsgruppen aus.',
    answer:
      'Beim Verkauf eines Hauses in Mögeldorf schauen wir auf Grundstück, Zustand und dokumentierte Wohnfläche. Bei einer Eigentumswohnung berücksichtigen wir zusätzlich Etage, gemeinschaftliche Bauteile und geplante Arbeiten am Gebäude.',
    source: {
      label: 'Stadt Nürnberg, Bezirksdatenblatt Mögeldorf 2025',
      url: 'https://www.nuernberg.de/imperia/md/statistik/dokumente/bezirksdatenblatt/nbg/92-mogeldorf.pdf',
    },
    sections: [
      {
        title: 'Ein Reihenendhaus als Vergleich einordnen',
        text: 'Der Marktdatenbericht enthält einen beurkundeten Verkauf eines Reihenendhauses in Mögeldorf. Für einen Vergleich prüfen wir, ob Grundstückszuschnitt, Gartenzugang und Zustand passen. Ein Reihenmittelhaus oder ein freistehendes Haus kann bei gleicher Wohnfläche anders bewertet werden.',
        href: '/market-data',
      },
    ],
    faq: [
      {
        question: 'Welche Unterlagen helfen beim Hausverkauf in Mögeldorf?',
        answer:
          'Beginnen Sie mit Lageplan, Grundriss und Wohnflächenberechnung. Eine Aufstellung der Modernisierungen und genehmigte Pläne für Anbauten erleichtern den Vergleich.',
      },
    ],
  },
  'nuernberg:maxfeld': {
    title: 'Immobilienpreise in Nürnberg-Maxfeld',
    description:
      'Preisspannen für Häuser und Eigentumswohnungen in Maxfeld. Hinweise zur Bewertung von Altbau, Aufteilung und der Lage am Nürnberger Stadtpark.',
    lede: 'Der Nürnberger Stadtpark liegt in Maxfeld. Bei Wohnungen in seiner Umgebung prüfen wir, wie Wohnräume und Balkon ausgerichtet sind, auf welcher Etage die Wohnung liegt und welche Wege im Alltag anfallen.',
    answer:
      'Der Preisatlas führt eigene Spannen für Maxfelder Häuser und Eigentumswohnungen. Bei einer Wohnung im Altbau betrachten wir die Ausstattung der Wohnung ebenso wie Heizung, Fenster und Sanierungsbedarf des Gebäudes.',
    source: {
      label: 'Stadt Nürnberg, Parks und Grünanlagen',
      url: 'https://www.nuernberg.de/internet/stadtportal/parks.html',
    },
    sections: [
      {
        title: 'Ein Loft in Maxfeld als Vergleich nutzen',
        text: 'Im Marktdatenbericht ist ein Loftverkauf aus Maxfeld enthalten. Für eine andere Wohnung prüfen wir unter anderem Raumhöhe, Belichtung und die angesetzte Wohnfläche. Ein konkreter Verkauf hilft vor allem, wenn Grundriss und Gebäude vergleichbar sind.',
        href: '/market-data',
      },
    ],
    faq: [
      {
        question: 'Was zählt bei einer Altbauwohnung in Maxfeld zur Bewertung?',
        answer:
          'Neben Einbauzustand und Grundriss helfen die letzten Protokolle der Eigentümergemeinschaft. Daraus geht hervor, welche Arbeiten beschlossen sind und wie die Gemeinschaft sie finanziert.',
      },
    ],
  },
  'nuernberg:gostenhof': {
    title: 'Immobilienpreise in Nürnberg-Gostenhof',
    description:
      'Preisspannen für Eigentumswohnungen und Häuser in Gostenhof. Welche Unterlagen bei Altbau, Eigentümergemeinschaft und vermieteten Wohnungen helfen.',
    lede: 'Rund 97 Prozent der Wohnungen im statistischen Bezirk Gostenhof befanden sich laut Stadt Ende 2025 in Gebäuden mit mindestens drei Wohnungen. Beim Verkauf einer Eigentumswohnung lohnt es sich deshalb, den Zustand des gesamten Hauses früh zu klären.',
    answer:
      'Der Preisatlas weist Häuser und Eigentumswohnungen in Gostenhof getrennt aus. Handelt es sich um eine vermietete Wohnung, prüfen wir auch den Mietvertrag und welche Einnahmen und Ausgaben dokumentiert sind.',
    source: {
      label: 'Stadt Nürnberg, Bezirksdatenblatt Gostenhof 2025',
      url: 'https://www.nuernberg.de/imperia/md/statistik/dokumente/bezirksdatenblatt/nbg/04-gostenhof.pdf',
    },
    sections: [
      {
        title: 'Sanierungen im Mehrfamilienhaus einordnen',
        text: 'In einer modernisierten Wohnung können Küche, Bad und Böden in gutem Zustand sein, während das Haus noch Arbeiten braucht. Fragen Sie vor dem Verkauf nach Beschlüssen zu Dach, Leitungen oder Heizung und legen Sie den aktuellen Wirtschaftsplan dazu.',
      },
    ],
    faq: [
      {
        question:
          'Kann ich den Preis eines Mehrfamilienhauses auf meine Eigentumswohnung übertragen?',
        answer:
          'Für eine einzelne Wohnung sind Verkäufe ähnlicher Wohnungen die bessere Vergleichsgrundlage. Beim gesamten Mehrfamilienhaus spielen zusätzlich die Erträge und der Zustand mehrerer Einheiten eine Rolle.',
      },
    ],
  },
  'zirndorf:banderbach': {
    title: 'Immobilienpreise in Zirndorf-Banderbach',
    description:
      'Preisspannen für Häuser und Eigentumswohnungen in Banderbach. Welche Rolle Ortskern, Grundstückszuschnitt und dokumentierte Umbauten bei der Bewertung spielen.',
    lede: 'Banderbach hat nach Angaben der Stadt Zirndorf seinen dörflichen Ortskern erhalten. Bei einem Haus im Ortskern klären wir vor dem Verkauf, wie Zufahrt, Garten und mögliche Nebengebäude liegen und welche Nutzung die vorhandenen Unterlagen belegen.',
    answer:
      'Unser Preisatlas zeigt für Banderbach getrennte Werte für Häuser und Eigentumswohnungen. Beim einzelnen Haus vergleichen wir Grundstückszuschnitt, genehmigte Wohnfläche und Zustand. Bei einer Wohnung prüfen wir zusätzlich, ob Stellplatz oder Garten zur Einheit gehören.',
    source: {
      label: 'Stadt Zirndorf, Ortsteil Banderbach',
      url: 'https://www.zirndorf.de/unsere-stadt/stadtteile',
    },
    sections: [
      {
        title: 'Umbauten im Ortskern dokumentieren',
        text: 'Ein ausgebauter Dachraum oder ein Nebengebäude kann für Käufer wichtig sein. Legen Sie vorhandene Pläne und Genehmigungen bereit, damit sich genehmigte Wohnfläche, Nebenfläche und mögliche Erweiterungen bei der Bewertung auseinanderhalten lassen.',
      },
    ],
    faq: [
      {
        question:
          'Warum unterscheiden sich Häuser mit ähnlicher Wohnfläche in Banderbach im Preis?',
        answer:
          'Bei ähnlicher Wohnfläche können der nutzbare Garten, die Zufahrt, der Grundstückszuschnitt und anstehende Modernisierungen unterschiedlich ausfallen. Deshalb betrachten wir Haus und Grundstück vor Ort.',
      },
    ],
  },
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
  'nuernberg:st-johannis': {
    title: 'Immobilienpreise in Nürnberg-St. Johannis',
    description:
      'Quadratmeterpreise für Wohnungen und Häuser in St. Johannis, ein dokumentierter Altbauverkauf und Hinweise zur Bewertung Ihrer Eigentumswohnung.',
    lede: 'Rund 98 Prozent der Wohnungen im statistischen Bezirk St. Johannis lagen Ende 2024 in Gebäuden mit drei oder mehr Wohnungen. Wenn Sie eine Eigentumswohnung verkaufen, beeinflussen auch der Zustand des Hauses und geplante Arbeiten der Eigentümergemeinschaft den Preis.',
    answer:
      'Der Immonation-Preisatlas zeigt getrennte Preisspannen für Eigentumswohnungen und Häuser in St. Johannis. Für eine konkrete Wohnung kommt es unter anderem auf Etage, Ausrichtung, Zustand und die absehbaren Kosten im Gebäude an.',
    source: {
      label: 'Stadt Nürnberg, Bezirksdatenblatt St. Johannis 2024',
      url: 'https://www.nuernberg.de/imperia/md/statistik/dokumente/bezirksdatenblatt/nbg/2024/07-st-johannis.pdf',
    },
    sections: [
      {
        title: 'Eine Altbauwohnung einordnen',
        text: 'Gut ein Drittel der Wohnungen im statistischen Bezirk liegt laut Stadt in Gebäuden aus der Zeit bis 1948. Beim Vergleich zweier Altbauwohnungen hilft es, die Sanierung der Wohnung vom Zustand des gesamten Hauses zu trennen. Prüfen Sie etwa, welche Arbeiten an Fenstern, Leitungen und Heizung dokumentiert sind.',
      },
      {
        title: 'Verkaufsbeispiel aus St. Johannis',
        text: 'Immonation hat eine sanierte, denkmalgeschützte Altbauwohnung mit 87 m² in St. Johannis vermittelt. Die Kundengeschichte zeigt, wie wir die Sanierung und den Charakter der Wohnung in der Vermarktung dargestellt haben.',
        href: { pathname: '/references', hash: REFERENCE_STORIES_ANCHOR },
      },
    ],
    faq: [
      {
        question: 'Welche Unterlagen helfen beim Verkauf einer Eigentumswohnung in St. Johannis?',
        answer:
          'Für eine erste Einordnung helfen Grundriss, Wohnflächenberechnung, Teilungserklärung sowie Wirtschaftsplan und Beschlusssammlung der Eigentümergemeinschaft. Für eine sanierte Wohnung sind auch Rechnungen oder Nachweise über größere Arbeiten hilfreich.',
      },
    ],
  },
  'zirndorf:weiherhof': {
    title: 'Immobilienpreise in Zirndorf-Weiherhof',
    description:
      'Quadratmeterpreise für Häuser und Wohnungen in Weiherhof, eine lokale Verkaufsreferenz und Hinweise zur Bewertung von Garten, Terrasse und Grundstück.',
    lede: 'Die Stadt Zirndorf beschreibt, wie Weiherhof durch den Bau von Reihenhäusern und freistehenden Häusern gewachsen ist. Für einen Verkauf lohnt es sich, die passende Objektart zuerst einzugrenzen. Der Preisatlas weist Häuser und Eigentumswohnungen in Weiherhof getrennt aus.',
    answer:
      'Bei Häusern vergleichen wir unter anderem Grundstück, Haustyp und Zustand. Bei Gartenwohnungen prüfen wir zusätzlich, wie der Außenbereich erreichbar und nutzbar ist und welche Rechte sich aus den Unterlagen der Eigentümergemeinschaft ergeben.',
    source: {
      label: 'Stadt Zirndorf, Ortsteil Weiherhof',
      url: 'https://www.zirndorf.de/unsere-stadt/stadtteile',
    },
    sections: [
      {
        title: 'Ein Reihenhaus in Weiherhof verkaufen',
        text: 'Bei ähnlicher Wohnfläche können sich Reihenmittel- und Reihenendhäuser beispielsweise durch den Gartenzugang, die Belichtung und den Grundstückszuschnitt unterscheiden. Ein Lageplan und eine Aufstellung der Modernisierungen helfen, geeignete Vergleichsobjekte zu finden.',
      },
      {
        title: 'Verkaufsbeispiel einer Gartenwohnung in Weiherhof',
        text: 'Bei einer vermittelten Gartenwohnung in Weiherhof standen Terrasse und privater Außenbereich im Mittelpunkt. Die Referenz zeigt, wie Immonation den Übergang von der Wohnung in den Garten bei der Präsentation sichtbar gemacht hat.',
        href: { pathname: '/references/[slug]', params: { slug: 'zirndorf-gartenwohnung' } },
      },
    ],
    faq: [
      {
        question:
          'Was sollte ich bei einer Wohnung mit Garten in Weiherhof vor dem Verkauf klären?',
        answer:
          'Prüfen Sie, wie Terrasse und Garten in der Teilungserklärung und im Aufteilungsplan beschrieben sind. Halten Sie auch Wohnflächenberechnung, Hausgeld und aktuelle Unterlagen der Eigentümergemeinschaft bereit.',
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
