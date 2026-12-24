'use strict';
(function () {
  var A = window.A = { ver: '1.0.0', cfg: {}, D: {}, UR: {}, route: { v: 'dash', p: {} }, hist: [], sel: {} };
  var STORES = ['students', 'classes', 'fees', 'attendance', 'holidays', 'exams', 'sheets', 'staff', 'salaries', 'expenses', 'preadm'];
  A.STORES = STORES;
  A.$ = function (s, r) { return (r || document).querySelector(s); };
  A.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  A.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  A.p2 = function (n) { return String(n).padStart(2, '0'); };
  A.ymd = function (d) { return d.getFullYear() + '-' + A.p2(d.getMonth() + 1) + '-' + A.p2(d.getDate()); };
  A.today = function () { return A.ymd(new Date()); };
  A.month = function (d) { return (d || A.today()).slice(0, 7); };
  var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  A.MS = MS; A.ML = ML;
  A.t = function (k) { return (A.cfg.lang === 'ur' && A.UR[k]) || k; };
  A.fd = function (iso) { if (!iso) return ''; var p = String(iso).slice(0, 10).split('-'); if (p.length < 3) return iso; return parseInt(p[2], 10) + ' ' + A.t(MS[parseInt(p[1], 10) - 1]) + ' ' + p[0]; };
  A.mname = function (ym) { var p = ym.split('-'); return A.t(ML[parseInt(p[1], 10) - 1]) + ' ' + p[0]; };
  A.addMonth = function (ym, n) { var p = ym.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + A.p2(d.getMonth() + 1); };
  A.num = function (v) { var n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; };
  A.money = function (n) { return A.t('Rs') + ' ' + Math.round(n || 0).toLocaleString('en-US'); };
  A.ini = function (s) { s = String(s || '?').trim().split(/\s+/); return ((s[0] || '?')[0] + (s[1] ? s[1][0] : '')).toUpperCase(); };
  A.sortBy = function (arr, f) { return arr.slice().sort(function (a, b) { var x = f(a), y = f(b); return x < y ? -1 : x > y ? 1 : 0; }); };
  A.pct = function (a, b) { return b ? Math.round(a * 1000 / b) / 10 : 0; };

  /* ---------- database ---------- */
  var db = A.db = {
    h: null,
    open: function () {
      return new Promise(function (ok, no) {
        var r = indexedDB.open('merit_academy', 1);
        r.onupgradeneeded = function () { var d = r.result; STORES.concat(['kv']).forEach(function (n) { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: n === 'kv' ? 'k' : 'id' }); }); };
        r.onsuccess = function () { db.h = r.result; ok(); };
        r.onerror = function () { no(r.error); };
      });
    },
    st: function (s, m) { return db.h.transaction(s, m || 'readonly').objectStore(s); },
    rq: function (r) { return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); },
    all: function (s) { return db.rq(db.st(s).getAll()); },
    put: function (s, o) { return db.rq(db.st(s, 'readwrite').put(o)); },
    del: function (s, id) { return db.rq(db.st(s, 'readwrite').delete(id)); },
    clear: function (s) { return db.rq(db.st(s, 'readwrite').clear()); },
    putMany: function (s, arr) {
      return new Promise(function (ok, no) {
        var tx = db.h.transaction(s, 'readwrite'), o = tx.objectStore(s);
        arr.forEach(function (x) { o.put(x); });
        tx.oncomplete = ok; tx.onerror = function () { no(tx.error); };
      });
    }
  };
  A.save = function (s, o) {
    if (!o.id) o.id = A.uid();
    var a = A.D[s], i = a.findIndex(function (x) { return x.id === o.id; });
    if (i < 0) a.push(o); else a[i] = o;
    return db.put(s, o).then(function () { return o; });
  };
  A.saveMany = function (s, arr) {
    var a = A.D[s], m = {}; a.forEach(function (x, i) { m[x.id] = i; });
    arr.forEach(function (o) { if (!o.id) o.id = A.uid(); if (m[o.id] != null) a[m[o.id]] = o; else { m[o.id] = a.length; a.push(o); } });
    return db.putMany(s, arr);
  };
  A.remove = function (s, id) { A.D[s] = A.D[s].filter(function (x) { return x.id !== id; }); return db.del(s, id); };
  A.get = function (s, id) { return A.D[s].find(function (x) { return x.id === id; }); };
  A.kvSet = function (k, v) { return db.put('kv', { k: k, v: v }); };

  /* ---------- settings ---------- */
  A.defCfg = function () {
    var y = new Date().getFullYear(), m = new Date().getMonth();
    var s = m >= 3 ? y + '-' + String(y + 1).slice(2) : (y - 1) + '-' + String(y).slice(2);
    return {
      name: 'MERIT SCIENCE ACADEMY LAYYAH', short: 'Merit Science Academy', city: 'Layyah', address: 'Layyah, Punjab', phone: '', phone2: '', email: '', map: '',
      session: s, principal: '', desig: 'Principal', sign: '', stamp: '', logo: 'm', logos: [], pphone: '', docStyle: 1, docFont: '', accent: '#6c5ce7', theme: 'light', lang: 'en',
      pin: '', ppin: '', passPct: 40, subjPct: 33, autoHol: true, bkDays: 7, lastBk: 0,
      grades: [{ m: 80, g: 'A+' }, { m: 70, g: 'A' }, { m: 60, g: 'B' }, { m: 50, g: 'C' }, { m: 40, g: 'D' }, { m: 0, g: 'F' }],
      feeItems: [{ n: 'Monthly fee', a: 0 }, { n: 'Monthly test fee', a: 300 }, { n: 'Send-up fee', a: 1500 }, { n: 'Board form fee', a: 3000 }, { n: 'Admission fee', a: 0 }],
      board: 'BISE DG Khan', cardDesign: 1, rno: 0
    };
  };
  A.saveCfg = function () { return A.kvSet('cfg', A.cfg); };
  A.grade = function (p) { var g = A.cfg.grades.slice().sort(function (a, b) { return b.m - a.m; }); for (var i = 0; i < g.length; i++) if (p >= g[i].m) return g[i].g; return 'F'; };

  A.load = function () {
    return db.open().then(function () {
      return Promise.all(STORES.map(function (s) { return db.all(s).then(function (r) { A.D[s] = r; }); }).concat([db.rq(db.st('kv').get('cfg')).then(function (r) { A.cfg = Object.assign(A.defCfg(), r ? r.v : {}); if (A.cfg.logo === '1' && !A.cfg.lgm) { A.cfg.logo = 'm'; A.cfg.lgm = 1; } })]));
    }).then(function () {
      if (!A.D.classes.length) {
        return A.saveMany('classes', [{ id: 'c9', name: '9th', fee: 4500, next: 'c10' }, { id: 'c10', name: '10th', fee: 4500, next: '' }]);
      }
    });
  };

  /* ---------- toast / errors ---------- */
  var tt;
  A.toast = function (m) { var e = A.$('#toast'); if (!e) return; e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('on'); }, 2400); };
  window.addEventListener('error', function (e) { try { console.log('ERR', e.message); A.toast('Error: ' + (e.message || '')); } catch (x) { } });
  window.addEventListener('unhandledrejection', function (e) { try { console.log('REJ', e.reason); A.toast('Error: ' + ((e.reason && e.reason.message) || e.reason || '')); } catch (x) { } });

  /* ---------- android bridge ---------- */
  var B = window.AndroidBridge;
  A.isApp = !!B;
  A.bridge = {
    print: function (land) { if (B) B.print(!!land); else window.print(); },
    text: function (s) { if (B) B.shareText(s); else if (navigator.share) navigator.share({ text: s }).catch(function () { }); else A.toast('Copy not supported'); },
    bar: function (c, dark) { if (B && B.setBar) try { B.setBar(c, !!dark); } catch (e) { } }
  };
  A.b64 = function (blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); };
  A.shareFile = function (blob, name, mime) {
    if (B) return A.b64(blob).then(function (b) { B.shareFile(name, mime, b); });
    var f; try { f = new File([blob], name, { type: mime }); } catch (e) { }
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: name }).catch(function () { });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
    return Promise.resolve();
  };
  A.saveFile = function (blob, name, mime) {
    if (B) return A.b64(blob).then(function (b) { B.saveFile(name, mime, b); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
    return Promise.resolve();
  };

  /* ---------- theme ---------- */
  A.applyTheme = function () {
    var th = A.cfg.theme, dark = th === 'dark' || (th === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.style.setProperty('--ac', A.cfg.accent);
    document.documentElement.dir = A.cfg.lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = A.cfg.lang === 'ur' ? 'ur' : 'en';
    A.dark = dark; A.bridge.bar(dark ? '#0b0a1f' : '#f6eefe', dark);
  };

  /* ---------- icons ---------- */
  var IC = {
    menu: 'M4 6h16M4 12h16M4 18h10', back: 'M15 6l-6 6 6 6', home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    users: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1.5a4 4 0 0 0-3-3.9M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
    wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2M16.5 14.5h.01',
    file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 14l2 2 4-4', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    bell: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21a2 2 0 0 0 4 0', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5L20 7', x: 'M6 6l12 12M18 6L6 18',
    cal: 'M8 3v4M16 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M9 15l2 2 4-4',
    cap: 'M3 9l9-5 9 5-9 5zM7 11.5V16c0 1 2.2 3 5 3s5-2 5-3v-4.5', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
    sheet: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16', star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
    brief: 'M3 8h18v11H3zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18', trend: 'M3 17l6-6 4 4 8-8M15 7h6v6', cash: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
    pie: 'M21 12A9 9 0 1 1 12 3v9zM15 3.5A9 9 0 0 1 20.5 9H15z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
    act: 'M3 12h4l3-8 4 16 3-8h4', set: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4', print: 'M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z',
    share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
    edit: 'M4 20h4L19 9l-4-4L4 16z', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', down: 'M12 3v12M7 10l5 5 5-5M5 21h14', up: 'M12 16V4M7 9l5-5 5 5M5 20h14',
    cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7', img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    chev: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', card: 'M3 6h18v12H3zM7 11h4M7 14h3M15 10h3v4h-3z', restore: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
    useradd: 'M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 8h5M19.5 5.5v5', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'
  };
  A.ICONS = IC;
  A.ic = function (n, s) { return '<svg class="i" viewBox="0 0 24 24"' + (s ? ' style="width:' + s + 'px;height:' + s + 'px"' : '') + '><path d="' + (IC[n] || IC.file) + '"/></svg>'; };

  /* ---------- logos ---------- */
  var LG = {
    '1': function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120"><defs><linearGradient id="gl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a79dff"/><stop offset="1" stop-color="#5b49e0"/></linearGradient></defs><circle cx="60" cy="60" r="57" fill="url(#gl1)"/><circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/><g fill="none" stroke="#fff" stroke-width="3.6"><ellipse cx="60" cy="60" rx="36" ry="14"/><ellipse cx="60" cy="60" rx="36" ry="14" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="36" ry="14" transform="rotate(120 60 60)"/></g><circle cx="60" cy="60" r="5.5" fill="#fff"/></svg>'; },
    '2': function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120"><defs><linearGradient id="gl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><polygon points="60,4 110,32 110,88 60,116 10,88 10,32" fill="url(#gl2)"/><polygon points="60,13 102,37 102,83 60,107 18,83 18,37" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/><text x="60" y="76" text-anchor="middle" font-family="Arial,sans-serif" font-size="56" font-weight="800" fill="#fff">M</text><path d="M32 92 Q60 108 88 92" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><circle cx="88" cy="92" r="3.5" fill="#fff"/></svg>'; },
    '3': function (s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120"><defs><linearGradient id="gl3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#e2521d"/></linearGradient></defs><path d="M60 6 L108 22 V62 C108 90 86 108 60 116 C34 108 12 90 12 62 V22 Z" fill="url(#gl3)"/><path d="M60 14 L100 27 V62 C100 85 82 100 60 107 C38 100 20 85 20 62 V27 Z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/><polygon points="60,32 66.17,49.51 84.73,49.97 69.99,61.24 75.28,79.03 60,68.5 44.72,79.03 50.01,61.24 35.27,49.97 53.83,49.51" fill="#fff"/><path d="M36 92 Q60 82 84 92 V99 Q60 89 36 99Z" fill="#fff" fill-opacity=".92"/></svg>'; }
  };

  function badge(a, b, g, emb) { // navy/gold style badge with ring text; '@@' is replaced with a unique suffix
    return function (s) {
      return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 136"><defs><linearGradient id="gb@@" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient><linearGradient id="gg@@" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="' + g + '"/><stop offset="1" stop-color="#b8860b"/></linearGradient><path id="ta@@" d="M 21 58 A 39 39 0 0 1 99 58"/><path id="tb@@" d="M 14 58 A 46 46 0 0 0 106 58"/></defs>' +
        '<circle cx="60" cy="58" r="56" fill="url(#gg@@)"/><circle cx="60" cy="58" r="53" fill="url(#gb@@)"/><circle cx="60" cy="58" r="33" fill="#fff"/><circle cx="60" cy="58" r="33" fill="none" stroke="url(#gg@@)" stroke-width="2.2"/>' +
        '<text font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="13" fill="#fff" letter-spacing="2.2"><textPath href="#ta@@" startOffset="50%" text-anchor="middle">MERIT</textPath></text>' +
        '<text font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="9.4" fill="#fff" letter-spacing="1.1"><textPath href="#tb@@" startOffset="50%" text-anchor="middle">SCIENCE ACADEMY</textPath></text>' +
        '<polygon points="60,27 62,32 67.5,32.3 63.2,35.7 64.7,41 60,38 55.3,41 56.8,35.7 52.5,32.3 58,32" fill="url(#gg@@)"/>' + emb(a, b, g) +
        '<path d="M10 112 L26 108 L26 126 L10 128 L16 120Z M110 112 L94 108 L94 126 L110 128 L104 120Z" fill="' + b + '"/><path d="M22 106 Q60 119 98 106 L98 123 Q60 136 22 123Z" fill="url(#gg@@)"/><path d="M25 108.5 Q60 120.5 95 108.5 L95 120.5 Q60 132.5 25 120.5Z" fill="' + a + '"/>' +
        '<text x="60" y="123" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="9.5" fill="#fff" letter-spacing="2">LAYYAH</text></svg>';
    };
  }
  function laurel(c) { var l = ''; for (var i = 0; i < 6; i++) { var y = 48 + i * 4.6; l += '<ellipse cx="' + (35.5 - i * .5) + '" cy="' + y + '" rx="3.6" ry="1.5" transform="rotate(-38 ' + (35.5 - i * .5) + ' ' + y + ')" fill="' + c + '"/><ellipse cx="' + (84.5 + i * .5) + '" cy="' + y + '" rx="3.6" ry="1.5" transform="rotate(38 ' + (84.5 + i * .5) + ' ' + y + ')" fill="' + c + '"/>'; } return l; }
  var EMB = {
    b1: function (a, b, g) { return laurel('#1e7a3c') + '<path d="M60 44 L76 49 L60 54 L44 49Z" fill="' + a + '"/><path d="M50 51 V56 Q60 60 70 56 V51 L60 54Z" fill="' + b + '"/><path d="M45 62 Q53 59 60 63 Q67 59 75 62 V74 Q67 71 60 75 Q53 71 45 74Z" fill="' + a + '"/><path d="M60 63 V75" stroke="#fff" stroke-width="1.2"/><path d="M47 64 Q53 62 58 65 M62 65 Q67 62 73 64" stroke="url(#gg@@)" stroke-width="1.4" fill="none"/>'; },
    b2: function (a, b, g) { return laurel('#1e7a3c') + '<g fill="none" stroke="' + a + '" stroke-width="2.4"><ellipse cx="60" cy="58" rx="19" ry="7.5"/><ellipse cx="60" cy="58" rx="19" ry="7.5" transform="rotate(60 60 58)"/><ellipse cx="60" cy="58" rx="19" ry="7.5" transform="rotate(120 60 58)"/></g><circle cx="60" cy="58" r="3.6" fill="' + g + '"/>'; },
    b3: function (a, b, g) { return '<path d="M44 50 Q52 44 60 50 Q68 44 76 50 V72 Q68 66 60 72 Q52 66 44 72Z" fill="' + a + '"/><path d="M60 50 V72" stroke="#fff" stroke-width="1.5"/><path d="M60 40 L63 47 H57Z" fill="' + g + '"/><circle cx="60" cy="38" r="3" fill="' + g + '"/><path d="M48 55 H57 M48 60 H57 M63 55 H72 M63 60 H72" stroke="#fff" stroke-width="1.3"/>'; }
  };
  LG.b1 = badge('#0b2a6b', '#12388f', '#e0a800', EMB.b1);
  LG.b2 = badge('#6a0f2a', '#8e1740', '#e0a800', EMB.b2);
  LG.b3 = badge('#0b5d4b', '#0f7a62', '#e0a800', EMB.b3);
  LG.m = function (s) { return '<img src="' + (A.LOGO_M || '') + '" width="' + s + '" height="' + s + '" style="width:' + s + 'px;height:' + s + 'px;object-fit:contain">'; };
  var lgn = 0;
  A.logoSvg = function (id, s) { if (id === 'm') return LG.m(s); var n = 'g' + (++lgn); return (LG[id] || LG['m'])(s).replace(/gl(\d)/g, function (m, d) { return 'gl' + d + n; }).replace(/@@/g, n); };
  A.logo = function (s) {
    var id = A.cfg.logo, c = (A.cfg.logos || []).find(function (x) { return x.id === id; });
    if (c) return '<img src="' + c.data + '" width="' + s + '" height="' + s + '" style="width:' + s + 'px;height:' + s + 'px;object-fit:cover;border-radius:50%">';
    return A.logoSvg(id, s);
  };
  A.logoOpts = function () { return ['m', 'b1', 'b2', 'b3', '1', '2', '3'].concat((A.cfg.logos || []).map(function (x) { return x.id; })); };
  A.atom = function (col, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/><path d="M12 12h.01" stroke-width="3.6"/></svg>'; };
  A.footer = function () { return '© ' + new Date().getFullYear() + ' HASSAN AULAKH | ' + A.t('All Rights Reserved'); };

  /* ---------- helpers on data ---------- */
  A.cls = function (id) { return A.D.classes.find(function (c) { return c.id === id; }); };
  A.clsName = function (id) { var c = A.cls(id); return c ? c.name : '-'; };
  A.stu = function (id) { return A.get('students', id); };
  A.actives = function (cid) {
    var l = A.D.students.filter(function (s) { return s.status !== 'left' && (!cid || s.cls === cid); });
    return l.sort(function (a, b) { return (A.clsName(a.cls) + A.p2(0)).localeCompare(A.clsName(b.cls)) || (A.num(a.roll) - A.num(b.roll)) || a.name.localeCompare(b.name); });
  };
  A.nextRoll = function (cid) { var m = 0; A.D.students.forEach(function (s) { if (s.cls === cid) m = Math.max(m, A.num(s.roll)); }); return m ? m + 1 : 1; };
  A.feeId = function (sid, ym) { return sid + '_' + ym; };
  A.feeOf = function (sid, ym) { return A.get('fees', A.feeId(sid, ym)); };
  A.paidOf = function (f) { return (f.pays || []).reduce(function (a, p) { return a + A.num(p.a); }, 0); };
  A.feeTotal = function (f) { var it = (f.items || []).reduce(function (a, i) { return a + A.num(i.a); }, 0); return Math.max(0, it - A.num(f.disc) + A.num(f.fine)); };
  A.balOf = function (f) { return Math.max(0, A.feeTotal(f) - A.paidOf(f)); };
  A.rno = function () { A.cfg.rno = (A.cfg.rno || 0) + 1; A.saveCfg(); return 'R-' + new Date().getFullYear() + '-' + String(A.cfg.rno).padStart(4, '0'); };
  A.words = function (n) {
    n = Math.round(n); if (!n) return 'Zero';
    var o = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'], t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function u(x) { return x < 20 ? o[x] : t[Math.floor(x / 10)] + (x % 10 ? ' ' + o[x % 10] : ''); }
    function h(x) { return (x >= 100 ? o[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? u(x % 100) : ''); }
    var r = '', l = Math.floor(n / 100000); n %= 100000; var th = Math.floor(n / 1000); n %= 1000;
    if (l) r += h(l) + ' Lakh '; if (th) r += h(th) + ' Thousand '; if (n) r += h(n);
    return r.trim();
  };
})();
