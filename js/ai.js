/* js/ai.js — وحدة الذكاء الاصطناعي لمنظومة المهندس */
(function () {
  if (window.__aiModule) return;
  window.__aiModule = true;

  window.DEFAULT_AI_URL = 'https://delicate-fire-cb4a.husseiniraqy20.workers.dev';

  // تنظيف واستخراج JSON من رد الذكاء الاصطناعي
  window.parseCardJSON = function (raw) {
    if (!raw || typeof raw !== 'string') return null;
    const cleaned = raw.replace(/```json|```/gi, '').trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      const obj = JSON.parse(match[0]);
      if (obj && (obj.name || obj.date || obj.place || obj.unit || obj.quote)) {
        return obj;
      }
    } catch (e) {}
    return null;
  };

  // تحسين دالة تنفيذ الذكاء الاصطناعي وحفظ آخر نتيجة
  window.x9Ai = async function () {
    const u = (window.DB && DB.cfg && DB.cfg.aiUrl) || window.DEFAULT_AI_URL;
    const tEl = document.getElementById('qx');
    const mEl = document.getElementById('qm');
    const oEl = document.getElementById('qo');
    const bEl = document.getElementById('qb');
    const text = (tEl ? tEl.value : '').trim();
    const mode = mEl ? mEl.value : 'news';

    if (!text) return typeof toast === 'function' ? toast('اكتب النص') : null;
    if (bEl) bEl.disabled = true;
    if (oEl) oEl.textContent = 'جارٍ المعالجة...';

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (window.fbAuth && fbAuth.currentUser) {
        const tk = await fbAuth.currentUser.getIdToken();
        headers.Authorization = 'Bearer ' + tk;
      }
      const r = await fetch(u, {
        method: 'POST',
        headers,
        body: JSON.stringify({ mode, text }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.status);
      const out = j.text || j.result || j.output || '';
      if (window.X) X.ai = out;
      if (oEl) oEl.textContent = out;
      try {
        localStorage.setItem('mx_last_ai', JSON.stringify({ mode, out, ts: Date.now() }));
      } catch (e) {}
    } catch (e) {
      if (oEl) oEl.textContent = 'تعذّر التنفيذ: ' + (e.message || e);
    } finally {
      if (bEl) bEl.disabled = false;
    }
  };

  // تحسين دالة تعبئة بطاقة الشهيد
  window.x9Cd = function () {
    const raw = (window.X && X.ai) || '';
    const data = window.parseCardJSON(raw);
    if (!data) {
      return typeof toast === 'function'
        ? toast('اختر مهمة «بطاقة شهيد من نص خام» أولاً ونفّذها')
        : null;
    }
    try {
      localStorage.setItem('x9card', JSON.stringify(data));
      if (typeof view !== 'undefined') {
        view = 'card';
        if (typeof render === 'function') render();
      }
    } catch (e) {
      if (typeof toast === 'function') toast('تعذّر نقل البيانات إلى البطاقة');
    }
  };
})();
