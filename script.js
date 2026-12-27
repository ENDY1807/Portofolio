document.documentElement.classList.add('js');
document.getElementById('year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');
const topbar = document.querySelector('.topbar');

const setMenu = (open) => {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  topbar.classList.toggle('menu-open', open);
};

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

// Active section link highlight
const navSections = ['tentang', 'karya', 'profil', 'kontak']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ('IntersectionObserver' in window && navSections.length) {
  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll('a').forEach((link) => {
          if (link.hash === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  navSections.forEach((section) => activeObserver.observe(section));
}

// Scroll progress bar & subtle parallax
const progress = document.querySelector('.scroll-progress');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let scrollTicking = false;

const updateScrollEffects = () => {
  const scrollY = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (scrollY / scrollable) * 100 : 0;

  if (progress) {
    progress.style.width = `${percent}%`;
  }

  if (!reducedMotion) {
    document.documentElement.style.setProperty('--scroll-y', `${Math.min(scrollY, 900)}px`);
  }

  scrollTicking = false;
};

window.addEventListener(
  'scroll',
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollEffects);
  },
  { passive: true }
);

updateScrollEffects();

// Subtle 3D tilt on hero frame on pointer move (desktop)
const heroSection = document.getElementById('home');
if (heroSection && !reducedMotion) {
  heroSection.addEventListener('pointermove', (event) => {
    const rect = heroSection.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const my = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    heroSection.style.setProperty('--mx', mx.toFixed(3));
    heroSection.style.setProperty('--my', my.toFixed(3));
  });

  heroSection.addEventListener('pointerleave', () => {
    heroSection.style.setProperty('--mx', '0');
    heroSection.style.setProperty('--my', '0');
  });
}

// Per-page fade-in & rise-up choreography
const pageSections = document.querySelectorAll('.screen-section');

pageSections.forEach((section) => {
  const textTargets = section.querySelectorAll(
    '.section-heading, .hero-copy > *, .hero-visual, .hero-foot, ' +
      '.about-main > *, .facts > div, ' +
      '.work-heading > *, ' +
      '.profile-intro > h2, .education, .skill-heading, .profile-skills li, .tool-row, ' +
      '.contact-layout > *, .contact-mark, .section-foot'
  );

  let delayStep = 1;
  textTargets.forEach((el) => {
    el.classList.add('reveal', 'fade-up', `delay-${Math.min(delayStep, 8)}`);
    delayStep += 1;
  });

  section.querySelectorAll('.project-row').forEach((card, index) => {
    card.classList.add('reveal', 'card-rise', `delay-${Math.min(index + 3, 8)}`);
  });
});

if ('IntersectionObserver' in window) {
  const pageObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-inview');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  pageSections.forEach((section) => pageObserver.observe(section));
} else {
  pageSections.forEach((section) => section.classList.add('is-inview'));
}
