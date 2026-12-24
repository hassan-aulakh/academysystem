'use strict';
(function () {
  var A = window.A; A.views = {}; A.act = {}; A.chg = {};
  var NAV = [['dash', 'home', 'Home'], ['students', 'users', 'Students'], ['fees', 'wallet', 'Fees'], ['att', 'cal', 'Attendance'], ['sheets', 'sheet', 'Sheets']];
  var MENU = [['dash', 'home', 'Dashboard'], ['students', 'users', 'Students'], ['fees', 'wallet', 'Fees'], ['att', 'cal', 'Attendance'], ['exams', 'cap', 'Results'], ['sheets', 'sheet', 'Sheets'], ['cards', 'card', 'ID Cards'], ['staff', 'brief', 'Staff & Salary'], ['profit', 'trend', 'Profit'], ['hol', 'star', 'Holidays'], ['left', 'out', 'Left Students'], ['pre', 'useradd', 'Pre-9th'], ['settings', 'set', 'Settings']];
  A.MENU = MENU;
  var cur = null;

  A.render = function () {
    var r = A.route, f = A.views[r.v]; if (!f) { r = A.route = { v: 'dash', p: {} }; f = A.views[r.v]; }
    var o; try { o = f(r.p || {}); } catch (e) { console.log('VIEWERR', r.v, e.stack || e); o = { t: 'Error', h: '<div class="g">Error: ' + A.esc(e.message) + '</div>' }; }
    cur = o;
    var top = '<button class="ib" data-a="' + (o.back ? 'back' : 'menu') + '">' + A.ic(o.back ? 'back' : 'menu') + '</button><h1>' + A.esc(A.t(o.t || '')) + '</h1>' + (o.a || '') +
      '<button class="ib" data-a="theme">' + A.ic(A.dark ? 'sun' : 'moon') + '</button>';
    A.$('#top').innerHTML = top;
    document.body.classList.toggle('noanim', !!r.keepScroll);
    var v = A.$('#view'); var sc = v.scrollTop; v.innerHTML = o.h + '<div class="mu" style="text-align:center;font-size:11px;margin:18px 0">' + A.footer() + '</div>';
    if (r.keepScroll) v.scrollTop = sc; else v.scrollTop = 0; r.keepScroll = 0;
    var nv = A.$('#nav'), top1 = r.v;
    nv.style.display = o.back ? 'none' : 'flex';
    nv.innerHTML = NAV.map(function (n) { return '<div class="ni' + (n[0] === top1 ? ' on' : '') + '" data-a="nav" data-v="' + n[0] + '">' + A.ic(n[1]) + '<span>' + A.t(n[2]) + '</span></div>'; }).join('');
    var fb = A.$('#fab');
    if (o.fab) { fb.style.display = 'flex'; fb.innerHTML = A.ic(o.fab.i || 'plus', 26); fb.dataset.a = o.fab.a; fb.dataset.id = o.fab.id || ''; } else fb.style.display = 'none';
    if (o.after) setTimeout(function () { try { o.after(); } catch (e) { console.log('AFTER', e.stack || e); } }, 0);
  };
  A.go = function (v, p, replace) {
    if (!replace && A.route) A.hist.push(A.route);
    if (A.hist.length > 40) A.hist.shift();
    A.route = { v: v, p: p || {} }; A.render();
  };
  A.refresh = function () { A.route.keepScroll = 1; A.render(); };
  A.back = function () {
    if (A.$('#ov').classList.contains('on')) { A.closeOv(); return true; }
    if (A.hist.length) { A.route = A.hist.pop(); A.render(); return true; }
    if (A.route.v !== 'dash') { A.route = { v: 'dash', p: {} }; A.render(); return true; }
    return false;
  };
  A.act.back = function () { A.back(); };
  A.act.nav = function (el) { A.hist = []; A.route = { v: el.dataset.v, p: {} }; A.render(); };
  A.act.theme = function () { A.cfg.theme = A.dark ? 'light' : 'dark'; A.saveCfg(); A.applyTheme(); A.refresh(); };
  A.act.menu = function () {
    var h = '<div style="display:flex;align-items:center;gap:12px;padding:0 8px 14px">' + A.logo(46) + '<div><b style="font-size:14px">' + A.esc(A.cfg.name) + '</b><div class="mu" style="font-size:11px">' + A.esc(A.cfg.session) + '</div></div></div>';
    h += MENU.map(function (m) { return '<div class="di" data-a="mgo" data-v="' + m[0] + '">' + A.ic(m[1]) + '<span>' + A.t(m[2]) + '</span></div>'; }).join('');
    A.drawer(h);
  };
  A.act.mgo = function (el) { A.closeOv(); A.hist = []; A.route = { v: el.dataset.v, p: {} }; A.render(); };

  /* overlays */
  A.closeOv = function () { var o = A.$('#ov'); o.classList.remove('on'); o.innerHTML = ''; A.ovClose && A.ovClose(); A.ovClose = null; };
  A.sheet = function (h, full, onClose) {
    var o = A.$('#ov'); o.innerHTML = '<div class="sc" data-a="ovx"></div><div class="sh' + (full ? ' full' : '') + '"><div class="gr"></div>' + h + '</div>'; o.classList.add('on'); A.ovClose = onClose || null;
  };
  A.drawer = function (h) { var o = A.$('#ov'); o.innerHTML = '<div class="sc" data-a="ovx"></div><div class="dr">' + h + '</div>'; o.classList.add('on'); };
  A.act.ovx = function () { A.closeOv(); };
  A.confirm = function (msg, fn, okTxt) {
    A.sheet('<div class="h" style="font-size:16px">' + A.esc(A.t(msg)) + '</div><div class="row" style="gap:10px;margin-top:14px"><button class="btn s" style="flex:1" data-a="ovx">' + A.t('Cancel') + '</button><button class="btn" style="flex:1;background:var(--bad)" data-a="cfok">' + A.t(okTxt || 'Yes') + '</button></div>');
    A.cfFn = fn;
  };
  A.act.cfok = function () { var f = A.cfFn; A.closeOv(); if (f) f(); };

  /* forms */
  A.fld = function (f, v) {
    var val = v == null ? '' : v, id = 'f_' + f.k, h = '<div class="fld"><label class="l">' + A.t(f.l) + (f.req ? ' *' : '') + '</label>';
    if (f.t === 'select') h += '<select class="in" id="' + id + '">' + f.o.map(function (o) { return '<option value="' + A.esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + A.esc(A.t(o[1])) + '</option>'; }).join('') + '</select>';
    else if (f.t === 'textarea') h += '<textarea class="in" id="' + id + '" rows="3">' + A.esc(val) + '</textarea>';
    else if (f.t === 'photo') h += '<div class="row" style="gap:12px"><div class="av" style="width:64px;height:64px;border-radius:16px" id="' + id + '_p">' + (val ? '<img src="' + val + '">' : A.ic('cam')) + '</div><input type="hidden" id="' + id + '" value="' + A.esc(val) + '"><button type="button" class="btn s sm" data-a="fpick" data-k="' + id + '" data-sz="' + (f.sz || 200) + '">' + A.t('Choose photo') + '</button><button type="button" class="btn s sm" data-a="fclr" data-k="' + id + '">' + A.t('Remove') + '</button></div>';
    else h += '<input class="in" id="' + id + '" type="' + (f.t || 'text') + '" value="' + A.esc(val) + '"' + (f.ph ? ' placeholder="' + A.esc(f.ph) + '"' : '') + (f.t === 'number' ? ' inputmode="decimal"' : '') + (f.t === 'tel' ? ' inputmode="tel"' : '') + '>';
    return h + '</div>';
  };
  A.act.fpick = function (el) { A.pickImage(+el.dataset.sz, function (d) { A.$('#' + el.dataset.k).value = d; A.$('#' + el.dataset.k + '_p').innerHTML = '<img src="' + d + '">'; }); };
  A.act.fclr = function (el) { A.$('#' + el.dataset.k).value = ''; A.$('#' + el.dataset.k + '_p').innerHTML = A.ic('cam'); };
  A.form = function (title, fields, vals, onSave, opt) {
    opt = opt || {}; vals = vals || {};
    var h = '<div class="h" style="font-size:17px">' + A.t(title) + '</div><div class="grid2">';
    fields.forEach(function (f) { if (f.sec) h += '</div><div class="h mu" style="font-size:12px;margin:8px 0 0">' + A.t(f.sec) + '</div><div class="grid2">'; else h += '<div style="' + (f.w ? 'grid-column:1/-1' : '') + '">' + A.fld(f, vals[f.k]) + '</div>'; });
    h += '</div><div class="row" style="gap:10px;margin-top:12px"><button class="btn s" style="flex:1" data-a="ovx">' + A.t('Cancel') + '</button><button class="btn" style="flex:1" data-a="fsave">' + A.t(opt.ok || 'Save') + '</button></div>';
    A.sheet(h, opt.full); A.formCtx = { fields: fields, fn: onSave };
  };
  A.act.fsave = function () {
    var c = A.formCtx, o = {}, bad = null;
    c.fields.forEach(function (f) { if (f.sec) return; var e = A.$('#f_' + f.k); var v = e ? e.value.trim() : ''; if (f.t === 'number') v = v === '' ? '' : A.num(v); o[f.k] = v; if (f.req && v === '' && !bad) bad = f; });
    if (bad) { A.toast(A.t(bad.l) + ' ' + A.t('is required')); return; }
    var r = c.fn(o); if (r !== false) A.closeOv();
  };

  /* image picker (resize to JPEG dataURL) */
  A.pickImage = function (max, cb, png) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none'; document.body.appendChild(i);
    i.onchange = function () {
      var f = i.files && i.files[0]; i.remove(); if (!f) return;
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        var x = c.getContext('2d'); if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        cb(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85));
      };
      im.onerror = function () { A.toast('Image error'); }; im.src = u;
    };
    i.click();
  };

  /* generic components */
  A.card = function (h, ex) { return '<div class="g"' + (ex ? ' ' + ex : '') + '>' + h + '</div>'; };
  A.empty = function (m) { return '<div class="empty">' + A.t(m) + '</div>'; };
  A.chips = function (opts, sel, act, extra) { return '<div class="cw">' + opts.map(function (o) { return '<span class="chip' + (String(o[0]) === String(sel) ? ' on' : '') + '" data-a="' + act + '" data-v="' + A.esc(o[0]) + '" ' + (extra || '') + '>' + A.esc(A.t(o[1])) + '</span>'; }).join('') + '</div>'; };
  A.avatar = function (s, sz) { sz = sz || 44; return '<div class="av" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz / 3) + 'px">' + (s.photo ? '<img src="' + s.photo + '">' : A.esc(A.ini(s.name))) + '</div>'; };
  A.clsOpts = function (all) { var o = A.D.classes.map(function (c) { return [c.id, c.name]; }); return all ? [['', 'All']].concat(o) : o; };
  A.stat = function (cls, v, l, sub) { return '<div class="stat ' + cls + '"><div class="v">' + v + '</div><div class="mu">' + A.t(l) + '</div>' + (sub ? '<div class="mu" style="font-size:11px">' + sub + '</div>' : '') + '</div>'; };

  /* debounce */
  A.deb = function (f, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { f.apply(null, a); }, ms || 400); }; };

  /* PIN lock */
  A.lockScreen = function (pin, ok, title) {
    var d = document.createElement('div'); d.className = 'lock'; var s = '';
    function paint() { d.innerHTML = '<div>' + A.logo(70) + '</div><div class="h">' + A.t(title || 'Enter PIN') + '</div><div class="dots">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < s.length ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="kp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(function (k) { return k === '' ? '<span></span>' : '<button data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' + (title === 'Profit PIN' ? '<button class="btn s sm" data-k="x">' + A.t('Cancel') + '</button>' : ''); }
    d.onclick = function (e) {
      var k = e.target.closest('button'); if (!k) return; k = k.dataset.k; if (k === 'x') { d.remove(); A.back(); return; }
      if (k === '⌫') s = s.slice(0, -1); else if (s.length < 4) s += k; paint();
      if (s.length === 4) { if (s === pin) { d.remove(); ok(); } else { s = ''; setTimeout(paint, 150); A.toast(A.t('Wrong PIN')); } }
    };
    paint(); document.body.appendChild(d);
  };

  /* global events */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el) return;
    var f = A.act[el.dataset.a]; if (f) { try { var r = f(el, e); if (r && r.catch) r.catch(function (x) { console.log('ACTERR', x); A.toast('Error: ' + x.message); }); } catch (x) { console.log('ACTERR', el.dataset.a, x.stack || x); A.toast('Error: ' + x.message); } }
  });
  function ch(e) { var el = e.target.closest('[data-c]'); if (!el) return; var f = A.chg[el.dataset.c]; if (f) try { f(el, e); } catch (x) { console.log('CHGERR', x.stack || x); } }
  document.addEventListener('change', ch); document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.live) ch(e); });
})();
