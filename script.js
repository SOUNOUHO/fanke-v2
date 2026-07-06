/* ===== NAVBAR SCROLL ===== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

/* ===== MOBILE NAV TOGGLE ===== */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = navToggle.querySelectorAll('span');
  if (navLinks.classList.contains('open')) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ===== SCROLL ANIMATIONS ===== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('animated');
      }, i * 100);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

/* ===== SMOOTH ACTIVE NAV ===== */
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === `#${id}`) {
          a.style.color = 'var(--gold)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ===== CONTACT FORM ===== */
const form = document.getElementById('contactForm');
const successMsg = document.getElementById('formSuccess');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name    = document.getElementById('name').value.trim();
  const phone   = document.getElementById('phone').value.trim();
  const product = document.getElementById('product').value;
  const message = document.getElementById('message').value.trim();

  if (!name || !phone) return;

  const productLabels = {
    piment:     'Piment rouge séché',
    ail:        'Ail local',
    oignon:     'Oignon séché',
    gingembre:  'Gingembre',
    pack:       'Pack famille',
    hub:        'Inscription FANKÈ HUB',
    '':         'Non précisé'
  };

  const text = `Bonjour FANKÈ ! 👋\n\nNom: ${name}\nTéléphone: ${phone}\nProduit: ${productLabels[product] || product}\nMessage: ${message || 'Aucun message'}\n\nEnvoyé depuis le site fanke.bj`;
  const waUrl = `https://wa.me/22955027132?text=${encodeURIComponent(text)}`;

  successMsg.classList.add('show');
  form.reset();

  setTimeout(() => {
    window.open(waUrl, '_blank');
  }, 800);

  setTimeout(() => successMsg.classList.remove('show'), 5000);
});

/* ===== PARTICLES (hero background) ===== */
const particlesContainer = document.getElementById('particles');
if (particlesContainer) {
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    Object.assign(p.style, {
      position: 'absolute',
      width: `${Math.random() * 4 + 2}px`,
      height: `${Math.random() * 4 + 2}px`,
      background: `rgba(245,166,35,${Math.random() * 0.3 + 0.05})`,
      borderRadius: '50%',
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animation: `particleFloat ${Math.random() * 6 + 4}s ease-in-out infinite`,
      animationDelay: `${Math.random() * 4}s`
    });
    particlesContainer.appendChild(p);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes particleFloat {
      0%, 100% { transform: translateY(0) translateX(0); opacity: .5; }
      33% { transform: translateY(-20px) translateX(10px); opacity: 1; }
      66% { transform: translateY(10px) translateX(-10px); opacity: .3; }
    }
  `;
  document.head.appendChild(style);
}

/* ===== COUNTER ANIMATION ===== */
function animateCounter(el, target, suffix = '') {
  let current = 0;
  const step = target / 60;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current) + suffix;
  }, 16);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const numbers = entry.target.querySelectorAll('.stat-number');
      numbers.forEach(num => {
        const text = num.textContent;
        if (text.includes('+')) animateCounter(num, parseInt(text), '+');
        else if (text.includes('%')) animateCounter(num, parseInt(text), '%');
        else animateCounter(num, parseInt(text));
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

/* ===== CHART ANIMATION ===== */
const chartObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.chart-bar').forEach((bar, i) => {
        const target = bar.style.height;
        bar.style.height = '0%';
        setTimeout(() => {
          bar.style.transition = 'height .6s ease';
          bar.style.height = target;
        }, i * 80);
      });
      chartObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const chart = document.querySelector('.screen-chart');
if (chart) chartObserver.observe(chart);
