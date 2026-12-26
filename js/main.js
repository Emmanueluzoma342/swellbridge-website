// Swellbridge Digital — site interactions

// Nav scroll state
const nav = document.querySelector('.nav');
if (nav) {
  const handleScroll = () => {
    if (window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navMobile = document.querySelector('.nav-mobile');
if (navToggle && navMobile) {
  navToggle.addEventListener('click', () => {
    navMobile.classList.toggle('open');
    navToggle.classList.toggle('open', navMobile.classList.contains('open'));
    document.body.style.overflow = navMobile.classList.contains('open') ? 'hidden' : '';
  });
  navMobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navMobile.classList.remove('open');
      navToggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// Reveal on scroll
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Set active nav link based on current page
const pageKey = (p) => (p || '').split('#')[0].split('?')[0].split('/').filter(Boolean).pop()?.replace(/\.html$/, '') || 'index';
const currentKey = pageKey(window.location.pathname);
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(link => {
  const href = link.getAttribute('href') || '';
  if (href.startsWith('http') || link.classList.contains('btn')) return;
  if (pageKey(href) === currentKey) link.classList.add('active');
});

// Smooth in-page anchor scrolling already handled by CSS scroll-behavior

// Stat counters (optional, fires when in view)
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1400;
    const start = performance.now();
    const animate = (t) => {
      const p = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = target * eased;
      const display = target >= 100 ? Math.round(value).toLocaleString() : value.toFixed(1);
      el.textContent = prefix + display + suffix;
      if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.3 });
counters.forEach(c => counterObserver.observe(c));

// Sticky "book a call" bar on phones: shows after the hero, hides near other booking buttons
(function () {
  if (/\/book(\.html)?$/.test(location.pathname)) return;
  const root = document.querySelector('.nav-logo');
  const p = root ? (root.getAttribute('href') || '').replace(/index\.html$/, '') : '';
  const bar = document.createElement('div');
  bar.className = 'sticky-cta';
  bar.innerHTML = '<span>Is your estate selling slowly?<small>Free strategy call with Emmanuel</small></span><a class="btn btn-gold" href="' + p + 'book.html">Book my call</a>';
  document.body.appendChild(bar);
  const blockers = document.querySelectorAll('.closing, .footer, .hx-actions, .phero .actions');
  let near = 0;
  const io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { near += e.isIntersecting ? 1 : -1; if (near < 0) near = 0; });
    update();
  });
  blockers.forEach(function (b) { io.observe(b); });
  function update() { bar.classList.toggle('show', window.scrollY > 500 && near === 0); }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
