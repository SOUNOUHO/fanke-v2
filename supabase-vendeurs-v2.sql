-- ============================================================
-- FANKÈ — Système Vendeurs V2 (corrigé)
-- ============================================================

-- ── 1. Supprimer les anciennes tables si elles existent ──────
DROP TABLE IF EXISTS notifications_vendeur CASCADE;
DROP TABLE IF EXISTS evaluations CASCADE;
DROP VIEW  IF EXISTS vue_commandes_vendeur CASCADE;
DROP TABLE IF EXISTS vendeurs CASCADE;

-- ── 2. Recréer la table vendeurs (id = INTEGER simple) ───────
CREATE TABLE vendeurs (
  id              SERIAL PRIMARY KEY,
  user_id         UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  nom             TEXT NOT NULL,
  nom_boutique    TEXT NOT NULL,
  telephone       TEXT NOT NULL,
  email           TEXT NOT NULL,
  adresse         TEXT,
  quartier        TEXT,
  ville           TEXT DEFAULT 'Cotonou',
  description     TEXT,
  categories      TEXT[],
  photo_boutique  TEXT,
  statut          TEXT DEFAULT 'en_attente',
  note_moyenne    NUMERIC(2,1) DEFAULT 5.0,
  total_ventes    INTEGER DEFAULT 0,
  total_commandes INTEGER DEFAULT 0,
  solde           INTEGER DEFAULT 0,
  cree_le         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valide_le       TIMESTAMP WITH TIME ZONE
);

-- ── 3. Table notifications vendeur ──────────────────────────
CREATE TABLE notifications_vendeur (
  id          SERIAL PRIMARY KEY,
  vendeur_id  INTEGER REFERENCES vendeurs(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  titre       TEXT NOT NULL,
  message     TEXT NOT NULL,
  lu          BOOLEAN DEFAULT false,
  donnees     JSONB DEFAULT '{}',
  cree_le     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 4. Table évaluations ─────────────────────────────────────
CREATE TABLE evaluations (
  id            SERIAL PRIMARY KEY,
  vendeur_id    INTEGER REFERENCES vendeurs(id) ON DELETE CASCADE,
  commande_id   INTEGER REFERENCES commandes(id),
  client_nom    TEXT,
  note          INTEGER CHECK (note BETWEEN 1 AND 5),
  commentaire   TEXT,
  cree_le       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 5. Ajouter colonnes vendeur dans commandes ───────────────
ALTER TABLE commandes ADD COLUMN IF NOT EXISTS vendeur_id INTEGER REFERENCES vendeurs(id);
ALTER TABLE commandes ADD COLUMN IF NOT EXISTS statut_vendeur TEXT DEFAULT 'en_attente';
ALTER TABLE commandes ADD COLUMN IF NOT EXISTS note_vendeur TEXT;

-- ── 6. Ajouter colonnes vendeur dans produits ────────────────
ALTER TABLE produits ADD COLUMN IF NOT EXISTS vendeur_id INTEGER REFERENCES vendeurs(id);
ALTER TABLE produits ADD COLUMN IF NOT EXISTS vendeur_nom TEXT;

-- ── 7. Activer Realtime ───────────────────────────────────────
ALTER TABLE commandes             REPLICA IDENTITY FULL;
ALTER TABLE notifications_vendeur REPLICA IDENTITY FULL;

-- ── 8. Vue commandes par vendeur ─────────────────────────────
CREATE VIEW vue_commandes_vendeur AS
SELECT
  c.id, c.code, c.client_nom, c.client_tel,
  c.client_adresse, c.articles, c.total,
  c.statut, c.statut_vendeur, c.vendeur_id,
  c.cree_le, c.mis_a_jour_le,
  v.nom_boutique, v.nom AS vendeur_nom
FROM commandes c
LEFT JOIN vendeurs v ON c.vendeur_id = v.id;

-- ── 9. Trigger : notifier vendeur à chaque commande ──────────
CREATE OR REPLACE FUNCTION notifier_nouvelle_commande()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.vendeur_id IS NOT NULL THEN
    INSERT INTO notifications_vendeur (vendeur_id, type, titre, message, donnees)
    VALUES (
      NEW.vendeur_id,
      'nouvelle_commande',
      '🛒 Nouvelle commande !',
      'Commande ' || NEW.code || ' de ' || NEW.client_nom || ' — ' || NEW.total || ' FCFA',
      jsonb_build_object('commande_id', NEW.id, 'code', NEW.code, 'total', NEW.total)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_nouvelle_commande ON commandes;
CREATE TRIGGER trigger_nouvelle_commande
  AFTER INSERT ON commandes
  FOR EACH ROW EXECUTE FUNCTION notifier_nouvelle_commande();

-- ── 10. Vérification finale ───────────────────────────────────
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
