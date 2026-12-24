/* js/ddr1-studio.js — محرر مباشر وتصدير فيديو HD لقالب ddr1 بدون تعديل ملف ddr1.html الضخم */
(function () {
  if (window.__ddr1StudioLoaded) return;
  window.__ddr1StudioLoaded = true;

  const state = { title: '', meta: '', quote: '', photo: '', ratio: '9:16', durationSec: 6 };

  function getDims(ratio) {
    if (ratio === '4:5') return { w: 1080, h: 1350 };
    if (ratio === '1:1') return { w: 1080, h: 1080 };
    return { w: 1080, h: 1920 };
  }

  function injectIntoDoc(doc) {
    if (!doc || !doc.body || doc.getElementById('ddr1StudioBar')) return;

    const bar = doc.createElement('div');
    bar.id = 'ddr1StudioBar';
    bar.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;z-index:9999;background:rgba(16,20,28,.94);color:#fff;border:1px solid rgba(201,162,77,.5);border-radius:14px;padding:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:Cairo,sans-serif;';
    bar.innerHTML = `
      <button type="button" id="toggleEditorBtn" style="padding:8px 12px;border-radius:10px;border:0;background:#c9a24d;color:#10141c;font-weight:700;cursor:pointer;">تعديل النص والصورة</button>
      <select id="ratioSelect" style="padding:8px;border-radius:10px;background:#1c2330;color:#fff;border:1px solid #39445a;">
        <option value="9:16">ريلز / ستوري (1080×1920)</option>
        <option value="4:5">بوست (1080×1350)</option>
        <option value="1:1">مربع (1080×1080)</option>
      </select>
      <button type="button" id="exportHdVideoBtn" style="margin-inline-start:auto;padding:8px 14px;border-radius:10px;border:0;background:#1f9d68;color:#fff;font-weight:700;cursor:pointer;">تصدير فيديو HD</button>
      <span id="exportStatus" style="font-size:12px;color:#d6dce8;"></span>
    `;

    const drawer = doc.createElement('div');
    drawer.id = 'ddr1EditorDrawer';
    drawer.style.cssText = 'display:none;position:fixed;top:12px;left:12px;width:min(360px,calc(100vw - 24px));z-index:10000;background:#141923;color:#fff;border:1px solid #c9a24d;border-radius:14px;padding:12px;font-family:Cairo,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.45);';
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>تحرير بطاقة الشهيد</strong>
        <button type="button" id="closeEditorBtn" style="background:none;border:0;color:#fff;font-size:18px;cursor:pointer;">×</button>
      </div>
      <label style="display:block;font-size:12px;margin-top:6px;">الاسم / العنوان</label>
      <input id="edTitle" type="text" style="width:100%;padding:7px;border-radius:8px;border:1px solid #334;background:#0d1118;color:#fff;">
      <label style="display:block;font-size:12px;margin-top:6px;">الذكرى / القاطع / التشكيل</label>
      <input id="edMeta" type="text" style="width:100%;padding:7px;border-radius:8px;border:1px solid #334;background:#0d1118;color:#fff;">
      <label style="display:block;font-size:12px;margin-top:6px;">عبارة الرثاء أو النص</label>
      <textarea id="edQuote" rows="3" style="width:100%;padding:7px;border-radius:8px;border:1px solid #334;background:#0d1118;color:#fff;"></textarea>
      <label style="display:block;font-size:12px;margin-top:6px;">استبدال صورة الشهيد</label>
      <input id="edPhotoFile" type="file" accept="image/*" style="width:100%;font-size:12px;margin-top:4px;">
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button type="button" id="applyEditBtn" style="flex:1;padding:8px;border-radius:8px;border:0;background:#c9a24d;color:#10141c;font-weight:700;cursor:pointer;">تطبيق</button>
        <button type="button" id="resetEditBtn" style="padding:8px 10px;border-radius:8px;border:1px solid #455;background:transparent;color:#fff;cursor:pointer;">استعادة</button>
      </div>
    `;

    doc.body.appendChild(bar);
    doc.body.appendChild(drawer);

    const hydrate = () => {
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
      doc.getElementById('edTitle').value = state.title;
      doc.getElementById('edMeta').value  = state.meta;
      doc.getElementById('edQuote').value = state.quote;
    };

    const applyDom = () => {
      const tEl = doc.querySelector('[data-ddr1="title"], .ddr1-title, h1, h2');
      const mEl = doc.querySelector('[data-ddr1="meta"], .ddr1-meta, .ddr1-unit');
      const qEl = doc.querySelector('[data-ddr1="quote"], .ddr1-quote, p');
      const iEl = doc.querySelector('[data-ddr1="photo"], .ddr1-photo, img');
      if (tEl && state.title) tEl.textContent = state.title;
      if (mEl && state.meta) mEl.textContent = state.meta;
      if (qEl && state.quote) qEl.textContent = state.quote;
      if (iEl && state.photo) iEl.src = state.photo;
    };

    doc.getElementById('toggleEditorBtn').onclick = () => {
      drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    };
    doc.getElementById('closeEditorBtn').onclick = () => { drawer.style.display = 'none'; };
    doc.getElementById('ratioSelect').onchange = (e) => { state.ratio = e.target.value; };
    doc.getElementById('edPhotoFile').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { state.photo = String(r.result || ''); applyDom(); };
      r.readAsDataURL(f);
    };
    doc.getElementById('applyEditBtn').onclick = () => {
      state.title = doc.getElementById('edTitle').value.trim();
      state.meta  = doc.getElementById('edMeta').value.trim();
      state.quote = doc.getElementById('edQuote').value.trim();
      applyDom();
      drawer.style.display = 'none';
    };
    doc.getElementById('resetEditBtn').onclick = () => { hydrate(); applyDom(); };

    doc.getElementById('exportHdVideoBtn').onclick = async () => {
      const statusEl = doc.getElementById('exportStatus');
      const btn = doc.getElementById('exportHdVideoBtn');
      const { w, h } = getDims(state.ratio);
      const canvas = doc.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');

      const mimeCandidates = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const mimeType = mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
      if (!canvas.captureStream || !mimeType) { statusEl.textContent = 'غير مدعوم هنا'; return; }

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
            lines.push(line); line = w0;
            if (lines.length >= maxL) break;
          } else line = test;
        }
        if (line && lines.length < maxL) lines.push(line);
        return lines;
      };

      const frame = (now) => {
        const t = Math.min(1, (now - t0) / total);
        const zoom = 1 + t * 0.06;
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0d1118'); grad.addColorStop(1, '#1b2230');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 10; ctx.strokeRect(36, 36, w - 72, h - 72);

        const boxW = w - 220, boxH = Math.round(h * 0.44), boxX = 110, boxY = 140;
        ctx.save(); ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, boxH, 36); ctx.clip();
        if (photoImg) {
          const iw = photoImg.width * zoom, ih = photoImg.height * zoom;
          const sc = Math.max(boxW / iw, boxH / ih);
          ctx.drawImage(photoImg, boxX + (boxW - iw * sc) / 2, boxY + (boxH - ih * sc) / 2, iw * sc, ih * sc);
        }
        ctx.restore();

        ctx.direction = 'rtl'; ctx.textAlign = 'center';
        ctx.fillStyle = '#e5c173'; ctx.font = '700 54px Cairo, sans-serif';
        ctx.fillText(state.title || 'بطاقة شهيد', w / 2, boxY + boxH + 100);
        ctx.fillStyle = '#d6dce8'; ctx.font = '600 34px Cairo, sans-serif';
        ctx.fillText(state.meta || '', w / 2, boxY + boxH + 165);
        ctx.fillStyle = '#fff'; ctx.font = '400 38px Cairo, sans-serif';
        wrap(state.quote || '', w - 160, 4).forEach((ln, idx) => {
          ctx.fillText(ln, w / 2, boxY + boxH + 250 + idx * 56);
        });

        statusEl.textContent = Math.round(t * 100) + '%';
        if (t < 1) requestAnimationFrame(frame); else rec.stop();
      };

      requestAnimationFrame(frame);
      const blob = await done;
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const name = 'ddr1-' + Date.now() + '.' + ext;

      if (typeof window.saveFileUnified === 'function') {
        await window.saveFileUnified(name, blob, mimeType);
      } else {
        const url = URL.createObjectURL(blob);
        const a = doc.createElement('a'); a.href = url; a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      statusEl.textContent = 'تم الحفظ (' + ext.toUpperCase() + ')';
      btn.disabled = false;
    };

    hydrate();
    applyDom();
  }

  // ربط تلقائي بإطار ddr1Frame داخل index.html
  const attachToIframe = () => {
    const frame = document.getElementById('ddr1Frame');
    if (!frame) return;
    frame.addEventListener('load', () => {
      try {
        if (frame.contentDocument) injectIntoDoc(frame.contentDocument);
      } catch (_) {}
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachToIframe);
  } else {
    attachToIframe();
  }
})();
