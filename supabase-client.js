/* ============================================================
   FANKÈ — supabase-client.js
   Connexion à la base de données Supabase
   ============================================================ */

const SUPABASE_URL = 'https://xlfvlwdghjjtvlbtnnqt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsZnZsd2RnaGpqdHZsYnRubnF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3Njc2MTIsImV4cCI6MjA5ODM0MzYxMn0.LVKesI8tp0gCI1QCeabpCKV_mQlrk95oHfKONJXOu8w';

// Créer le client et le rendre accessible globalement
// On écrase window.supabase (la lib) par le client prêt à l'emploi
window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const supabase  = window.supabase; // alias local pour ce fichier

/* ── Helpers FANKÈ ──────────────────────────────────────────── */

/** Récupère tous les produits actifs */
async function getProduits(filtres = {}) {
  let query = supabase
    .from('produits')
    .select('*')
    .eq('actif', true)
    .order('nom');

  if (filtres.categorie && filtres.categorie !== 'tous') {
    query = query.eq('categorie', filtres.categorie);
  }
  if (filtres.recherche) {
    query = query.ilike('nom', `%${filtres.recherche}%`);
  }

  const { data, error } = await query;
  if (error) { console.error('getProduits:', error); return []; }
  return data || [];
}

/** Récupère un produit par son ID */
async function getProduitById(id) {
  const { data, error } = await supabase
    .from('produits')
    .select('*')
    .eq('id', id)
    .single();
  if (error) { console.error('getProduitById:', error); return null; }
  return data;
}

/** Enregistre une commande */
async function enregistrerCommande(commande) {
  const { data, error } = await supabase
    .from('commandes')
    .insert([commande])
    .select()
    .single();
  if (error) { console.error('enregistrerCommande:', error); return null; }
  return data;
}

/** Récupère le suivi d'une commande par son code */
async function getSuiviCommande(code) {
  const { data, error } = await supabase
    .from('commandes')
    .select('*, livraisons(*)')
    .eq('code', code)
    .single();
  if (error) { console.error('getSuiviCommande:', error); return null; }
  return data;
}

/** Récupère un affilié par son code de parrainage */
async function getAffilie(codeParrainage) {
  const { data, error } = await supabase
    .from('affilies')
    .select('*')
    .eq('code_parrainage', codeParrainage)
    .single();
  if (error) { console.error('getAffilie:', error); return null; }
  return data;
}

/** Met à jour le stock d'un produit */
async function updateStock(produitId, quantiteVendue) {
  const { error } = await supabase.rpc('decrementer_stock', {
    p_id: produitId,
    p_quantite: quantiteVendue
  });
  if (error) console.error('updateStock:', error);
}
