/**
 * Team data — all participating teams organized by group.
 */

import type { Team } from "./types";

export const TEAMS: Team[] = [
  // Group A
  {
    name: "Varnsdorf",
    group: "A",
    shortName: "VAR",
    color: "from-blue-500 to-blue-700",
    logo: "/logos/varnsdorf.png",
    founded: "1907",
    stadium: "Stadion Varnsdorf",
    address: "Masarykova 345, 407 47 Varnsdorf",
    website: "https://fkvarnsdorf.cz",
    league: "Česká národní fotbalová liga",
    about:
      "FK Varnsdorf ist der älteste Fußballverein der Stadt. Gegründet 1907 als DFC Varnsdorf, spielte der Club in der Saison 2014/15 überraschend 2. in der Tschechischen Nationalen Fußballliga und qualifizierte sich für die Europa-League-Qualifikation. Die Vereinsfarben sind Blau-Weiß.",
  },
  {
    name: "Šluknov B",
    group: "A",
    shortName: "ŠLB",
    color: "from-red-500 to-red-700",
    logo: "/logos/sluknov.svg",
    founded: "1945",
    stadium: "Sportovní areál Šluknov",
    address: "Náměstí Svobody 2, 407 43 Šluknov",
    website: "https://www.sksluknov.cz",
    league: "Krajský přebor",
    about:
      "SK Šluknov ist der Fußballverein des nördlichsten Ortes Tschechiens. Der 1945 gegründete Klub trägt die Vereinsfarben Blau-Weiß und spielt auf dem Sportgelände in Šluknov. Šluknov B repräsentiert die zweite Mannschaft des Klubs.",
  },
  {
    name: "Česká Lípa A",
    group: "A",
    shortName: "ČLA",
    color: "from-green-500 to-green-700",
    logo: "/logos/ceska-lipa.svg",
    founded: "1927",
    stadium: "Městský stadion Česká Lípa",
    address: "K Šance 258, 471 01 Česká Lípa",
    website: "https://www.fkceskalipa.cz",
    league: "Česká národní fotbalová liga",
    about:
      "FK Arsenal Česká Lípa wurde 1927 als ČsSK Česká Lípa gegründet — der erste tschechische Sportverein in der mehrheitlich deutschsprachigen Stadt. Von 1996 bis 1999 spielte Arsenal drei Saisons in der Tschechischen 2. Liga und gehört zu den traditionsstärksten Vereinen der Region.",
  },
  {
    name: "Grossharthau",
    group: "A",
    shortName: "GRH",
    color: "from-amber-500 to-amber-700",
    logo: "/logos/grossharthau.jpg",
    founded: "—",
    stadium: "Sportplatz Grossharthau",
    address: "Hauptstraße 1, 02957 Grossharthau",
    website: "https://svfg.de/",
    league: "Landesklasse Sachsen",
    about:
      "Grossharthau ist ein Ort im Landkreis Görlitz in der Oberlausitz. Der lokale Fußballverein vertritt die sächsische Spitzgemeinde am Rande des Lausitzer Berglandes und spielt in der Landesklasse Sachsen.",
  },
  {
    name: "Vilémov",
    group: "A",
    shortName: "VIL",
    color: "from-purple-500 to-purple-700",
    logo: "/logos/vylemov.png",
    founded: "1956",
    stadium: "Fotbalový stadion Vilémov",
    address: "Vilémov 1, 407 77 Rumburk",
    website: "https://www.skvilemov.cz",
    league: "Přebor Libereckého kraje",
    about:
      "SK Stap-Tratec Vilémov ist ein Fußballverein aus Vilémov im Okres Děčín. Der 1956 gegründete Klub spielt in der fünften tschechischen Spielklasse, der Přebor Libereckého kraje. Die Vereinsfarben sind Violett-Weiß.",
  },

  // Group B
  {
    name: "SFA Jiřetín",
    group: "B",
    shortName: "SFA",
    color: "from-orange-500 to-orange-700",
    logo: "/logos/jiretin.svg",
    founded: "—",
    stadium: "Sportovní hřiště Jiřetín pod Jedlovou",
    address: "Jiřetín pod Jedlovou 37, 407 45 Jiřetín",
    website: "https://www.sfasever.com",
    league: "Okresní přebor",
    about:
      "SFA (Sport for All) ist ein Jugendsportverein mit Standorten in Varnsdorf, Jiřetín pod Jedlovou, Dolním Podluží und Horním Podluží. Der Verein fördert aktiv die Jugendausbildung und bietet Kinder-Sportkurse sowie Fußballcamps an.",
  },
  {
    name: "Neusalza",
    group: "B",
    shortName: "NEU",
    color: "from-teal-500 to-teal-700",
    logo: "/logos/neusalza.svg",
    founded: "1990",
    stadium: "Fußballplatz Neusalza-Spremberg",
    address: "Neusalza-Spremberg, 02906 Neusalza-Spremberg",
    website: "https://fsv-neusalza-spremberg.de",
    league: "Sachsenliga",
    about:
      "FSV 1990 Neusalza-Spremberg ist ein Fußballverein aus Neusalza-Spremberg im Landkreis Görlitz. Der Verein spielt in der Sachsenliga und gewann 2023 die Sachsenklasse-Ost-Meisterschaft. Damit kehrte man nach vier Jahren zurück in die Landesliga.",
  },
  {
    name: "Šluknov A",
    group: "B",
    shortName: "SLA",
    color: "from-pink-500 to-pink-700",
    logo: "/logos/sluknov.svg",
    founded: "1945",
    stadium: "Sportovní areál Šluknov",
    address: "Náměstí Svobody 2, 407 43 Šluknov",
    website: "https://www.sksluknov.cz",
    league: "Krajský přebor",
    about:
      "SK Šluknov A ist die erste Mannschaft des Vereins aus Šluknov, dem nördlichsten Ort Tschechiens. Gegründet 1945, trägt das Team die Vereinsfarben Blau-Weiß und spielt in der Krajský přebor (Kreisklasse).",
  },
  {
    name: "Česká Lípa B",
    group: "B",
    shortName: "CLB",
    color: "from-indigo-500 to-indigo-700",
    logo: "/logos/ceska-lipa.svg",
    founded: "1927",
    stadium: "Městský stadion Česká Lípa",
    address: "K Šance 258, 471 01 Česká Lípa",
    website: "https://www.fkceskalipa.cz",
    league: "Česká národní fotbalová liga",
    about:
      "Česká Lípa B ist die zweite Mannschaft von FK Arsenal Česká Lípa. Der Hauptverein wurde 1927 gegründet und zählte zu den erfolgreichsten Kluben der Region. Die B-Mannschaft spielt in der Tschechischen Nationalen Fußballliga.",
  },
  {
    name: "Union Děčín",
    group: "B",
    shortName: "UDĚ",
    color: "from-cyan-500 to-cyan-700",
    logo: "/logos/union-decin.svg",
    founded: "—",
    stadium: "Stadion Děčín",
    address: "Děčín, 405 02 Děčín",
    website: "https://fotbalunas.cz/klub/3108/2026-2027",
    league: "Okresní přebor",
    about:
      "TJ Union Děčín ist ein Sportverein aus Děčín, der sich durch gute Fußball-Qualität und eine familiäre Atmosphäre auszeichnet. Der Verein spielt in der Okresní přebor (Kreisklasse) und nimmt regelmäßig an Bambini-Turnieren teil.",
  },
];
