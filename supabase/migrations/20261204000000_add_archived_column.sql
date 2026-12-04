-- ============================================
-- 20261204000000: add archived column
-- ============================================
-- Spalte für Gast-Token-Archivierung.
-- Archivierte Tokens werden in der Guest-View
-- als "Turnier beendet" angezeigt (Finale-Zusammenfassung).

ALTER TABLE tournament_guest_tokens
  ADD COLUMN archived_at TIMESTAMPTZ;

-- Index für schnelle Archiv-Abfragen
CREATE INDEX idx_guest_token_archived
  ON tournament_guest_tokens (archived_at)
  WHERE archived_at IS NOT NULL;

-- ============================================
-- RLS Policy für Archiv-Update
-- ============================================

-- Nur authentifizierte Nutzer können Tokens archivieren
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE policyname = 'Authenticated users can archive tokens'
      AND tablename = 'tournament_guest_tokens'
  ) THEN
    CREATE POLICY "Authenticated users can archive tokens"
      ON tournament_guest_tokens
      FOR UPDATE
      TO authenticated
      USING (auth.uid() IS NOT NULL)
      WITH CHECK (auth.uid() IS NOT NULL);
  END IF;
END $$;
