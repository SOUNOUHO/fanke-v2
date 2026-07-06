/* =========================================================
   FANKÈ — app.js  |  Logique partagée — toutes les pages
   Les produits sont définis dans products.js
   ========================================================= */

/* ─────────────────────────────────────────────────────────
   PANIER — État & persistance
   ───────────────────────────────────────────────────────── */
let cart = loadCart();

function loadCart() {
  try { return JSON.parse(localStorage.getItem('fanke_cart') || '[]'); }
  catch(e) { return []; }
}
function saveCart() {
  try { localStorage.setItem('fanke_cart', JSON.stringify(cart)); }
  catch(e) {}
}

/* ─────────────────────────────────────────────────────────
   PANIER — Actions
   ───────────────────────────────────────────────────────── */

/**
 * addToCart(productId, mode, value)
 *   mode = 'maison'   → value = fraction (0.25 | 0.5 | 1)
 *   mode = 'commerce' → value = nombre de sacs (2, 3, 4…)
 */
function addToCart(productId, mode, value) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || product.stock === 0) return;

  mode  = mode  || 'maison';
  value = value || (mode === 'maison' ? 1 : 2);

  let label, unitPrice, qty;

  if (mode === 'maison') {
    const fraction = parseFloat(value);
    const labels   = { 0.25: '¼ sac', 0.5: '½ sac', 1: '1 sac' };
    label     = labels[fraction] || '1 sac';
    unitPrice = Math.round(product.prixSac * fraction);
    qty       = 1;
  } else {
    const nbSacs = parseInt(value);
    label     = `${nbSacs} sac${nbSacs > 1 ? 's' : ''}`;
    unitPrice = product.prixSac;
    qty       = nbSacs;
  }

  const key      = `${productId}-${mode}-${value}`;
  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ key, id: productId, mode, label, unitPrice, qty });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.emoji} ${product.name} — ${label} ajouté !`);
}

function removeFromCart(key) {
  cart = cart.filter(item => item.key !== key);
  saveCart();
  updateCartUI();
}

function updateCartItemQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  showToast('Panier vidé');
}

/* ─────────────────────────────────────────────────────────
   PANIER — Interface
   ───────────────────────────────────────────────────────── */
function updateCartUI() {
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = totalQty);

  const cartBody   = document.getElementById('cartBody');
  if (!cartBody) return;

  const cartEmpty  = document.getElementById('cartEmpty');
  const cartItems  = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotalEl= document.getElementById('cartTotal');

  if (cart.length === 0) {
    cartEmpty.style.display  = 'block';
    cartItems.innerHTML      = '';
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  cartEmpty.style.display = 'none';
  if (cartFooter) cartFooter.style.display = 'block';

  let totalPrice = 0;
  cartItems.innerHTML = cart.map(item => {
    const product  = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    const subtotal = item.unitPrice * item.qty;
    totalPrice    += subtotal;
    const modeTag  = item.mode === 'commerce'
      ? '<span style="font-size:.7rem;background:#E8730A;color:#fff;padding:.1rem .5rem;border-radius:100px;margin-left:.4rem">Commerce</span>'
      : '<span style="font-size:.7rem;background:var(--red-light);color:var(--red);padding:.1rem .5rem;border-radius:100px;margin-left:.4rem">Maison</span>';
    return `
      <div class="cart-item">
        <div class="ci-emoji">${product.emoji}</div>
        <div class="ci-info">
          <div class="ci-name">${product.name} ${modeTag}</div>
          <div class="ci-price">${item.label} · ${item.unitPrice.toLocaleString('fr-FR')} FCFA/u</div>
          <div class="ci-controls">
            <button class="ci-btn" onclick="updateCartItemQty('${item.key}',-1)">−</button>
            <span class="ci-qty">${item.qty}</span>
            <button class="ci-btn" onclick="updateCartItemQty('${item.key}',1)">+</button>
          </div>
        </div>
        <div class="ci-right">
          <div class="ci-subtotal">${subtotal.toLocaleString('fr-FR')} FCFA</div>
          <button class="ci-remove" onclick="removeFromCart('${item.key}')" title="Retirer">✕</button>
        </div>
      </div>`;
  }).join('');

  if (cartTotalEl) cartTotalEl.textContent = totalPrice.toLocaleString('fr-FR') + ' FCFA';
}

/* ─────────────────────────────────────────────────────────
   PANIER — Ouverture/Fermeture
   ───────────────────────────────────────────────────────── */
function toggleCart() {
  const drawer  = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  if (!drawer) return;
  const isOpen = drawer.classList.toggle('open');
  if (overlay) overlay.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

/* ─────────────────────────────────────────────────────────
   COMMANDE WHATSAPP
   ───────────────────────────────────────────────────────── */
function orderViaWhatsApp() {
  if (cart.length === 0) { showToast('Votre panier est vide !'); return; }

  const name    = (document.getElementById('cartName')?.value    || '').trim();
  const phone   = (document.getElementById('cartPhone')?.value   || '').trim();
  const address = (document.getElementById('cartAddress')?.value || '').trim();

  if (!name)  { showToast('Veuillez entrer votre nom');   document.getElementById('cartName')?.focus();  return; }
  if (!phone) { showToast('Veuillez entrer votre numéro'); document.getElementById('cartPhone')?.focus(); return; }

  let totalPrice = 0;
  const lines = cart.map(item => {
    const product  = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    const subtotal = item.unitPrice * item.qty;
    totalPrice    += subtotal;
    const modeStr  = item.mode === 'commerce' ? '🏪 Commerce' : '🏠 Maison';
    return `  • ${product.emoji} ${product.name} (${modeStr}) — ${item.label} × ${item.qty} = ${subtotal.toLocaleString('fr-FR')} FCFA`;
  }).filter(Boolean);

  let msg = `Bonjour FANKÈ ! 👋\n\nJe souhaite passer une commande :\n\n`;
  msg += lines.join('\n');
  msg += `\n\n💰 *Total : ${totalPrice.toLocaleString('fr-FR')} FCFA*\n\n`;
  msg += `👤 Nom : ${name}\n📞 Téléphone : ${phone}`;
  if (address) msg += `\n📍 Adresse : ${address}`;
  msg += `\n\nMerci de confirmer ma commande ! 🙏`;

  // Sauvegarder la commande dans localStorage pour la page de confirmation
  const cmdId = 'CMD-' + Date.now();
  const cmdData = {
    id:        cmdId,
    date:      new Date().toLocaleString('fr-FR'),
    nom:       name,
    telephone: phone,
    adresse:   address,
    articles:  cart.map(item => {
      const p = PRODUCTS.find(pr => pr.id === item.id);
      return { nom: p ? p.name : item.key, emoji: p ? p.emoji : '📦', qty: item.qty, prix: item.unitPrice * item.qty };
    }),
    total:     totalPrice,
    statut:    'En attente',
  };
  try { localStorage.setItem('fanke_derniere_commande', JSON.stringify(cmdData)); } catch(e) {}

  // Récupérer le code affilié si présent
  const refAffilie = new URLSearchParams(window.location.search).get('ref') || localStorage.getItem('fanke_ref') || '';

  // Ouvrir WhatsApp
  window.open(`https://wa.me/22955027132?text=${encodeURIComponent(msg)}`, '_blank');

  // Vider le panier et fermer le drawer
  clearCart();
  toggleCart(false);

  // Rediriger vers la page de confirmation
  setTimeout(() => {
    window.location.href = 'commande-confirmee.html?id=' + cmdId + (refAffilie ? '&ref=' + refAffilie : '');
  }, 1000);
}

/* ─────────────────────────────────────────────────────────
   MODAL PRODUIT + GALERIE PHOTOS
   ───────────────────────────────────────────────────────── */
let modalProductId   = null;
let modalGalleryIdx  = 0;
let modalMode        = 'maison';
let modalFraction    = 1;
let modalSacQty      = 2;

function openModal(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  modalProductId  = productId;
  modalGalleryIdx = 0;
  modalMode       = 'maison';
  modalFraction   = 1;
  modalSacQty     = 2;

  const modal = document.getElementById('productModal');
  if (!modal) return;

  // ── Galerie photos ──────────────────────────────────────
  const gallery = (product.gallery && product.gallery.length) ? product.gallery : (product.image ? [product.image] : []);
  renderModalGallery(product, gallery);

  // ── Infos textes ────────────────────────────────────────
  document.getElementById('modalBadge').textContent   = product.badge || '';
  document.getElementById('modalBadge').style.display = product.badge ? 'inline-block' : 'none';
  document.getElementById('modalName').textContent    = product.name;
  document.getElementById('modalDesc').textContent    = product.descLong || product.desc;
  document.getElementById('modalOrigin').textContent  = product.origin       || '—';
  document.getElementById('modalConserv').textContent = product.conservation || '—';
  document.getElementById('modalStock').textContent   = product.stock > 0 ? `En stock` : 'Rupture de stock';
  document.getElementById('modalStock').className     = 'modal-stock ' + (product.stock > 0 ? 'in' : 'out');

  // ── Usages ──────────────────────────────────────────────
  const usagesEl = document.getElementById('modalUsages');
  if (product.usages && product.usages.length) {
    usagesEl.innerHTML = product.usages.map(u => `<span>${u}</span>`).join('');
    usagesEl.parentElement.style.display = '';
  } else {
    usagesEl.parentElement.style.display = 'none';
  }

  // ── Options Maison / Commerce ───────────────────────────
  renderModalOptions(product);

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

/* ── Rendu galerie dans le modal ── */
function renderModalGallery(product, gallery) {
  const mediaEl = document.getElementById('modalMedia');
  if (!gallery || gallery.length === 0) {
    mediaEl.innerHTML = `<div class="modal-emoji">${product.emoji}</div>`;
    return;
  }

  const dotsHtml = gallery.length > 1
    ? `<div class="gallery-dots">${gallery.map((_,i) => `<button class="gdot ${i===0?'active':''}" onclick="goGallery(${i})"></button>`).join('')}</div>`
    : '';

  const arrowsHtml = gallery.length > 1 ? `
    <button class="gallery-arrow left"  onclick="goGallery(modalGalleryIdx-1)">&#8249;</button>
    <button class="gallery-arrow right" onclick="goGallery(modalGalleryIdx+1)">&#8250;</button>` : '';

  const thumbsHtml = gallery.length > 1 ? `
    <div class="gallery-thumbs" id="galleryThumbs">
      ${gallery.map((src, i) => `
        <button class="gthumb ${i===0?'active':''}" onclick="goGallery(${i})">
          <img src="${src}" alt="photo ${i+1}" onerror="this.parentNode.style.display='none'"/>
        </button>`).join('')}
    </div>` : '';

  mediaEl.innerHTML = `
    <div class="gallery-main" id="galleryMain">
      <img src="${gallery[0]}" alt="${product.name}" class="modal-img" id="galleryImg"
           onerror="this.outerHTML='<div class=\\'modal-emoji\\'>${product.emoji}</div>'"/>
      ${arrowsHtml}
      ${dotsHtml}
    </div>
    ${thumbsHtml}`;
  mediaEl.style.flexDirection = 'column';
  mediaEl.style.height = 'auto';
}

function goGallery(index) {
  const product = PRODUCTS.find(p => p.id === modalProductId);
  if (!product) return;
  const gallery = product.gallery || [product.image];
  modalGalleryIdx = ((index % gallery.length) + gallery.length) % gallery.length;

  const img = document.getElementById('galleryImg');
  if (img) { img.style.opacity = '0'; setTimeout(() => { img.src = gallery[modalGalleryIdx]; img.style.opacity = '1'; }, 150); }

  document.querySelectorAll('.gdot').forEach((d,i)   => d.classList.toggle('active', i === modalGalleryIdx));
  document.querySelectorAll('.gthumb').forEach((t,i) => t.classList.toggle('active', i === modalGalleryIdx));
}

/* ── Onglets Maison / Commerce dans le modal ── */
function renderModalOptions(product) {
  const el = document.getElementById('modalOptions');
  if (!el) return;

  el.innerHTML = `
    <!-- Toggle mode -->
    <div class="modal-mode-toggle">
      <button class="mmode-btn ${modalMode==='maison'?'active':''}" onclick="setModalMode('maison')">🏠 Maison</button>
      <button class="mmode-btn ${modalMode==='commerce'?'active':''}" onclick="setModalMode('commerce')">🏪 Commerce</button>
    </div>

    <!-- Options Maison -->
    <div id="modalMaisonOpts" style="display:${modalMode==='maison'?'block':'none'}">
      <p class="modal-opts-label">Choisissez votre quantité :</p>
      <div class="modal-fractions">
        ${[{f:0.25,l:'¼ sac'},{f:0.5,l:'½ sac'},{f:1,l:'1 sac complet'}].map(o => `
          <button class="modal-frac-btn ${modalFraction===o.f?'active':''}" onclick="selectModalFraction(${o.f})">
            <span class="mfb-label">${o.l}</span>
            <span class="mfb-price">${Math.round(product.prixSac*o.f).toLocaleString('fr-FR')} FCFA</span>
          </button>`).join('')}
      </div>
    </div>

    <!-- Options Commerce -->
    <div id="modalCommerceOpts" style="display:${modalMode==='commerce'?'block':'none'}">
      <p class="modal-opts-label">Nombre de sacs (minimum 2) :</p>
      <div class="modal-sac-counter">
        <button class="sac-btn" onclick="changeModalSacs(-1)">−</button>
        <div class="sac-display">
          <span class="sac-num" id="modalSacNum">${modalSacQty}</span>
          <span class="sac-text">sacs</span>
        </div>
        <button class="sac-btn" onclick="changeModalSacs(1)">+</button>
      </div>
      <div class="modal-commerce-info">
        <span>Prix / sac : <strong>${product.prixSac.toLocaleString('fr-FR')} FCFA</strong></span>
      </div>
    </div>

    <!-- Prix total affiché -->
    <div class="modal-price-display" id="modalPrice">${_modalPriceText(product)}</div>

    <!-- Boutons action -->
    <div class="modal-actions">
      <button class="btn-add-modal" onclick="addToCartFromModal()">🛒 Ajouter au panier</button>
      <button class="btn-wa-modal" onclick="orderModalWhatsApp()">
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Commander direct
      </button>
    </div>`;
}

function _modalPriceText(product) {
  if (!product) return '';
  if (modalMode === 'maison') {
    const labels = {0.25:'¼ sac', 0.5:'½ sac', 1:'1 sac'};
    return `${Math.round(product.prixSac * modalFraction).toLocaleString('fr-FR')} FCFA — ${labels[modalFraction]}`;
  } else {
    return `${(product.prixSac * modalSacQty).toLocaleString('fr-FR')} FCFA — ${modalSacQty} sacs`;
  }
}

function setModalMode(mode) {
  modalMode = mode;
  const product = PRODUCTS.find(p => p.id === modalProductId);
  document.querySelectorAll('.mmode-btn').forEach(b => b.classList.toggle('active', b.textContent.includes(mode==='maison'?'Maison':'Commerce')));
  document.getElementById('modalMaisonOpts').style.display   = mode === 'maison'   ? 'block' : 'none';
  document.getElementById('modalCommerceOpts').style.display = mode === 'commerce' ? 'block' : 'none';
  document.getElementById('modalPrice').textContent = _modalPriceText(product);
}

function selectModalFraction(f) {
  modalFraction = f;
  const product = PRODUCTS.find(p => p.id === modalProductId);
  document.querySelectorAll('.modal-frac-btn').forEach(btn => {
    const val = parseFloat(btn.dataset.f);
    btn.classList.toggle('active', parseFloat(btn.querySelector('.mfb-price').textContent) === Math.round(product.prixSac * f));
  });
  // Simpler toggle
  document.querySelectorAll('.modal-frac-btn').forEach((btn,i) => {
    btn.classList.toggle('active', [0.25,0.5,1][i] === f);
  });
  document.getElementById('modalPrice').textContent = _modalPriceText(product);
}

function changeModalSacs(delta) {
  modalSacQty = Math.max(2, modalSacQty + delta);
  const product = PRODUCTS.find(p => p.id === modalProductId);
  const el = document.getElementById('modalSacNum');
  if (el) el.textContent = modalSacQty;
  const priceEl = document.getElementById('modalPrice');
  if (priceEl) priceEl.textContent = _modalPriceText(product);
}

function addToCartFromModal() {
  if (modalProductId === null) return;
  addToCart(modalProductId, modalMode, modalMode === 'maison' ? modalFraction : modalSacQty);
  closeModal();
  setTimeout(() => toggleCart(), 300);
}

function orderModalWhatsApp() {
  const product = PRODUCTS.find(p => p.id === modalProductId);
  if (!product) return;
  const details = modalMode === 'maison'
    ? `${['¼ sac','½ sac','1 sac'][[0.25,0.5,1].indexOf(modalFraction)]} — ${Math.round(product.prixSac*modalFraction).toLocaleString('fr-FR')} FCFA`
    : `${modalSacQty} sacs — ${(product.prixSac*modalSacQty).toLocaleString('fr-FR')} FCFA`;
  const mode = modalMode === 'commerce' ? '🏪 Commerce' : '🏠 Maison';
  const msg = `Bonjour FANKÈ ! 👋\n\nJe souhaite commander :\n  • ${product.emoji} ${product.name} (${mode})\n  ${details}\n\nMerci de confirmer ! 🙏`;
  window.open(`https://wa.me/22955027132?text=${encodeURIComponent(msg)}`, '_blank');
}

function closeModal() {
  const modal = document.getElementById('productModal');
  if (modal) modal.classList.remove('open');
  if (!document.getElementById('cartDrawer')?.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

/* ─────────────────────────────────────────────────────────
   RECHERCHE PRODUITS (catalogue)
   ───────────────────────────────────────────────────────── */
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.addEventListener('input', function() {
    window.searchQuery = this.value.trim().toLowerCase();
    if (typeof renderProducts === 'function') renderProducts();
  });
  // Bouton clear
  const clearBtn = document.getElementById('searchClear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      window.searchQuery = '';
      if (typeof renderProducts === 'function') renderProducts();
      input.focus();
    });
    input.addEventListener('input', () => {
      clearBtn.style.display = input.value ? 'flex' : 'none';
    });
  }
}
window.searchQuery = '';

/* ─────────────────────────────────────────────────────────
   TOAST NOTIFICATION
   ───────────────────────────────────────────────────────── */
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ─────────────────────────────────────────────────────────
   BOUTON RETOUR EN HAUT
   ───────────────────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ─────────────────────────────────────────────────────────
   COMPTEURS ANIMÉS
   ───────────────────────────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const step = 16;
  const increment = target / (duration / step);
  let current = 0;
  const timer = setInterval(() => {
    current = Math.min(current + increment, target);
    el.textContent = Math.floor(current).toLocaleString('fr-FR') + suffix;
    if (current >= target) clearInterval(timer);
  }, step);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        entry.target.dataset.animated = '1';
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────────────────────
   ANIMATIONS AU SCROLL (fade-in)
   ───────────────────────────────────────────────────────── */
function initScrollAnimations() {
  const els = document.querySelectorAll('.fade-in, .slide-up, .slide-left, .slide-right');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────────────────────
   FAQ ACCORDÉON
   ───────────────────────────────────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isOpen = item.classList.contains('open');
      // Fermer tous les autres
      document.querySelectorAll('.faq-item.open').forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-answer').style.maxHeight = '0';
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

/* ─────────────────────────────────────────────────────────
   COMMANDE PERSONNALISÉE
   ───────────────────────────────────────────────────────── */
let selectedUsage = '🏠 Usage Maison';

function selectUsage(btn, usage) {
  selectedUsage = usage;
  document.querySelectorAll('.co-usage-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function envoyerCommandePerso() {
  const produit  = (document.getElementById('coProduit')?.value  || '').trim();
  const quantite = (document.getElementById('coQuantite')?.value || '').trim();
  const details  = (document.getElementById('coDetails')?.value  || '').trim();
  const nom      = (document.getElementById('coNom')?.value      || '').trim();

  if (!produit)  { showToast('Veuillez indiquer le produit recherché'); document.getElementById('coProduit')?.focus();  return; }
  if (!quantite) { showToast('Veuillez indiquer la quantité souhaitée'); document.getElementById('coQuantite')?.focus(); return; }
  if (!nom)      { showToast('Veuillez entrer votre nom');               document.getElementById('coNom')?.focus();      return; }

  let msg = `Bonjour FANKÈ ! 👋\n\n`;
  msg += `Je cherche un produit qui n'est pas dans votre catalogue :\n\n`;
  msg += `📦 *Produit* : ${produit}\n`;
  msg += `📏 *Quantité* : ${quantite}\n`;
  msg += `🎯 *Usage* : ${selectedUsage}\n`;
  if (details) msg += `📝 *Détails* : ${details}\n`;
  msg += `👤 *Nom* : ${nom}\n\n`;
  msg += `Pouvez-vous me dire si vous pouvez fournir ce produit et à quel prix ? Merci ! 🙏`;

  window.open(`https://wa.me/22955027132?text=${encodeURIComponent(msg)}`, '_blank');
}

/* ─────────────────────────────────────────────────────────
   NAVBAR — Scroll & Menu mobile
   ───────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  if (!navbar) return;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle   = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.classList.toggle('open', open);
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.classList.remove('open');
      });
    });
  }
})();

/* ─────────────────────────────────────────────────────────
   INIT GLOBAL
   ───────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  initBackToTop();
  initCounters();
  initScrollAnimations();
  initFAQ();
  initSearch();

  // Fermer modal avec Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
});
