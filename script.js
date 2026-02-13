// Core DOM references
const siteHeader = document.getElementById('siteHeader');
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
const heroBg = document.getElementById('heroBg');
const scrollProgress = document.getElementById('scrollProgress');
const counters = document.querySelectorAll('.counter');
const revealElements = document.querySelectorAll('.reveal');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');
const currentYear = document.getElementById('currentYear');
const buttonWithRipple = document.querySelectorAll('.btn');

const HEADER_SCROLL_THRESHOLD = 30;
const COOKIE_KEY = 'kinimod-cookie-consent';

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

// Global UI state on scroll
function updateHeaderState() {
  if (!siteHeader) return;
  const hasScrolled = window.scrollY > HEADER_SCROLL_THRESHOLD;
  siteHeader.classList.toggle('scrolled', hasScrolled);
}

function updateScrollProgress() {
  if (!scrollProgress) return;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
}

function updateHeroParallax() {
  if (!heroBg) return;
  const movement = Math.min(window.scrollY * 0.2, 70);
  heroBg.style.transform = `scale(1.06) translateY(${movement}px)`;
}

function closeMobileNav() {
  if (!mainNav || !navToggle) return;
  mainNav.classList.remove('open');
  navToggle.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
}

function toggleMobileNav() {
  if (!mainNav || !navToggle) return;
  const isOpen = mainNav.classList.toggle('open');
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
}

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const duration = 1200;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(eased * target);
    counter.textContent = String(value);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = String(target);
    }
  }

  requestAnimationFrame(tick);
}

// Section reveal and counter observers
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.2,
    rootMargin: '0px 0px -40px 0px'
  }
);

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

revealElements.forEach((item) => revealObserver.observe(item));
counters.forEach((counter) => counterObserver.observe(counter));

// Mobile navigation
if (navToggle) {
  navToggle.addEventListener('click', toggleMobileNav);
}

// Smooth anchor scrolling with header offset
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const targetId = anchor.getAttribute('href');
    if (!targetId || targetId === '#') return;

    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    event.preventDefault();
    const offsetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - 64;

    window.scrollTo({
      top: Math.max(offsetTop, 0),
      behavior: 'smooth'
    });

    closeMobileNav();
  });
});

// Demo-only form validation
if (contactForm && formFeedback) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      formFeedback.textContent = 'Vyplňte prosím všetky polia.';
      return;
    }

    if (!emailPattern.test(email)) {
      formFeedback.textContent = 'Zadajte prosím platný e-mail.';
      return;
    }

    formFeedback.textContent = 'Ďakujeme. Toto je demo formulár — odpoveď nebude odoslaná.';
    contactForm.reset();
  });
}

// Cookie consent persistence
if (cookieBanner && cookieAccept) {
  const hasConsent = localStorage.getItem(COOKIE_KEY) === 'accepted';

  if (hasConsent) {
    cookieBanner.classList.add('hidden');
  }

  cookieAccept.addEventListener('click', () => {
    localStorage.setItem(COOKIE_KEY, 'accepted');
    cookieBanner.classList.add('hidden');
  });
}

// Optional button ripple interaction
buttonWithRipple.forEach((button) => {
  button.addEventListener('click', (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    button.style.setProperty('--ripple-x', `${x}px`);
    button.style.setProperty('--ripple-y', `${y}px`);
    button.classList.remove('ripple');

    requestAnimationFrame(() => {
      button.style.setProperty('--ripple-x', `${x}px`);
      button.style.setProperty('--ripple-y', `${y}px`);
      button.classList.add('ripple');
    });
  });
});

window.addEventListener('scroll', () => {
  updateHeaderState();
  updateScrollProgress();
  updateHeroParallax();
});

window.addEventListener('resize', () => {
  if (window.innerWidth >= 760) {
    closeMobileNav();
  }
});

updateHeaderState();
updateScrollProgress();
updateHeroParallax();