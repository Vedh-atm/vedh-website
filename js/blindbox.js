/* blindbox.js — 12-card blind box + collection sheet (never repeats until all collected) */
(function () {
  'use strict';
  const { esc, fmt, $, $$, pad, store, reducedMotion } = window.VA;
  const BOX = window.CONTENT.blindBox;
  const total = BOX.length;
  const KEY = 'va.blindbox.v1';

  const K = {
    fact:   { label: 'fun fact',         bg: '#EAF2F6', frame: '#C5DCE8', stars: '★★' },
    song:   { label: 'song pull',        bg: '#E5DFF0', frame: '#B9A3D6', stars: '★★' },
    drink:  { label: 'drink of the day', bg: '#DCEAF2', frame: '#9CC3D9', stars: '★★' },
    secret: { label: 'secret pull ✦',    bg: '#FFF3D6', frame: '',        stars: '★★★★★' }
  };
  const SECRET_WEIGHT = 0.35;

  // state: seen = order collected; cur = card on display; fresh = just pulled
  const saved = store.get(KEY, {});
  let seen = Array.isArray(saved.seen) ? saved.seen.filter((i, n, a) => Number.isInteger(i) && i >= 0 && i < total && a.indexOf(i) === n) : [];
  let cur = Number.isInteger(saved.cur) && seen.includes(saved.cur) ? saved.cur : null;
  let fresh = false;
  const save = () => store.set(KEY, { seen, cur });

  function pull() {
    const left = BOX.map((c, i) => i).filter((i) => !seen.includes(i));
    if (!left.length) return;
    const w = left.map((i) => (BOX[i].type === 'secret' ? SECRET_WEIGHT : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    let pick = left[left.length - 1];
    for (let n = 0; n < left.length; n++) { r -= w[n]; if (r <= 0) { pick = left[n]; break; } }
    seen = seen.concat(pick); cur = pick; fresh = true; save();
    const col = $('.box-col');
    if (!reducedMotion()) { col.classList.remove('shaking'); void col.offsetWidth; col.classList.add('shaking'); }
    render(true);
  }

  function cardHTML(i) {
    const c = BOX[i]; const k = K[c.type] || K.fact;
    const rot = c.type === 'secret' ? 2 : (i % 2 ? 1.5 : -1.5);
    let extra = c.extra ? fmt(c.extra) : '';
    if (c.type === 'song') {
      extra = c.link ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.linkLabel || '▶ listen')}</a>` : fmt('[song link]');
    }
    const msg = fresh ? (c.type === 'secret' ? 'whoa, a secret pull!' : (total - seen.length ? `new card! ${total - seen.length} left in the box` : 'that was the last one. collection complete!')) : 'from your collection';
    return `<div class="bcard${c.type === 'secret' ? ' secret' : ''}" style="--rot:${rot}deg;${k.frame ? 'background:' + k.frame : ''}">
<div class="bcard-in">
  <div class="bcard-top"><span class="kind-pill" style="background:${k.bg}">${esc(k.label)}</span><span>no. ${pad(i + 1)}/${total} · <span class="stars" aria-label="${k.stars.length} stars">${k.stars}</span></span></div>
  <div class="bcard-hero" style="background:${k.bg}"><div class="bcard-eyebrow">${fmt(c.eyebrow || k.label)}</div><h3 class="bz bcard-title" style="margin:0">${fmt(c.title)}</h3></div>
  <p class="bcard-body">${fmt(c.body)}</p>
  ${extra ? `<div class="bcard-extra">${extra}</div>` : ''}
</div></div>
<p class="bz box-msg">${esc(msg)}</p>`;
  }

  function render(announce) {
    const done = seen.length === total;
    const stage = $('#boxStage');
    stage.setAttribute('aria-live', announce ? 'polite' : 'off');
    if (cur == null) {
      stage.innerHTML = `<div class="box-empty"><div class="box-q"><span class="bz">?</span></div><p class="bz" style="font-size:20px;margin:0">vedh's blind box</p>
<p class="mono tiny muted" style="margin:0">${total} cards inside · songs, fun facts, drinks of the day and a few secret ones</p></div>`;
    } else {
      stage.innerHTML = cardHTML(cur);
    }

    const btn = $('#boxBtn');
    btn.disabled = done;
    $('#boxLabel').textContent = done ? 'you collected them all!' : (seen.length ? 'open another blind box' : 'open a blind box');

    $('#sheetCount').textContent = `${seen.length} / ${total} collected`;
    $('#kinds').innerHTML = Object.keys(K).map((t) => {
      const of = BOX.filter((c) => c.type === t).length;
      const got = seen.filter((i) => BOX[i].type === t).length;
      return of ? `<span style="background:${K[t].bg}">${esc(K[t].label)} ${got}/${of}</span>` : '';
    }).join('');
    const pct = Math.round((seen.length / total) * 100);
    $('#progressBar').style.width = pct + '%';
    $('#progress').setAttribute('aria-valuenow', seen.length);
    $('#progress').setAttribute('aria-valuemax', total);

    $('#slots').innerHTML = BOX.map((c, i) => {
      const got = seen.includes(i); const k = K[c.type] || K.fact;
      if (!got) {
        return `<button type="button" class="slot locked" aria-disabled="true" aria-label="card ${i + 1}: not collected yet"><span class="k">${pad(i + 1)} · ${c.type === 'secret' ? '✦ secret' : '???'}</span><span class="l">?</span></button>`;
      }
      const plainTitle = String(c.title);
      return `<button type="button" class="slot got${c.type === 'secret' ? ' secret' : ''}${i === cur ? ' cur' : ''}" data-i="${i}" style="background:${k.bg};--sb:${k.bg}" aria-label="Show card ${i + 1}: ${esc(plainTitle)}"><span class="k">${pad(i + 1)} · ${esc(k.label)}</span><span class="l">${esc(plainTitle)}</span></button>`;
    }).join('');
    $('#boxReset').hidden = !done;
    $('.sheet').classList.toggle('fresh', seen.length === 0);
    $('#sheetStart').hidden = seen.length !== 0;
    $('#sheetDone').hidden = !done;
  }

  $('#boxBtn').addEventListener('click', pull);
  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('.slot.got'); if (!b) return;
    cur = +b.dataset.i; fresh = false; save(); render(true);
  });
  $('#boxReset').addEventListener('click', () => {
    seen = []; cur = null; fresh = false; save(); render(true);
    $('#boxBtn').focus();
  });

  render(false);
})();
