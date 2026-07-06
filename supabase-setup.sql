-- ============================================================
-- FANKÈ — Script de création de la base de données Supabase
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- ── 1. TABLE PRODUITS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS produits (
  id            SERIAL PRIMARY KEY,
  nom           TEXT NOT NULL,
  description   TEXT,
  desc_longue   TEXT,
  emoji         TEXT DEFAULT '📦',
  badge         TEXT,
  categorie     TEXT NOT NULL DEFAULT 'autre',
  prix_sac      INTEGER NOT NULL DEFAULT 0,
  stock         INTEGER NOT NULL DEFAULT 0,
  origine       TEXT,
  conservation  TEXT,
  usages        TEXT[],
  tags          TEXT[],
  image         TEXT,
  galerie       TEXT[],
  actif         BOOLEAN DEFAULT true,
  cree_le       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  mis_a_jour_le TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 2. TABLE COMMANDES ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS commandes (
  id            SERIAL PRIMARY KEY,
  code          TEXT UNIQUE NOT NULL,
  client_nom    TEXT NOT NULL,
  client_tel    TEXT NOT NULL,
  client_adresse TEXT,
  articles      JSONB NOT NULL DEFAULT '[]',
  total         INTEGER NOT NULL DEFAULT 0,
  statut        TEXT NOT NULL DEFAULT 'en_attente',
  -- statuts: en_attente | confirme | preparation | enleve | en_route | livre | annule
  ref_affilie   TEXT,
  commission    INTEGER DEFAULT 0,
  notes         TEXT,
  cree_le       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  mis_a_jour_le TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 3. TABLE LIVRAISONS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS livraisons (
  id            SERIAL PRIMARY KEY,
  commande_id   INTEGER REFERENCES commandes(id),
  commande_code TEXT NOT NULL,
  livreur_nom   TEXT,
  livreur_tel   TEXT,
  statut        TEXT NOT NULL DEFAULT 'en_attente',
  eta_minutes   INTEGER DEFAULT 30,
  localisation  TEXT,
  historique    JSONB DEFAULT '[]',
  cree_le       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  mis_a_jour_le TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 4. TABLE AFFILIÉS ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS affilies (
  id                SERIAL PRIMARY KEY,
  nom               TEXT NOT NULL,
  telephone         TEXT NOT NULL UNIQUE,
  email             TEXT,
  code_parrainage   TEXT UNIQUE NOT NULL,
  score_niveau      TEXT DEFAULT 'Nouveau',
  -- niveaux: Nouveau | Bronze | Argent | Or
  total_ventes      INTEGER DEFAULT 0,
  total_commissions INTEGER DEFAULT 0,
  credit_dispo      INTEGER DEFAULT 0,
  actif             BOOLEAN DEFAULT true,
  cree_le           TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 5. TABLE VENDEURS/FOURNISSEURS ───────────────────────────
CREATE TABLE IF NOT EXISTS vendeurs (
  id          SERIAL PRIMARY KEY,
  nom         TEXT NOT NULL,
  telephone   TEXT,
  email       TEXT,
  adresse     TEXT,
  produits    TEXT[],
  note        NUMERIC(2,1) DEFAULT 5.0,
  verified    BOOLEAN DEFAULT false,
  lat         NUMERIC(9,6),
  lng         NUMERIC(9,6),
  actif       BOOLEAN DEFAULT true,
  cree_le     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ── 6. FONCTION AUTO-UPDATE timestamp ────────────────────────
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.mis_a_jour_le = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_produits_updated
  BEFORE UPDATE ON produits
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE OR REPLACE TRIGGER trigger_commandes_updated
  BEFORE UPDATE ON commandes
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- ── 7. FONCTION DÉCRÉMENTER STOCK ───────────────────────────
CREATE OR REPLACE FUNCTION decrementer_stock(p_id INTEGER, p_quantite INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE produits SET stock = GREATEST(0, stock - p_quantite) WHERE id = p_id;
END;
$$ LANGUAGE plpgsql;

-- ── 8. IMPORT DES 20 PRODUITS ────────────────────────────────
INSERT INTO produits (nom, description, desc_longue, emoji, badge, categorie, prix_sac, stock, origine, conservation, usages, tags, image) VALUES

('Piment Rouge Séché',
 'Piment rouge séché, d''une chaleur intense et d''un arôme fumé authentique.',
 'Notre piment rouge est soigneusement sélectionné dans les zones de production du Nord Bénin, puis séché naturellement au soleil pendant plusieurs jours pour concentrer toute sa saveur.',
 '🌶️', 'Bestseller', 'epices', 23000, 50,
 'Nord Bénin (Parakou & environs)',
 'Conserver dans un endroit sec et à l''abri de la lumière. Durée : 6 à 12 mois.',
 ARRAY['Sauces pimentées','Ragoûts et viandes','Marinades','Soupe et bouillon'],
 ARRAY['Épicé','Séché','Local'], 'images/produits/piment-rouge.jpg'),

('Ail Blanc Local',
 'Ail blanc cultivé localement, têtes fermes et parfumées récoltées à maturité.',
 'Cultivé par nos producteurs partenaires au Bénin, notre ail blanc est récolté à pleine maturité pour garantir un arôme intense et une longue conservation.',
 '🧄', 'Populaire', 'epices', 55000, 35,
 'Centre Bénin',
 'Conserver dans un endroit sec, ventilé et à l''abri de la chaleur. Durée : 3 à 6 mois.',
 ARRAY['Sauces et ragoûts','Marinades de viandes','Soupes et bouillons'],
 ARRAY['Aromatique','Frais','Premium'], 'images/produits/ail-blanc.jpg'),

('Gingembre Frais',
 'Gingembre frais, parfumé et riche en nutriments. Excellent en cuisine ou en infusion.',
 'Notre gingembre est récolté frais auprès de producteurs partenaires béninois. Avec sa chair ferme, son arôme puissant et sa saveur légèrement citronnée.',
 '🌱', 'Nouveau', 'epices', 150000, 25,
 'Sud et Centre Bénin',
 'Conserver au réfrigérateur dans un sac hermétique. Durée : 2 à 3 semaines.',
 ARRAY['Infusions & tisanes','Jus detox','Marinades de poisson','Sauces piquantes'],
 ARRAY['Santé','Aromatique','Frais'], 'images/produits/gingembre.jpg'),

('Oignon Frais',
 'Oignons frais du marché local, à la chair croquante et au goût sucré-piquant.',
 'Nos oignons frais sont approvisionnés directement depuis les marchés producteurs du Bénin. Croquants, juteux et parfaitement mûrs.',
 '🧅', NULL, 'legumes', 10000, 80,
 'Bénin (marché producteurs)',
 'Conserver dans un endroit aéré, à l''abri de l''humidité. Durée : 2 à 4 semaines.',
 ARRAY['Base de sauces','Fritures','Salades','Viandes grillées','Soupes'],
 ARRAY['Frais','Local','Essentiel'], 'images/produits/oignon.jpg'),

('Tomate Séchée',
 'Tomates locales séchées au soleil, saveur concentrée et douce.',
 'Nos tomates sont récoltées à pleine maturité dans les champs béninois, puis séchées lentement au soleil pour concentrer toute leur saveur naturelle.',
 '🍅', NULL, 'legumes', 25000, 40,
 'Nord et Centre Bénin',
 'Conserver dans un récipient hermétique, au sec. Durée : 6 à 12 mois.',
 ARRAY['Sauces et ragoûts','Soupes et bouillons','Plats mijotés'],
 ARRAY['Séché','Doux','Naturel'], 'images/produits/tomate-sechee.jpg'),

('Poivre Noir',
 'Poivre noir entier, fort et aromatique. Indispensable dans toutes les cuisines.',
 'Notre poivre noir est sélectionné parmi les meilleures variétés disponibles au Bénin. En grains entiers pour conserver tout son arôme.',
 '⚫', NULL, 'epices', 80000, 30,
 'Importé & trié localement',
 'Conserver dans un bocal hermétique, à l''abri de la lumière. Durée : 12 à 24 mois.',
 ARRAY['Viandes et volailles','Sauces et marinades','Soupes','Poisson'],
 ARRAY['Épicé','Premium','Universel'], 'images/produits/poivre-noir.jpg'),

('Curcuma en Poudre',
 'Curcuma en poudre, couleur dorée intense. Anti-inflammatoire naturel puissant.',
 'Le curcuma de FANKÈ est moulu à partir de rhizomes séchés de qualité supérieure. Sa couleur dorée intense et son arôme terreux légèrement poivré.',
 '🟡', 'Nouveau', 'epices', 60000, 20,
 'Importé & conditionné localement',
 'Conserver dans un récipient hermétique, au sec. Durée : 12 mois.',
 ARRAY['Riz et couscous','Currys et ragoûts','Lait doré','Marinades'],
 ARRAY['Santé','Colorant naturel','Anti-inflammatoire'], 'images/produits/curcuma.jpg'),

('Gombo Séché',
 'Gombo séché et tranché, prêt à l''emploi pour vos sauces et ragoûts.',
 'Le gombo de FANKÈ est récolté à maturité, tranché finement et séché au soleil pour préserver toutes ses propriétés.',
 '🫑', NULL, 'legumes', 18000, 45,
 'Bénin',
 'Conserver dans un récipient sec et hermétique. Durée : 6 mois.',
 ARRAY['Sauce gombo','Ragoûts','Soupes','Plats traditionnels béninois'],
 ARRAY['Séché','Traditionnel','Local'], 'images/produits/gombo.jpg'),

('Aubergine Africaine',
 'Aubergines africaines fraîches, petites et savoureuses. Parfaites pour les sauces.',
 'L''aubergine africaine (dite aubergine ronde) est un ingrédient de base de la cuisine béninoise. Petite, ferme et légèrement amère.',
 '🍆', NULL, 'legumes', 12000, 60,
 'Centre Bénin',
 'Conserver dans un endroit frais et aéré. Durée : 1 à 2 semaines.',
 ARRAY['Sauces','Ragoûts','Friture','Plats mijotés'],
 ARRAY['Frais','Local','Traditionnel'], 'images/produits/aubergine.jpg'),

('Soumbala (Dawadawa)',
 'Soumbala artisanal, fermenté naturellement. Le cube maggi traditionnel du Bénin.',
 'Le soumbala (ou dawadawa) est le condiment traditionnel par excellence de l''Afrique de l''Ouest. Fabriqué à partir de graines de néré fermentées.',
 '🫙', 'Populaire', 'condiments', 35000, 55,
 'Nord Bénin',
 'Conserver dans un récipient hermétique, au frais. Durée : 3 à 6 mois.',
 ARRAY['Sauces traditionnelles','Ragoûts','Soupes','Assaisonnement'],
 ARRAY['Traditionnel','Artisanal','Naturel'], 'images/produits/soumbala.jpg'),

('Huile de Palme Rouge',
 'Huile de palme rouge pure, extraite artisanalement. Riche en vitamines.',
 'Notre huile de palme rouge est extraite à partir de régimes de palme sélectionnés au Bénin. Non raffinée et pressée à froid.',
 '🛢️', NULL, 'condiments', 45000, 30,
 'Sud Bénin',
 'Conserver à température ambiante, à l''abri de la chaleur directe. Durée : 6 à 12 mois.',
 ARRAY['Sauces rouges','Riz jollof','Soupe de palme','Fritures légères'],
 ARRAY['Naturel','Non raffiné','Artisanal'], 'images/produits/huile-palme.jpg'),

('Piment en Poudre',
 'Piment rouge moulu finement, prêt à l''emploi. Fort et aromatique.',
 'Notre piment en poudre est obtenu en broyant finement nos piments rouges séchés de qualité. Pratique et prêt à l''emploi.',
 '🌶️', NULL, 'condiments', 28000, 40,
 'Nord Bénin',
 'Conserver dans un bocal hermétique, à l''abri de l''humidité. Durée : 12 mois.',
 ARRAY['Assaisonnement direct','Sauces','Marinades','Pâte de piment maison'],
 ARRAY['Prêt à l''emploi','Épicé','Pratique'], 'images/produits/piment-poudre.jpg'),

('Maïs Blanc Local',
 'Maïs blanc local, grains sains et bien secs. Parfait pour l''akassa, la pâte et les bouillies.',
 'Notre maïs blanc est récolté à maturité complète et soigneusement séché pour assurer une bonne conservation.',
 '🌽', NULL, 'cereales', 15000, 100,
 'Nord et Centre Bénin',
 'Conserver dans un sac propre et sec, à l''abri des insectes. Durée : 6 à 12 mois.',
 ARRAY['Pâte de maïs','Akassa','Bouillie','Farine de maïs'],
 ARRAY['Local','Naturel','Polyvalent'], 'images/produits/mais-blanc.jpg'),

('Riz Local Parfumé',
 'Riz local béninois, grains longs et parfumés. Idéal pour le riz jollof et les plats de fête.',
 'Notre riz local est cultivé dans les zones rizicoles du Bénin. Grains longs, légèrement parfumés.',
 '🍚', 'Populaire', 'cereales', 22000, 70,
 'Zone rizicole du Bénin',
 'Conserver dans un récipient hermétique, à l''abri de l''humidité. Durée : 12 mois.',
 ARRAY['Riz jollof','Riz au gras','Riz blanc','Riz sauté','Plats de fête'],
 ARRAY['Local','Parfumé','Premium'], 'images/produits/riz-local.jpg'),

('Farine de Manioc (Gari)',
 'Gari blanc de qualité, grains fins et bien torréfiés. Base de nombreux plats béninois.',
 'Le gari est obtenu par fermentation et torréfaction du manioc râpé. Notre gari blanc est de texture fine et homogène.',
 '🥣', NULL, 'cereales', 12000, 90,
 'Sud et Centre Bénin',
 'Conserver dans un récipient hermétique, à l''abri de l''humidité. Durée : 6 mois.',
 ARRAY['Gari soakings','Accompagnement sauces','Eba (fufu de gari)','Petit-déjeuner'],
 ARRAY['Traditionnel','Local','Essentiel'], 'images/produits/gari.jpg'),

('Haricot Blanc Local',
 'Haricots blancs locaux, grains gros et tendres après cuisson. Riche en protéines.',
 'Nos haricots blancs sont cultivés par des producteurs partenaires au Bénin. Grains bien calibrés, sans impuretés.',
 '🫘', NULL, 'legumineuses', 20000, 65,
 'Centre et Nord Bénin',
 'Conserver dans un récipient hermétique, au sec. Durée : 12 mois.',
 ARRAY['Haricots en sauce','Aboboi','Soupe de haricots','Ragoût'],
 ARRAY['Protéines','Local','Nutritif'], 'images/produits/haricot.jpg'),

('Arachide Décortiquée',
 'Arachides décortiquées, fraîches et savoureuses. Pour la sauce arachide et le beurre de cacahuète.',
 'Nos arachides sont sélectionnées parmi les meilleures productions béninoises. Décortiquées à la main.',
 '🥜', 'Populaire', 'legumineuses', 30000, 50,
 'Nord Bénin',
 'Conserver dans un récipient hermétique, au sec et au frais. Durée : 2 à 3 mois.',
 ARRAY['Sauce arachide','Beurre de cacahuète','Snack grillé','Pâtisserie'],
 ARRAY['Naturel','Nutritif','Local'], 'images/produits/arachide.jpg'),

('Poisson Fumé',
 'Poisson fumé artisanalement, arôme intense et chair savoureuse. Base des sauces béninoises.',
 'Notre poisson fumé est préparé selon les méthodes traditionnelles béninoises. Fumé lentement sur du bois naturel.',
 '🐟', 'Populaire', 'seches', 40000, 40,
 'Côte du Bénin (pêcheurs locaux)',
 'Conserver dans un endroit sec et aéré, ou au réfrigérateur. Durée : 1 à 2 semaines.',
 ARRAY['Sauces béninoises','Soupe de poisson','Riz au poisson','Ragoûts'],
 ARRAY['Fumé','Artisanal','Traditionnel'], 'images/produits/poisson-fume.jpg'),

('Crevettes Séchées',
 'Crevettes séchées de mer, petites et savoureuses. Parfaites pour les sauces et bouillons.',
 'Nos crevettes séchées proviennent de la pêche artisanale côtière du Bénin. Séchées au soleil après la pêche.',
 '🦐', NULL, 'seches', 55000, 30,
 'Côte Atlantique du Bénin',
 'Conserver dans un récipient hermétique, au sec. Durée : 2 à 3 mois.',
 ARRAY['Bouillons de base','Sauces','Riz aux fruits de mer','Assaisonnement'],
 ARRAY['Séché','Mer','Savoureux'], 'images/produits/crevettes-sechees.jpg'),

('Viande de Bœuf Séchée (Kpété)',
 'Viande de bœuf séchée et épicée, le kpété béninois. Snack protéiné et savoureux.',
 'Le kpété est la viande séchée traditionnelle du Bénin. Préparé à partir de morceaux de bœuf marinés dans un mélange d''épices locales.',
 '🥩', 'Nouveau', 'seches', 70000, 20,
 'Bénin (tradition nationale)',
 'Conserver dans un endroit sec et aéré. Durée : 2 à 4 semaines.',
 ARRAY['Snack direct','Condiment sauce','Accompagnement boissons','Ragoûts'],
 ARRAY['Protéines','Traditionnel','Séché'], 'images/produits/kpete.jpg');

-- ── 9. VÉRIFICATION ─────────────────────────────────────────
SELECT COUNT(*) AS total_produits FROM produits;
SELECT nom, categorie, prix_sac, stock FROM produits ORDER BY categorie, nom;
