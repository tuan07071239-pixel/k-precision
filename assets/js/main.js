/**
 * K-PRECISION OFFICIAL JAVASCRIPT
 * Core Navigation, Header, Tabs, and Toast System
 */

function initAll() {
  initNavigation();
  initHeaderScroll();
  initTabs();
  initAccordion();
  initNewsletterForm();
  highlightActiveNav();
  // Initialize multilingual system
  if (window.KP_I18N) window.KP_I18N.init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

/* Navigation & Mobile Menu */
function initNavigation() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
      toggleBtn.innerHTML = isOpen ? '&times;' : '&#9776;';
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
        navMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.innerHTML = '&#9776;';
      }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.innerHTML = '&#9776;';
      }
    });
  }
}

/* Header Scroll Shadow Effect */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Highlight Active Nav Link */
function highlightActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link, .dropdown-item');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const linkPath = href.split('/').pop();
    if (linkPath === currentPath || (currentPath === '' && linkPath === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* Tab Switching System */
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  if (!tabButtons.length) return;

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      const container = btn.closest('.tabs-container') || document;

      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      container.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = container.querySelector(`#${targetId}`);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });
}

/* Machining.com Style Manufacturing Technology Accordion & Dynamic Media Switching */
// Cache of download+decode promises, so every accordion image is ready before the first click
const techImgCache = {};
let techSwapToken = 0;
function preloadTechImage(src) {
  if (!techImgCache[src]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    const ready = img.decode
      ? img.decode()
      : new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; });
    techImgCache[src] = ready.catch(() => {}); // on error, still swap (browser shows what it can)
  }
  return techImgCache[src];
}
window.preloadTechImage = preloadTechImage;

function updateTechMedia(item) {
  if (!item) return;
  const imgSrc = item.getAttribute('data-tech-img');
  const imgAlt = item.getAttribute('data-tech-alt');
  const captionKey = item.getAttribute('data-tech-caption-key');
  if (!imgSrc) return;

  const imgEl = document.querySelector('.mfg-tech-img');
  const captionEl = document.querySelector('.mfg-tech-caption');

  // Compare against the image we are already switching to, so a pending swap is never undone or repeated
  const currentTarget = imgEl ? (imgEl.dataset.pendingSrc || imgEl.getAttribute('src')) : null;
  if (imgEl && currentTarget !== imgSrc) {
    const token = ++techSwapToken;
    imgEl.dataset.pendingSrc = imgSrc;
    imgEl.classList.add('fade-out');
    // Swap only once the new image is downloaded and decoded (instant when preloaded)
    Promise.all([
      preloadTechImage(imgSrc),
      new Promise(resolve => setTimeout(resolve, 150))
    ]).then(() => {
      if (token !== techSwapToken) return; // a newer click took over
      imgEl.src = imgSrc;
      if (imgAlt) imgEl.alt = imgAlt;
      delete imgEl.dataset.pendingSrc;
      imgEl.classList.remove('fade-out');
    });
  }

  if (captionEl && captionKey) {
    captionEl.setAttribute('data-i18n', captionKey);
    const lang = (window.KP_I18N && window.KP_I18N.getCurrentLang) ? window.KP_I18N.getCurrentLang() : (localStorage.getItem('kp-lang') || 'en');
    if (window.KP_TRANSLATIONS && window.KP_TRANSLATIONS[lang] && window.KP_TRANSLATIONS[lang][captionKey]) {
      captionEl.innerHTML = window.KP_TRANSLATIONS[lang][captionKey];
    }
  }
}

function toggleAccordion(btn) {
  const item = btn.closest('.mfg-acc-item');
  if (!item) return;
  const accordion = item.closest('.mfg-accordion') || document.getElementById('techAccordion');

  if (accordion) {
    accordion.querySelectorAll('.mfg-acc-item').forEach(i => {
      i.classList.remove('active');
      const h = i.querySelector('.mfg-acc-header');
      if (h) h.setAttribute('aria-expanded', 'false');
    });
  }

  item.classList.add('active');
  btn.setAttribute('aria-expanded', 'true');
  updateTechMedia(item);
}
window.toggleAccordion = toggleAccordion;
window.updateTechMedia = updateTechMedia;

function initAccordion() {
  const accordion = document.getElementById('techAccordion');
  if (!accordion) return;

  // Preload every technology image once the page has loaded, so switching is instant from the first click
  const preloadAll = () => accordion.querySelectorAll('[data-tech-img]').forEach(item => {
    preloadTechImage(item.getAttribute('data-tech-img'));
  });
  if (document.readyState === 'complete') preloadAll();
  else window.addEventListener('load', preloadAll, { once: true });

  const headers = accordion.querySelectorAll('.mfg-acc-header');
  headers.forEach(header => {
    // Start downloading as soon as the visitor points at or touches a header, in case the page is still loading
    const warm = () => preloadTechImage(header.closest('.mfg-acc-item')?.getAttribute('data-tech-img') || '');
    header.addEventListener('pointerenter', warm, { once: true });
    header.addEventListener('focus', warm, { once: true });
    header.addEventListener('touchstart', warm, { once: true, passive: true });
    header.addEventListener('click', (e) => {
      e.preventDefault();
      toggleAccordion(header);
    });
  });

  // Listen for language changes to update active caption
  window.addEventListener('kp-language-change', (e) => {
    const activeItem = accordion.querySelector('.mfg-acc-item.active');
    if (activeItem) {
      updateTechMedia(activeItem);
    }
  });
}

/* Newsletter Subscription Simulation */
function initNewsletterForm() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('.newsletter-input');
    if (input && input.value.trim()) {
      showToast(`Thank you! Technical updates will be sent to ${input.value.trim()}`, 'success');
      input.value = '';
    }
  });
}

/* Global Toast Notification System */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconSvg = type === 'success' 
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C28B38" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Expose globally for other scripts
window.showToast = showToast;
