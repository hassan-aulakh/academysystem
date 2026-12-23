'use strict';
(function () {
  var A = window.A, V = A.views, X = A.act, e = A.esc;
  var FS = { ym: null, c: '', tab: 'month' };
  function ymSel(ym, act) { return '<div class="row" style="justify-content:center;gap:10px;margin-bottom:10px"><button class="ib" data-a="' + act + '" data-d="-1">' + A.ic(document.documentElement.dir === 'rtl' ? 'chev' : 'back') + '</button><b style="min-width:150px;text-align:center">' + e(A.mname(ym)) + '</b><button class="ib" data-a="' + act + '" data-d="1">' + A.ic(document.documentElement.dir === 'rtl' ? 'back' : 'chev') + '</button></div>'; }
  V.fees = function (p) {
    if (p.ym) FS.ym = p.ym; if (!FS.ym) FS.ym = A.month(); if (p.tab) { FS.tab = p.tab; p.tab = null; }
    var ym = FS.ym, h = A.chips([['month', 'Month'], ['pend', 'Pending'], ['chal', 'Challans'], ['rep', 'Report']], FS.tab, 'ftab');
    var ss = A.sfilter('', FS.c);
    if (FS.tab !== 'pend') h += ymSel(ym, 'fmon');
    h += A.chips(A.clsOpts(true), FS.c, 'fcls');
    if (FS.tab === 'month') {
      var bill = 0, paid = 0; ss.forEach(function (s) { var f = A.feeOf(s.id, ym); if (f) { bill += A.feeTotal(f); paid += A.paidOf(f); } });
      h += '<div class="grid2" style="margin-top:10px">' + A.stat('s2', A.money(paid), 'Collected') + A.stat('s4', A.money(Math.max(0, bill - paid)), 'Pending') + '</div>';
      h += ss.map(function (s) { var f = A.feeOf(s.id, ym), b = f ? A.balOf(f) : -1; return '<div class="li" data-a="fopen" data-id="' + s.id + '">' + A.avatar(s, 40) + '<div style="flex:1"><b>' + e(s.name) + '</b><div class="mu" style="font-size:11px">' + e(A.clsName(s.cls)) + ' · ' + A.t('Roll') + ' ' + e(s.roll || '-') + '</div></div>' + (b < 0 ? '<span class="pill">' + A.t('Not billed') + '</span>' : b === 0 ? '<span class="pill ok">' + A.t('Paid') + '</span>' : '<span class="pill" style="background:var(--badb);color:var(--bad)">' + A.money(b) + '</span>') + '</div>'; }).join('') || A.empty('No students');
    } else if (FS.tab === 'pend') {
      var l = A.sortBy(ss.filter(function (s) { return A.due(s.id) > 0; }), function (s) { return -A.due(s.id); }), tot = l.reduce(function (a, s) { return a + A.due(s.id); }, 0);
      h += '<div class="g" style="margin-top:10px"><div class="row"><div style="flex:1"><div class="mu">' + A.t('Total pending fee') + '</div><b style="font-size:20px;color:var(--bad)">' + A.money(tot) + '</b></div><button class="btn sm" data-a="pendpdf">' + A.ic('print', 16) + ' PDF</button></div></div>';
      h += l.map(function (s) { var due = A.due(s.id); return '<div class="li" data-a="fopen" data-id="' + s.id + '">' + A.avatar(s, 40) + '<div style="flex:1"><b>' + e(s.name) + '</b><div class="mu" style="font-size:11px">' + e(A.clsName(s.cls)) + ' · ' + e(s.fphone || s.phone || '') + '</div></div><b style="color:var(--bad)">' + A.money(due) + '</b>' + (s.fphone ? '<a href="' + A.wa(s.fphone, A.t('Dear parent, fee of') + ' ' + s.name + ': Rs ' + due + ' ' + A.t('is pending.') + ' - ' + A.cfg.name) + '" style="color:#25d366;font-weight:700;font-size:12px;margin-inline-start:8px" onclick="event.stopPropagation()">WA</a>' : '') + '</div>'; }).join('') || A.empty('No pending fee');
    } else if (FS.tab === 'chal') {
      h += '<div class="g" style="margin-top:10px"><div class="mu" style="margin-bottom:10px">' + A.t('Create challans for all students of the selected class and month in one click.') + '</div><button class="btn" style="width:100%" data-a="chalall">' + A.ic('file', 18) + ' ' + A.t('Make challans') + ' (' + ss.length + ')</button></div>';
    } else {
      h += '<div class="g" style="margin-top:10px"><div class="mu" style="margin-bottom:10px">' + A.t('Complete fee data of the month in one PDF.') + '</div><button class="btn" style="width:100%" data-a="feerep">' + A.ic('print', 18) + ' ' + A.t('Fee report PDF') + '</button></div>';
    }
    return { t: 'Fees', h: h, after: p.sid ? function () { var s = p.sid; p.sid = null; A.feeSheet(s, FS.ym); } : null };
  };
  X.ftab = function (el) { FS.tab = el.dataset.v; A.refresh(); };
  X.fcls = function (el) { FS.c = el.dataset.v; A.refresh(); };
  X.fmon = function (el) { FS.ym = A.addMonth(FS.ym, +el.dataset.d); A.refresh(); };
  X.fopen = function (el) { A.feeSheet(el.dataset.id, FS.ym || A.month()); };
  X.fedit = function (el) { var f = A.get('fees', el.dataset.id); A.feeSheet(f.sid, f.month); };
  X.chalall = function () { var ids = A.sfilter('', FS.c).map(function (s) { return s.id; }); if (!ids.length) return A.toast(A.t('No students')); A.docOut('Challans ' + FS.ym, A.challanPages(ids, FS.ym)); };
  X.pendpdf = function () { var l = A.sortBy(A.sfilter('', FS.c).filter(function (s) { return A.due(s.id) > 0; }), function (s) { return -A.due(s.id); }); A.docOut('Pending fee', A.tablePages('PENDING FEE LIST', ['#', 'Name', 'Father', 'Class', 'Phone', 'Due'], l.map(function (s, i) { return [i + 1, s.name, s.father || '', A.clsName(s.cls), s.fphone || s.phone || '', A.due(s.id).toLocaleString()]; }))); };
  X.feerep = function () {
    var ym = FS.ym, T = 0, P = 0, rows = A.sfilter('', FS.c).map(function (s, i) { var f = A.feeOf(s.id, ym), t = f ? A.feeTotal(f) : 0, p = f ? A.paidOf(f) : 0; T += t; P += p; return [s.roll || '', s.name, A.clsName(s.cls), f ? f.items.map(function (x) { return A.t(x.n); }).join(', ') : '-', t.toLocaleString(), p.toLocaleString(), (t - p > 0 ? t - p : 0).toLocaleString()]; });
    rows.push(['', '<b>' + A.t('Total') + '</b>', '', '', '<b>' + T.toLocaleString() + '</b>', '<b>' + P.toLocaleString() + '</b>', '<b>' + Math.max(0, T - P).toLocaleString() + '</b>']);
    A.docOut('Fee report ' + ym, A.tablePages('FEE REPORT', ['Roll', 'Name', 'Class', 'Items', 'Total', 'Paid', 'Balance'], rows, { land: true, meta: '<b>' + e(A.mname(ym)) + '</b>' }));
  };

  /* fee entry sheet */
  A.feeSheet = function (sid, ym) { A.fe = { sid: sid, ym: ym, f: JSON.parse(JSON.stringify(A.feeFor(sid, ym))) }; feDraw(); };
  function feSync() { var f = A.fe.f; A.$$('[data-fi]').forEach(function (i) { var k = +i.dataset.fi; if (!f.items[k]) return; if (i.dataset.k === 'n') f.items[k].n = i.value; else f.items[k].a = A.num(i.value); }); var d = A.$('#fe_d'), fn = A.$('#fe_f'); if (d) f.disc = A.num(d.value); if (fn) f.fine = A.num(fn.value); }
  function feDraw() {
    var F = A.fe, f = F.f, s = A.stu(F.sid), tot = A.feeTotal(f), paid = A.paidOf(f), bal = Math.max(0, tot - paid);
    var h = '<div class="row" style="margin-bottom:8px">' + A.avatar(s, 44) + '<div style="flex:1"><b>' + e(s.name) + '</b><div class="mu" style="font-size:12px">' + e(A.clsName(s.cls)) + ' · ' + e(A.mname(F.ym)) + '</div></div><button class="ib" data-a="ovx">' + A.ic('x') + '</button></div>';
    h += '<div class="h" style="font-size:13px">' + A.t('Fee items') + '</div>' + f.items.map(function (it, i) { return '<div class="row" style="gap:6px;margin-bottom:6px"><input class="in" data-fi="' + i + '" data-k="n" value="' + e(A.t(it.n)) + '" style="flex:2"><input class="in" data-fi="' + i + '" data-k="a" type="number" inputmode="decimal" value="' + (it.a || '') + '" style="flex:1"><button class="ib" style="width:38px;height:38px" data-a="fedl" data-i="' + i + '">' + A.ic('trash', 16) + '</button></div>'; }).join('');
    h += '<div class="cw" style="margin:6px 0">' + A.cfg.feeItems.map(function (x, i) { return '<span class="chip" data-a="feadd" data-i="' + i + '">+ ' + e(A.t(x.n)) + '</span>'; }).join('') + '<span class="chip" data-a="feadd" data-i="-1">+ ' + A.t('Custom') + '</span></div>';
    h += '<div class="grid2"><div class="fld"><label class="l">' + A.t('Discount') + '</label><input class="in" id="fe_d" type="number" inputmode="decimal" value="' + (f.disc || '') + '"></div><div class="fld"><label class="l">' + A.t('Fine') + '</label><input class="in" id="fe_f" type="number" inputmode="decimal" value="' + (f.fine || '') + '"></div></div>';
    h += '<div class="g" style="margin:8px 0"><div class="row"><span style="flex:1">' + A.t('Total') + '</span><b>' + A.money(tot) + '</b></div><div class="row"><span style="flex:1">' + A.t('Paid') + '</span><b style="color:var(--ok)">' + A.money(paid) + '</b></div><div class="row"><span style="flex:1">' + A.t('Balance') + '</span><b style="color:' + (bal ? 'var(--bad)' : 'var(--ok)') + '">' + A.money(bal) + '</b></div></div>';
    if (f.pays.length) h += f.pays.map(function (p, i) { return '<div class="li"><div style="flex:1"><b>' + A.money(p.a) + '</b><div class="mu" style="font-size:11px">' + A.fd(p.d) + ' · ' + e(p.r) + ' · ' + e(A.t(p.m === 'bank' ? 'Bank' : p.m === 'jazz' ? 'JazzCash/Easypaisa' : 'Cash')) + '</div></div><button class="btn s sm" data-a="ferc" data-i="' + i + '">' + A.t('Receipt') + '</button><button class="ib" style="width:36px;height:36px" data-a="fepd" data-i="' + i + '">' + A.ic('x', 16) + '</button></div>'; }).join('');
    h += '<div class="h" style="font-size:13px;margin-top:8px">' + A.t('Receive payment') + '</div><div class="grid2"><input class="in" id="fe_a" type="number" inputmode="decimal" placeholder="' + A.t('Amount') + '" value="' + (bal || '') + '"><select class="in" id="fe_m"><option value="cash">' + A.t('Cash') + '</option><option value="jazz">JazzCash/Easypaisa</option><option value="bank">' + A.t('Bank') + '</option></select></div><input class="in" id="fe_dt" type="date" value="' + A.today() + '" style="margin-top:8px">';
    h += '<div class="cw" style="margin-top:12px"><button class="btn" style="flex:1" data-a="fepay">' + A.t('Receive & save') + '</button><button class="btn s" data-a="fesave">' + A.t('Save fee only') + '</button><button class="btn s" data-a="fechal">' + A.t('Challan') + '</button></div>' + (f.draft ? '' : '<button class="btn s sm" style="margin-top:8px;color:var(--bad)" data-a="fedel">' + A.t('Delete this month fee') + '</button>');
    A.sheet(h, true);
  }
  function feSave() { feSync(); var f = A.fe.f; delete f.draft; f.items = f.items.filter(function (i) { return i.n || A.num(i.a); }); return A.save('fees', f); }
  X.feadd = function (el) { feSync(); var i = +el.dataset.i, p = i >= 0 ? A.cfg.feeItems[i] : { n: '', a: 0 }, a = p.a; if (i >= 0 && !a && /monthly fee/i.test(p.n)) { var s = A.stu(A.fe.sid); a = A.num(s.fee) || A.num((A.cls(s.cls) || {}).fee); } A.fe.f.items.push({ n: p.n, a: a }); feDraw(); };
  X.fedl = function (el) { feSync(); A.fe.f.items.splice(+el.dataset.i, 1); feDraw(); };
  X.fesave = function () { feSave().then(function () { A.toast(A.t('Saved')); A.closeOv(); A.refresh(); }); };
  X.fepay = function () {
    feSync(); var a = A.num(A.$('#fe_a').value); if (a <= 0) return A.toast(A.t('Enter amount'));
    A.fe.f.pays.push({ a: a, d: A.$('#fe_dt').value || A.today(), m: A.$('#fe_m').value, r: A.rno() });
    var F = A.fe; feSave().then(function () { A.toast(A.t('Payment saved')); var i = F.f.pays.length - 1; A.refresh(); A.docOut('Receipt ' + A.stu(F.sid).name, A.receiptPages(F.sid, F.ym, i)); });
  };
  X.fepd = function (el) { A.confirm('Remove this payment?', function () { A.fe.f.pays.splice(+el.dataset.i, 1); feSave().then(function () { feDraw(); }); }); };
  X.ferc = function (el) { feSave().then(function () { A.docOut('Receipt', A.receiptPages(A.fe.sid, A.fe.ym, +el.dataset.i)); }); };
  X.fechal = function () { feSync(); feSave().then(function () { A.docOut('Challan', A.challanPages([A.fe.sid], A.fe.ym)); }); };
  X.fedel = function () { A.confirm('Delete this month fee record?', function () { A.remove('fees', A.fe.f.id).then(function () { A.closeOv(); A.refresh(); }); }, 'Delete'); };

  /* ---- attendance ---- */
  var AS = { d: A.today(), c: '', tab: 'mark', ym: A.month() };
  A.setAtt = function (d, sid, v) {
    if (!A.attMap) A.attIdx(); var id = d + '|' + sid;
    if (!v || A.attMap[id] === v) { delete A.attMap[id]; return A.remove('attendance', id); }
    A.attMap[id] = v; return A.save('attendance', { id: id, date: d, sid: sid, s: v });
  };
  V.att = function () {
    var h = A.chips([['mark', 'Mark'], ['dash', 'Dashboard'], ['rep', 'Report']], AS.tab, 'atab') + A.chips(A.clsOpts(true), AS.c, 'acls');
    var ss = A.sfilter('', AS.c);
    if (AS.tab === 'mark') {
      var hm = A.holMap()[AS.d], off = A.isOff(AS.d);
      h += '<div class="row" style="justify-content:center;gap:10px;margin:10px 0"><button class="ib" data-a="adate" data-d="-1">' + A.ic('back') + '</button><input class="in" type="date" id="adt" data-c="adt" value="' + AS.d + '" style="width:170px;text-align:center"><button class="ib" data-a="adate" data-d="1">' + A.ic('chev') + '</button></div>';
      if (off) h += '<div class="g" style="background:var(--wrb);color:var(--wr)">' + A.t(hm ? 'Holiday' : 'Sunday') + (hm ? ': ' + e(hm) : '') + '</div>';
      var p = 0, a = 0, l = 0; ss.forEach(function (s) { var v = A.attGet(AS.d, s.id); if (v === 'P') p++; else if (v === 'A') a++; else if (v === 'L') l++; });
      h += '<div class="row" style="gap:8px;margin-bottom:10px"><span class="pill ok">P ' + p + '</span><span class="pill" style="background:var(--badb);color:var(--bad)">A ' + a + '</span><span class="pill" style="background:var(--wrb);color:var(--wr)">L ' + l + '</span><span style="flex:1"></span><button class="btn sm" data-a="allp">' + A.t('All present') + '</button></div>';
      h += ss.map(function (s) { var v = A.attGet(AS.d, s.id); return '<div class="li">' + A.avatar(s, 38) + '<div style="flex:1;min-width:0"><b>' + e(s.name) + '</b><div class="mu" style="font-size:11px">' + A.t('Roll') + ' ' + e(s.roll || '-') + '</div></div>' + ['P', 'A', 'L'].map(function (k) { return '<button class="pa ' + k + (v === k ? ' on' : '') + '" data-a="amark" data-id="' + s.id + '" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>'; }).join('') || A.empty('No students');
    } else {
      h += ymSel(AS.ym, 'amon');
      if (AS.tab === 'dash') h += adash(ss); else h += '<div class="g"><div class="mu" style="margin-bottom:10px">' + A.t('Monthly attendance register as PDF') + '</div><button class="btn" style="width:100%" data-a="arep">' + A.ic('print', 18) + ' ' + A.t('Attendance PDF') + '</button></div>';
    }
    return { t: 'Attendance', h: h, a: '<button class="ib" data-a="dgo" data-v="hol">' + A.ic('star') + '</button>' };
  };
  function monthStats(ss, ym) {
    return ss.map(function (s) { var p = 0, a = 0, l = 0; for (var d = 1; d <= 31; d++) { var v = A.attGet(ym + '-' + A.p2(d), s.id); if (v === 'P') p++; else if (v === 'A') a++; else if (v === 'L') l++; } return { s: s, p: p, a: a, l: l, n: p + a + l, pc: A.pct(p, p + a + l) }; });
  }
  function adash(ss) {
    var m = monthStats(ss, AS.ym).filter(function (x) { return x.n > 0; });
    if (!m.length) return A.card(A.empty('No attendance marked this month'));
    var tp = 0, tn = 0, ta = 0, tl = 0; m.forEach(function (x) { tp += x.p; tn += x.n; ta += x.a; tl += x.l; });
    var best = A.sortBy(m, function (x) { return -x.pc * 1000 - x.p; }).slice(0, 5), low = A.sortBy(m, function (x) { return x.pc * 1000 - x.a; }).slice(0, 5), most = A.sortBy(m, function (x) { return -(x.a + x.l); }).filter(function (x) { return x.a + x.l > 0; }).slice(0, 5);
    var h = '<div class="grid2">' + A.stat('s2', A.pct(tp, tn) + '%', 'Average attendance') + A.stat('s4', ta + ' / ' + tl, 'Absent / Leave') + '</div>';
    h += A.card('<h3>' + A.t('Best attendance') + '</h3>' + A.hbar(best.map(function (x) { return { n: x.s.name + ' (' + A.clsName(x.s.cls) + ')', v: x.pc, c: '#00b894' }; }), 100, function (v) { return v + '%'; }));
    h += A.card('<h3>' + A.t('Lowest attendance') + '</h3>' + A.hbar(low.map(function (x) { return { n: x.s.name + ' (' + A.clsName(x.s.cls) + ')', v: x.pc, c: '#e17055' }; }), 100, function (v) { return v + '%'; }));
    h += A.card('<h3>' + A.t('Most leaves / absents') + '</h3>' + (most.length ? A.hbar(most.map(function (x) { return { n: x.s.name, v: x.a + x.l, c: '#fdcb6e' }; })) : A.empty('None')));
    var cl = A.D.classes.map(function (c) { var q = m.filter(function (x) { return x.s.cls === c.id; }), p = 0, n = 0; q.forEach(function (x) { p += x.p; n += x.n; }); return A.pct(p, n); });
    h += A.card('<h3>' + A.t('Class-wise %') + '</h3>' + A.bars(A.D.classes.map(function (c) { return c.name; }), [{ n: '%', d: cl }]));
    return h;
  }
  X.atab = function (el) { AS.tab = el.dataset.v; A.refresh(); };
  X.acls = function (el) { AS.c = el.dataset.v; A.refresh(); };
  X.amon = function (el) { AS.ym = A.addMonth(AS.ym, +el.dataset.d); A.refresh(); };
  X.adate = function (el) { AS.d = A.ymd(new Date(new Date(AS.d + 'T00:00:00').getTime() + 864e5 * (+el.dataset.d) + 36e5)); A.refresh(); };
  A.chg.adt = function (el) { if (el.value) { AS.d = el.value; A.refresh(); } };
  X.amark = function (el) { A.setAtt(AS.d, el.dataset.id, el.dataset.v).then(function () { A.refresh(); }); };
  X.allp = function () { var arr = []; A.sfilter('', AS.c).forEach(function (s) { var id = AS.d + '|' + s.id; if (!A.attMap) A.attIdx(); A.attMap[id] = 'P'; arr.push({ id: id, date: AS.d, sid: s.id, s: 'P' }); }); A.saveMany('attendance', arr).then(function () { A.toast(A.t('All marked present')); A.refresh(); }); };
  X.arep = function () { A.docOut('Attendance ' + AS.ym, A.attReportPages(AS.ym, AS.c), true); };

  /* ---- holidays ---- */
  V.hol = function () {
    var l = A.sortBy(A.D.holidays, function (x) { return x.from; });
    var h = '<div class="cw" style="margin-bottom:10px"><button class="btn sm" data-a="holpdf">' + A.ic('print', 16) + ' ' + A.t('Holiday sheet PDF') + '</button></div><div class="mu" style="margin:0 2px 8px">' + A.t('Sundays are weekly off automatically.') + '</div>';
    h += l.map(function (x) { return '<div class="li" data-a="holedit" data-id="' + x.id + '"><div style="flex:1"><b>' + e(x.title) + '</b><div class="mu" style="font-size:12px">' + A.fd(x.from) + (x.to && x.to !== x.from ? ' → ' + A.fd(x.to) : '') + '</div></div>' + A.ic('edit', 18) + '</div>'; }).join('') || A.empty('No holidays added');
    return { t: 'Holidays', back: 1, h: h, fab: { a: 'holadd' } };
  };
  var HF = [{ k: 'title', l: 'Title', req: 1, w: 1 }, { k: 'from', l: 'From', t: 'date', req: 1 }, { k: 'to', l: 'To', t: 'date' }];
  X.holadd = function () { A.form('Holiday', HF, { from: A.today(), to: A.today() }, function (o) { if (!o.to || o.to < o.from) o.to = o.from; A.save('holidays', o).then(A.refresh); }); };
  X.holedit = function (el) { var x = A.get('holidays', el.dataset.id); A.sheet('<div id="hfx"></div>'); A.closeOv(); A.form('Holiday', HF, x, function (o) { if (!o.to || o.to < o.from) o.to = o.from; Object.assign(x, o); A.save('holidays', x).then(A.refresh); }); var b = document.createElement('button'); b.className = 'btn s sm'; b.style.cssText = 'margin-top:10px;color:var(--bad)'; b.textContent = A.t('Delete'); b.onclick = function () { A.remove('holidays', x.id).then(function () { A.closeOv(); A.refresh(); }); }; A.$('#ov .sh').appendChild(b); };
  X.holpdf = function () { var l = A.sortBy(A.D.holidays, function (x) { return x.from; }); A.docOut('Holiday sheet', A.tablePages('HOLIDAY SHEET', ['#', 'Occasion', 'From', 'To', 'Days'], l.map(function (x, i) { var to = x.to || x.from, n = Math.round((new Date(to) - new Date(x.from)) / 864e5) + 1; return [i + 1, x.title, A.fd(x.from), A.fd(to), n]; }), { meta: A.t('Sundays are weekly off.') })); };
})();
