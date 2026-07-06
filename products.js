/* ============================================================
   FANKÈ — products.js
   LE SEUL FICHIER À MODIFIER pour gérer vos produits

   ════════════════════════════════════════════════
   📦 CATÉGORIES DISPONIBLES :
   ════════════════════════════════════════════════
   'epices'       → Épices & Piments
   'legumes'      → Légumes Frais
   'condiments'   → Condiments & Sauces
   'cereales'     → Céréales & Farines
   'legumineuses' → Légumineuses & Graines
   'seches'       → Produits Séchés & Fumés
   'herbes'       → Herbes Aromatiques

   ════════════════════════════════════════════════
   💰 MISE À JOUR DES PRIX (chaque semaine) :
   ════════════════════════════════════════════════
   1. Changez la DATE ci-dessous
   2. Pour chaque produit, changez juste le chiffre "prixSac"
   3. Sauvegardez → les prix se mettent à jour partout

   ════════════════════════════════════════════════
   ➕ COMMENT AJOUTER UN NOUVEAU PRODUIT :
   ════════════════════════════════════════════════
   - Copiez un bloc { id:..., ... } existant
   - Changez l'id (numéro unique suivant)
   - Remplissez les informations
   ============================================================ */

// ════════════════════════════════════════════════
// 📅 DATE DE MISE À JOUR — À CHANGER CHAQUE SEMAINE
// ════════════════════════════════════════════════
const PRIX_MAJ = '06 mai 2025';

const PRODUCTS = [

  /* ════════════════════════════════════
     🌶️  ÉPICES & PIMENTS
     ════════════════════════════════════ */

  {
    id: 1,
    name: 'Piment Rouge Séché',
    image: 'images/produits/piment-rouge.jpg',
    gallery: [
      'images/produits/piment-rouge.jpg',
      'images/produits/piment-rouge-2.jpg',
      'images/produits/piment-rouge-3.jpg',
    ],
    emoji: '🌶️',
    badge: 'Bestseller',
    category: 'epices',
    stock: 50,
    prixSac: 23000,
    price: 23000,
    desc: 'Piment rouge séché, d\'une chaleur intense et d\'un arôme fumé authentique.',
    descLong: 'Notre piment rouge est soigneusement sélectionné dans les zones de production du Nord Bénin, puis séché naturellement au soleil pendant plusieurs jours pour concentrer toute sa saveur. Chaque lot est trié à la main pour garantir une qualité constante. Idéal pour relever vos sauces, ragoûts, marinades et tous vos plats béninois.',
    origin: 'Nord Bénin (Parakou & environs)',
    conservation: 'Conserver dans un endroit sec et à l\'abri de la lumière. Durée : 6 à 12 mois.',
    usages: ['Sauces pimentées', 'Ragoûts et viandes', 'Marinades', 'Soupe et bouillon', 'Condiment table'],
    tags: ['Épicé', 'Séché', 'Local'],
  },

  {
    id: 2,
    name: 'Ail Blanc Local',
    image: 'images/produits/ail-blanc.jpg',
    gallery: [
      'images/produits/ail-blanc.jpg',
      'images/produits/ail-blanc-2.jpg',
      'images/produits/ail-blanc-3.jpg',
    ],
    emoji: '🧄',
    badge: 'Populaire',
    category: 'epices',
    stock: 35,
    prixSac: 55000,
    price: 55000,
    desc: 'Ail blanc cultivé localement, têtes fermes et parfumées récoltées à maturité.',
    descLong: 'Cultivé par nos producteurs partenaires au Bénin, notre ail blanc est récolté à pleine maturité pour garantir un arôme intense et une longue conservation. Les têtes sont sélectionnées une à une : fermes, sans tache, et parfaitement séchées.',
    origin: 'Centre Bénin',
    conservation: 'Conserver dans un endroit sec, ventilé et à l\'abri de la chaleur. Durée : 3 à 6 mois.',
    usages: ['Sauces et ragoûts', 'Marinades de viandes', 'Soupes et bouillons', 'Condiment cru haché', 'Cuisson à l\'huile'],
    tags: ['Aromatique', 'Frais', 'Premium'],
  },

  {
    id: 4,
    name: 'Gingembre Frais',
    image: 'images/produits/gingembre.jpg',
    gallery: [
      'images/produits/gingembre.jpg',
      'images/produits/gingembre-2.jpg',
    ],
    emoji: '🌱',
    badge: 'Nouveau',
    category: 'epices',
    stock: 25,
    prixSac: 150000,
    price: 150000,
    desc: 'Gingembre frais, parfumé et riche en nutriments. Excellent en cuisine ou en infusion.',
    descLong: 'Notre gingembre est récolté frais auprès de producteurs partenaires béninois. Avec sa chair ferme, son arôme puissant et sa saveur légèrement citronnée, il est à la fois un ingrédient culinaire et un remède naturel reconnu.',
    origin: 'Sud et Centre Bénin',
    conservation: 'Conserver au réfrigérateur dans un sac hermétique. Durée : 2 à 3 semaines. Peut se congeler.',
    usages: ['Infusions & tisanes', 'Jus detox', 'Marinades de poisson', 'Sauces piquantes', 'Pâtisserie'],
    tags: ['Santé', 'Aromatique', 'Frais'],
  },

  {
    id: 11,
    name: 'Poivre Noir',
    image: 'images/produits/poivre-noir.jpg',
    gallery: ['images/produits/poivre-noir.jpg'],
    emoji: '⚫',
    badge: null,
    category: 'epices',
    stock: 30,
    prixSac: 80000,
    price: 80000,
    desc: 'Poivre noir entier, fort et aromatique. Indispensable dans toutes les cuisines.',
    descLong: 'Notre poivre noir est sélectionné parmi les meilleures variétés disponibles au Bénin. En grains entiers pour conserver tout son arôme, il se moud frais au moment de l\'utilisation pour un maximum de saveur.',
    origin: 'Importé & trié localement',
    conservation: 'Conserver dans un bocal hermétique, à l\'abri de la lumière. Durée : 12 à 24 mois.',
    usages: ['Viandes et volailles', 'Sauces et marinades', 'Soupes', 'Poisson', 'Œufs et fromages'],
    tags: ['Épicé', 'Premium', 'Universel'],
  },

  {
    id: 12,
    name: 'Curcuma en Poudre',
    image: 'images/produits/curcuma.jpg',
    gallery: ['images/produits/curcuma.jpg'],
    emoji: '🟡',
    badge: 'Nouveau',
    category: 'epices',
    stock: 20,
    prixSac: 60000,
    price: 60000,
    desc: 'Curcuma en poudre, couleur dorée intense. Anti-inflammatoire naturel puissant.',
    descLong: 'Le curcuma de FANKÈ est moulu à partir de rhizomes séchés de qualité supérieure. Sa couleur dorée intense et son arôme terreux légèrement poivré en font un ingrédient incontournable pour les currys, les riz jaunes et les boissons santé.',
    origin: 'Importé & conditionné localement',
    conservation: 'Conserver dans un récipient hermétique, au sec. Durée : 12 mois.',
    usages: ['Riz et couscous', 'Currys et ragoûts', 'Lait doré (golden milk)', 'Marinades', 'Soupes'],
    tags: ['Santé', 'Colorant naturel', 'Anti-inflammatoire'],
  },

  /* ════════════════════════════════════
     🥬  LÉGUMES FRAIS
     ════════════════════════════════════ */

  {
    id: 3,
    name: 'Oignon Frais',
    image: 'images/produits/oignon.jpg',
    gallery: [
      'images/produits/oignon.jpg',
      'images/produits/oignon-2.jpg',
    ],
    emoji: '🧅',
    badge: null,
    category: 'legumes',
    stock: 80,
    prixSac: 10000,
    price: 10000,
    desc: 'Oignons frais du marché local, à la chair croquante et au goût sucré-piquant.',
    descLong: 'Nos oignons frais sont approvisionnés directement depuis les marchés producteurs du Bénin. Croquants, juteux et parfaitement mûrs, ils apportent une saveur douce-piquante à tous vos plats.',
    origin: 'Bénin (marché producteurs)',
    conservation: 'Conserver dans un endroit aéré, à l\'abri de l\'humidité. Durée : 2 à 4 semaines.',
    usages: ['Base de sauces', 'Fritures', 'Salades', 'Viandes grillées', 'Soupes'],
    tags: ['Frais', 'Local', 'Essentiel'],
  },

  {
    id: 5,
    name: 'Tomate Séchée',
    image: 'images/produits/tomate-sechee.jpg',
    gallery: [
      'images/produits/tomate-sechee.jpg',
      'images/produits/tomate-sechee-2.jpg',
    ],
    emoji: '🍅',
    badge: null,
    category: 'legumes',
    stock: 40,
    prixSac: 25000,
    price: 25000,
    desc: 'Tomates locales séchées au soleil, saveur concentrée et douce.',
    descLong: 'Nos tomates sont récoltées à pleine maturité dans les champs béninois, puis séchées lentement au soleil pour concentrer toute leur saveur naturelle. Parfaites pour enrichir vos sauces, soupes et plats mijotés.',
    origin: 'Nord et Centre Bénin',
    conservation: 'Conserver dans un récipient hermétique, au sec. Durée : 6 à 12 mois.',
    usages: ['Sauces et ragoûts', 'Soupes et bouillons', 'Plats mijotés', 'Salades', 'Condiment'],
    tags: ['Séché', 'Doux', 'Naturel'],
  },

  {
    id: 13,
    name: 'Gombo Séché',
    image: 'images/produits/gombo.jpg',
    gallery: ['images/produits/gombo.jpg'],
    emoji: '🫑',
    badge: null,
    category: 'legumes',
    stock: 45,
    prixSac: 18000,
    price: 18000,
    desc: 'Gombo séché et tranché, prêt à l\'emploi pour vos sauces et ragoûts.',
    descLong: 'Le gombo de FANKÈ est récolté à maturité, tranché finement et séché au soleil pour préserver toutes ses propriétés. Il est idéal pour les sauces béninoises traditionnelles, les soupes et les ragoûts de viande ou de poisson.',
    origin: 'Bénin',
    conservation: 'Conserver dans un récipient sec et hermétique. Durée : 6 mois.',
    usages: ['Sauce gombo', 'Ragoûts', 'Soupes', 'Plats traditionnels béninois'],
    tags: ['Séché', 'Traditionnel', 'Local'],
  },

  {
    id: 14,
    name: 'Aubergine Africaine',
    image: 'images/produits/aubergine.jpg',
    gallery: ['images/produits/aubergine.jpg'],
    emoji: '🍆',
    badge: null,
    category: 'legumes',
    stock: 60,
    prixSac: 12000,
    price: 12000,
    desc: 'Aubergines africaines fraîches, petites et savoureuses. Parfaites pour les sauces.',
    descLong: 'L\'aubergine africaine (dite aubergine ronde) est un ingrédient de base de la cuisine béninoise. Petite, ferme et légèrement amère, elle se marie parfaitement avec les sauces tomate, les plats de poisson et les ragoûts de viande.',
    origin: 'Centre Bénin',
    conservation: 'Conserver dans un endroit frais et aéré. Durée : 1 à 2 semaines.',
    usages: ['Sauces', 'Ragoûts', 'Friture', 'Plats mijotés'],
    tags: ['Frais', 'Local', 'Traditionnel'],
  },

  /* ════════════════════════════════════
     🫙  CONDIMENTS & SAUCES
     ════════════════════════════════════ */

  {
    id: 20,
    name: 'Soumbala (Dawadawa)',
    image: 'images/produits/soumbala.jpg',
    gallery: ['images/produits/soumbala.jpg'],
    emoji: '🫙',
    badge: 'Populaire',
    category: 'condiments',
    stock: 55,
    prixSac: 35000,
    price: 35000,
    desc: 'Soumbala artisanal, fermenté naturellement. Le cube maggi traditionnel du Bénin.',
    descLong: 'Le soumbala (ou dawadawa) est le condiment traditionnel par excellence de l\'Afrique de l\'Ouest. Fabriqué à partir de graines de néré fermentées, il apporte une saveur umami profonde et intense à toutes vos sauces et plats. Notre soumbala est 100% artisanal, sans additifs.',
    origin: 'Nord Bénin',
    conservation: 'Conserver dans un récipient hermétique, au frais. Durée : 3 à 6 mois.',
    usages: ['Sauces traditionnelles', 'Ragoûts', 'Soupes', 'Assaisonnement', 'Plats de riz'],
    tags: ['Traditionnel', 'Artisanal', 'Naturel'],
  },

  {
    id: 21,
    name: 'Huile de Palme Rouge',
    image: 'images/produits/huile-palme.jpg',
    gallery: ['images/produits/huile-palme.jpg'],
    emoji: '🛢️',
    badge: null,
    category: 'condiments',
    stock: 30,
    prixSac: 45000,
    price: 45000,
    desc: 'Huile de palme rouge pure, extraite artisanalement. Riche en vitamines.',
    descLong: 'Notre huile de palme rouge est extraite à partir de régimes de palme sélectionnés au Bénin. Non raffinée et pressée à froid, elle conserve toute sa couleur rouge orangée naturelle et ses vitamines A et E. Essentielle dans la cuisine africaine traditionnelle.',
    origin: 'Sud Bénin',
    conservation: 'Conserver à température ambiante, à l\'abri de la chaleur directe. Durée : 6 à 12 mois.',
    usages: ['Sauces rouges', 'Riz jollof', 'Soupe de palme', 'Fritures légères', 'Pâtisserie africaine'],
    tags: ['Naturel', 'Non raffiné', 'Artisanal'],
  },

  {
    id: 22,
    name: 'Piment en Poudre',
    image: 'images/produits/piment-poudre.jpg',
    gallery: ['images/produits/piment-poudre.jpg'],
    emoji: '🌶️',
    badge: null,
    category: 'condiments',
    stock: 40,
    prixSac: 28000,
    price: 28000,
    desc: 'Piment rouge moulu finement, prêt à l\'emploi. Fort et aromatique.',
    descLong: 'Notre piment en poudre est obtenu en broyant finement nos piments rouges séchés de qualité. Pratique et prêt à l\'emploi, il s\'incorpore facilement dans toutes vos préparations sans devoir écraser ou couper le piment entier.',
    origin: 'Nord Bénin',
    conservation: 'Conserver dans un bocal hermétique, à l\'abri de l\'humidité. Durée : 12 mois.',
    usages: ['Assaisonnement direct', 'Sauces', 'Marinades', 'Pâte de piment maison', 'Pizzas'],
    tags: ['Prêt à l\'emploi', 'Épicé', 'Pratique'],
  },

  /* ════════════════════════════════════
     🌾  CÉRÉALES & FARINES
     ════════════════════════════════════ */

  {
    id: 30,
    name: 'Maïs Blanc Local',
    image: 'images/produits/mais-blanc.jpg',
    gallery: ['images/produits/mais-blanc.jpg'],
    emoji: '🌽',
    badge: null,
    category: 'cereales',
    stock: 100,
    prixSac: 15000,
    price: 15000,
    desc: 'Maïs blanc local, grains sains et bien secs. Parfait pour l\'akassa, la pâte et les bouillies.',
    descLong: 'Notre maïs blanc est récolté à maturité complète et soigneusement séché pour assurer une bonne conservation. En grains entiers ou moulu en farine, il est la base de nombreux plats traditionnels béninois comme l\'akassa, l\'ogi, la pâte de maïs et la bouillie.',
    origin: 'Nord et Centre Bénin',
    conservation: 'Conserver dans un sac propre et sec, à l\'abri des insectes. Durée : 6 à 12 mois.',
    usages: ['Pâte de maïs', 'Akassa', 'Bouillie', 'Farine de maïs', 'Alimentation animale'],
    tags: ['Local', 'Naturel', 'Polyvalent'],
  },

  {
    id: 31,
    name: 'Riz Local Parfumé',
    image: 'images/produits/riz-local.jpg',
    gallery: ['images/produits/riz-local.jpg'],
    emoji: '🍚',
    badge: 'Populaire',
    category: 'cereales',
    stock: 70,
    prixSac: 22000,
    price: 22000,
    desc: 'Riz local béninois, grains longs et parfumés. Idéal pour le riz jollof et les plats de fête.',
    descLong: 'Notre riz local est cultivé dans les zones rizicoles du Bénin. Grains longs, légèrement parfumés, ce riz est idéal pour toutes les préparations : riz au gras, riz jollof, riz blanc accompagné de sauces ou de viandes.',
    origin: 'Zone rizicole du Bénin',
    conservation: 'Conserver dans un récipient hermétique, à l\'abri de l\'humidité. Durée : 12 mois.',
    usages: ['Riz jollof', 'Riz au gras', 'Riz blanc', 'Riz sauté', 'Plats de fête'],
    tags: ['Local', 'Parfumé', 'Premium'],
  },

  {
    id: 32,
    name: 'Farine de Manioc (Gari)',
    image: 'images/produits/gari.jpg',
    gallery: ['images/produits/gari.jpg'],
    emoji: '🥣',
    badge: null,
    category: 'cereales',
    stock: 90,
    prixSac: 12000,
    price: 12000,
    desc: 'Gari blanc de qualité, grains fins et bien torréfiés. Base de nombreux plats béninois.',
    descLong: 'Le gari est obtenu par fermentation et torréfaction du manioc râpé. Notre gari blanc est de texture fine et homogène, parfaitement torréfié pour un goût légèrement acidulé caractéristique. Il se consomme avec de l\'eau sucrée, du lait, ou accompagne les plats en sauce.',
    origin: 'Sud et Centre Bénin',
    conservation: 'Conserver dans un récipient hermétique, à l\'abri de l\'humidité. Durée : 6 mois.',
    usages: ['Gari soakings', 'Accompagnement sauces', 'Eba (fufu de gari)', 'Petit-déjeuner', 'Snack'],
    tags: ['Traditionnel', 'Local', 'Essentiel'],
  },

  /* ════════════════════════════════════
     🥜  LÉGUMINEUSES & GRAINES
     ════════════════════════════════════ */

  {
    id: 40,
    name: 'Haricot Blanc Local',
    image: 'images/produits/haricot.jpg',
    gallery: ['images/produits/haricot.jpg'],
    emoji: '🫘',
    badge: null,
    category: 'legumineuses',
    stock: 65,
    prixSac: 20000,
    price: 20000,
    desc: 'Haricots blancs locaux, grains gros et tendres après cuisson. Riche en protéines.',
    descLong: 'Nos haricots blancs sont cultivés par des producteurs partenaires au Bénin. Grains bien calibrés, sans impuretés, ils cuisent rapidement et ont une texture fondante idéale pour les plats en sauce. Excellente source de protéines végétales.',
    origin: 'Centre et Nord Bénin',
    conservation: 'Conserver dans un récipient hermétique, au sec. Durée : 12 mois.',
    usages: ['Haricots en sauce', 'Aboboi', 'Soupe de haricots', 'Ragoût', 'Galettes de haricots'],
    tags: ['Protéines', 'Local', 'Nutritif'],
  },

  {
    id: 41,
    name: 'Arachide Décortiquée',
    image: 'images/produits/arachide.jpg',
    gallery: ['images/produits/arachide.jpg'],
    emoji: '🥜',
    badge: 'Populaire',
    category: 'legumineuses',
    stock: 50,
    prixSac: 30000,
    price: 30000,
    desc: 'Arachides décortiquées, fraîches et savoureuses. Pour la sauce arachide et le beurre de cacahuète.',
    descLong: 'Nos arachides sont sélectionnées parmi les meilleures productions béninoises. Décortiquées à la main, elles sont fraîches et ne contiennent pas de moisissures. Idéales pour préparer la sauce arachide traditionnelle, le beurre de cacahuète maison ou simplement grillées comme snack.',
    origin: 'Nord Bénin',
    conservation: 'Conserver dans un récipient hermétique, au sec et au frais. Durée : 2 à 3 mois.',
    usages: ['Sauce arachide', 'Beurre de cacahuète', 'Snack grillé', 'Pâtisserie', 'Soupe'],
    tags: ['Naturel', 'Nutritif', 'Local'],
  },

  {
    id: 42,
    name: 'Soja Local',
    image: 'images/produits/soja.jpg',
    gallery: ['images/produits/soja.jpg'],
    emoji: '🌿',
    badge: null,
    category: 'legumineuses',
    stock: 35,
    prixSac: 25000,
    price: 25000,
    desc: 'Graines de soja locales, riches en protéines. Pour le tofu, le lait de soja et les sauces.',
    descLong: 'Le soja de FANKÈ est cultivé localement au Bénin. Grains bien secs et sains, il est utilisé pour produire du lait de soja, du tofu maison, ou torréfié comme snack protéiné. Excellente alternative végétale aux protéines animales.',
    origin: 'Centre Bénin',
    conservation: 'Conserver dans un récipient sec et hermétique. Durée : 12 mois.',
    usages: ['Lait de soja', 'Tofu maison', 'Snack torréfié', 'Farine de soja', 'Sauce soja'],
    tags: ['Protéines', 'Végétal', 'Nutritif'],
  },

  /* ════════════════════════════════════
     🐟  PRODUITS SÉCHÉS & FUMÉS
     ════════════════════════════════════ */

  {
    id: 50,
    name: 'Poisson Fumé',
    image: 'images/produits/poisson-fume.jpg',
    gallery: ['images/produits/poisson-fume.jpg'],
    emoji: '🐟',
    badge: 'Populaire',
    category: 'seches',
    stock: 40,
    prixSac: 40000,
    price: 40000,
    desc: 'Poisson fumé artisanalement, arôme intense et chair savoureuse. Base des sauces béninoises.',
    descLong: 'Notre poisson fumé est préparé selon les méthodes traditionnelles béninoises. Fumé lentement sur du bois naturel, il développe un arôme intense et une saveur profonde incomparable. Il est la base indispensable de nombreuses sauces béninoises et africaines.',
    origin: 'Côte du Bénin (pêcheurs locaux)',
    conservation: 'Conserver dans un endroit sec et aéré, ou au réfrigérateur. Durée : 1 à 2 semaines (sec), 1 mois (réfrigéré).',
    usages: ['Sauces béninoises', 'Soupe de poisson', 'Riz au poisson', 'Ragoûts', 'Condiment'],
    tags: ['Fumé', 'Artisanal', 'Traditionnel'],
  },

  {
    id: 51,
    name: 'Crevettes Séchées',
    image: 'images/produits/crevettes-sechees.jpg',
    gallery: ['images/produits/crevettes-sechees.jpg'],
    emoji: '🦐',
    badge: null,
    category: 'seches',
    stock: 30,
    prixSac: 55000,
    price: 55000,
    desc: 'Crevettes séchées de mer, petites et savoureuses. Parfaites pour les sauces et bouillons.',
    descLong: 'Nos crevettes séchées proviennent de la pêche artisanale côtière du Bénin. Séchées au soleil après la pêche, elles concentrent toute la saveur de la mer. Elles apportent une profondeur de goût unique aux sauces, bouillons et plats de riz.',
    origin: 'Côte Atlantique du Bénin',
    conservation: 'Conserver dans un récipient hermétique, au sec. Durée : 2 à 3 mois.',
    usages: ['Bouillons de base', 'Sauces', 'Riz aux fruits de mer', 'Assaisonnement', 'Soupe'],
    tags: ['Séché', 'Mer', 'Savoureux'],
  },

  {
    id: 52,
    name: 'Viande de Bœuf Séchée (Kpété)',
    image: 'images/produits/kpete.jpg',
    gallery: ['images/produits/kpete.jpg'],
    emoji: '🥩',
    badge: 'Nouveau',
    category: 'seches',
    stock: 20,
    prixSac: 70000,
    price: 70000,
    desc: 'Viande de bœuf séchée et épicée, le kpété béninois. Snack protéiné et savoureux.',
    descLong: 'Le kpété est la viande séchée traditionnelle du Bénin. Préparé à partir de morceaux de bœuf marinés dans un mélange d\'épices locales puis séchés au soleil, il constitue un snack riche en protéines ou un condiment puissant pour vos plats.',
    origin: 'Bénin (tradition nationale)',
    conservation: 'Conserver dans un endroit sec et aéré. Durée : 2 à 4 semaines.',
    usages: ['Snack direct', 'Condiment sauce', 'Accompagnement boissons', 'Ragoûts', 'Voyage'],
    tags: ['Protéines', 'Traditionnel', 'Séché'],
  },

  /* ════════════════════════════════════
     🌿  HERBES AROMATIQUES
     ════════════════════════════════════ */

  {
    id: 60,
    name: 'Basilic Africain (Efirin)',
    image: 'images/produits/basilic.jpg',
    gallery: ['images/produits/basilic.jpg'],
    emoji: '🌿',
    badge: null,
    category: 'herbes',
    stock: 40,
    prixSac: 8000,
    price: 8000,
    desc: 'Basilic africain frais (efirin), arôme puissant et légèrement mentholé.',
    descLong: 'L\'efirin (basilic africain) est une herbe aromatique très utilisée dans la cuisine béninoise et nigériane. Son arôme puissant, légèrement mentholé et épicé, parfume délicieusement les soupes, ragoûts et sauces traditionnelles.',
    origin: 'Bénin',
    conservation: 'Conserver au réfrigérateur dans un linge humide ou un sac plastique. Durée : 5 à 7 jours.',
    usages: ['Soupe égusi', 'Sauces traditionnelles', 'Infusions', 'Ragoûts', 'Assaisonnement frais'],
    tags: ['Frais', 'Aromatique', 'Traditionnel'],
  },

  {
    id: 61,
    name: 'Citronnelle Fraîche',
    image: 'images/produits/citronnelle.jpg',
    gallery: ['images/produits/citronnelle.jpg'],
    emoji: '🎋',
    badge: null,
    category: 'herbes',
    stock: 35,
    prixSac: 10000,
    price: 10000,
    desc: 'Tiges de citronnelle fraîches, parfum citronné intense. Idéale pour les infusions et la cuisine.',
    descLong: 'Notre citronnelle est cultivée localement au Bénin. Ses tiges fraîches dégagent un parfum citronné intense et frais. Elle est utilisée aussi bien en cuisine (marinades, soupes, currys) qu\'en tisane pour ses propriétés digestives et relaxantes.',
    origin: 'Sud Bénin',
    conservation: 'Conserver au réfrigérateur ou dans un verre d\'eau. Durée : 1 à 2 semaines.',
    usages: ['Infusions & tisanes', 'Marinades de poisson', 'Soupes asiatiques', 'Currys', 'Eau aromatisée'],
    tags: ['Frais', 'Santé', 'Aromatique'],
  },

  {
    id: 62,
    name: 'Feuilles de Laurier Séchées',
    image: 'images/produits/laurier.jpg',
    gallery: ['images/produits/laurier.jpg'],
    emoji: '🍃',
    badge: null,
    category: 'herbes',
    stock: 50,
    prixSac: 15000,
    price: 15000,
    desc: 'Feuilles de laurier séchées, arôme fin et puissant. Essentiel pour les bouillons et mijotés.',
    descLong: 'Les feuilles de laurier de FANKÈ sont séchées naturellement pour préserver leur huile essentielle. Quelques feuilles suffisent pour parfumer délicatement un bouillon, un ragoût ou une marinade. Un classique indispensable dans toute cuisine.',
    origin: 'Importé & trié localement',
    conservation: 'Conserver dans un bocal hermétique, à l\'abri de la lumière. Durée : 12 à 24 mois.',
    usages: ['Bouillons', 'Ragoûts et mijotés', 'Marinades', 'Sauces', 'Riz et légumineuses'],
    tags: ['Séché', 'Aromatique', 'Universel'],
  },

  /* ── AJOUTEZ VOS PROCHAINS PRODUITS ICI ─────────────────── */
  // Copiez un bloc ci-dessus, changez l'id et les informations

];
