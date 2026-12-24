/* js/ddr1-export-dock.js — تصدير فيديو HD لبطاقة شهيد مفردة + محاولة التقاط القالب الفعلي */
(function () {
  if (window.__ddr1ExportDockV3) return;
  window.__ddr1ExportDockV3 = true;

  function pickSingleMartyr() {
    try {
      const raw = sessionStorage.getItem('DDR1_PENDING_DATA');
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (Array.isArray(p) && p.length) return p[0];
      if (p && Array.isArray(p.items) && p.items.length) return p.items[0];
      return p;
    } catch (_) {
      return null;
    }
  }

  function dims(ratio) {
    if (ratio === '4:5') return { w: 1080, h: 1350 };
    if (ratio === '1:1') return { w: 1080, h: 1080 };
    return { w: 1080, h: 1920 };
  }

  function wrapLines(ctx, text, maxW, maxL) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        lines.push(line);
        line = w;
        if (lines.length >= maxL) break;
      } else line = t;
    }
    if (line && lines.length < maxL) lines.push(line);
    return lines;
  }

  async function loadImg(src) {
    if (!src) return null;
    return new Promise((res) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }

  async function tryCaptureRealTemplate(w, h) {
    if (typeof window.html2canvas !== 'function') return null;
    const frame = document.getElementById('ddr1Frame');
    let target = null;
    try {
      if (frame && frame.contentDocument) {
        target =
          frame.contentDocument.querySelector('#ddr1Card, .ddr1-stage, .card-stage, main') ||
          frame.contentDocument.body;
      }
    } catch (_) {}
    if (!target) return null;

    try {
      const shot = await window.html2canvas(target, {
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#0b1d1c',
        scale: 2
      });
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#0b1d1c';
      ctx.fillRect(0, 0, w, h);
      const sc = Math.min(w / shot.width, h / shot.height);
      const dw = shot.width * sc;
      const dh = shot.height * sc;
      ctx.drawImage(shot, (w - dw) / 2, (h - dh) / 2, dw, dh);
      return out;
    } catch (_) {
      return null;
    }
  }

  function ensureDock() {
    if (!document.body || document.getElementById('ddr1ExportDock')) return;

    const dock = document.createElement('div');
    dock.id = 'ddr1ExportDock';
    dock.style.cssText =
      'position:fixed;bottom:12px;left:12px;right:12px;z-index:2147483647;background:#121722;color:#fff;border:1px solid #c9a24d;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-family:Cairo,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.55);';
    dock.innerHTML = `
      <strong style="font-size:12px;color:#e5c173;">استوديو ddr1</strong>
      <select id="dockRatio" style="padding:6px 8px;border-radius:8px;background:#1b2333;color:#fff;border:1px solid #39445a;font-size:12px;">
        <option value="9:16">9:16 (1080×1920)</option>
        <option value="4:5">4:5 (1080×1350)</option>
        <option value="1:1">1:1 (1080×1080)</option>
      </select>
      <button id="dockEditBtn" type="button" style="padding:6px 10px;border-radius:8px;border:1px solid #c9a24d;background:transparent;color:#e5c173;font-weight:700;font-size:12px;cursor:pointer;">تعديل</button>
      <button id="dockExportBtn" type="button" style="margin-inline-start:auto;padding:7px 12px;border-radius:8px;border:0;background:#1f9d68;color:#fff;font-weight:700;font-size:12px;cursor:pointer;">تصدير فيديو HD</button>
      <span id="dockStatus" style="font-size:11px;color:#cbd5e1;"></span>
      <button id="dockHideBtn" type="button" title="إخفاء" style="background:none;border:0;color:#94a3b8;font-size:16px;cursor:pointer;">×</button>
    `;
    document.body.appendChild(dock);

    let custom = { title: '', meta: '', quote: '', photo: '' };
    const sync = () => {
      const p = pickSingleMartyr();
      if (!p) return;
      custom.title = p.title || p.name || custom.title;
      custom.meta = [p.date, p.place, p.unit].filter(Boolean).join(' • ') || custom.meta;
      custom.quote = p.quote || p.sourceText || custom.quote;
      custom.photo = p.photo || custom.photo;
    };
    sync();

    document.getElementById('dockHideBtn').onclick = () => dock.remove();

    document.getElementById('dockEditBtn').onclick = () => {
      sync();
      const title = prompt('اسم الشهيد:', custom.title || '');
      if (title === null) return;
      const meta = prompt('الذكرى / القاطع / التشكيل:', custom.meta || '');
      if (meta === null) return;
      const quote = prompt('عبارة الرثاء:', custom.quote || '');
      if (quote === null) return;
      custom = { ...custom, title: title.trim(), meta: meta.trim(), quote: quote.trim() };
      try { sessionStorage.setItem('DDR1_PENDING_DATA', JSON.stringify(custom)); } catch (_) {}
      document.getElementById('dockStatus').textContent = 'تم حفظ التعديل';
    };

    document.getElementById('dockExportBtn').onclick = async () => {
      sync();
      const status = document.getElementById('dockStatus');
      const btn = document.getElementById('dockExportBtn');
      const { w, h } = dims(document.getElementById('dockRatio').value);

      const mimeCandidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const mimeType = mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
      if (!mimeType) { status.textContent = 'غير مدعوم'; return; }

      btn.disabled = true;
      status.textContent = '0%';

      const realShot = await tryCaptureRealTemplate(w, h);
      const photoImg = realShot ? null : await loadImg(custom.photo);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      const stream = canvas.captureStream(30);
      const chunks = [];
      const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 9000000 });
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise((r) => { rec.onstop = () => r(new Blob(chunks, { type: mimeType })); });

      rec.start();
      const t0 = performance.now();
      const dur = 6000;

      const draw = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const zoom = 1 + t * 0.05;

        if (realShot) {
          ctx.fillStyle = '#0b1d1c';
          ctx.fillRect(0, 0, w, h);
          const dw = w * zoom;
          const dh = h * zoom;
          ctx.drawImage(realShot, (w - dw) / 2, (h - dh) / 2, dw, dh);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#0b1d1c');
          g.addColorStop(1, '#122926');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#c9a24d';
          ctx.lineWidth = 10;
          ctx.strokeRect(36, 36, w - 72, h - 72);

          const bw = w - 220, bh = Math.round(h * 0.44), bx = 110, by = 140;
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 36);
          else ctx.rect(bx, by, bw, bh);
          ctx.clip();
          if (photoImg) {
            const iw = photoImg.width * zoom, ih = photoImg.height * zoom;
            const sc = Math.max(bw / iw, bh / ih);
            ctx.drawImage(photoImg, bx + (bw - iw * sc) / 2, by + (bh - ih * sc) / 2, iw * sc, ih * sc);
          }
          ctx.restore();

          ctx.direction = 'rtl';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#e5c173';
          ctx.font = '700 54px Cairo, sans-serif';
          ctx.fillText(custom.title || 'الشهيد البطل', w / 2, by + bh + 100);

          ctx.fillStyle = '#d6dce8';
          ctx.font = '600 34px Cairo, sans-serif';
          ctx.fillText(custom.meta || '', w / 2, by + bh + 165);

          ctx.fillStyle = '#fff';
          ctx.font = '400 38px Cairo, sans-serif';
          wrapLines(ctx, custom.quote || '', w - 160, 4).forEach((ln, i) => {
            ctx.fillText(ln, w / 2, by + bh + 250 + i * 56);
          });
        }

        status.textContent = Math.round(t * 100) + '%';
        if (t < 1) requestAnimationFrame(draw);
        else rec.stop();
      };

      requestAnimationFrame(draw);
      const blob = await done;
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const name = 'ddr1-' + Date.now() + '.' + ext;

      if (typeof window.saveFileUnified === 'function') {
        await window.saveFileUnified(name, blob, mimeType);
      } else {
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 1500);
      }
      status.textContent = realShot ? 'تم (قالب)' : 'تم (مفرد)';
      btn.disabled = false;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (sessionStorage.getItem('DDR1_PENDING_DATA') || /ddr1/i.test(location.href)) ensureDock();
    });
  } else if (sessionStorage.getItem('DDR1_PENDING_DATA') || /ddr1/i.test(location.href)) {
    ensureDock();
  }

  const origOpen = window.openDDR1Template;
  window.openDDR1Template = function (payload) {
    ensureDock();
    if (typeof origOpen === 'function') return origOpen(payload);
  };
})();
