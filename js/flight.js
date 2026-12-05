/* flight.js — vedh air: the visitor's boarding pass + seat, the flight path rail, and the landing */
(function () {
  'use strict';
  const { $, $$, store, pad, reducedMotion } = window.VA;

  /* ---- a seat per visitor, kept for next time ---- */
  let pax = store.get('va-pax', null);
  if (!pax || !pax.seat) {
    const row = 2 + Math.floor(Math.random() * 28);
    const letter = 'ABCDEF'[Math.floor(Math.random() * 6)];
    pax = { seat: row + letter, boarded: false };
    store.set('va-pax', pax);
  }
  $$('.js-seat').forEach((el) => { el.textContent = pax.seat; });

  const now = new Date();
  const time = (d) => ((d.getHours() % 12) || 12) + ':' + pad(d.getMinutes()) + (d.getHours() < 12 ? 'am' : 'pm');
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  $('#tDate').textContent = pad(now.getDate()) + ' ' + months[now.getMonth()];
  $('#tLocal').textContent = 'local time ' + time(now);

  /* ---- board: tear off the stub, stamp it, fly into the site ---- */
  const ticket = $('#ticket');
  const gate = $('#gate'), paper = $('.paper');
  const setBoarded = () => {
    ticket.classList.add('boarded');
    $('#tStatus').innerHTML = '<i aria-hidden="true"></i>boarded ✓';
    $('#tBoard').textContent = 'boarded ✓';
  };
  // the gate + intro play on every visit, reloads included (seat number stays the same)
  pax.boarded = false;
  const landingHash = location.hash;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let gated = true;
  const keyBoard = (e) => {
    if (['ArrowDown', 'PageDown', ' ', 'Escape', 'End'].includes(e.key)) { e.preventDefault(); board(); }
  };
  const wheelBoard = (e) => { if (e.deltaY > 4) board(); };
  let touchY = null;
  const touchStart = (e) => { touchY = e.touches[0].clientY; };
  const touchMove = (e) => { if (touchY != null && touchY - e.touches[0].clientY > 24) board(); };

  function openGate() {
    gate.hidden = false;
    document.documentElement.classList.add('gated');
    paper.inert = true;
    if (!reducedMotion()) gate.classList.add('intro');
    addEventListener('keydown', keyBoard);
    addEventListener('wheel', wheelBoard, { passive: true });
    addEventListener('touchstart', touchStart, { passive: true });
    addEventListener('touchmove', touchMove, { passive: true });
    setTimeout(() => $('#tBoard').focus({ preventScroll: true }), reducedMotion() ? 0 : 1900);
  }
  function closeGate() {
    removeEventListener('keydown', keyBoard);
    removeEventListener('wheel', wheelBoard);
    removeEventListener('touchstart', touchStart);
    removeEventListener('touchmove', touchMove);
    gate.classList.add('leaving');
    setTimeout(() => {
      gate.hidden = true; gate.classList.remove('leaving', 'intro', 'skipped');
      document.documentElement.classList.remove('gated');
      paper.inert = false;
      const dest = landingHash && document.getElementById(decodeURIComponent(landingHash.slice(1)));
      if (dest) dest.scrollIntoView(); else scrollTo(0, 0);
      $('.brand').focus({ preventScroll: true });
    }, reducedMotion() ? 0 : 450);
  }
  $('#gateSkip').addEventListener('click', () => { gate.classList.remove('intro'); gate.classList.add('skipped'); $('#tBoard').focus(); });

  function board() {
    const was = pax.boarded;
    pax.boarded = true; store.set('va-pax', pax);
    setBoarded();
    if (!was && !reducedMotion()) ticket.classList.add('tearing');
    if (gated) { gated = false; setTimeout(closeGate, reducedMotion() ? 0 : 700); return; }
    setTimeout(() => $('#menu').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' }), was ? 0 : 650);
  }
  $('#tBoard').addEventListener('click', board);
  // tapping a nav link while gated counts as boarding too
  if (gated) openGate();

  /* ---- flight path rail ---- */
  const STOPS = [
    ['top', 'gate', 'departing'], ['menu', '01 · work'], ['about', '02 · about'], ['wrapped', '03 · 2025 wrapped'],
    ['passport', '04 · cafés'], ['shelf', '05 · shelf'], ['roll', '06 · photos'], ['booth', '07 · booth'], ['order', 'arrival · say hi']
  ].filter((s) => document.getElementById(s[0]));
  const list = $('#routeStops');
  list.innerHTML = STOPS.map((s, i) => `<li data-i="${i}" style="top:${(i / (STOPS.length - 1)) * 100}%"><a href="#${s[0]}"><span class="rd" aria-hidden="true"></span><span class="rl"><b>${s[1]}</b><em></em></span></a></li>`).join('');
  const items = $$('li', list), plane = $('#routePlane'), fill = $('#routeFill');
  let ticking = false;
  function paint() {
    ticking = false;
    const doc = document.documentElement;
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, doc.scrollHeight - innerHeight)));
    plane.style.top = (p * 100) + '%'; fill.style.height = (p * 100) + '%';
    // which stop is under the middle of the screen
    let cur = 0;
    STOPS.forEach((s, i) => { const el = document.getElementById(s[0]); if (el.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
    items.forEach((li, i) => {
      li.classList.toggle('now', i === cur); li.classList.toggle('done', i < cur);
      li.querySelector('em').textContent = i === cur ? (i === STOPS.length - 1 ? 'landed' : 'now boarding') : i < cur ? 'departed' : 'on time';
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener('resize', paint);
  paint();

  /* ---- landing at the final stop ---- */
  const land = () => {
    const t = time(new Date());
    $('#arrived').textContent = `you've arrived at vedh's café · local time ${t}`;
    $('#rArrived').textContent = 'ARRIVED ' + t.toUpperCase();
    $('.order-sec').classList.add('landed');
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { land(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe($('#order'));
  } else land();
})();
