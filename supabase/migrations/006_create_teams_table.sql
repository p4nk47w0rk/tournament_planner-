-- ============================================
-- Bambini Cup 2026 — Teams table migration
-- ============================================

CREATE TABLE IF NOT EXISTS teams (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  group_name CHAR(1) NOT NULL CHECK (group_name IN ('A', 'B')),
  color TEXT NOT NULL DEFAULT 'from-blue-500 to-blue-700',
  logo TEXT,
  founded TEXT,
  stadium TEXT,
  address TEXT,
  website TEXT,
  league TEXT,
  about TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_teams_group ON teams (group_name);
CREATE INDEX IF NOT EXISTS idx_teams_name ON teams (name);

-- Realtime
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DO $$ BEGIN
  CREATE POLICY "Anyone can read teams" ON teams FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Authenticated users can update teams" ON teams
    FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Authenticated users can insert teams" ON teams
    FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Authenticated users can delete teams" ON teams
    FOR DELETE TO authenticated USING (auth.uid() IS NOT NULL);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Service role can write teams" ON teams
    FOR ALL TO service_role USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Trigger: auto-update updated_at
DROP TRIGGER IF EXISTS teams_updated_at ON teams;
CREATE TRIGGER teams_updated_at
  BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Seed data: 10 participating teams
-- ============================================
INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  -- Group A
  ('Varnsdorf', 'VAR', 'A', 'from-blue-500 to-blue-700', '/logos/varnsdorf.png', '1907',
   'Stadion Varnsdorf', 'Masarykova 345, 407 47 Varnsdorf', 'https://fkvarnsdorf.cz',
   'Česká národní fotbalová liga',
   'FK Varnsdorf ist der älteste Fußballverein der Stadt. Gegründet 1907 als DFC Varnsdorf, spielte der Club in der Saison 2014/15 überraschend 2. in der Tschechischen Nationalen Fußballliga und qualifizierte sich für die Europa-League-Qualifikation. Die Vereinsfarben sind Blau-Weiß.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Šluknov B', 'ŠLB', 'A', 'from-red-500 to-red-700', '/logos/sluknov.svg', '1945',
   'Sportovní areál Šluknov', 'Náměstí Svobody 2, 407 43 Šluknov', 'https://www.sksluknov.cz',
   'Krajský přebor',
   'SK Šluknov ist der Fußballverein des nördlichsten Ortes Tschechiens. Der 1945 gegründete Klub trägt die Vereinsfarben Blau-Weiß und spielt auf dem Sportgelände in Šluknov. Šluknov B repräsentiert die zweite Mannschaft des Klubs.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Česká Lípa A', 'ČLA', 'A', 'from-green-500 to-green-700', '/logos/ceska-lipa.svg', '1927',
   'Městský stadion Česká Lípa', 'K Šance 258, 471 01 Česká Lípa', 'https://www.fkceskalipa.cz',
   'Česká národní fotbalová liga',
   'FK Arsenal Česká Lípa wurde 1927 als ČsSK Česká Lípa gegründet — der erste tschechische Sportverein in der mehrheitlich deutschsprachigen Stadt. Von 1996 bis 1999 spielte Arsenal drei Saisons in der Tschechischen 2. Liga und gehört zu den traditionsstärksten Vereinen der Region.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Grossharthau', 'GRH', 'A', 'from-amber-500 to-amber-700', '/logos/grossharthau.jpg', '—',
   'Sportplatz Grossharthau', 'Hauptstraße 1, 02957 Grossharthau', 'https://svfg.de/',
   'Landesklasse Sachsen',
   'Grossharthau ist ein Ort im Landkreis Görlitz in der Oberlausitz. Der lokale Fußballverein vertritt die sächsische Spitzgemeinde am Rande des Lausitzer Berglandes und spielt in der Landesklasse Sachsen.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Vilémov', 'VIL', 'A', 'from-purple-500 to-purple-700', '/logos/vylemov.png', '1956',
   'Fotbalový stadion Vilémov', 'Vilémov 1, 407 77 Rumburk', 'https://www.skvilemov.cz',
   'Přebor Libereckého kraje',
   'SK Stap-Tratec Vilémov ist ein Fußballverein aus Vilémov im Okres Děčín. Der 1956 gegründete Klub spielt in der fünften tschechischen Spielklasse, der Přebor Libereckého kraje. Die Vereinsfarben sind Violett-Weiß.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

-- Group B
INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('SFA Jiřetín', 'SFA', 'B', 'from-orange-500 to-orange-700', '/logos/jiretin.svg', '—',
   'Sportovní hřiště Jiřetín pod Jedlovou', 'Jiřetín pod Jedlovou 37, 407 45 Jiřetín',
   'https://www.sfasever.com', 'Okresní přebor',
   'SFA (Sport for All) ist ein Jugendsportverein mit Standorten in Varnsdorf, Jiřetín pod Jedlovou, Dolním Podluží und Horním Podluží. Der Verein fördert aktiv die Jugendausbildung und bietet Kinder-Sportkurse sowie Fußballcamps an.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Neusalza', 'NEU', 'B', 'from-teal-500 to-teal-700', '/logos/neusalza.svg', '1990',
   'Fußballplatz Neusalza-Spremberg', 'Neusalza-Spremberg, 02906 Neusalza-Spremberg',
   'https://fsv-neusalza-spremberg.de', 'Sachsenliga',
   'FSV 1990 Neusalza-Spremberg ist ein Fußballverein aus Neusalza-Spremberg im Landkreis Görlitz. Der Verein spielt in der Sachsenliga und gewann 2023 die Sachsenklasse-Ost-Meisterschaft. Damit kehrte man nach vier Jahren zurück in die Landesliga.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Šluknov A', 'SLA', 'B', 'from-pink-500 to-pink-700', '/logos/sluknov.svg', '1945',
   'Sportovní areál Šluknov', 'Náměstí Svobody 2, 407 43 Šluknov', 'https://www.sksluknov.cz',
   'Krajský přebor',
   'SK Šluknov A ist die erste Mannschaft des Vereins aus Šluknov, dem nördlichsten Ort Tschechiens. Gegründet 1945, trägt das Team die Vereinsfarben Blau-Weiß und spielt in der Krajský přebor (Kreisklasse).')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Česká Lípa B', 'CLB', 'B', 'from-indigo-500 to-indigo-700', '/logos/ceska-lipa.svg', '1927',
   'Městský stadion Česká Lípa', 'K Šance 258, 471 01 Česká Lípa', 'https://www.fkceskalipa.cz',
   'Česká národní fotbalová liga',
   'Česká Lípa B ist die zweite Mannschaft von FK Arsenal Česká Lípa. Der Hauptverein wurde 1927 gegründet und zählte zu den erfolgreichsten Kluben der Region. Die B-Mannschaft spielt in der Tschechischen Nationalen Fußballliga.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();

INSERT INTO teams (name, short_name, group_name, color, logo, founded, stadium, address, website, league, about) VALUES
  ('Union Děčín', 'UDĚ', 'B', 'from-cyan-500 to-cyan-700', '/logos/union-decin.svg', '—',
   'Stadion Děčín', 'Děčín, 405 02 Děčín', 'https://fotbalunas.cz/klub/3108/2026-2027',
   'Okresní přebor',
   'TJ Union Děčín ist ein Sportverein aus Děčín, der sich durch gute Fußball-Qualität und eine familiäre Atmosphäre auszeichnet. Der Verein spielt in der Okresní přebor (Kreisklasse) und nimmt regelmäßig an Bambini-Turnieren teil.')
  ON CONFLICT (name) DO UPDATE SET
    short_name = EXCLUDED.short_name,
    group_name = EXCLUDED.group_name,
    color = EXCLUDED.color,
    logo = EXCLUDED.logo,
    founded = EXCLUDED.founded,
    stadium = EXCLUDED.stadium,
    address = EXCLUDED.address,
    website = EXCLUDED.website,
    league = EXCLUDED.league,
    about = EXCLUDED.about,
    updated_at = NOW();
