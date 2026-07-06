/* ============================================================
   FANKÈ — Configuration Supabase
   Nouveau projet : xlfvlwdghjjtvlbtnnqt
   À inclure dans CHAQUE page avant les autres scripts :
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
   <script src="fanke-config.js"></script>
   ============================================================ */

const SUPABASE_URL = 'https://xlfvlwdghjjtvlbtnnqt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhsZnZsd2RnaGpqdHZsYnRubnF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3Njc2MTIsImV4cCI6MjA5ODM0MzYxMn0.LVKesI8tp0gCI1QCeabpCKV_mQlrk95oHfKONJXOu8w';

// Client Supabase global réutilisé sur toutes les pages
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── HELPER : récupérer l'utilisateur connecté + son profil ──
// Retourne : { user } si OK, null si pas connecté, 'NO_PROFILE' si
// la session existe mais le profil utilisateurs est manquant (cas
// anormal — évite de boucler entre login.html et les autres pages).
async function fankeGetCurrentUser() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;

  const { data: profil, error } = await sb
    .from('utilisateurs')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();

  if (error) {
    console.error('[FANKÈ] Erreur récupération profil:', error);
    return null;
  }

  if (!profil) {
    console.error('[FANKÈ] Session valide mais aucun profil utilisateurs trouvé pour cet id. Le compte a peut-être été créé avant la correction du trigger.');
    return 'NO_PROFILE';
  }

  return {
    id: profil.id,
    email: session.user.email,
    nom: profil.nom,
    role: profil.role,
    telephone: profil.telephone,
    avatar_url: profil.avatar_url,
    verifie: profil.verifie
  };
}

// ── HELPER : rediriger vers login si non connecté ────────────
async function fankeRequireAuth() {
  const user = await fankeGetCurrentUser();

  if (user === 'NO_PROFILE') {
    // Ne PAS rediriger vers login (créerait une boucle puisque la
    // session existe). On déconnecte proprement et on affiche un message.
    document.body.innerHTML = `
      <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;text-align:center;padding:2rem">
        <div style="max-width:420px">
          <h2 style="color:#D62828">Profil introuvable</h2>
          <p style="color:#555;line-height:1.6">
            Votre compte est connecté mais son profil n'a pas pu être chargé.
            Cela arrive si le compte a été créé pendant un incident technique déjà résolu.
          </p>
          <button onclick="fankeLogout()" style="margin-top:1rem;padding:.7rem 1.5rem;background:#D62828;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:.9rem">
            Se déconnecter et recréer un compte
          </button>
        </div>
      </div>`;
    return null;
  }

  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

// ── HELPER : déconnexion ──────────────────────────────────────
async function fankeLogout() {
  await sb.auth.signOut();
  window.location.href = 'login.html';
}