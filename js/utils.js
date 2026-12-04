/* utils.js — tiny shared helpers (exposed as window.VA) */
(function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // escape text, then turn every [placeholder] into a visible dashed chip
  const fmt = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>');

  const isPh = (s) => typeof s === 'string' && /\[[^\]]+\]/.test(s);

  // read "a.b.c" out of CONTENT
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), window.CONTENT);

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const pad = (n, w) => String(n).padStart(w || 2, '0');

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  };

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // <img> with lazy loading, or a placeholder box when no file is set
  const imgOrPh = (src, alt, phText, bg) => src
    ? `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy" decoding="async">`
    : `<div class="ph-box" style="height:100%;${bg ? 'background:' + esc(bg) : ''}"><span class="ph">${esc(phText)}</span></div>`;

  const download = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // wait for web fonts so canvas text uses them
  const fontsReady = (specs) => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(specs.map((f) => document.fonts.load(f).catch(() => null))).then(() => null);
  };

  // stamp like a camera: 08.14.26 · 3:07pm
  const stamp = (d) => pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + '.' + String(d.getFullYear()).slice(2) +
    ' · ' + ((d.getHours() % 12) || 12) + ':' + pad(d.getMinutes()) + (d.getHours() < 12 ? 'am' : 'pm');

  window.VA = { esc, fmt, isPh, get, $, $$, pad, store, reducedMotion, imgOrPh, download, fontsReady, stamp };
})();
