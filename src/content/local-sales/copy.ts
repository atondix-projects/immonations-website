import type { LocalSaleCopy, LocalSaleLocale, LocalSalePage } from './index'

/**
 * Lokale Markttexte je Stadt und Objektart (Phase B, Entwurf 2026-09-22).
 *
 * Jede Aussage stützt sich auf Daten dieser Seite — Preisatlas (Stadtteile, teuerste und
 * günstigste Lagen), Suchprofile (wer wo sucht), eigene Verkäufe — oder auf die
 * Stadtbeschreibung in `src/lib/content/locations.ts`. Zahlen stehen bewusst in den Tabellen,
 * nicht im Fließtext, damit Text und Daten nicht auseinanderlaufen.
 */
const LOCAL_SALE_COPY: Partial<
  Record<LocalSalePage['id'], Record<LocalSaleLocale, LocalSaleCopy>>
> = {
  'house-nuernberg': {
    de: {
      localText:
        'In unserem Preisatlas liegen die Quadratmeterpreise für Häuser in Erlenstegen, den Gärten hinter der Veste und St. Johannis deutlich über den Werten in Gibitzenhof, Sandreuth und Werderau. In unseren Suchprofilen finden sich zum Beispiel Familien, die ein Einfamilienhaus im Nürnberger Osten oder Süden suchen, und Käufer, die eine Doppelhaushälfte im Nordwesten suchen. Für die Bewertung Ihres Hauses schauen wir auf vergleichbare Verkäufe, das Grundstück und den energetischen Zustand.',
    },
    en: {
      localText:
        'In our price atlas, houses in Erlenstegen, Gärten hinter der Veste and St. Johannis sold for more per square metre than those in Gibitzenhof, Sandreuth and Werderau. Some of the buyers registered with us want a detached family home in the east or south of Nuremberg. Others are looking for a semi-detached house in the north-west. When we value your house, we look at comparable sales, the plot and the home’s energy performance.',
    },
  },
  'apartment-nuernberg': {
    de: {
      localText:
        'In unserem Preisatlas liegen die Werte für Eigentumswohnungen in Erlenstegen, St. Johannis und den Gärten hinter der Veste über denen in Muggenhof, Werderau und Rangierbahnhof. Auch die Suchprofile unterscheiden sich: Manche Käufer suchen einen Altbau in St. Johannis oder Maxfeld, andere eine vermietete Zweizimmerwohnung im Nürnberger Westen. Legen Sie für den Verkauf das aktuelle Hausgeld und die Unterlagen der Eigentümergemeinschaft bereit. Das hilft Käufern, laufende Kosten und geplante Arbeiten einzuschätzen.',
    },
    en: {
      localText:
        'In our price atlas, flats in Erlenstegen, St. Johannis and Gärten hinter der Veste sold for more per square metre than those in Muggenhof, Werderau and Rangierbahnhof. Some registered buyers want a period flat in St. Johannis or Maxfeld. Others are looking for a two-room flat with a tenant in the west of Nuremberg. Have the current service charge and owners’ association paperwork ready so buyers can check running costs and any planned work.',
    },
  },
  'land-nuernberg': {
    de: {
      localText:
        'Die Spanne der Bodenrichtwerte in Nürnberg ist groß: Zwischen einfachen Randlagen und gefragten innerstädtischen Richtwertgebieten liegt ein Vielfaches. Was ein Grundstück tatsächlich erzielt, entscheidet sich aber erst am Baurecht – Bebauungsplan oder Einfügen nach § 34 BauGB, mögliche Geschossfläche, Erschließung und eventuelle Baulasten. Käufer sind häufig Familien, die selbst bauen wollen, oder Bauträger, die mehrere Einheiten planen; beide rechnen unterschiedlich. Wir klären vor dem Marktstart, was auf Ihrem Grundstück zulässig ist, und bieten es der Käufergruppe an, für die es den höchsten Wert hat.',
    },
    en: {
      localText:
        'The range of standard land values in Nuremberg is wide: popular inner-city zones are worth a multiple of simple outlying areas. What a plot actually achieves, however, depends on its building rights – a development plan or fitting in under Section 34 of the Building Code, the permitted floor area, utilities and any encumbrances. Buyers are often families who want to build themselves or developers planning several units, and the two calculate differently. Before marketing starts we clarify what is permitted on your plot and offer it to the buyer group for which it is worth the most.',
    },
  },
  'house-fuerth': {
    de: {
      localText:
        'Fürth ist eng mit Nürnberg und dem Landkreis verflochten, und das spiegelt sich im Hausmarkt. An der Spitze stehen Dambach, die Altstadt und die Innenstadt; Hardhöhe, Ritzmannshof und Sack bilden das untere Ende. Unsere Suchkunden sind vor allem Familien – etwa auf der Suche nach einer Doppelhaushälfte oder einem Reihenendhaus zwischen Dambach, Burgfarrnbach und Oberfürberg oder nach einem Haus im Fürther Norden bei Stadeln und Vach. Für den Preis zählen neben der Lage vor allem Gebäudezustand und Umfeld, bei Gründerzeithäusern auch der Denkmalschutz. Wir bewerten Ihr Haus vor Ort und sprechen Käufer aus Fürth wie aus Nürnberg gezielt an.',
    },
    en: {
      localText:
        'Fürth is closely linked with Nuremberg and the surrounding county, and its housing market reflects that. Dambach, the old town and the city centre are at the top; Hardhöhe, Ritzmannshof and Sack form the lower end. Our buyers are mainly families – for example looking for a semi-detached or end-of-terrace house between Dambach, Burgfarrnbach and Oberfürberg, or a house in the north of Fürth around Stadeln and Vach. Besides location, the building’s condition and surroundings shape the price, and for late-19th-century houses listed-building status too. We value your house on site and approach buyers from Fürth and Nuremberg in a targeted way.',
    },
  },
  'apartment-fuerth': {
    de: {
      localText:
        'Der Fürther Wohnungsmarkt reicht von Gründerzeit-Altbau in der Südstadt bis zu ruhigen Wohnlagen am Stadtrand. Am teuersten sind Dambach, Eigenes Heim und Unterfürberg; Nordstadt, Ritzmannshof und Bislohe liegen am unteren Ende. Die Nachfrage kommt aus drei Richtungen: Pendlerpaare suchen Altbauwohnungen in Altstadt und Südstadt nahe der U1, Singles bezahlbare Zweizimmerwohnungen im Fürther Norden, Kapitalanleger vermietete Wohnungen in Innenstadt und Hardhöhe. Wir haben in Fürth bereits Altbau- und renovierte Wohnungen verkauft und wissen, welche Unterlagen und welche Präsentation die jeweilige Käufergruppe erwartet.',
    },
    en: {
      localText:
        'The Fürth flat market ranges from late-19th-century period flats in the Südstadt to quiet residential areas on the edge of town. Dambach, Eigenes Heim and Unterfürberg are the most expensive; Nordstadt, Ritzmannshof and Bislohe are at the lower end. Demand comes from three directions: commuting couples look for period flats in the old town and Südstadt near the U1 line, singles for affordable two-room flats in the north of Fürth, and investors for let flats in the city centre and Hardhöhe. We have already sold period and renovated flats in Fürth and know which documents and which presentation each buyer group expects.',
    },
  },
  'land-fuerth': {
    de: {
      localText:
        'In Fürth reicht die Spanne der Bodenrichtwerte von Ortsteilen am Stadtrand bis zu zentralen Lagen nahe Nürnberg. Ob freies Baugrundstück oder Grundstück mit Altbestand, bei dem Abriss oder Umbau mitgedacht werden muss: Ob sich ein Einfamilienhaus, ein Doppelhaus oder mehrere Einheiten realisieren lassen, hängt am Bebauungsplan, an der Erschließung und am Umfeld. Wir prüfen diese Punkte vorab mit den zuständigen Stellen und bereiten die Unterlagen so auf, dass Bauherren und Bauträger schnell und belastbar kalkulieren können.',
    },
    en: {
      localText:
        'In Fürth, standard land values range from outlying districts to central locations close to Nuremberg. Whether it is a vacant plot or one with existing buildings where demolition or conversion has to be considered: whether a detached house, a semi-detached pair or several units can be built depends on the development plan, utilities and surroundings. We check these points with the relevant authorities in advance and prepare the documents so that self-builders and developers can calculate quickly and reliably.',
    },
  },
  'house-erlangen': {
    de: {
      localText:
        'Erlangen ist geprägt von Wissenschaft, Technologie und internationalen Arbeitgebern – und von knappem Wohnraum. Häuser erzielen hier im Median mehr als in jeder anderen Stadt unseres Preisatlas. Am gefragtesten sind Burgberg, Röthelheimpark und Sieglitzhof; auch am unteren Ende, in Bruck, Häusling und Hüttendorf, liegen die Preise noch vergleichsweise hoch. Unter unseren Suchkunden sind Familien aus der Forschung, die in Büchenbach, Frauenaurach oder Tennenlohe ein Haus mit Garten suchen, und Familien mit Blick auf den Erlanger Westen. Für sie zählen Pendelwege, Schulen und Objektqualität – diese Punkte greifen wir im Exposé auf und berücksichtigen sie bei der Ansprache von Käufern.',
    },
    en: {
      localText:
        'Erlangen is shaped by science, technology and international employers – and by a shortage of housing. Houses here achieve a higher median than in any other city in our price atlas. Burgberg, Röthelheimpark and Sieglitzhof are the most sought after; even at the lower end, in Bruck, Häusling and Hüttendorf, prices remain comparatively high. Our buyers include families from research looking for a house with a garden in Büchenbach, Frauenaurach or Tennenlohe, and families with an eye on the west of Erlangen. For them commuting routes, schools and build quality matter. We highlight these points in the exposé and focus our outreach on buyers for whom they matter.',
    },
  },
  'apartment-erlangen': {
    de: {
      localText:
        'Auch bei Wohnungen liegt Erlangen über dem regionalen Niveau. Sieglitzhof, Burgberg und Röthelheimpark führen die Preisliste an, Häusling, Kosbach und Kriegenbrunn bilden das untere Ende. Die Käufer sind so vielfältig wie die Stadt: Eltern suchen ein Apartment fürs Studium ihres Kindes, das später als Kapitalanlage dient; Paare wollen eine moderne Wohnung mit Dachterrasse; Ehepaare ziehen nach dem Hausverkauf in eine kleinere Wohnung am Burgberg. Wir haben in Erlangen bereits Eigentumswohnungen verkauft und sprechen jede dieser Gruppen mit den Informationen an, die für sie zählen – von der Mietrendite bis zur Barrierefreiheit.',
    },
    en: {
      localText:
        'For flats too, Erlangen sits above the regional level. Sieglitzhof, Burgberg and Röthelheimpark top the price list, while Häusling, Kosbach and Kriegenbrunn form the lower end. Buyers are as varied as the city: parents look for an apartment for their child’s studies that later serves as an investment; couples want a modern flat with a roof terrace; married couples move into a smaller flat on the Burgberg after selling their house. We have already sold condominiums in Erlangen and approach each of these groups with the information that matters to them – from rental yield to step-free access.',
    },
  },
  'land-erlangen': {
    de: {
      localText:
        'Erlangen hat unter unseren Städten die höchsten Bodenrichtwerte – die Folge knapper Flächen und anhaltender Nachfrage aus Wissenschaft und Technologie. Vor dem Verkauf prüfen wir Bebauungsplan, zulässige Geschossfläche, Erschließung und mögliche Teilung. Diese Punkte entscheiden, ob das Grundstück für ein Einfamilienhaus oder mehrere Einheiten geeignet ist. Wir klären das vorab, bereiten Lageplan, Flurkarte und Auskünfte des Bauamts auf und bieten Ihr Grundstück Bauherren wie Bauträgern an.',
    },
    en: {
      localText:
        'Erlangen has the highest standard land values of our cities – the result of scarce land and continued demand from science and technology. Before the sale, we check the development plan, permitted floor area, utilities and possible subdivision. These factors determine whether the plot is suitable for one house or several units. We clarify this in advance, prepare the site plan, cadastral map and building authority information, and offer your plot to self-builders and developers alike.',
    },
  },
  'house-zirndorf': {
    de: {
      localText:
        'Zirndorf ist unser Firmensitz – hier kennen wir die Lagen aus erster Hand. Gewachsene Wohnlagen und familiengeprägte Quartiere prägen den Hausmarkt; am teuersten sind Pinderpark, Alte Veste und das Zentrum, während Anwanden, Lind und Banderbach etwas günstiger liegen. Die Nähe zu Fürth und Nürnberg bringt Käufer aus der ganzen Region, etwa junge Familien, die ein Reihenhaus in Weiherhof, Wintersdorf oder Bronnamberg suchen. Wir haben in Zirndorf Einfamilienhäuser und Reihenhäuser verkauft und begleiten Sie mit kurzen Wegen vom ersten Gespräch bis zum Notartermin.',
    },
    en: {
      localText:
        'Zirndorf is our home base – we know its locations first-hand. Established neighbourhoods and family-oriented areas shape the housing market; Pinderpark, Alte Veste and the centre are the most expensive, while Anwanden, Lind and Banderbach are somewhat more affordable. Its proximity to Fürth and Nuremberg brings buyers from across the region, such as young families looking for a terraced house in Weiherhof, Wintersdorf or Bronnamberg. We’ve sold detached and terraced houses in Zirndorf. You can meet us at our office here to talk through your sale.',
    },
  },
  'apartment-zirndorf': {
    de: {
      localText:
        'Auf dem Zirndorfer Wohnungsmarkt liegen Pinderpark, das Zentrum und Weiherhof vorn; Banderbach, Weinzierlein und Wintersdorf am unteren Ende – die Spanne ist deutlich enger als in Nürnberg. Gefragt sind Wohnungen für Menschen, die in Zirndorf bleiben wollen: etwa Ehepaare, die nach dem Auszug der Kinder eine kleinere Wohnung in Zirndorf oder Leichendorf suchen. Wir haben in Zirndorf bereits Wohnungen verkauft, sitzen selbst vor Ort und beschaffen fehlende WEG-Unterlagen direkt bei der Hausverwaltung.',
    },
    en: {
      localText:
        'On the Zirndorf flat market, Pinderpark, the centre and Weiherhof are at the top; Banderbach, Weinzierlein and Wintersdorf at the lower end – the range is much narrower than in Nuremberg. Demand comes from people who want to stay in Zirndorf, such as couples looking for a smaller flat in Zirndorf or Leichendorf once their children have moved out. We have already sold flats in Zirndorf, are based here ourselves and obtain missing owners’ association documents directly from the property manager.',
    },
  },
  'land-zirndorf': {
    de: {
      localText:
        'In Zirndorf und den Ortsteilen werden Grundstücke vor allem von Bauherren und Bauträgern gesucht – aktuell etwa für Doppelhäuser in Anwanden, Banderbach und Lind. Die Bodenrichtwerte liegen unter denen von Nürnberg, Fürth und Erlangen. Wir haben in Zirndorf bereits ein Gewerbegrundstück verkauft und prüfen vor dem Marktstart Baurecht, Erschließung und Teilbarkeit, damit Ihr Grundstück zu dem Käufer kommt, der es am besten nutzen kann.',
    },
    en: {
      localText:
        'In Zirndorf and its districts, plots are mainly sought by self-builders and developers – currently, for example, for semi-detached houses in Anwanden, Banderbach and Lind. Standard land values are below those of Nuremberg, Fürth and Erlangen. We have already sold a commercial plot in Zirndorf and check building rights, utilities and divisibility before marketing starts, so that your plot reaches the buyer who can make the best use of it.',
    },
  },
  'house-forchheim': {
    de: {
      localText:
        'Forchheim ist unter unseren fünf Städten der günstigste Hausmarkt – mit einer vergleichsweise engen Spanne zwischen den Lagen. Innenstadt, Jägersburg und Ost führen, Reuth, Burk und Bammersdorf liegen am unteren Ende. Für den Preis entscheiden deshalb weniger große Lageunterschiede als Zustand, Grundstück und Energiestandard. Wir haben in Forchheim bereits ein Townhouse verkauft und sprechen Käufer aus Forchheim und der Region an.',
    },
    en: {
      localText:
        'Of our five cities, Forchheim is the most affordable housing market – with a comparatively narrow range between locations. The city centre, Jägersburg and Ost lead, while Reuth, Burk and Bammersdorf are at the lower end. So condition, plot and energy standard matter more to the price than big differences in location. We have already sold a townhouse in Forchheim and approach buyers from Forchheim and the surrounding region.',
    },
  },
  'apartment-forchheim': {
    de: {
      localText:
        'Auch bei Wohnungen ist Forchheim der günstigste unserer fünf Märkte. Am oberen Ende stehen Innenstadt, Jägersburg und Buckenhofen, am unteren Süd, Reuth-West und Bammersdorf. Der Abstand zu Erlangen macht Forchheim für Eigennutzer wie für Kapitalanleger interessant, die dort mehr Fläche fürs Geld bekommen. Wir haben in Forchheim bereits eine Eigentumswohnung in Buckenhofen verkauft; entscheidend für den Preis sind Lage im Stadtgebiet, Zustand von Wohnung und Gemeinschaftseigentum und vollständige WEG-Unterlagen.',
    },
    en: {
      localText:
        'For flats too, Forchheim is the most affordable of our five markets. The city centre, Jägersburg and Buckenhofen are at the top, Süd, Reuth-West and Bammersdorf at the bottom. The gap to Erlangen makes Forchheim attractive for owner-occupiers and investors alike, who get more space for their money there. We have already sold a condominium in Buckenhofen; what drives the price is the location within the town, the condition of the flat and the common property, and complete owners’ association documents.',
    },
  },
  // Spanne und Lagen aus der Bodenrichtwertliste des Gutachterausschusses Landkreis Forchheim,
  // Stichtag 01.01.2026 (Wohnbauflächen, erschließungsbeitragsfrei). Freigegeben 2026-11-17.
  'land-forchheim': {
    de: {
      localText:
        'Bei Grundstücken liegen die Forchheimer Lagen weiter auseinander als bei Häusern und Wohnungen. Am oberen Ende der Bodenrichtwerte stehen Altstadt und Stadtmitte, am unteren die dörflich geprägten Ortsteile Sigritzau und Serlbach; Wohngebiete wie Burk, Reuth, Buckenhofen oder Kersbach liegen dazwischen. Der Richtwert gilt für unbebautes, erschlossenes Bauland für Ein- und Zweifamilienhäuser. Was Ihr Grundstück tatsächlich erzielt, entscheiden Baurecht, Zuschnitt, Erschließung und eine mögliche Teilung. Wir klären diese Punkte vor dem Marktstart und bieten Ihr Grundstück Bauherren wie Bauträgern aus Forchheim und dem Raum Erlangen an.',
    },
    en: {
      localText:
        'For plots, Forchheim’s locations are further apart than for houses and flats. The old town and the town centre are at the top of the standard land values, the village-like districts of Sigritzau and Serlbach at the bottom; residential areas such as Burk, Reuth, Buckenhofen or Kersbach lie in between. The standard value applies to vacant, serviced building land for single- and two-family homes. What your plot actually achieves depends on building rights, shape, utilities and possible subdivision. We clarify these points before marketing starts and offer your plot to self-builders and developers from Forchheim and the Erlangen area.',
    },
  },
  'house-schwabach': {
    de: {
      localText:
        'In Schwabach suchen Käufer in unseren Profilen ganz unterschiedliche Häuser. Eine Familie, die im Nürnberger Süden arbeitet, sucht ein Einfamilienhaus mit Garten in Limbach, Wolkersdorf oder Penzendorf. Die S2 verbindet Limbach mit Nürnberg. Ein Paar sucht in Unterreichenbach oder Dietersdorf ein Haus, in dem es ebenerdig wohnen kann. Beim Termin vor Ort prüfen wir, wie Ihr Haus zu diesen Wünschen passt und welche Vergleichsobjekte sich für die Bewertung eignen.',
    },
    en: {
      localText:
        'Our buyers are looking for different kinds of houses in Schwabach. One family working in southern Nuremberg wants a detached house with a garden in Limbach, Wolkersdorf or Penzendorf. The S2 suburban train connects Limbach with Nuremberg. A couple is looking for a home with single-level living in Unterreichenbach or Dietersdorf. At the on-site appointment, we check how your house fits these requirements and which properties offer a fair comparison.',
    },
  },
  'apartment-schwabach': {
    de: {
      localText:
        'Ob Ihre Wohnung in der Schwabacher Altstadt oder in Limbach liegt, macht für die Wege im Alltag einen Unterschied. Bei einer Besichtigung zählt auch, ob sich Aufteilung und Ausstattung für den Käufer eignen. Bei einer von uns vermittelten Eigentumswohnung in Schwabach zeigten die Fotos, wie Küche, Essplatz und Wohnbereich in einem offenen Raum angeordnet waren. Für die Preisfindung prüfen wir außerdem den Zustand der Wohnung und des Gemeinschaftseigentums, das Hausgeld und geplante Arbeiten am Gebäude.',
    },
    en: {
      localText:
        'The location of a flat in Schwabach shapes everyday journeys, whether it is in the old town or in Limbach. At a viewing, buyers also want to see how the layout and fittings suit them. For a Schwabach flat we sold, the photos showed how the kitchen, dining area and living space fitted together in an open-plan room. When valuing a flat, we also look at its condition, the shared parts of the building, service charges and any planned work.',
    },
  },
  'land-schwabach': {
    de: {
      localText:
        'Für ein Grundstück in Schwabach ermitteln wir zuerst, zu welcher amtlichen Bodenrichtwertzone das Flurstück gehört. Der Gutachterausschuss der Stadt verweist für den Stichtag 1. Januar 2026 auf den BayernAtlas. Bei einem Grundstück mit Altbestand kommt es für den Verkauf darauf an, ob ein Käufer das Gebäude weiternutzen oder neu bauen möchte. Bringen Sie zum ersten Gespräch die Flurstücksnummer, einen Lageplan und vorhandene Auskünfte zur Erschließung mit. Damit lässt sich klären, welche Fragen vor der Vermarktung mit dem Bauamt zu prüfen sind.',
    },
    en: {
      localText:
        'For a plot in Schwabach, we first establish which official land-value zone the parcel falls in. The city’s valuation committee directs owners to the BayernAtlas for the values at 1 January 2026. If the plot has an existing building, we consider whether a buyer could keep using it or would want to rebuild. Bring the parcel number, a site plan and any available information about utilities or access to the first meeting so we can identify what to check with the planning authority before marketing.',
    },
  },
}

/** Lokaler Text einer Seite. Die Freigabe zur Indexierung liegt separat im Routen-Katalog. */
export function getLocalSaleCopy(
  id: LocalSalePage['id'],
): Record<LocalSaleLocale, LocalSaleCopy> | null {
  return LOCAL_SALE_COPY[id] ?? null
}
