-- ============================================================
-- FANKÈ — Système Vendeurs / Marketplace
-- À exécuter dans Supabase → SQL Editor
-- ============================================================

-- ── 1. Ajouter colonnes vendeur dans tables existantes ───────
ALTER TABLE produits ADD COLUMN IF NOT EXISTS vendeur_id UUID REFERENCES auth.users(id);
ALTER TABLE produits ADD COLUMN IF NOT EXISTS vendeur_nom TEXT;

ALTER TABLE commandes ADD COLUMN IF NOT EXISTS vendeur_id UUID REFERENCES auth.users(id);
ALTER TABLE commandes ADD COLUMN IF NOT EXISTS note_vendeur TEXT;
ALTER TABLE commandes ADD COLUMN IF NOT EXISTS statut_vendeur TEXT DEFAULT 'en_attente';
-- statuts vendeur: en_attente | accepte | prepare | pret | refuse

-- ── 2. Table vendeurs (profils) ──────────────────────────────
CREATE TABLE IF NOT EXISTS vendeurs (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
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
  -- statuts: en_attente | actif | suspendu | refuse
  note_moyenne    NUMERIC(2,1) DEFAULT 5.0,
  total_ventes    INTEGER DEFAULT 0,
  total_commandes INTEGER DEFAULT 0,
  commission_taux NUMERIC(4,2) DEFAULT 0.10,
  solde           INTEGER DEFAULT 0,
  cree_le         TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valide_le       TIMESTAMP WITH TIME ZONE,
  valide_par      TEXT
);

-- ── 3. Table notifications vendeur ──────────────────────────
CREATE TABLE IF NOT EXISTS notifications_vendeur (
  id          SERIAL PRIMARY KEY,
  vendeur_id  UUID REFERENCES vendeurs(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  -- types: nouvelle_commande | commande_annulee | paiement | alerte_stock | message_admin
  titre       TEXT NOT NULL,
  message     TEXT NOT NULL,
  lu          BOOLEAN DEFAULT false,
  donnees     JSONB DEFAULT '{}',
  cree_le     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 4. Table évaluations clients ────────────────────────────
CREATE TABLE IF NOT EXISTS evaluations (
  id            SERIAL PRIMARY KEY,
  vendeur_id    UUID REFERENCES vendeurs(id),
  commande_id   INTEGER REFERENCES commandes(id),
  client_nom    TEXT,
  note          INTEGER CHECK (note BETWEEN 1 AND 5),
  commentaire   TEXT,
  cree_le       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 5. Activer Realtime sur commandes et notifications ───────
ALTER TABLE commandes             REPLICA IDENTITY FULL;
ALTER TABLE notifications_vendeur REPLICA IDENTITY FULL;

-- ── 6. Vue commandes par vendeur ────────────────────────────
CREATE OR REPLACE VIEW vue_commandes_vendeur AS
SELECT
  c.id,
  c.code,
  c.client_nom,
  c.client_tel,
  c.client_adresse,
  c.articles,
  c.total,
  c.statut,
  c.statut_vendeur,
  c.vendeur_id,
  c.note_vendeur,
  c.cree_le,
  c.mis_a_jour_le,
  v.nom_boutique
FROM commandes c
LEFT JOIN vendeurs v ON c.vendeur_id = v.id;

-- ── 7. Fonction : notifier vendeur nouvelle commande ─────────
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

CREATE OR REPLACE TRIGGER trigger_nouvelle_commande
  AFTER INSERT ON commandes
  FOR EACH ROW EXECUTE FUNCTION notifier_nouvelle_commande();

-- ── 8. Fonction : stats vendeur ──────────────────────────────
CREATE OR REPLACE FUNCTION stats_vendeur(p_vendeur_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_commandes',   COUNT(*),
    'commandes_attente', COUNT(*) FILTER (WHERE statut_vendeur = 'en_attente'),
    'commandes_acceptees', COUNT(*) FILTER (WHERE statut_vendeur = 'accepte'),
    'total_ventes',      COALESCE(SUM(total) FILTER (WHERE statut = 'livre'), 0),
    'commission',        COALESCE(SUM(total * 0.05) FILTER (WHERE statut = 'livre'), 0)
  )
  INTO result
  FROM commandes
  WHERE vendeur_id = p_vendeur_id;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ── 9. Vérification ─────────────────────────────────────────
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
