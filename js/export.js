/* js/export.js — توحيد حفظ الملفات والتصدير لمنظومة المهندس */
(function () {
  if (window.__exportModule) return;
  window.__exportModule = true;

  function base64FromDataUrl(dataUrl) {
    const parts = String(dataUrl || '').split(',');
    return parts.length > 1 ? parts[1] : '';
  }

  window.saveFileUnified = async function (filename, contentOrDataUrl, mimeType = 'application/octet-stream') {
    const name = filename || ('muhandis-' + Date.now());
    const cap = window.Capacitor;
    const isNative = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Filesystem);

    if (isNative) {
      try {
        const fs = cap.Plugins.Filesystem;
        let data = '';
        if (typeof contentOrDataUrl === 'string' && contentOrDataUrl.startsWith('data:')) {
          data = base64FromDataUrl(contentOrDataUrl);
        } else if (contentOrDataUrl instanceof Blob) {
          data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(base64FromDataUrl(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(contentOrDataUrl);
          });
        } else {
          const blob = new Blob([contentOrDataUrl], { type: mimeType });
          data = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(base64FromDataUrl(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }

        const dir = (fs.Directory && fs.Directory.Documents) || 'DOCUMENTS';
        await fs.writeFile({
          path: 'Muhandis/' + name,
          data,
          directory: dir,
          recursive: true,
        });
        if (typeof toast === 'function') toast('تم حفظ الملف في المستندات: ' + name);
        return true;
      } catch (e) {
        console.error('Capacitor saveFile error:', e);
      }
    }

    // مسار المتصفح / PWA الاحتياطي
    try {
      const href =
        typeof contentOrDataUrl === 'string' && contentOrDataUrl.startsWith('data:')
          ? contentOrDataUrl
          : URL.createObjectURL(
              contentOrDataUrl instanceof Blob
                ? contentOrDataUrl
                : new Blob([contentOrDataUrl], { type: mimeType })
            );
      const a = document.createElement('a');
      a.href = href;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (!String(contentOrDataUrl).startsWith('data:') && !(contentOrDataUrl instanceof Blob)) {
        setTimeout(() => URL.revokeObjectURL(href), 1500);
      }
      return true;
    } catch (e) {
      if (typeof toast === 'function') toast('تعذّر حفظ الملف');
      return false;
    }
  };
})();
