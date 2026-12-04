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
    file: $('#boothFile'), img: $('#stripImg'), dl: $('#boothDownload'), retake: $('#boothRetake')
  };

  let frame = B.frames[0];
  let stream = null, busy = false, runId = 0;
  let shots = [];          // canvases, PW x PH
  let takenAt = null;      // Date the photos were taken
  let takenNote = '';
  let source = null;       // 'camera' | 'upload'
  let stripBlob = null, stripURL = null;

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

  async function onUpload(e) {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|gif|webp|heic|avif)$/i.test(f.name));
    e.target.value = '';
    if (!files.length) return;
    cancel();
    const use = files.slice(0, SHOTS);
    say('developing your photos…');
    const imgs = [], dates = [];
    let fromExif = false;
    for (const f of use) {
      try {
        imgs.push(await loadImage(f));
        const d = await exifDate(f);
        if (d) { dates.push(d); fromExif = true; } else if (f.lastModified) dates.push(new Date(f.lastModified));
      } catch (err) { /* skip unreadable */ }
    }
    if (!imgs.length) { say('couldn\'t open those files. try jpg or png photos.'); return; }
    shots = [];
    for (let i = 0; i < SHOTS; i++) shots.push(coverToCanvas(imgs[i % imgs.length]));
    dates.sort((a, b) => a - b);
    takenAt = dates[0] || new Date();
    takenNote = fromExif ? 'stamped with the date and time the photos were taken' : 'stamped with the photos\' file date';
    source = 'upload';
    await buildStrip();
    show('result');
    const extra = files.length > SHOTS ? ` (used the first ${SHOTS} of ${files.length})` : (imgs.length < SHOTS ? ` (${imgs.length} photo${imgs.length > 1 ? 's' : ''}, repeated to fill the strip)` : '');
    say('your strip is ready! ' + takenNote + extra + '.');
    els.dl.focus();
  }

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
    shots = []; show('sample'); say('');
    if (source === 'camera') openCamera(); else els.file.click();
  });
  window.addEventListener('pagehide', stopCamera);

  show('sample');
})();
