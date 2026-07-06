/* ============================================================
   FANKÈ — vendors.js
   Gérez ici tous les vendeurs inscrits sur la plateforme

   ════════════════════════════════════════════════
   ➕ COMMENT AJOUTER UN VENDEUR :
   ════════════════════════════════════════════════
   1. Copiez un bloc { id:..., ... } existant
   2. Changez l'id (numéro suivant)
   3. Remplissez les informations du vendeur
   4. Sauvegardez → le vendeur apparaît automatiquement

   ════════════════════════════════════════════════
   📸 PHOTO DU VENDEUR :
   ════════════════════════════════════════════════
   - Mettez la photo dans : images/vendeurs/
   - Mettez le chemin dans "photo"
   - Si pas de photo → laissez photo: '' → les initiales s'affichent

   ════════════════════════════════════════════════
   ✅ STATUT :
   ════════════════════════════════════════════════
   statut: 'actif'    → Vendeur visible et actif
   statut: 'nouveau'  → Badge "Nouveau" affiché
   statut: 'verifie'  → Badge "Vérifié ✓" affiché
   ============================================================ */

const VENDORS = [

  /* ── VENDEUR 1 (exemple — Godfry FANKÈ) ── */
  {
    id: 1,
    nom: 'Godfry Yeye',
    boutique: 'FANKÈ Épices',
    photo: '',                        // chemin vers la photo ou '' pour initiales
    initiales: 'GY',
    ville: 'Cotonou',
    quartier: 'Cadjèhoun',
    telephone: '+229 55 02 71 32',
    whatsapp: '22955027132',
    statut: 'verifie',
    produits: ['Épices', 'Légumes', 'Condiments'],
    description: 'Fondateur de FANKÈ. Spécialiste des épices locales premium du Bénin. Qualité garantie, livraison rapide.',
    membre_depuis: 'Mai 2025',
    note: 5,
    nb_avis: 47,
  },

  /* ── AJOUTEZ VOS VENDEURS ICI ── */
  // Copiez le bloc ci-dessus et remplissez les informations

];
