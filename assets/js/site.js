/* Language dropdown and phone menu, shared by every page.
 * Text in the page carries all three languages (.t-en, .t-ko, .t-vi) and CSS shows
 * the one named on <html lang>. A short script in <head> sets it before first paint. */
(function () {
  const LANGS = ['en', 'ko', 'vi'];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function apply(lang) {
    root.lang = lang;
    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    // Options and placeholders cannot hold spans, so their text sits in data attributes
    document.querySelectorAll('option[data-en]').forEach((o) => { o.textContent = o.dataset[lang]; });
    document.querySelectorAll('[data-ph-en]').forEach((f) => { f.placeholder = f.getAttribute('data-ph-' + lang); });
  }

  apply(LANGS.includes(root.lang) ? root.lang : 'en');

  const langs = document.querySelector('.langs');
  const langToggle = document.querySelector('.lang-toggle');
  function setLangs(open) {
    langs.classList.toggle('open', open);
    langToggle.setAttribute('aria-expanded', String(open));
  }
  langToggle.addEventListener('click', () => setLangs(!langs.classList.contains('open')));
  document.addEventListener('click', (e) => { if (!langs.contains(e.target)) setLangs(false); });
  langs.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !langs.contains(e.relatedTarget)) setLangs(false);
  });

  document.querySelectorAll('[data-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      setLangs(false);
      langToggle.focus();
      if (document.startViewTransition && !calm) document.startViewTransition(() => apply(b.dataset.lang));
      else apply(b.dataset.lang);
      try { localStorage.setItem('kp-lang', b.dataset.lang); } catch (e) { /* storage blocked */ }
    });
  });

  // Content below the first screen fades in once, when it is first scrolled to
  if (!calm && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        e.target.classList.remove('waiting');
        seen.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.section > *, .cta > *').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('reveal', 'waiting');
      seen.observe(el);
    });
  }

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (langs.classList.contains('open')) { setLangs(false); langToggle.focus(); }
    else if (nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
})();
