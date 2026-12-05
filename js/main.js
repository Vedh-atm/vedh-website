/* main.js — text bindings, nav, ticker, menu, about, wrapped, passport, shelf, camera roll */
(function () {
  'use strict';
  const C = window.CONTENT;
  const { esc, fmt, get, $, $$, pad, store, reducedMotion, imgOrPh } = window.VA;

  /* ---------------------------------------------------------------
     1. simple text + link bindings from content.js
     --------------------------------------------------------------- */
  $$('[data-c]').forEach((el) => { el.innerHTML = fmt(get(el.dataset.c)); });
  $$('[data-href]').forEach((el) => {
    const v = get(el.dataset.href);
    if (v) el.href = v; else el.removeAttribute('href');
  });
  $$('[data-mailto]').forEach((el) => { el.href = 'mailto:' + get(el.dataset.mailto); });

  if (C.person.resumeIsPlaceholder) {
    const n = $('#resumeNote');
    n.hidden = false;
    n.innerHTML = fmt('[placeholder pdf: replace assets/resume.pdf]');
  }

  /* ---------------------------------------------------------------
     2. order state shared by the menu + the receipt
     --------------------------------------------------------------- */
  const ORDER_KEY = 'va.order.v1';
  const validIds = C.menu.items.map((m) => m.id);
  let added = store.get(ORDER_KEY, []).filter((id) => validIds.includes(id));
  const listeners = [];
  window.VA.order = {
    get: () => added.slice(),
    has: (id) => added.includes(id),
    toggle(id) {
      added = added.includes(id) ? added.filter((x) => x !== id) : added.concat(id);
      store.set(ORDER_KEY, added);
      listeners.forEach((fn) => fn(added.slice()));
    },
    onChange: (fn) => listeners.push(fn)
  };

  /* ---------------------------------------------------------------
     3. boarding-pass nav: highlight the current stop
     --------------------------------------------------------------- */
  (function nav() {
    const stops = $('#passStops');
    const links = $$('a', stops);
    const byId = {};
    links.forEach((a) => { byId[a.getAttribute('href').slice(1)] = a; });
    const setOn = (id) => {
      links.forEach((a) => { a.classList.remove('on'); a.removeAttribute('aria-current'); });
      const a = byId[id];
      if (!a) return;
      a.classList.add('on');
      a.setAttribute('aria-current', 'true');
      if (stops.scrollWidth > stops.clientWidth) {
        const left = a.offsetLeft - stops.clientWidth / 2 + a.offsetWidth / 2;
        stops.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
    };
    if (!('IntersectionObserver' in window)) return;
    const secs = ['top'].concat(Object.keys(byId)).map((id) => document.getElementById(id)).filter(Boolean);
    // the observer tells us when a section crosses the reading line (~40% down);
    // we then pick the section under that line from live geometry, so fast
    // jumps (nav clicks) never leave a stale highlight.
    let cur = null;
    const pick = () => {
      const line = window.innerHeight * 0.4;
      let id = null;
      secs.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) id = s.id; });
      if (id !== cur) { cur = id; setOn(id); }
    };
    const io = new IntersectionObserver(pick, { rootMargin: '-40% 0px -59% 0px' });
    secs.forEach((s) => io.observe(s));
    window.addEventListener('hashchange', () => setTimeout(pick, 50));
  })();

  /* ---------------------------------------------------------------
     4. drink ticker (mini cup svgs)
     --------------------------------------------------------------- */
  function cupSVG(d) {
    return `<svg width="36" height="48" viewBox="0 0 36 48" aria-hidden="true" focusable="false">
<path d="M23 1 l-4 14" stroke="${d.straw}" stroke-width="3.2" stroke-linecap="round"/>
<path d="M5.4 14 H30.6 L29.4 26 Q25 23.5 21 26 T12 26 T6.5 26 Z" fill="${d.top}"/>
<path d="M6.5 26 Q9 28 12 26 T21 26 T29.4 26 L28 45 H8 Z" fill="${d.bot}"/>
<path d="M9 33 q5 -4 9 0 t9 -1" stroke="${d.top}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
<g fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width=".8"><rect x="9" y="16" width="7" height="7" rx="2" transform="rotate(-10 12 19)"/><rect x="18" y="17" width="7" height="7" rx="2" transform="rotate(12 21 20)"/></g>
${d.pearls ? '<g fill="#3B2A20"><circle cx="11" cy="41.5" r="2.4"/><circle cx="16" cy="42" r="2.4"/><circle cx="21" cy="41.5" r="2.4"/><circle cx="25.5" cy="41" r="2.2"/><circle cx="13.5" cy="38" r="2.3"/><circle cx="19" cy="38.3" r="2.3"/></g>' : ''}
<path d="M8.5 16 L9.8 42" stroke="#fff" stroke-width="1.6" opacity=".75" stroke-linecap="round"/>
<path d="M4 12 H32 L28.4 46 H7.6 Z" fill="none" stroke="#23241F" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="2.5" y="10" width="31" height="4" rx="2" fill="#FFFDF8" stroke="#23241F" stroke-width="1.3"/>
</svg>`;
  }
  (function ticker() {
    const one = C.drinks.map((d) => `<div class="drink">${cupSVG(d)}<span class="bz">${esc(d.name)}</span><span class="mono">${esc(d.note)}</span></div>`).join('');
    // second copy makes the loop seamless; hidden from screen readers
    $('#marquee').innerHTML = `<div class="drink-set" style="display:contents">${one}</div>` +
      one.replace(/<div class="drink">/g, '<div class="drink" aria-hidden="true">');
  })();

  /* ---------------------------------------------------------------
     5. stop 01 · the menu
     --------------------------------------------------------------- */
  (function menu() {
    if (C.menu.nowBrewing) $('#nowBrewing').innerHTML = fmt(C.menu.nowBrewing);
    else $('#brewWrap').remove();
    const ul = $('#menuList');
    ul.innerHTML = C.menu.items.map((m) => {
      let link = '';
      if (m.link) link = ` <a href="${esc(m.link)}" target="_blank" rel="noopener">${esc(m.linkLabel || 'link')} ↗</a>`;
      else if (m.linkPlaceholder) link = ' ' + fmt(m.linkPlaceholder);
      return `<li class="mrow">
  <div class="mrow-top"><h3 class="mrow-title">${fmt(m.title)}</h3><span class="leader" aria-hidden="true"></span>${m.year ? `<span class="mrow-year">${esc(m.year)}</span>` : ''}<span class="status" style="background:${esc(m.tag)}">${esc(m.status)}</span></div>
  <div class="mrow-bot"><p class="mrow-short">${fmt(m.short)} <span class="win">· ${fmt(m.win)}${link}</span></p>
  <button type="button" class="add" data-id="${esc(m.id)}" aria-pressed="false" aria-label="add ${esc(m.title)} to your order"></button></div>
</li>`;
    }).join('');
    const paint = () => {
      $$('.add', ul).forEach((b) => {
        const on = window.VA.order.has(b.dataset.id);
        b.setAttribute('aria-pressed', on);
        b.textContent = on ? '✓ on your receipt' : '+ add to order';
      });
    };
    ul.addEventListener('click', (e) => {
      const b = e.target.closest('.add');
      if (b) window.VA.order.toggle(b.dataset.id);
    });
    window.VA.order.onChange(paint);
    paint();
  })();

  /* ---------------------------------------------------------------
     6. stop 02 · about
     --------------------------------------------------------------- */
  (function hero() {
    const H = C.hero;
    // above the fold, so load it right away (no lazy-loading)
    $('#heroPhoto').innerHTML = H.photo
      ? `<img src="${esc(H.photo)}" alt="${esc(H.photoAlt || '')}" decoding="async" fetchpriority="high">`
      : imgOrPh('', '', '[photo]');
  })();

  (function about() {
    const A = C.about;
    $('#aboutPhoto').innerHTML = imgOrPh(A.photo, A.photoAlt, '[photo of me]');
    $('#chips').innerHTML = A.interests.map((t) => `<li>${fmt(t)}</li>`).join('');
    $('#highlights').innerHTML = (A.highlights || []).map((h) =>
      `<li><div><b>${fmt(h.title)}</b>${h.detail ? `<span>${fmt(h.detail)}</span>` : ''}</div></li>`).join('');
    $('#eduList').innerHTML = A.education.map((e, i) =>
      `<div class="edu-school${i ? ' sub' : ''}">${fmt(e.school)}</div><div class="edu-detail">${fmt(e.detail)}</div><div class="edu-rule"></div>`
    ).join('');
  })();

  /* ---------------------------------------------------------------
     7. stop 03 · wrapped
     --------------------------------------------------------------- */
  (function wrapped() {
    const W = C.wrapped;
    const n = Math.max(0, Math.floor(+W.drinks || 0));
    const yr = String(W.year);
    const notStarted = new Date() < new Date(+W.year, 0, 1);
    $$('[data-year]').forEach((el) => { el.textContent = yr; });
    $('#wrappedYear').textContent = yr + ',';
    const past = !notStarted && new Date().getFullYear() > +W.year;
    if (W.next) $('#trackerText').textContent = `${W.next.year} tracker starts jan 1 · can i beat ${W.next.beat}?`;
    const stats = past ? [
      { big: String(n), label: `drinks in ${yr}`, bg: '#C5DCE8' },
      { big: `${+W.matcha || 0}`, label: 'matchas', bg: '#C9D6B5' },
      { big: `${+W.boba || 0}`, label: 'bobas', bg: '#EAD9C2' },
      { big: W.topOrder || 'tbd', label: '#1 order' + (W.topOrderCafe ? ' · ' + W.topOrderCafe : ''), bg: '#E5DFF0', small: true }
    ] : [
      { big: String(n), label: (notStarted ? 'drinks so far · starts jan 1' : 'drinks so far'), bg: '#C5DCE8' },
      { big: String(+W.cafes || 0), label: 'cafés hopped', bg: '#DCEAF2' },
      { big: `${+W.matcha || 0}/${+W.boba || 0}`, label: 'matchas vs boba', bg: '#F4E2A8' },
      { big: W.topOrder || 'tbd', label: W.topOrder ? '#1 order' + (W.topOrderCafe ? ' · ' + W.topOrderCafe : '') : '#1 order · ask me in a few weeks', bg: '#E5DFF0', small: !!W.topOrder && String(W.topOrder).length > 6 }
    ];
    $('#stats').innerHTML = stats.map((s) =>
      `<div class="stat" style="background:${esc(s.bg)}"><div class="bz stat-big${s.small ? ' sm' : ''}">${fmt(s.big)}</div><div class="stat-label">${fmt(s.label)}</div></div>`
    ).join('');
    let log = Array.isArray(W.log) ? W.log : [];
    if (!log.length && (+W.matcha || +W.boba)) {
      // no per-drink log: spread the matcha/boba split evenly across the grid
      const m = +W.matcha || 0, b = +W.boba || 0; let mi = 0;
      log = Array.from({ length: n }, (_, i) => {
        const wantM = Math.round(((i + 1) * m) / (m + b));
        if (wantM > mi && mi < m) { mi++; return { type: 'matcha', drink: 'matcha' }; }
        return { type: i - mi < b ? 'boba' : 'other', drink: 'boba' };
      });
    }
    const cups = $('#cups');
    if (!n) {
      // nothing logged yet: a row of empty, dashed cups waiting to be filled
      cups.innerHTML = '<span class="cup ghost"></span>'.repeat(24);
      cups.closest('.cups-card').classList.add('empty');
      cups.setAttribute('aria-label', `no drinks logged in ${yr} yet`);
      $('#cupsNote').textContent = notStarted
        ? `counting starts jan 1, ${yr}. every drink i have gets a cup here, so check back. 172 last time, can i beat it?`
        : `no drinks logged yet in ${yr}. every drink i have gets a cup here, so check back.`;
    } else {
      let html = '';
      for (let i = 0; i < n; i++) {
        const e = log[i];
        const title = e ? `#${i + 1} · ${e.drink || ''}${e.cafe ? ' @ ' + e.cafe : ''}` : `cup #${i + 1} of ${n}`;
        const cls = e && e.type ? ' ' + esc(e.type) : '';
        html += `<span class="cup${cls}" title="${esc(title)}"></span>`;
      }
      cups.innerHTML = html;
      cups.setAttribute('aria-label', `${n} little cups, one for every drink in ${yr} so far`);
      $('#cupsNote').textContent = past
        ? `every cup is one drink · ${n} in ${yr}. green = matcha (${+W.matcha || 0}), brown = boba (${+W.boba || 0}).`
        : `every cup is one drink · ${n} so far in ${yr}.` + (log.length ? ' hover one to see what and where. green = matcha, brown = boba, yellow = the rest.' : ' updated as i go.');
    }
  })();

  /* ---------------------------------------------------------------
     8. stop 04 · café passport
     --------------------------------------------------------------- */
  (function passport() {
    const P = C.passport;
    const INK = ['#4F6B37', '#3F7396', '#8A5A3B', '#6B5A9A'];
    const TINT = ['#EAF2F6', '#DCEAF2', '#EAD9C2', '#E5DFF0'];
    const ROT = [-6, 4, 3, -4];
    const all = [];
    P.cities.forEach((c, ci) => c.cafes.forEach((x, xi) => all.push(Object.assign({ ci, xi, city: c.city }, x))));
    let page = 0, sel = null;

    $('#ppCount').textContent = all.length;
    $('#ppCities').textContent = P.cities.length;
    $('#ppIdPhoto').innerHTML = imgOrPh(P.photo, 'vedh photobooth photo', '[photobooth photo]');

    // 1–5 pearls; anything above 5 is "off the charts" (5 pearls + a sparkle)
    const pearls = (n) => { n = Math.max(0, Math.round(+n || 0)); return n > 5 ? '●●●●●✦' : '●'.repeat(n) + '○'.repeat(5 - n); };
    const plain = (s) => esc(String(s).toUpperCase());

    // five stamp shapes, picked per café so every page gets a mix
    const SHAPES = ['round', 'rect', 'octagon', 'oval', 'postage'];
    const fitAttr = (text, max, fs, ls, ratio) => (String(text).length * (fs * (ratio || 0.6) + ls) > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '');
    const cup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M0 8 h24 l-3 24 h-18 z M22 11 h5 a5 5 0 0 1 0 10 h-6" stroke-width="2.2"/><path d="M6 2 q2 -5 0 -9 M13 2 q2 -5 0 -9" stroke-width="1.6"/></g>`;

    function stampSVG(x, k) {
      const id = 'st' + k;
      const name = String(x.name);
      const shape = SHAPES[(x.xi + x.ci) % SHAPES.length];
      const open = `<svg viewBox="0 0 170 130" aria-hidden="true" focusable="false" style="color:${INK[k % 4]}">`;
      const mono = (y, t, size, ls) => `<text x="85" y="${y}" text-anchor="middle" font-family="DM Mono, monospace" font-size="${size || 9}" font-weight="500" letter-spacing="${ls || 2}" fill="currentColor"${fitAttr(t, 128, size || 9, ls || 2)}>${t}</text>`;
      const big = (y, t, size, fill) => `<text x="85" y="${y}" text-anchor="middle" font-family="ER Univers, Archivo, sans-serif" font-weight="700" font-size="${size}" fill="${fill || 'currentColor'}"${fitAttr(t, 124, size, 0, 0.58)}>${esc(t)}</text>`;

      if (shape === 'rect') {
        return `${open}<g filter="url(#rough)"><rect x="8" y="14" width="154" height="102" rx="16" fill="none" stroke="currentColor" stroke-width="3"/>
<rect x="16" y="22" width="138" height="86" rx="10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3"/></g>
${big(50, name, 16)}${mono(67, plain(x.city))}<path d="M40 76 H130" stroke="currentColor" stroke-width="1"/>${mono(94, `${esc(x.date)} · ${pearls(x.pearls)}`)}</svg>`;
      }
      if (shape === 'octagon') {
        const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return `${(85 + r * Math.cos(a)).toFixed(1)},${(65 + r * Math.sin(a) * 0.92).toFixed(1)}`; }).join(' ');
        return `${open}<g filter="url(#rough)"><polygon points="${oct(62)}" fill="none" stroke="currentColor" stroke-width="3"/>
<polygon points="${oct(53)}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3"/></g>
${big(57, name, 15)}<text x="85" y="74" text-anchor="middle" font-family="DM Mono, monospace" font-size="8.5" font-weight="500" letter-spacing="1.6" fill="currentColor"${fitAttr(plain(x.city), 92, 8.5, 1.6)}>${plain(x.city)}</text>${mono(93, `${pearls(x.pearls)}`, 9, 3)}</svg>`;
      }
      if (shape === 'oval') {
        return `${open}<g filter="url(#rough)"><ellipse cx="85" cy="65" rx="80" ry="54" fill="none" stroke="currentColor" stroke-width="3"/>
<ellipse cx="85" cy="65" rx="72" ry="46" fill="none" stroke="currentColor" stroke-width="1.2"/>
<rect x="8" y="53" width="154" height="24" rx="3" fill="currentColor"/></g>
${mono(40, '★ ' + plain(x.city) + ' ★', 8.5)}${big(70.5, name.toUpperCase(), 13, '#FFFDF8')}${mono(93, `${esc(x.date)} · ${pearls(x.pearls)}`, 8.5)}</svg>`;
      }
      if (shape === 'postage') {
        return `${open}<g filter="url(#rough)"><rect x="22" y="8" width="126" height="114" rx="4" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="0.1 9" stroke-linecap="round"/>
<rect x="30" y="16" width="110" height="98" rx="3" fill="none" stroke="currentColor" stroke-width="2"/></g>
${mono(30, 'VEDH AIR POST', 7.5, 2)}${cup(73, 44, 0.8)}${big(82, name, 13)}${mono(96, plain(x.city), 8)}<text x="132" y="108" text-anchor="end" font-family="ER Univers, Archivo, sans-serif" font-weight="700" font-size="11" fill="currentColor">${esc(x.date)}</text></svg>`;
      }
      // round (default): text sits in the band between the two rings
      const top = plain(name), bot = `${plain(x.city)} · ${esc(x.date)}`;
      return `${open}<defs><path id="${id}T" d="M41 65 a44 44 0 0 1 88 0"/><path id="${id}B" d="M32 65 a53 53 0 0 0 106 0"/></defs>
<g filter="url(#rough)"><circle cx="85" cy="65" r="60" fill="none" stroke="currentColor" stroke-width="3"/>
<circle cx="85" cy="65" r="36" fill="none" stroke="currentColor" stroke-width="1.5"/>${cup(73, 44, 1)}</g>
<text font-family="DM Mono, monospace" font-size="9.5" font-weight="500" letter-spacing="1.5" fill="currentColor"><textPath href="#${id}T" startOffset="50%" text-anchor="middle"${fitAttr(name, 118, 9.5, 1.5)}>${top}</textPath></text>
<text font-family="DM Mono, monospace" font-size="8" font-weight="500" letter-spacing="1.2" fill="currentColor"><textPath href="#${id}B" startOffset="50%" text-anchor="middle"${fitAttr(String(x.city) + ' · ' + x.date, 132, 8, 1.2)}>${bot}</textPath></text>
<text x="85" y="88" text-anchor="middle" font-family="DM Mono, monospace" font-size="8" letter-spacing="1.5" fill="currentColor">${pearls(x.pearls)}</text></svg>`;
    }

    function renderVisa() {
      const box = $('#visa');
      if (sel == null) {
        box.innerHTML = `<div class="visa visa-ghost">
<div class="visa-top"><span>VISA · ENTRY ––</span><span>mm.yy</span></div>
<div class="visa-main"><div class="visa-photo ghost-photo" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><path d="M10 15 h16 l-2 16 h-12 z M25 17 h3 a3.5 3.5 0 0 1 0 7 h-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 11 q1.5 -3 0 -6 M19 11 q1.5 -3 0 -6" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></div>
<div style="min-width:0;flex:1"><p class="bz visa-name ghost-title">pick a stamp</p><div class="visa-city">click on a stamp to see what it says <span class="arr-r">→</span><span class="arr-d">↓</span></div>
<div class="ghost-bars" aria-hidden="true"><span></span><span></span></div></div></div>
<div class="visa-grid"><div><small>my order</small><b>· · ·</b></div><div><small>come for</small><b>· · ·</b></div></div>
</div>`;
        return;
      }
      const x = all[sel];
      const ink = INK[sel % 4];
      const photo = x.photo ? 'assets/cafes/' + x.photo : '';
      box.innerHTML = `<article class="visa" style="--ink-c:${ink}" aria-label="visa for ${esc(x.name)}">
<div class="visa-top"><span>VISA · ENTRY ${pad(sel + 1)}</span><span>${fmt(x.date)}</span></div>
<div class="visa-main"><div class="visa-photo" style="background:${TINT[sel % 4]}">${imgOrPh(photo, x.name, '[café photo]')}</div>
<div style="min-width:0"><h3 class="bz visa-name" style="margin:0">${fmt(x.name)}</h3><div class="visa-city">${fmt(x.city)}</div>
<div class="visa-pearls" aria-label="${x.pearls > 5 ? 'off the charts: more than 5 out of 5 pearls' : x.pearls ? x.pearls + ' out of 5 pearls' : 'not rated yet'}">${x.pearls ? pearls(x.pearls) : fmt('[rating]')}</div></div></div>
<div class="visa-grid"><div><small>my order</small><b>${fmt(x.order)}</b></div><div><small>come for</small><b>${fmt(x.vibe)}</b></div></div>
<p class="visa-note">“${fmt(x.note)}”</p></article>`;
    }

    function renderPage() {
      const c = P.cities[page];
      $('#ppPageNo').textContent = `PAGE ${page + 1} / ${P.cities.length}`;
      $('#ppCity').innerHTML = fmt(c.city);
      $('#ppCityCount').textContent = `${c.cafes.length} stamp${c.cafes.length === 1 ? '' : 's'}`;
      $('#stamps').innerHTML = c.cafes.map((x, xi) => {
        const k = all.findIndex((y) => y.ci === page && y.xi === xi);
        return `<button type="button" class="stamp" data-k="${k}" style="--rot:${ROT[xi % 4]}deg" aria-pressed="${sel === k}" aria-label="Open visa for ${esc(all[k].name)}, ${esc(c.city)}">${stampSVG(all[k], k)}</button>`;
      }).join('');
      $('#ppLogTitle').innerHTML = 'ENTRY LOG · ' + fmt(String(c.city).toUpperCase());
      $('#ppLog').innerHTML = c.cafes.map((x, xi) => {
        const k = all.findIndex((y) => y.ci === page && y.xi === xi);
        return `<li><button type="button" class="pp-log-row" data-k="${k}" aria-pressed="${sel === k}" style="--ink-c:${INK[k % 4]}"><span class="pp-log-date">${fmt(x.date)}</span><span class="pp-log-name">${fmt(x.name)}</span><span class="pp-log-pearls">${pearls(x.pearls)}</span></button></li>`;
      }).join('');
      $('#ppTabs').innerHTML = P.cities.map((cc, i) =>
        `<button type="button" data-p="${i}" aria-current="${i === page}" aria-label="Go to ${esc(cc.city)}">${esc(cc.city)}</button>`).join('');
    }

    const select = (k) => {
      sel = k;
      $$('.stamp, .pp-log-row').forEach((s) => s.setAttribute('aria-pressed', +s.dataset.k === k));
      renderVisa();
    };
    $('#stamps').addEventListener('click', (e) => { const b = e.target.closest('.stamp'); if (b) select(+b.dataset.k); });
    $('#ppLog').addEventListener('click', (e) => { const b = e.target.closest('.pp-log-row'); if (b) select(+b.dataset.k); });
    $('#ppTabs').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      page = +b.dataset.p; renderPage();
    });
    const go = (d) => { page = (page + d + P.cities.length) % P.cities.length; renderPage(); };
    $('#ppPrev').addEventListener('click', () => go(-1));
    $('#ppNext').addEventListener('click', () => go(1));
    // open the most recent stamp by default (dates are mm.yy)
    const key = (d) => { const m = /^(\d{2})\.(\d{2})$/.exec(String(d)); return m ? +m[2] * 100 + +m[1] : -1; };
    let best = -1; all.forEach((x, k) => { if (best < 0 || key(x.date) > key(all[best].date)) best = k; });
    if (best >= 0) { sel = best; page = all[best].ci; }
    renderPage(); renderVisa();
  })();

  /* ---------------------------------------------------------------
     9. stop 05 · the shelf
     --------------------------------------------------------------- */
  (function shelf() {
    $('#shelfRow').innerHTML = C.shelf.map((s) => {
      const src = s.photo ? 'assets/collectibles/' + s.photo : '';
      const inner = src
        ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`
        : `<span class="fig-label">[photo]<br>${esc(s.name)}</span>`;
      const note = s.note || s.from || '';
      const label = s.name + (note ? ': ' + note : '');
      return `<li class="item" tabindex="0" aria-label="${esc(label)}">
<span class="tip" aria-hidden="true"><b>${esc(s.name)}</b>${note ? '<br>' + fmt(note) : ''}</span>
<span class="fig${src ? ' has-img' : ''}" style="--h:${+s.h || 96};${src && s.ratio ? `--w:${Math.round((+s.h || 96) * s.ratio)};` : ''}background:${esc(s.bg)}">${inner}</span></li>`;
    }).join('');
  })();

  /* ---------------------------------------------------------------
     10. stop 06 · camera roll
     --------------------------------------------------------------- */
  (function cameraRoll() {
    const CAM = C.camera;
    $('#cameraPhoto').innerHTML = imgOrPh(CAM.photo, CAM.photoAlt, '[photo of my digital camera]');

    const photos = [];
    C.photos.forEach((cat) => {
      if (cat.items && cat.items.length) {
        cat.items.forEach((p) => photos.push({ cat: cat.id, label: cat.label, src: `assets/photos/${cat.id}/${p.file}`, alt: p.alt || cat.label + ' photo', pos: p.pos || '', caption: p.caption || '' }));
      } else {
        (cat.placeholders || ['#DCEAF2']).forEach((bg) => photos.push({ cat: cat.id, label: cat.label, src: '', bg, caption: cat.placeholderCaption || '' }));
      }
    });

    let cat = 'all', idx = 0, userPaused = false, hover = false, visible = false, timer = null;
    const list = () => (cat === 'all' ? photos : photos.filter((p) => p.cat === cat));

    const cats = [{ id: 'all', label: 'all' }].concat(C.photos.map((c) => ({ id: c.id, label: c.label })));
    $('#rollCats').innerHTML = cats.map((c) => `<button type="button" data-cat="${esc(c.id)}" aria-pressed="${c.id === cat}">${esc(c.label)}</button>`).join('');

    function render(announce) {
      const L = list();
      idx = ((idx % L.length) + L.length) % L.length;
      const p = L[idx];
      const ph = $('#camPhoto');
      ph.style.background = p.bg || '#2B2D27';
      ph.innerHTML = p.src
        ? `<img src="${esc(p.src)}" alt="${esc(p.alt)}" decoding="async"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''}>`
        : `<div class="ph-box"><span class="ph">[your photo · ${esc(p.label)}]</span></div>`;
      $('#camN').textContent = `▶ ${pad(idx + 1)}/${pad(L.length)}`;
      const cap = $('#camCap');
      cap.innerHTML = p.caption ? fmt(p.caption) : '';
      cap.hidden = !p.caption;
      const start = Math.floor(idx / 6) * 6;
      $('#thumbs').innerHTML = L.slice(start, start + 6).map((t, i) => {
        const n = start + i;
        const inner = t.src ? `<img src="${esc(t.src)}" alt="" loading="lazy" decoding="async"${t.pos ? ` style="object-position:${esc(t.pos)}"` : ''}>` : '';
        return `<button type="button" class="thumb" data-i="${n}" style="background:${esc(t.bg || '')}" aria-label="Show photo ${n + 1}" aria-current="${n === idx}">${inner}</button>`;
      }).join('');
      $$('#rollCats button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
      if (announce) $('#camLive').textContent = `photo ${idx + 1} of ${L.length}, ${p.label}`;
      // preload the next real photo
      const nx = L[(idx + 1) % L.length];
      if (nx && nx.src) { const im = new Image(); im.src = nx.src; }
    }

    const playing = () => !userPaused && !hover && visible && !document.hidden && !reducedMotion();
    function sched() {
      clearInterval(timer); timer = null;
      $('#camStatus').textContent = playing() ? '' : (userPaused || reducedMotion() ? '❚❚' : '');
      if (playing()) timer = setInterval(() => { idx++; render(false); }, CAM.intervalMs || 3000);
    }
    const step = (d) => { idx += d; render(true); sched(); };

    $('#camPrev').addEventListener('click', () => step(-1));
    $('#camNext').addEventListener('click', () => step(1));
    $('#camPlay').addEventListener('click', (e) => {
      userPaused = !userPaused;
      e.currentTarget.setAttribute('aria-pressed', userPaused);
      e.currentTarget.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      sched();
    });
    $('#thumbs').addEventListener('click', (e) => { const b = e.target.closest('.thumb'); if (b) { idx = +b.dataset.i; render(true); sched(); } });
    $('#rollCats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.cat; idx = 0; render(true); sched(); } });
    $('#camScreen').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
    });
    const vc = $('.viewer-col');
    vc.addEventListener('mouseenter', () => { hover = true; sched(); });
    vc.addEventListener('mouseleave', () => { hover = false; sched(); });
    document.addEventListener('visibilitychange', sched);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; sched(); }, { threshold: 0.25 }).observe($('#camBody'));
    } else { visible = true; }

    // plane windows → jump to a category
    $$('.plane-windows a').forEach((a) => a.addEventListener('click', () => {
      cat = a.dataset.cat; idx = 0; render(true); sched();
    }));

    render(false); sched();
  })();
})();
