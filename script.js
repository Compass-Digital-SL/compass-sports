/* MOMENTA — concept sports essentials store by Compass Digital */
(() => {
  'use strict';

  /* Store contact details. Leave blank until real ones exist: buttons then open an
     unaddressed WhatsApp / email draft and a demo note stays visible. */
  const CONFIG = {
    whatsapp: '',   // international format, digits only, e.g. 947XXXXXXXX
    email: '',      // e.g. hello@yourstore.com
    address: '',    // shown in the footer when set
    instagram: ''   // full URL; a footer link appears only when set
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = window.matchMedia('(min-width: 901px)');
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  root.classList.add('js');

  /* ---------- Contact links ---------- */
  const waLink = (text) => {
    const num = CONFIG.whatsapp.replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  };
  const mailLink = (subject, body) =>
    `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const generalMsg = 'Hi MOMENTA, I would like to ask about your sports essentials.';

  $$('[data-contact="whatsapp"]').forEach(a => { a.href = waLink(generalMsg); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-contact="email"]').forEach(a => { a.href = mailLink('Question about your sports essentials', generalMsg); });
  $$('[data-ask-general]').forEach(a => { a.href = waLink('Hi MOMENTA, I am looking for a size, colour or product I could not find on your site: '); a.target = '_blank'; a.rel = 'noopener'; });
  if (CONFIG.whatsapp || CONFIG.email) $$('[data-demo-note]').forEach(n => n.hidden = true);
  if (CONFIG.address) { const ad = $('[data-footer-address]'); if (ad) ad.textContent = CONFIG.address; }
  if (CONFIG.instagram) {
    const col = $('[data-footer-contact]');
    const a = document.createElement('a');
    a.href = CONFIG.instagram; a.textContent = 'Instagram'; a.target = '_blank'; a.rel = 'noopener';
    col.insertBefore(a, $('[data-footer-address]'));
  }
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  const askMsg = (p) => `Hi MOMENTA, I'm interested in the ${p.dataset.name} (${p.dataset.cat}). Is it available, and in which sizes or colours?`;
  $$('.product').forEach(p => {
    const a = $('[data-ask]', p);
    a.href = waLink(askMsg(p)); a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', `Ask about ${p.dataset.name} on WhatsApp`);
  });

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const navH = () => $('.nav').offsetHeight;
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) {
      lenis.start();
      lenis.resize();
      const y = el.id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - navH() + 1;
      lenis.scrollTo(y, { duration: 1.2 });
    }
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------- Nav ---------- */
  const nav = $('.nav');
  const toggle = $('.nav__toggle');
  const menu = $('#menu');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40);
    const open = toggle.getAttribute('aria-expanded') === 'true';
    nav.classList.toggle('is-hidden', !open && y > lastY && y > 600);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    $('.sr-only', toggle).textContent = open ? 'Close menu' : 'Open menu';
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) $('a', menu).focus();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  desktop.addEventListener('change', e => { if (e.matches && !menu.hidden) setMenu(false); });

  /* Anchor links: close menu and use smooth scroll */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-ask') || a.hasAttribute('data-contact') || a.hasAttribute('data-ask-general')) return;
    const id = a.getAttribute('href');
    if (id === '#') return;
    const el = $(id);
    if (!el) return;
    if (a.dataset.filter && a.dataset.hold === 'true') return; // handled by tap-to-open
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    if (a.dataset.filter) {
      applyFilter(a.dataset.filter);
      // wait for the filtered layout and ScrollTrigger refresh to settle before measuring
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToEl(el)));
    } else scrollToEl(el);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  /* ---------- Product filter ---------- */
  const products = $$('.product');
  const chips = $$('.chip');
  const status = $('[data-filter-status]');
  const labels = { all: 'all', gym: 'Gym & Strength', running: 'Running', football: 'Football', basketball: 'Basketball', apparel: 'Apparel', accessories: 'Accessories', fitness: 'Fitness', outdoor: 'Outdoor' };
  function applyFilter(key) {
    if (!labels[key]) key = 'all';
    let n = 0;
    products.forEach(p => {
      const show = key === 'all' || p.dataset.tags.split(' ').includes(key);
      p.classList.toggle('is-out', !show);
      if (show) n++;
    });
    chips.forEach(c => {
      const on = c.dataset.filter === key;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', String(on));
    });
    status.textContent = key === 'all'
      ? `Showing all ${n} essentials`
      : `Showing ${n} ${n === 1 ? 'essential' : 'essentials'} for ${labels[key]}`;
    if (hasGsap) {
      ScrollTrigger.refresh();
      if (!reduce) gsap.fromTo(products.filter(p => !p.classList.contains('is-out')), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, stagger: .05, ease: 'power3.out', overwrite: true });
    }
  }
  chips.forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

  /* ---------- Collections (lanes) ---------- */
  const lanes = $$('.lane');
  const laneImgs = $$('.lanes__img');
  const capNo = $('[data-cap-no]');
  const setLane = (lane) => {
    lanes.forEach(l => l.classList.toggle('is-active', l === lane));
    laneImgs.forEach(img => img.classList.toggle('is-on', img.dataset.key === lane.dataset.img));
    if (capNo) capNo.textContent = $('.lane__no', lane).textContent;
  };
  lanes.forEach(lane => {
    const a = $('a', lane);
    // mobile thumbnail, cloned from the preview set
    const src = laneImgs.find(i => i.dataset.key === lane.dataset.img);
    if (src) {
      const t = src.cloneNode();
      t.className = 'lane__thumb';
      t.alt = lane.dataset.alt || '';
      t.sizes = '92vw';
      a.appendChild(t);
    }
    lane.addEventListener('mouseenter', () => { if (desktop.matches) setLane(lane); });
    a.addEventListener('focus', () => setLane(lane));
    a.addEventListener('click', e => {
      if (!desktop.matches && !lane.classList.contains('is-active')) {
        e.preventDefault(); e.stopPropagation(); setLane(lane);
      }
    }, true);
  });

  /* ---------- Shop by sport ---------- */
  const sports = $$('.sport');
  const openSport = (s) => sports.forEach(x => x.classList.toggle('is-open', x === s));
  sports.forEach(s => {
    s.addEventListener('mouseenter', () => { if (desktop.matches) openSport(s); });
    s.addEventListener('focus', () => openSport(s));
    s.addEventListener('click', e => {
      if (!s.classList.contains('is-open')) { e.preventDefault(); e.stopPropagation(); openSport(s); }
    }, true);
  });

  /* ---------- Product sheet ---------- */
  const sheet = $('#product-sheet');
  let lastFocus = null;
  const openSheet = (p) => {
    const d = p.dataset;
    const img = $('[data-sheet-img]', sheet);
    const pimg = $('.product__media img', p);
    img.src = `assets/img/${d.img}-1200.webp`;
    img.alt = pimg.alt;
    img.width = pimg.width; img.height = pimg.height;
    $('[data-sheet-meta]', sheet).textContent = $('.product__meta', p).textContent;
    $('[data-sheet-title]', sheet).textContent = d.name;
    $('[data-sheet-price]', sheet).textContent = d.price;
    $('[data-sheet-desc]', sheet).textContent = d.desc;
    const ul = $('[data-sheet-points]', sheet);
    ul.innerHTML = '';
    d.points.split('|').forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    const ask = $('[data-sheet-ask]', sheet);
    ask.href = waLink(askMsg(p)); ask.target = '_blank'; ask.rel = 'noopener';
    const col = $('[data-sheet-collection]', sheet);
    col.dataset.filter = d.collection;
    col.textContent = `Explore ${labels[d.collection]}`;
    lastFocus = document.activeElement;
    if (lenis) lenis.stop();
    sheet.showModal();
  };
  const closeSheet = () => { sheet.close(); };
  sheet.addEventListener('close', () => { if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); });
  sheet.addEventListener('click', e => {
    if (e.target === sheet) closeSheet();
    if (e.target.closest('[data-close]')) closeSheet();
  });
  products.forEach(p => $$('[data-view]', p).forEach(b => b.addEventListener('click', () => openSheet(p))));

  /* ---------- Campaign fallback (no GSAP or reduced motion) ---------- */
  const frames = $$('.campaign__frame');
  const words = $$('.campaign__word');
  const steps = $$('.campaign__progress span');
  const setCampaign = (i) => {
    frames.forEach((f, k) => f.classList.toggle('is-on', k <= i));
    words.forEach((w, k) => w.classList.toggle('is-on', k === i));
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };

  if (!hasGsap || reduce) {
    if (!hasGsap) root.classList.remove('js');
    let i = 0;
    if (!reduce) setInterval(() => { i = (i + 1) % 3; frames.forEach(f => f.classList.remove('is-on')); setCampaign(i); }, 3200);
    return;
  }

  /* ---------- Motion (GSAP + ScrollTrigger) ---------- */
  gsap.registerPlugin(ScrollTrigger);

  // Hero entrance
  const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  heroTl
    .from('.hero__media', { clipPath: 'inset(0 0 100% 0)', duration: 1.5 }, 0)
    .from('.hero__img', { scale: 1.25, duration: 2 }, 0)
    .from('.hero__title .line > span', { yPercent: 110, skewY: 6, duration: 1.2, stagger: .1 }, .25)
    .from(['.hero__eyebrow', '.hero__lede', '.hero__ctas', '.hero__scroll', '.hero__lane'], { opacity: 0, y: 20, duration: 1, stagger: .08 }, .7)
    .from('.nav', { opacity: 0, duration: 1, clearProps: 'opacity' }, .4);

  // Generic reveals
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .08 })
  });

  // Lane rows slide in
  gsap.from('.lane', { opacity: 0, x: -30, duration: .9, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '.lanes', start: 'top 80%', once: true } });
  gsap.from('.lanes__preview', { clipPath: 'polygon(7% 0,7% 0,7% 100%,0 100%,0 6%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.lanes', start: 'top 75%', once: true } });

  // Products reveal
  ScrollTrigger.batch('.product', {
    start: 'top 90%',
    once: true,
    onEnter: els => gsap.from(els, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' })
  });

  // Parallax
  $$('[data-parallax]').forEach(img => {
    const amt = parseFloat(img.dataset.parallax) || 8;
    gsap.fromTo(img, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: img.closest('[data-parallax-wrap]') || img, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Ticker skews with scroll velocity
  const track = $('.ticker__track');
  ScrollTrigger.create({
    trigger: '.ticker', start: 'top bottom', end: 'bottom top',
    onUpdate: self => gsap.to(track, { skewX: gsap.utils.clamp(-12, 12, self.getVelocity() / -260), duration: .4, overwrite: true })
  });

  // Campaign: pinned three-beat sequence
  frames.forEach((f, k) => { if (k) f.classList.remove('is-on'); });
  gsap.set(frames.slice(1), { clipPath: 'inset(100% 0 0 0)' });
  gsap.set(words, { opacity: 0, yPercent: 30 });
  gsap.set(words[0], { opacity: 1, yPercent: 0 });
  words.forEach(w => w.classList.remove('is-on'));
  const camp = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.campaign', start: 'top top', end: '+=220%', pin: '.campaign__stage', scrub: .6,
      onUpdate: self => {
        const i = self.progress < .36 ? 0 : self.progress < .7 ? 1 : 2;
        steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      }
    }
  });
  camp
    .fromTo(frames[0].querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
    .to(words[0], { opacity: 0, yPercent: -30, duration: .25 }, .75)
    .to(frames[1], { clipPath: 'inset(0% 0 0 0)', duration: .5 }, .6)
    .fromTo(frames[1].querySelector('img'), { scale: 1.2 }, { scale: 1, duration: 1 }, .6)
    .to(words[1], { opacity: 1, yPercent: 0, duration: .25 }, .9)
    .to(words[1], { opacity: 0, yPercent: -30, duration: .25 }, 1.55)
    .to(frames[2], { clipPath: 'inset(0% 0 0 0)', duration: .5 }, 1.4)
    .fromTo(frames[2].querySelector('img'), { scale: 1.2 }, { scale: 1, duration: 1 }, 1.4)
    .to(words[2], { opacity: 1, yPercent: 0, duration: .25 }, 1.7)
    .to({}, { duration: .4 });

  // Sports panels rise in
  gsap.from('.sport', { opacity: 0, y: 60, duration: 1, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: '.sports__row', start: 'top 85%', once: true } });

  // Final headline
  gsap.from('.final__ctas .btn', { opacity: 0, y: 20, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.final__ctas', start: 'top 92%', once: true } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
