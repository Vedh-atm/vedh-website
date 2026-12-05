/* receipt.js — the contact receipt: live order list, copy email, PNG export, print */
(function () {
  'use strict';
  const { esc, fmt, $, pad, download, fontsReady } = window.VA;
  const C = window.CONTENT, R = C.receipt, P = C.person;

  const addedTitles = () => window.VA.order.get()
    .map((id) => C.menu.items.find((m) => m.id === id))
    .filter(Boolean).map((m) => m.title);

  const drinksText = () => (+C.wrapped.drinks || 0) + (new Date().getFullYear() > +C.wrapped.year ? '' : ' so far');
  const githubText = () => P.github ? (P.githubLabel || P.github.replace(/^https?:\/\//, '')) : '[link]';

  function render() {
    const added = addedTitles();
    $('#rDrinks').textContent = drinksText();
    $('#rCount').textContent = `${R.order.length + added.length} items`;
    $('#rItems').innerHTML =
      R.order.map((o) => `<div class="r-row"><span>01 × ${fmt(o)}</span><span aria-label="included">✓</span></div>`).join('') +
      added.map((x) => `<div class="r-row new"><span>01 × ${fmt(x)}</span><span>new!</span></div>`).join('');
    const gh = P.github ? `<a href="${esc(P.github)}" target="_blank" rel="noopener">${esc(githubText())}</a>` : fmt('[link]');
    $('#rContact').innerHTML =
      `<a href="mailto:${esc(P.email)}">${esc(P.email)}</a><br>` +
      `<a href="${esc(P.linkedin)}" target="_blank" rel="noopener">${esc(P.linkedinLabel)}</a><br>` +
      `github: ${gh}`;
  }
  window.VA.order.onChange(render);
  render();

  /* ---------- copy email ---------- */
  const msg = $('#copyMsg');
  let msgT;
  const flash = (t) => { msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { msg.textContent = ''; }, 3500); };
  $('#copyEmail').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(P.email); ok = true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = P.email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    flash(ok ? `copied ${P.email} ✓` : `couldn't copy. my email is ${P.email}`);
  });

  /* ---------- print (print stylesheet shows only the receipt) ---------- */
  $('#printReceipt').addEventListener('click', () => window.print());

  /* ---------- download receipt as PNG (drawn on a canvas) ---------- */
  const stripPh = (s) => String(s);

  async function drawReceipt() {
    await fontsReady(['700 40px "ER Univers"', '800 40px Archivo', '400 22px "DM Mono"', '500 22px "DM Mono"']);
    const S = 2;                       // 2x for crisp output
    const W = 400, padX = 30, LH = 23;
    const added = addedTitles();
    const lines = [];                   // build a display list first to size the canvas
    const push = (type, a, b, opt) => lines.push({ type, a, b, opt: opt || {} });
    push('title', R.title);
    push('center', R.subtitle, null, { size: 11 });
    const pax = window.VA.store.get('va-pax', null);
    if (pax && pax.seat) push('row', 'PASSENGER: YOU · VA 172', 'SEAT ' + pax.seat, { size: 12 });
    push('rule');
    push('row', 'YOUR ORDER:', `${R.order.length + added.length} items`);
    R.order.forEach((o) => push('row', '01 × ' + stripPh(o), '✓'));
    added.forEach((x) => push('row', '01 × ' + stripPh(x), 'new!', { color: '#3F7396' }));
    push('rule');
    push('row', 'DRINKS IN ' + C.wrapped.year, drinksText(), { weight: 500 });
    push('rule');
    push('text', "BARISTA'S NOTE:");
    push('text', `"${R.baristaNote}"`);
    push('rule');
    push('text', P.email, null, { size: 12 });
    push('text', P.linkedinLabel, null, { size: 12 });
    push('text', 'github: ' + githubText(), null, { size: 12 });
    push('gap');
    push('center', R.thanks);

    const heightOf = (l) => l.type === 'title' ? 46 : l.type === 'rule' ? 28 : l.type === 'gap' ? 10 : LH;
    const bodyH = 28 + lines.reduce((s, l) => s + heightOf(l), 0) + 28;
    const ZZ = 12, H = bodyH + ZZ * 2 + 40, M = 20;
    const c = document.createElement('canvas');
    c.width = (W + M * 2) * S; c.height = H * S;
    const g = c.getContext('2d');
    g.scale(S, S);
    g.fillStyle = '#1F3444'; g.fillRect(0, 0, W + M * 2, H);

    // paper with zigzag top + bottom
    const top = 20, bot = top + ZZ + bodyH;
    g.fillStyle = '#FFFDF8';
    g.beginPath();
    g.moveTo(M, top + ZZ);
    for (let x = M; x < M + W; x += 16) { g.lineTo(x + 8, top); g.lineTo(Math.min(x + 16, M + W), top + ZZ); }
    g.lineTo(M + W, bot);
    for (let x = M + W; x > M; x -= 16) { g.lineTo(x - 8, bot + ZZ); g.lineTo(Math.max(x - 16, M), bot); }
    g.closePath(); g.fill();

    let y = top + ZZ + 28;
    const L = M + padX, Rr = M + W - padX, mid = M + W / 2;
    const mono = (size, weight) => `${weight || 400} ${size || 13}px "DM Mono", ui-monospace, monospace`;
    lines.forEach((l) => {
      const h = heightOf(l);
      g.fillStyle = l.opt.color || '#23241F';
      g.textBaseline = 'middle';
      if (l.type === 'title') {
        g.font = '700 32px "ER Univers", Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(l.a, mid, y + h / 2);
      } else if (l.type === 'center') {
        g.font = mono(l.opt.size); g.textAlign = 'center'; g.fillText(l.a, mid, y + h / 2);
      } else if (l.type === 'rule') {
        g.strokeStyle = '#23241F'; g.lineWidth = 1.5; g.setLineDash([5, 4]);
        g.beginPath(); g.moveTo(L, y + h / 2); g.lineTo(Rr, y + h / 2); g.stroke(); g.setLineDash([]);
      } else if (l.type === 'row') {
        g.font = mono(13, l.opt.weight);
        g.textAlign = 'right'; g.fillText(l.b, Rr, y + h / 2);
        const bw = g.measureText(l.b).width + 10;
        g.textAlign = 'left'; fitText(g, l.a, L, y + h / 2, Rr - L - bw);
      } else if (l.type === 'text') {
        g.font = mono(l.opt.size || 13); g.textAlign = 'left'; fitText(g, l.a, L, y + h / 2, Rr - L);
      }
      y += h;
    });
    const now = new Date();
    g.fillStyle = '#C5DCE8'; g.font = mono(10); g.textAlign = 'center';
    g.fillText(`printed ${pad(now.getMonth() + 1)}.${pad(now.getDate())}.${String(now.getFullYear()).slice(2)} · vedh atmakuri · uc berkeley`, mid, H - 12);
    return c;
  }
  function fitText(g, text, x, y, maxW) {
    let t = text;
    if (g.measureText(t).width > maxW) { while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1); t += '…'; }
    g.fillText(t, x, y);
  }

  $('#dlReceipt').addEventListener('click', async () => {
    const c = await drawReceipt();
    c.toBlob((b) => { if (b) { download(b, 'vedhs-cafe-receipt.png'); flash('receipt downloaded ✓'); } }, 'image/png');
  });
  window.VA.drawReceipt = drawReceipt; // handy for testing
})();
