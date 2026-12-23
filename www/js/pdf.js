'use strict';
(function () {
  var A = window.A;
  A.docCss = '.dp{box-sizing:border-box;background:#fff;color:#111;font-family:Arial,Helvetica,sans-serif;position:relative;overflow:hidden}.dp *{box-sizing:border-box}.dp table{border-collapse:collapse;width:100%}.dp td,.dp th{border:1px solid #999;padding:5px 7px;font-size:12px;text-align:start}.dp th{background:#eee}.dp .hd{display:flex;align-items:center;gap:14px;border-bottom:3px solid #4b3fc4;padding-bottom:10px;margin-bottom:12px}.dp .hd b{font-size:22px;color:#2b2380}.dp .hd small{display:block;font-size:11px;color:#444}.dp h2{margin:6px 0;font-size:18px}.dp .ft{position:absolute;left:30px;right:30px;bottom:14px;font-size:10px;color:#666;display:flex;justify-content:space-between;border-top:1px solid #ccc;padding-top:5px}.dp .r{text-align:end}.dp .c{text-align:center}';
  function xml(html, w, h) {
    var d = document.createElement('div'); d.innerHTML = html;
    var s = new XMLSerializer().serializeToString(d).replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
    var dir = document.documentElement.dir || 'ltr';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" dir="' + (A.docDir || dir) + '" style="width:' + w + 'px;height:' + h + 'px"><style>' + A.docCss + '</style>' + s + '</div></foreignObject></svg>';
  }
  A.toCanvas = function (html, w, h, sc) {
    sc = sc || 2;
    return new Promise(function (ok, no) {
      var im = new Image(); im.onload = function () {
        try { var c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(sc, sc); x.drawImage(im, 0, 0, w, h); ok(c); } catch (e) { no(e); }
      };
      im.onerror = function () { no(new Error('render failed')); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(html, w, h));
    });
  };
  function blobOf(c, type, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, type, q); }); }
  A.pngBlob = function (html, w, h, sc) { return A.toCanvas(html, w, h, sc || 3).then(function (c) { return blobOf(c, 'image/png'); }); };
  function enc(s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; }
  function d2u8(d) { var b = atob(d.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  A.pdfBlob = function (canvases, land) {
    var PW = land ? 841.89 : 595.28, PH = land ? 595.28 : 841.89, parts = [], off = 0, xr = [];
    function w(x) { var u = typeof x === 'string' ? enc(x) : x; parts.push(u); off += u.length; }
    function obj(n, body) { xr[n] = off; w(n + ' 0 obj\n' + body + '\nendobj\n'); }
    w('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); var N = canvases.length, kids = [], i;
    for (i = 0; i < N; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[' + kids.join(' ') + ']/Count ' + N + '>>');
    for (i = 0; i < N; i++) {
      var c = canvases[i], img = d2u8(c.toDataURL('image/jpeg', 0.9)), pg = 3 + i * 3, ct = pg + 1, im = pg + 2, cs = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /I Do Q';
      obj(pg, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + PW + ' ' + PH + ']/Resources<</XObject<</I ' + im + ' 0 R>>>>/Contents ' + ct + ' 0 R>>');
      obj(ct, '<</Length ' + cs.length + '>>\nstream\n' + cs + '\nendstream');
      xr[im] = off; w(im + ' 0 obj\n<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + img.length + '>>\nstream\n'); w(img); w('\nendstream\nendobj\n');
    }
    var tot = 3 + N * 3, xo = off, s = 'xref\n0 ' + tot + '\n0000000000 65535 f \n';
    for (i = 1; i < tot; i++) s += String(xr[i]).padStart(10, '0') + ' 00000 n \n';
    w(s + 'trailer\n<</Size ' + tot + '/Root 1 0 R>>\nstartxref\n' + xo + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  };
  A.pageStyle = function (land) { return 'width:' + (land ? 1123 : 794) + 'px;height:' + (land ? 794 : 1123) + 'px'; };
  A.pdfOf = function (pages, land) {
    var W = land ? 1123 : 794, H = land ? 794 : 1123;
    return pages.reduce(function (p, h) { return p.then(function (arr) { return A.toCanvas(h, W, H, 2).then(function (c) { arr.push(c); return arr; }); }); }, Promise.resolve([])).then(function (cs) { return A.pdfBlob(cs, land); });
  };
  A.clean = function (s) { return String(s).replace(/[^A-Za-z0-9 ._-]/g, '').trim().replace(/\s+/g, ' ') || 'document'; };
  /* preview + actions */
  A.docOut = function (name, pages, land) {
    A.doc = { name: A.clean(name), pages: pages, land: !!land };
    var W = land ? 1123 : 794, H = land ? 794 : 1123, avail = Math.min(window.innerWidth, 560) - 32, sc = avail / W;
    var h = '<style>' + A.docCss + '</style><div class="row" style="margin-bottom:8px"><b style="flex:1">' + A.esc(A.doc.name) + ' · ' + pages.length + ' ' + A.t('page(s)') + '</b><button class="ib" data-a="ovx">' + A.ic('x') + '</button></div>' +
      '<div class="cw" style="margin-bottom:10px"><button class="btn sm" data-a="dpdf">' + A.ic('share', 16) + ' ' + A.t('Share PDF') + '</button><button class="btn s sm" data-a="dsave">' + A.ic('down', 16) + ' ' + A.t('Save PDF') + '</button><button class="btn s sm" data-a="dprint">' + A.ic('print', 16) + ' ' + A.t('Print') + '</button><button class="btn s sm" data-a="dimg">' + A.ic('img', 16) + ' ' + A.t('Image') + '</button></div><div id="dbusy" class="mu" style="display:none;margin-bottom:8px">' + A.t('Please wait...') + '</div>' +
      pages.map(function (p) { return '<div style="width:' + (W * sc) + 'px;height:' + (H * sc) + 'px;margin:0 auto 12px;box-shadow:0 2px 14px rgba(0,0,0,.25);overflow:hidden;direction:ltr"><div style="width:' + W + 'px;height:' + H + 'px;transform:scale(' + sc + ');transform-origin:0 0">' + p + '</div></div>'; }).join('');
    A.sheet(h, true);
  };
  function busy(on) { var e = A.$('#dbusy'); if (e) e.style.display = on ? 'block' : 'none'; }
  function mk() { busy(1); return A.pdfOf(A.doc.pages, A.doc.land).then(function (b) { busy(0); return b; }, function (e) { busy(0); throw e; }); }
  A.act.dpdf = function () { var n = A.doc.name + '.pdf'; return mk().then(function (b) { return A.shareFile(b, n, 'application/pdf'); }); };
  A.act.dsave = function () { var n = A.doc.name + '.pdf'; return mk().then(function (b) { return A.saveFile(b, n, 'application/pdf'); }).then(function () { A.toast(A.t('Saved to Downloads')); }); };
  A.act.dprint = function () { var r = A.$('#printRoot'); r.innerHTML = '<style>' + A.docCss + '</style>' + A.doc.pages.map(function (p) { return '<div class="pg">' + p + '</div>'; }).join(''); A.bridge.print(A.doc.land); };
  A.act.dimg = function () {
    var W = A.doc.land ? 1123 : 794, H = A.doc.land ? 794 : 1123, n = A.doc.name; busy(1);
    return A.pngBlob(A.doc.pages[0], W, H, 2).then(function (b) { busy(0); return A.shareFile(b, n + '.png', 'image/png'); }, function (e) { busy(0); throw e; });
  };
})();
