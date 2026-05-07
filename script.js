const siteHeader = document.getElementById('siteHeader');
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
const scrollProgress = document.getElementById('scrollProgress');
const revealElements = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.counter');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const cookieBanner = document.getElementById('cookieBanner');
const cookieAccept = document.getElementById('cookieAccept');
const currentYear = document.getElementById('currentYear');
const cursor = document.getElementById('cursor');
const loader = document.getElementById('loader');
const loaderCount = document.getElementById('loaderCount');
const canvas = document.getElementById('signalCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const COOKIE_KEY = 'koment-signal-cookie-consent';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;
let particles = [];

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

function finishLoader() {
  if (!loader || !loaderCount) return;
  if (prefersReducedMotion) {
    loaderCount.textContent = '100';
    document.body.classList.add('loaded');
    return;
  }

  let value = 0;
  const timer = window.setInterval(() => {
    value += Math.ceil(Math.random() * 13);
    const clamped = Math.min(value, 100);
    loaderCount.textContent = String(clamped).padStart(2, '0');

    if (clamped >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => document.body.classList.add('loaded'), 260);
    }
  }, 42);
}

function updateHeaderState() {
  if (!siteHeader) return;
  siteHeader.classList.toggle('scrolled', window.scrollY > 24);
}

function updateScrollProgress() {
  if (!scrollProgress) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  scrollProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function closeMobileNav() {
  if (!mainNav || !navToggle) return;
  mainNav.classList.remove('open');
  navToggle.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('nav-open');
}

function toggleMobileNav() {
  if (!mainNav || !navToggle) return;
  const isOpen = mainNav.classList.toggle('open');
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.classList.toggle('nav-open', isOpen);
}

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const duration = 1300;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    counter.textContent = String(Math.floor(eased * target));

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = String(target);
    }
  }

  requestAnimationFrame(tick);
}

function setupObservers() {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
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
    { threshold: 0.45 }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
  counters.forEach((counter) => counterObserver.observe(counter));
}

function setupAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      window.scrollTo({
        top: Math.max(target.getBoundingClientRect().top + window.scrollY - 64, 0),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
      closeMobileNav();
    });
  });
}

function setupContactForm() {
  if (!contactForm || !formFeedback) return;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      formFeedback.textContent = 'Vyplnte prosim vsetky polia.';
      return;
    }

    if (!emailPattern.test(email)) {
      formFeedback.textContent = 'Zadajte prosim platny e-mail.';
      return;
    }

    formFeedback.textContent = 'Signal zachyteny. Toto je demo formular.';
    contactForm.reset();
  });
}

function setupCookieBanner() {
  if (!cookieBanner || !cookieAccept) return;

  if (localStorage.getItem(COOKIE_KEY) === 'accepted') {
    cookieBanner.classList.add('hidden');
  }

  cookieAccept.addEventListener('click', () => {
    localStorage.setItem(COOKIE_KEY, 'accepted');
    cookieBanner.classList.add('hidden');
  });
}

function setupCursor() {
  if (!cursor || window.matchMedia('(max-width: 920px)').matches) return;

  window.addEventListener('pointermove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  document.querySelectorAll('.magnetic').forEach((element) => {
    element.addEventListener('pointerenter', () => {
      cursor.classList.add('active');
      cursor.textContent = element.dataset.cursor || 'VIEW';
    });

    element.addEventListener('pointerleave', () => {
      cursor.classList.remove('active');
      cursor.textContent = '';
      element.style.transform = '';
    });

    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      element.style.transform = `translate3d(${x * 0.025}px, ${y * 0.025}px, 0)`;
    });
  });

  function renderCursor() {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;
    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(renderCursor);
  }

  renderCursor();
}

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(90, Math.max(42, Math.floor(window.innerWidth / 18)));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.8 + 0.4,
    vx: Math.sin(index) * 0.22,
    vy: Math.cos(index * 0.7) * 0.18,
    hue: index % 3
  }));
}

function drawCanvas() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const gradient = ctx.createRadialGradient(mouseX, mouseY, 20, mouseX, mouseY, 520);
  gradient.addColorStop(0, 'rgba(77, 239, 255, 0.16)');
  gradient.addColorStop(0.45, 'rgba(255, 42, 31, 0.045)');
  gradient.addColorStop(1, 'rgba(5, 5, 5, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle, index) => {
    const dx = mouseX - particle.x;
    const dy = mouseY - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const pull = Math.max(0, 1 - distance / 260);

    particle.x += particle.vx + dx * pull * 0.004;
    particle.y += particle.vy + dy * pull * 0.004 + Math.sin((window.scrollY + index) * 0.004) * 0.04;

    if (particle.x < -20) particle.x = window.innerWidth + 20;
    if (particle.x > window.innerWidth + 20) particle.x = -20;
    if (particle.y < -20) particle.y = window.innerHeight + 20;
    if (particle.y > window.innerHeight + 20) particle.y = -20;

    const color = particle.hue === 0 ? '77, 239, 255' : particle.hue === 1 ? '255, 42, 31' : '183, 255, 60';
    ctx.beginPath();
    ctx.fillStyle = `rgba(${color}, ${0.18 + pull * 0.42})`;
    ctx.arc(particle.x, particle.y, particle.radius + pull * 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 115) {
        ctx.strokeStyle = `rgba(241, 238, 232, ${0.055 * (1 - distance / 115)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  if (!prefersReducedMotion) {
    requestAnimationFrame(drawCanvas);
  }
}

function setupCanvas() {
  if (!canvas || !ctx) return;
  resizeCanvas();
  drawCanvas();
}

if (navToggle) {
  navToggle.addEventListener('click', toggleMobileNav);
}

window.addEventListener('scroll', () => {
  updateHeaderState();
  updateScrollProgress();
});

window.addEventListener('resize', () => {
  resizeCanvas();
  if (window.innerWidth > 920) {
    closeMobileNav();
  }
});

finishLoader();
setupObservers();
setupAnchors();
setupContactForm();
setupCookieBanner();
setupCursor();
setupCanvas();
updateHeaderState();
updateScrollProgress();
