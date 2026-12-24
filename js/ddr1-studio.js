/* js/ddr1-studio.js — محرر مباشر وتصدير فيديو HD لقالب ddr1 (مودال + تبويب مستقل) */
(function () {
  if (window.__ddr1StudioLoaded) return;
  window.__ddr1StudioLoaded = true;

  const state = { title: '', meta: '', quote: '', photo: '', ratio: '9:16', durationSec: 6 };

  function getDims(ratio) {
    if (ratio === '4:5') return { w: 1080, h: 1350 };
    if (ratio === '1:1') return { w: 1080, h: 1080 };
    return { w: 1080, h: 1920 };
  }

  function readFormValues(doc) {
    const byLabelOrId = (ids, fallbackText) => {
      for (const id of ids) {
        const el = doc.getElementById(id);
        if (el && typeof el.value === 'string' && el.value.trim()) return el.value.trim();
      }
      return fallbackText || '';
    };

    const nameVal = byLabelOrId(['martyrName', 'edTitle', 'nameInput'], '');
    const dateVal = byLabelOrId(['martyrDate', 'dateInput'], '');
    const placeVal = byLabelOrId(['martyrPlace', 'placeInput'], '');
    const unitVal = byLabelOrId(['martyrUnit', 'unitInput'], '');
    const titleVal = byLabelOrId(['mainTitle', 'topTitle'], '');
    const quoteVal = byLabelOrId(['quoteText', 'edQuote', 'textInput'], '');

    const metaParts = [dateVal, placeVal, unitVal].filter(Boolean);
    if (metaParts.length) state.meta = metaParts.join(' • ');
    if (nameVal) state.title = nameVal;
    else if (titleVal) state.title = titleVal;
    if (quoteVal) state.quote = quoteVal;

    const imgEl = doc.querySelector('img[src^="data:"], img[src*="martPhotos"], .ddr1-photo, img');
    if (imgEl && imgEl.src) state.photo = imgEl.src;
  }

  function injectIntoDoc(doc) {
    if (!doc || !doc.body || doc.getElementById('ddr1StudioBar')) return;

    const bar = doc.createElement('div');
    bar.id = 'ddr1StudioBar';
    bar.style.cssText = 'position:fixed;bottom:10px;left:10px;right:10px;z-index:99999;background:rgba(16,20,28,.96);color:#fff;border:1px solid rgba(201,162,77,.65);border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:Cairo,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);';
    bar.innerHTML = `
      <select id="ddr1RatioSelect" style="padding:8px;border-radius:10px;background:#1c2330;color:#fff;border:1px solid #39445a;font-size:12px;">
        <option value="9:16">ريلز / ستوري (1080×1920)</option>
        <option value="4:5">بوست (1080×1350)</option>
        <option value="1:1">مربع (1080×1080)</option>
      </select>
      <button type="button" id="ddr1ExportHdBtn" style="margin-inline-start:auto;padding:9px 14px;border-radius:10px;border:0;background:#1f9d68;color:#fff;font-weight:700;cursor:pointer;font-size:13px;">تصدير فيديو HD</button>
      <span id="ddr1ExportStatus" style="font-size:12px;color:#e5c173;"></span>
    `;
    doc.body.appendChild(bar);

    const ratioSel = doc.getElementById('ddr1RatioSelect');
    ratioSel.onchange = (e) => { state.ratio = e.target.value; };

    doc.getElementById('ddr1ExportHdBtn').onclick = async () => {
      const statusEl = doc.getElementById('ddr1ExportStatus');
      const btn = doc.getElementById('ddr1ExportHdBtn');

      try {
        const raw = sessionStorage.getItem('DDR1_PENDING_DATA');
        if (raw) {
          const p = JSON.parse(raw);
          state.title = p.title || p.name || state.title;
          state.meta  = [p.date, p.place, p.unit].filter(Boolean).join(' • ') || state.meta;
          state.quote = p.quote || p.sourceText || state.quote;
          state.photo = p.photo || state.photo;
        }
      } catch (_) {}
      readFormValues(doc);

      const { w, h } = getDims(state.ratio);
      const canvas = doc.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      const mimeCandidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const mimeType = mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
      if (!canvas.captureStream || !mimeType) {
        statusEl.textContent = 'المتصفح لا يدعم تسجيل الفيديو';
        return;
      }

      btn.disabled = true;
      statusEl.textContent = 'جاري التصدير...';

      const photoImg = await new Promise((res) => {
        if (!state.photo) return res(null);
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = state.photo;
      });

      const stream = canvas.captureStream(30);
      const chunks = [];
      const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 9000000 });
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      const done = new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: mimeType })); });

      rec.start();
      const t0 = performance.now();
      const total = state.durationSec * 1000;

      const wrap = (text, maxW, maxL) => {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        const lines = [];
        let line = '';
        for (const w0 of words) {
          const test = line ? line + ' ' + w0 : w0;
          if (ctx.measureText(test).width > maxW && line) {
            lines.push(line);
            line = w0;
            if (lines.length >= maxL) break;
          } else {
            line = test;
          }
        }
        if (line && lines.length < maxL) lines.push(line);
        return lines;
      };

      const frame = (now) => {
        const t = Math.min(1, (now - t0) / total);
        const zoom = 1 + t * 0.06;

        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0d1118');
        grad.addColorStop(1, '#1b2230');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#c9a24d';
        ctx.lineWidth = 10;
        ctx.strokeRect(36, 36, w - 72, h - 72);

        const boxW = w - 220;
        const boxH = Math.round(h * 0.44);
        const boxX = 110;
        const boxY = 140;

        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, 36);
        else ctx.rect(boxX, boxY, boxW, boxH);
        ctx.clip();

        if (photoImg) {
          const iw = photoImg.width * zoom;
          const ih = photoImg.height * zoom;
          const sc = Math.max(boxW / iw, boxH / ih);
          ctx.drawImage(photoImg, boxX + (boxW - iw * sc) / 2, boxY + (boxH - ih * sc) / 2, iw * sc, ih * sc);
        }
        ctx.restore();

        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e5c173';
        ctx.font = '700 54px Cairo, sans-serif';
        ctx.fillText(state.title || 'بطاقة شهيد', w / 2, boxY + boxH + 100);

        ctx.fillStyle = '#d6dce8';
        ctx.font = '600 34px Cairo, sans-serif';
        ctx.fillText(state.meta || '', w / 2, boxY + boxH + 165);

        ctx.fillStyle = '#fff';
        ctx.font = '400 38px Cairo, sans-serif';
        wrap(state.quote || '', w - 160, 4).forEach((ln, idx) => {
          ctx.fillText(ln, w / 2, boxY + boxH + 250 + idx * 56);
        });

        statusEl.textContent = Math.round(t * 100) + '%';
        if (t < 1) requestAnimationFrame(frame);
        else rec.stop();
      };

      requestAnimationFrame(frame);
      const blob = await done;
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const name = 'ddr1-' + Date.now() + '.' + ext;

      const saver =
        (typeof window.saveFileUnified === 'function' && window.saveFileUnified) ||
        (window.parent && typeof window.parent.saveFileUnified === 'function' && window.parent.saveFileUnified) ||
        (window.opener && typeof window.opener.saveFileUnified === 'function' && window.opener.saveFileUnified);

      if (saver) {
        await saver(name, blob, mimeType);
      } else {
        const url = URL.createObjectURL(blob);
        const a = doc.createElement('a');
        a.href = url;
        a.download = name;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }

      statusEl.textContent = 'تم الحفظ (' + ext.toUpperCase() + ')';
      btn.disabled = false;
    };
  }

  function boot() {
    // 1) إذا كنا داخل ddr1.html مباشرة (تبويب مستقل)
    if (/ddr1\.html/i.test(location.pathname || '')) {
      injectIntoDoc(document);
    }

    // 2) إذا كنا داخل index.html وفتحنا القالب في iframe
    const frame = document.getElementById('ddr1Frame');
    if (frame) {
      frame.addEventListener('load', () => {
        try {
          if (frame.contentDocument) injectIntoDoc(frame.contentDocument);
        } catch (_) {}
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
