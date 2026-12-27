// Top bar state on scroll
var topbar = document.getElementById('topbar');
function onScroll(){ topbar.classList.toggle('scrolled', window.scrollY > 40); }
window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

// Offer filters
var filterBtns = document.querySelectorAll('.filters button');
var offerCards = document.querySelectorAll('#offersGrid .offer');
filterBtns.forEach(function(btn){
  btn.addEventListener('click', function(){
    filterBtns.forEach(function(b){ b.classList.remove('active'); });
    btn.classList.add('active');
    var f = btn.dataset.filter, shown = [];
    offerCards.forEach(function(card){
      var show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('hide', !show);
      if(show) shown.push(card);
    });
    document.dispatchEvent(new CustomEvent('content:change', {detail: shown}));
  });
});

// Service tabs
var tabBtns = document.querySelectorAll('.tabs button');
tabBtns.forEach(function(btn){
  btn.addEventListener('click', function(){
    tabBtns.forEach(function(b){ b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
    btn.classList.add('active'); btn.setAttribute('aria-selected','true');
    document.querySelectorAll('.tab-panel').forEach(function(p){ p.classList.remove('show'); });
    var panel = document.getElementById('panel-' + btn.dataset.tab);
    panel.classList.add('show');
    document.dispatchEvent(new CustomEvent('content:change', {detail: panel.querySelectorAll('.svc')}));
  });
});

// ===== Motion (GSAP is the single owner of entrance/ambient motion) =====
// Progressive enhancement: nothing is pre-hidden in CSS, so if GSAP
// fails to load the page is fully visible and usable.
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Motion stays on even with the OS "reduce motion" setting (owner's choice).
  // Set to true to respect that accessibility setting.
  var RESPECT_REDUCED_MOTION = false;
  if (RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var EASE = 'power3.out';
  // Drop the temporary inline styles so CSS :hover effects work again.
  var CLEAR = 'transform,opacity,transition';
  // CSS transitions are switched off while GSAP is driving an element.
  function hidden(y) { return { opacity: 0, y: y, transition: 'none' }; }
  function shown(extra) {
    return Object.assign({ opacity: 1, y: 0, duration: 0.8, ease: EASE, overwrite: true, clearProps: CLEAR }, extra);
  }

  function count(el, duration) {
    var state = { v: 0 }, to = +el.dataset.to;
    el.textContent = 0;
    return gsap.to(state, {
      v: to, duration: duration || 1.4, ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(state.v); }
    });
  }

  // --- Hero entrance ---
  var heroItems = '.hero-tag, .hero h1, .hero .lead, .hero-ctas, .hero-stats > div';
  gsap.set(heroItems, hidden(28));
  gsap.set('.hero-media', hidden(48));
  gsap.set('.float-chip', { opacity: 0, scale: 0.9 });

  var tl = gsap.timeline({ delay: 0.1 });
  tl.to(heroItems, shown({ stagger: 0.09, overwrite: false }))
    .to('.hero-media', shown({ duration: 1.1, overwrite: false }), 0.15)
    .to('.float-chip', { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.15 }, 0.7);
  document.querySelectorAll('.hero .count').forEach(function (el) { tl.add(count(el), 0.5); });

  // --- Hero ambient loops, paused while off-screen ---
  var loops = [
    gsap.to('.float-chip', { y: -10, duration: 2.5, ease: 'sine.inOut', stagger: { each: 1.25, repeat: -1, yoyo: true } }),
    gsap.fromTo('.arch img', { scale: 1.02 }, { scale: 1.1, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 })
  ];
  ScrollTrigger.create({
    trigger: '.hero', start: 'top bottom', end: 'bottom top',
    onToggle: function (self) { loops.forEach(function (t) { t.paused(!self.isActive); }); }
  });

  // --- Parallax ---
  gsap.to('.arch', {
    y: 46, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
  });

  // --- Scroll reveals (one system for every block and card) ---
  var items = gsap.utils.toArray('.reveal, .why-card, .tab-panel.show .svc');
  gsap.set(items, hidden(36));
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, shown({ stagger: { amount: Math.min(batch.length * 0.1, 0.4) } }));
    }
  });

  // --- Counters below the fold ---
  document.querySelectorAll('.rewards .count').forEach(function (el) {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { count(el); } });
  });

  // --- Filters and tabs ---
  document.addEventListener('content:change', function (e) {
    var els = gsap.utils.toArray(e.detail);
    gsap.killTweensOf(els);
    gsap.fromTo(els, hidden(24), shown({ duration: 0.55, stagger: 0.08 }));
    ScrollTrigger.refresh();
  });

  // --- Keep trigger positions correct when the layout height changes ---
  document.querySelectorAll('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () { ScrollTrigger.refresh(); });
  });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
