'use strict';
(function () {
  var A = window.A;
  /* embed only the fonts a page needs, as data: URIs (SVG-as-image cannot load external fonts) */
  var FC = {};
  function b64(buf) { var u = new Uint8Array(buf), s = '', i; for (i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function fontFace(fam) {
    if (FC[fam]) return FC[fam];
    var f = (A.FONTFILE || {})[fam];
    return FC[fam] = !f ? Promise.resolve('') : fetch('fonts/' + f + '.woff2').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
      return '@font-face{font-family:"' + fam + '";src:url(data:font/woff2;base64,' + b64(b) + ') format("woff2");font-weight:100 900;' + (fam === 'Noto Naskh Arabic' ? 'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F;' : '') + '}';
    }).catch(function () { return ''; });
  }
  A.fontCss = function (html) {
    var used = {}, m = html.match(/\bds(\d+)\b/), DS = A.DSTYLES || [];
    if (m && DS[+m[1] - 1]) { used[DS[+m[1] - 1].f] = 1; used[DS[+m[1] - 1].hf] = 1; }
    Object.keys(A.FONTFILE || {}).forEach(function (k) { if (html.indexOf(k) >= 0) used[k] = 1; });
    if (/[\u0600-\u06FF]/.test(html)) used['Noto Naskh Arabic'] = 1;
    return Promise.all(Object.keys(used).map(fontFace)).then(function (a) { return a.join(''); });
  };
  function xml(html, w, h, fc) {
    var d = document.createElement('div'); d.innerHTML = html;
    /* <img> inside an SVG image may be drawn before it decodes: use CSS backgrounds instead (always ready) */
    Array.prototype.forEach.call(d.querySelectorAll('img'), function (im) {
      var v = document.createElement('div'), st = im.getAttribute('style') || '', src = im.getAttribute('src') || '', of = /object-fit:\s*contain/.test(st) ? 'contain' : 'cover', wa = im.getAttribute('width'), ha = im.getAttribute('height');
      v.setAttribute('style', st.replace(/object-fit:[^;]*;?/, '') + ';background:url(' + src + ') center/' + of + ' no-repeat;display:inline-block;vertical-align:top;' + (wa && !/(^|;)\s*width:/.test(st) ? 'width:' + wa + 'px;' : '') + (ha && !/(^|;)\s*height:/.test(st) ? 'height:' + ha + 'px;' : ''));
      im.parentNode.replaceChild(v, im);
    });
    var s = new XMLSerializer().serializeToString(d).replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
    var dir = document.documentElement.dir || 'ltr';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" dir="' + (A.docDir || dir) + '" style="width:' + w + 'px;height:' + h + 'px"><style>' + (fc || '') + A.docCss + '</style>' + s + '</div></foreignObject></svg>';
  }
  A.toCanvas = function (html, w, h, sc) {
    sc = sc || 2;
    return A.fontCss(html).then(function (fc) {
      return new Promise(function (ok, no) {
        var im = new Image(); im.onload = function () {
          var go = function () { try { var c = document.createElement('canvas'); c.width = w * sc; c.height = h * sc; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(sc, sc); x.drawImage(im, 0, 0, w, h); ok(c); } catch (e) { no(e); } };
          (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () { setTimeout(go, 0); });
        };
        im.onerror = function () { no(new Error('render failed')); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml(html, w, h, fc));
      });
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
  /* preview + actions: style / font switching, full editing, share, save, print */
  function pagesNow() { return A.$$('#dpages .dp').map(function (el) { var c = el.cloneNode(true); c.removeAttribute('contenteditable'); return c.outerHTML; }); }
  function applyDoc() {
    var st = A.cfg.docStyle || 1, fo = A.cfg.docFont || '';
    A.$$('#dpages .dp').forEach(function (el) {
      el.className = el.className.replace(/\bds\d+\b/g, '').replace(/\s+/g, ' ').trim() + ' ds' + st;
      if (fo) el.style.setProperty('--df', "'" + fo + "'"); else el.style.removeProperty('--df');
      el.style.setProperty('--fz', A.doc.fz);
      if (A.doc.edit) el.setAttribute('contenteditable', 'true'); else el.removeAttribute('contenteditable');
    });
    A.$$('#dsrow .chip').forEach(function (c) { c.classList.toggle('on', +c.dataset.v === st); });
    A.$$('#dfrow .chip').forEach(function (c) { c.classList.toggle('on', c.dataset.v === fo); });
    var eb = A.$('#dedit'); if (eb) eb.classList.toggle('on', !!A.doc.edit);
  }
  A.docOut = function (name, pages, land) {
    A.doc = { name: A.clean(name), land: !!land, edit: false, fz: 1 };
    var W = land ? 1123 : 794, H = land ? 794 : 1123, avail = Math.min(window.innerWidth, 560) - 32, sc = avail / W;
    var row = 'display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;-webkit-overflow-scrolling:touch';
    var h = '<style>' + A.docCss + '</style><div class="row" style="margin-bottom:8px"><b style="flex:1;min-width:0" class="ell">' + A.esc(A.doc.name) + ' · ' + pages.length + ' ' + A.t('page(s)') + '</b><button class="ib" data-a="ovx">' + A.ic('x') + '</button></div>' +
      '<div class="cw" style="margin-bottom:8px"><button class="btn sm" data-a="dpdf">' + A.ic('share', 16) + ' ' + A.t('Share PDF') + '</button><button class="btn s sm" data-a="dsave">' + A.ic('down', 16) + ' ' + A.t('Save PDF') + '</button><button class="btn s sm" data-a="dprint">' + A.ic('print', 16) + ' ' + A.t('Print') + '</button><button class="btn s sm" data-a="dimg">' + A.ic('img', 16) + ' ' + A.t('Image') + '</button></div><div id="dbusy" class="mu" style="display:none;margin-bottom:8px">' + A.t('Please wait...') + '</div>' +
      '<div class="mu" style="font-size:11px;margin:0 2px 4px">' + A.t('Style') + '</div><div id="dsrow" style="' + row + '">' + A.DSTYLES.map(function (t, i) { return '<span class="chip" data-a="dstyle" data-v="' + (i + 1) + '">' + (i + 1) + '. ' + t.n + '</span>'; }).join('') + '</div>' +
      '<div class="mu" style="font-size:11px;margin:0 2px 4px">' + A.t('Font') + '</div><div id="dfrow" style="' + row + '"><span class="chip" data-a="dfont" data-v="">' + A.t('Auto') + '</span>' + A.DFONTS.map(function (f) { return '<span class="chip" data-a="dfont" data-v="' + f + '">' + f + '</span>'; }).join('') + '</div>' +
      '<div id="dtool" class="cw" style="margin:2px 0 12px"><button class="btn s sm" id="dedit" data-a="dedit">' + A.ic('edit', 16) + ' ' + A.t('Edit sheet') + '</button><button class="btn s sm" data-a="dzoom" data-v="-1">A−</button><button class="btn s sm" data-a="dzoom" data-v="1">A+</button><button class="btn s sm" data-a="dfmt" data-v="bold"><b>B</b></button><button class="btn s sm" data-a="dfmt" data-v="italic"><i>I</i></button><button class="btn s sm" data-a="dfmt" data-v="underline"><u>U</u></button></div>' +
      '<div class="mu" style="font-size:11px;margin:-6px 2px 10px" id="dhint">' + A.t('Tap "Edit sheet" then tap any text on the page to change it.') + '</div><div id="dpages">' +
      pages.map(function (p) { return '<div style="width:' + (W * sc) + 'px;height:' + (H * sc) + 'px;margin:0 auto 12px;box-shadow:0 2px 14px rgba(0,0,0,.25);overflow:hidden;direction:ltr"><div style="width:' + W + 'px;height:' + H + 'px;transform:scale(' + sc + ');transform-origin:0 0">' + p + '</div></div>'; }).join('') + '</div>';
    A.sheet(h, true);
    var tb = A.$('#dtool'); if (tb) tb.addEventListener('mousedown', function (e) { e.preventDefault(); });
    applyDoc();
  };
  A.act.dstyle = function (el) { A.cfg.docStyle = +el.dataset.v; A.saveCfg(); applyDoc(); };
  A.act.dfont = function (el) { A.cfg.docFont = el.dataset.v; A.saveCfg(); applyDoc(); };
  A.act.dedit = function () { A.doc.edit = !A.doc.edit; applyDoc(); A.toast(A.t(A.doc.edit ? 'Edit mode on' : 'Edit mode off')); };
  A.act.dzoom = function (el) { A.doc.fz = Math.max(0.7, Math.min(1.5, Math.round((A.doc.fz + 0.08 * (+el.dataset.v)) * 100) / 100)); applyDoc(); };
  A.act.dfmt = function (el) { try { document.execCommand(el.dataset.v); } catch (e) { } };
  function busy(on) { var e = A.$('#dbusy'); if (e) e.style.display = on ? 'block' : 'none'; }
  function mk() { busy(1); return A.pdfOf(pagesNow(), A.doc.land).then(function (b) { busy(0); return b; }, function (e) { busy(0); A.toast('Error: ' + (e && e.message)); throw e; }); }
  A.act.dpdf = function () { var n = A.doc.name + '.pdf'; return mk().then(function (b) { return A.shareFile(b, n, 'application/pdf'); }); };
  A.act.dsave = function () { var n = A.doc.name + '.pdf'; return mk().then(function (b) { return A.saveFile(b, n, 'application/pdf'); }).then(function () { A.toast(A.t('Saved to Downloads')); }); };
  A.act.dprint = function () { var r = A.$('#printRoot'); r.innerHTML = '<style>' + A.docCss + '</style>' + pagesNow().map(function (p) { return '<div class="pg">' + p + '</div>'; }).join(''); A.bridge.print(A.doc.land); };
  A.act.dimg = function () {
    var W = A.doc.land ? 1123 : 794, H = A.doc.land ? 794 : 1123, n = A.doc.name; busy(1);
    return A.pngBlob(pagesNow()[0], W, H, 2).then(function (b) { busy(0); return A.shareFile(b, n + '.png', 'image/png'); }, function (e) { busy(0); throw e; });
  };
})();
