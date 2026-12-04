/* booth.js — the little photobooth. Everything stays in the browser:
   no uploads, nothing stored. The camera is only requested after a click. */
(function () {
  'use strict';
  const { esc, $, $$, pad, reducedMotion, download, fontsReady, stamp } = window.VA;
  const B = window.CONTENT.booth;

  const SHOTS = 4, PW = 540, PH = 405; // each photo on the strip, 4:3
  const stage = $('#boothStage');
  const els = {
    sample: $('#stripSample'), live: $('#live'), result: $('#result'), video: $('#video'),
    countdown: $('#countdown'), flash: $('#flash'), shotCount: $('#shotCount'), msg: $('#boothMsg'),
    camBtn: $('#boothCam'), start: $('#boothStart'), cancel: $('#boothCancel'),
    file: $('#boothFile'), img: $('#stripImg'), dl: $('#boothDownload'), retake: $('#boothRetake'),
    picker: $('#picker'), slotsEl: $('#pickSlots'), slotFile: $('#slotFile'), make: $('#pickMake'), clear: $('#pickClear'), count: $('#pickCount')
  };

  let frame = B.frames[0];
  let stream = null, busy = false, runId = 0;
  let shots = [];          // canvases, PW x PH
  let takenAt = null;      // Date the photos were taken
  let takenNote = '';
  let source = null;       // 'camera' | 'upload'
  let stripBlob = null, stripURL = null;
  // upload picker: four slots, each { canvas, url, date, exif } or null
  let slots = [null, null, null, null];
  let slotTarget = -1;

  const say = (t) => { els.msg.textContent = t || ''; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- frame picker ---------- */
  $('#frameOpts').innerHTML = B.frames.map((f, i) =>
    `<label class="frame-opt"><input type="radio" name="frame" value="${i}" ${i ? '' : 'checked'} aria-label="${esc(f.name)} frame"><span style="background:${esc(f.color)}"></span></label>`
  ).join('');
  function applyFrame() {
    stage.style.setProperty('--frame', frame.color);
    stage.style.setProperty('--frame-ink', frame.ink);
  }
  $('#frameOpts').addEventListener('change', (e) => {
    frame = B.frames[+e.target.value] || B.frames[0];
    applyFrame();
    if (shots.length && !els.result.hidden) buildStrip();
  });
  applyFrame();

  /* ---------- idle sample strip: live clock ---------- */
  const tick = () => { $('#sampleStamp').textContent = `${B.stamp} · ${stamp(new Date())}`; };
  tick(); setInterval(tick, 30000);

  function show(which) {
    els.sample.hidden = which !== 'sample';
    els.live.hidden = which !== 'live';
    els.result.hidden = which !== 'result';
    els.picker.hidden = which !== 'picker';
  }

  function stopCamera() {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    els.video.srcObject = null;
  }

  /* ---------- camera ---------- */
  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
      say('this browser can\'t open a camera here (it needs https or localhost). try "upload photos" instead.');
      return;
    }
    say('your browser will ask to use your camera. the video stays on this page: nothing is recorded, uploaded or saved.');
    els.camBtn.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      els.video.srcObject = stream;
      els.video.play().catch(() => {}); // muted + playsinline, so this autoplays
      source = 'camera';
      show('live');
      els.shotCount.textContent = 'ready · 0/4';
      els.countdown.textContent = '';
      els.start.disabled = false;
      say('looking good. press start: 4 shots, 3 seconds apart.');
      els.start.focus();
    } catch (err) {
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      const none = err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError');
      say(denied ? 'no worries, camera access was blocked. you can allow it in your browser settings, or use "upload photos".'
        : none ? 'couldn\'t find a camera on this device. try "upload photos" instead.'
          : 'the camera couldn\'t start (it may be in use by another app). try again, or use "upload photos".');
    } finally {
      els.camBtn.disabled = false;
    }
  }

  function grabFrame() {
    const v = els.video;
    const vw = v.videoWidth, vh = v.videoHeight;
    const c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const g = c.getContext('2d');
    if (!vw || !vh) { g.fillStyle = '#2B2D27'; g.fillRect(0, 0, PW, PH); return c; }
    const r = PW / PH; let sw = vw, sh = vw / r;
    if (sh > vh) { sh = vh; sw = vh * r; }
    g.translate(PW, 0); g.scale(-1, 1); // mirror, like the preview
    g.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, PW, PH);
    return c;
  }

  async function runSession() {
    if (busy || !stream) return;
    busy = true; const id = ++runId;
    els.start.disabled = true;
    shots = []; takenAt = null;
    for (let i = 0; i < SHOTS; i++) {
      for (let n = 3; n >= 1; n--) {
        if (id !== runId) return;
        els.countdown.textContent = n;
        els.shotCount.textContent = `shot ${i + 1}/4`;
        await wait(800);
      }
      if (id !== runId) return;
      els.countdown.textContent = '';
      if (!takenAt) takenAt = new Date();
      shots.push(grabFrame());
      if (!reducedMotion()) { els.flash.classList.remove('go'); void els.flash.offsetWidth; els.flash.classList.add('go'); }
      await wait(500);
    }
    if (id !== runId) return;
    takenNote = 'stamped with the time you took them';
    stopCamera(); busy = false;
    await buildStrip();
    show('result');
    say('your strip is ready! ' + takenNote + '.');
    els.dl.focus();
  }

  function cancel() {
    runId++; busy = false; stopCamera(); show('sample'); say('');
    els.camBtn.focus();
  }

  /* ---------- upload fallback ---------- */
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { resolve(im); setTimeout(() => URL.revokeObjectURL(url), 0); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }

  function coverToCanvas(im) {
    const c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const g = c.getContext('2d');
    const iw = im.naturalWidth, ih = im.naturalHeight, r = PW / PH;
    let sw = iw, sh = iw / r;
    if (sh > ih) { sh = ih; sw = ih * r; }
    g.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, PW, PH);
    return c;
  }

  // read DateTimeOriginal from a JPEG's EXIF block (returns Date or null)
  async function exifDate(file) {
    try {
      const buf = await file.slice(0, 256 * 1024).arrayBuffer();
      const v = new DataView(buf);
      if (v.getUint16(0) !== 0xFFD8) return null;
      let off = 2;
      while (off + 4 < v.byteLength) {
        const marker = v.getUint16(off);
        const len = v.getUint16(off + 2);
        if (marker === 0xFFE1 && v.getUint32(off + 4) === 0x45786966) { // "Exif"
          const t = off + 10; const le = v.getUint16(t) === 0x4949;
          const u16 = (o) => v.getUint16(t + o, le), u32 = (o) => v.getUint32(t + o, le);
          const readStr = (o, n) => { let s = ''; for (let k = 0; k < n - 1; k++) s += String.fromCharCode(v.getUint8(t + o + k)); return s; };
          const findTag = (ifd, tag) => {
            const count = u16(ifd);
            for (let e = 0; e < count; e++) {
              const p = ifd + 2 + e * 12;
              if (u16(p) === tag) return { type: u16(p + 2), n: u32(p + 4), val: u32(p + 8) };
            }
            return null;
          };
          const ifd0 = u32(4);
          let raw = null;
          const exifPtr = findTag(ifd0, 0x8769);
          if (exifPtr) { const d = findTag(exifPtr.val, 0x9003); if (d) raw = readStr(d.val, d.n); }
          if (!raw) { const d = findTag(ifd0, 0x0132); if (d) raw = readStr(d.val, d.n); }
          if (!raw) return null;
          const m = raw.match(/(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/);
          return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
        }
        if ((marker & 0xFF00) !== 0xFF00) break;
        off += 2 + len;
      }
    } catch (e) { /* not a readable jpeg */ }
    return null;
  }

  const isImage = (f) => f.type.startsWith('image/') || /\.(jpe?g|png|gif|webp|heic|avif)$/i.test(f.name);

  async function readPhoto(file) {
    const im = await loadImage(file);
    const d = await exifDate(file);
    return { canvas: coverToCanvas(im), url: URL.createObjectURL(file), date: d || (file.lastModified ? new Date(file.lastModified) : null), exif: !!d };
  }
  function freeSlot(i) { if (slots[i]) URL.revokeObjectURL(slots[i].url); slots[i] = null; }

  function renderSlots() {
    const filled = slots.filter(Boolean).length;
    els.count.textContent = filled;
    els.make.disabled = filled < SHOTS;
    els.slotsEl.innerHTML = slots.map((s, i) => s
      ? `<button type="button" class="pick-slot filled" data-i="${i}" aria-label="photo ${i + 1}, tap to swap"><img src="${s.url}" alt=""><span class="n">${i + 1}</span></button>`
      : `<button type="button" class="pick-slot" data-i="${i}" aria-label="add photo ${i + 1}">+ photo ${i + 1}</button>`
    ).join('');
    // remove buttons sit on top of filled slots
    slots.forEach((s, i) => {
      if (!s) return;
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'pick-x'; x.dataset.x = i; x.textContent = '✕';
      x.setAttribute('aria-label', `remove photo ${i + 1}`);
      els.slotsEl.children[i].appendChild(x);
    });
  }

  function openPicker() {
    cancel(); show('picker'); renderSlots();
  }

  // "upload photos": fills the empty slots in order (pick 1 or several at once)
  async function onUpload(e) {
    const files = Array.from(e.target.files || []).filter(isImage);
    e.target.value = '';
    if (!files.length) return;
    if (els.picker.hidden) openPicker();
    const empty = slots.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
    if (!empty.length) { say('all 4 spots are full. tap a photo to swap it, or ✕ to remove one.'); return; }
    say('developing…');
    let added = 0, failed = 0;
    for (const f of files.slice(0, empty.length)) {
      try { slots[empty[added]] = await readPhoto(f); added++; } catch (err) { failed++; }
    }
    renderSlots();
    const left = SHOTS - slots.filter(Boolean).length;
    let msg = left ? `${left} more to go. add ${left === 1 ? 'one more photo' : left + ' more photos'}.` : 'all 4 in! press "make my strip".';
    if (files.length > empty.length) msg = (empty.length === 1 ? 'only 1 spot was open, so i used your first photo. ' : `only ${empty.length} spots were open, so i used your first ${empty.length} photos. `) + msg;
    if (failed) msg = `couldn't open ${failed} file${failed === 1 ? '' : 's'} (try jpg or png). ` + msg;
    say(msg);
    if (!left) els.make.focus();
  }

  // tapping a slot opens the picker for just that spot
  els.slotsEl.addEventListener('click', (e) => {
    const x = e.target.closest('.pick-x');
    if (x) { e.stopPropagation(); freeSlot(+x.dataset.x); renderSlots(); say(`removed photo ${+x.dataset.x + 1}.`); return; }
    const s = e.target.closest('.pick-slot');
    if (!s) return;
    slotTarget = +s.dataset.i;
    els.slotFile.click();
  });
  els.slotFile.addEventListener('change', async (e) => {
    const f = Array.from(e.target.files || []).find(isImage);
    e.target.value = '';
    if (!f || slotTarget < 0) return;
    try {
      const p = await readPhoto(f);
      freeSlot(slotTarget); slots[slotTarget] = p;
      renderSlots();
      const left = SHOTS - slots.filter(Boolean).length;
      say(left ? `${left} more to go.` : 'all 4 in! press "make my strip".');
    } catch (err) { say('couldn\'t open that file. try a jpg or png.'); }
    slotTarget = -1;
  });

  async function makeFromSlots() {
    if (slots.some((s) => !s)) return;
    shots = slots.map((s) => s.canvas);
    const dates = slots.map((s) => s.date).filter(Boolean).sort((a, b) => a - b);
    takenAt = dates[0] || new Date();
    takenNote = slots.some((s) => s.exif) ? 'stamped with the date and time the photos were taken' : 'stamped with the photos\' file date';
    source = 'upload';
    await buildStrip();
    show('result');
    say('your strip is ready! ' + takenNote + '. hit retake to swap any photo.');
    els.dl.focus();
  }
  els.make.addEventListener('click', makeFromSlots);
  els.clear.addEventListener('click', () => {
    for (let i = 0; i < SHOTS; i++) freeSlot(i);
    renderSlots(); say('cleared. add 4 photos.');
  });

  /* ---------- build the strip on a canvas ---------- */
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  async function buildStrip() {
    await fontsReady(['700 44px "ER Univers"', '800 44px Archivo', '400 22px "DM Mono"']);
    const M = 30, GAP = 18, FOOT = 130;
    const W = PW + M * 2, H = M + SHOTS * PH + (SHOTS - 1) * GAP + FOOT;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = frame.color; g.fillRect(0, 0, W, H);
    shots.forEach((s, i) => {
      const y = M + i * (PH + GAP);
      g.save(); roundRect(g, M, y, PW, PH, 8); g.clip(); g.drawImage(s, M, y); g.restore();
      g.strokeStyle = 'rgba(35,36,31,.55)'; g.lineWidth = 2; roundRect(g, M, y, PW, PH, 8); g.stroke();
    });
    const fy = M + SHOTS * PH + (SHOTS - 1) * GAP;
    g.fillStyle = frame.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '700 46px "ER Univers", Archivo, sans-serif';
    g.fillText(B.stamp, W / 2, fy + 64);
    g.font = '400 22px "DM Mono", monospace';
    g.fillText(stamp(takenAt || new Date()), W / 2, fy + 102);
    g.strokeStyle = frame.ink; g.globalAlpha = .9; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3); g.globalAlpha = 1;

    stripBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (stripURL) URL.revokeObjectURL(stripURL);
    stripURL = URL.createObjectURL(stripBlob);
    els.img.src = stripURL;
  }

  function downloadStrip() {
    if (!stripBlob) return;
    const d = takenAt || new Date();
    download(stripBlob, `vedhs-cafe-booth-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.png`);
  }

  els.camBtn.addEventListener('click', openCamera);
  els.start.addEventListener('click', runSession);
  els.cancel.addEventListener('click', cancel);
  els.file.addEventListener('change', onUpload);
  els.dl.addEventListener('click', downloadStrip);
  els.retake.addEventListener('click', () => {
    shots = []; say('');
    if (source === 'camera') { show('sample'); openCamera(); }
    else { show('picker'); renderSlots(); say('tap any photo to swap it, then make your strip again.'); }
  });
  window.addEventListener('pagehide', stopCamera);

  show('sample');
})();
