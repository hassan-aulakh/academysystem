'use strict';
(function () {
  var A = window.A, V = A.views, X = A.act, e = A.esc;
  A.holMap = function () { var m = {}; A.D.holidays.forEach(function (h) { var a = new Date(h.from + 'T00:00:00'), b = new Date((h.to || h.from) + 'T00:00:00'); for (var d = a, n = 0; d <= b && n < 400; d = new Date(d.getTime() + 864e5), n++) m[A.ymd(d)] = h.title; }); return m; };
  A.attIdx = function () { var m = {}; A.D.attendance.forEach(function (r) { m[r.id] = r.s; }); A.attMap = m; };
  A.attGet = function (d, sid) { if (!A.attMap) A.attIdx(); return A.attMap[d + '|' + sid]; };
  A.isOff = function (d) { var dt = new Date(d + 'T00:00:00'); return dt.getDay() === 0 || !!A.holMap()[d]; };
  A.due = function (sid) { var t = 0; A.D.fees.forEach(function (f) { if (f.sid === sid) t += A.balOf(f); }); return t; };
  A.stats = function () {
    var ym = A.month(), act = A.actives(), paidM = 0, billM = 0, pend = 0, last6 = [];
    A.D.fees.forEach(function (f) { var s = A.stu(f.sid); if (!s) return; if (f.month === ym) { paidM += A.paidOf(f); billM += A.feeTotal(f); } if (s.status !== 'left') pend += A.balOf(f); });
    var inc = {}; A.D.fees.forEach(function (f) { f.pays.forEach(function (p) { var m = p.d.slice(0, 7); inc[m] = (inc[m] || 0) + A.num(p.a); }); });
    for (var i = 5; i >= 0; i--) { var m = A.addMonth(ym, -i); last6.push([m, inc[m] || 0]); }
    return { act: act, paidM: paidM, billM: billM, pend: pend, last6: last6, inc: inc };
  };
  A.sfilter = function (q, cid, list) {
    q = (q || '').toLowerCase().trim();
    return (list || A.actives(cid)).filter(function (s) { return (!cid || s.cls === cid) && (!q || (s.name + ' ' + (s.father || '') + ' ' + (s.roll || '') + ' ' + (s.phone || '') + ' ' + (s.fphone || '')).toLowerCase().indexOf(q) >= 0); });
  };
  A.tel = function (n) { return n ? '<a href="tel:' + e(n) + '" style="color:var(--ac);text-decoration:none">' + e(n) + '</a>' : '-'; };
  A.wa = function (n, msg) { n = String(n || '').replace(/\D/g, ''); if (n.charAt(0) === '0') n = '92' + n.slice(1); return 'https://wa.me/' + n + (msg ? '?text=' + encodeURIComponent(msg) : ''); };

  V.dash = function () {
    var st = A.stats(), td = A.today(), pres = 0, abs = 0, ab = [];
    st.act.forEach(function (s) { var v = A.attGet(td, s.id); if (v === 'P') pres++; else if (v === 'A') { abs++; ab.push(s); } });
    var h = '<div class="g" style="display:flex;gap:14px;align-items:center">' + A.logo(54) + '<div style="flex:1"><div style="font-weight:800;font-size:15px">' + e(A.cfg.name) + '</div><div class="mu" style="font-size:12px">' + A.fd(td) + ' · ' + e(A.cfg.session) + '</div></div></div>';
    h += '<input class="in" placeholder="' + A.t('Search students...') + '" data-a="gsearch" readonly style="margin-bottom:12px">';
    h += '<div class="grid2">' + A.stat('s1', st.act.length, 'Students') + A.stat('s2', pres + '/' + abs, 'Present / Absent today') + A.stat('s3', A.money(st.paidM), 'Collected this month') + A.stat('s4', A.money(st.pend), 'Total pending fee') + '</div>';
    var tl = [['useradd', 'Add student', 'addstu'], ['wallet', 'Collect fee', 'fees'], ['cal', 'Attendance', 'att'], ['cap', 'Results', 'exams'], ['card', 'ID Cards', 'cards'], ['file', 'Challans', 'chal']];
    h += '<div class="grid3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px">' + tl.map(function (t) { return '<div class="tile" data-a="dgo" data-v="' + t[2] + '"><div class="ti">' + A.ic(t[0]) + '</div><span style="font-size:12px;font-weight:700">' + A.t(t[1]) + '</span></div>'; }).join('') + '</div>';
    h += A.card('<h3>' + A.t('Fee collection (6 months)') + '</h3>' + A.bars(st.last6.map(function (x) { return A.t(A.MS[+x[0].slice(5) - 1]); }), [{ n: 'Collected', d: st.last6.map(function (x) { return x[1]; }) }], { fmt: function (v) { return v >= 1000 ? Math.round(v / 1000) + 'k' : Math.round(v); } }));
    var cl = A.D.classes.map(function (c, i) { return { n: c.name, v: st.act.filter(function (s) { return s.cls === c.id; }).length, c: A.COL[i % 8] }; });
    h += A.card('<h3>' + A.t('Class-wise students') + '</h3>' + A.donut(cl, { c1: st.act.length, c2: A.t('Students') }));
    var days = [], vals = [];
    for (var i = 6; i >= 0; i--) { var d = A.ymd(new Date(Date.now() - i * 864e5)), p = 0, tot = 0; st.act.forEach(function (s) { var v = A.attGet(d, s.id); if (v) { tot++; if (v === 'P') p++; } }); days.push(d.slice(8)); vals.push(tot ? Math.round(p * 100 / tot) : 0); }
    h += A.card('<h3>' + A.t('Attendance % (7 days)') + '</h3>' + A.line(days, vals, { c: '#00b894' }));
    h += A.card('<h3>' + A.t('This month fee') + '</h3>' + A.donut([{ n: 'Collected', v: Math.round(st.paidM), c: '#00b894' }, { n: 'Pending', v: Math.max(0, Math.round(st.billM - st.paidM)), c: '#e17055' }], { c1: A.pct(st.paidM, st.billM) + '%', c2: A.t('collected') }));
    var df = A.sortBy(st.act.filter(function (s) { return A.due(s.id) > 0; }), function (s) { return -A.due(s.id); }).slice(0, 5);
    h += A.card('<h3>' + A.t('Top defaulters') + '</h3>' + (df.length ? df.map(function (s) { return '<div class="li" data-a="prof" data-id="' + s.id + '">' + A.avatar(s, 38) + '<div style="flex:1"><b>' + e(s.name) + '</b><div class="mu" style="font-size:11px">' + e(A.clsName(s.cls)) + '</div></div><b style="color:var(--bad)">' + A.money(A.due(s.id)) + '</b></div>'; }).join('') : A.empty('No pending fee')));
    h += A.card('<h3>' + A.t('Absent today') + '</h3>' + (ab.length ? ab.slice(0, 8).map(function (s) { return '<div class="li" data-a="prof" data-id="' + s.id + '">' + A.avatar(s, 34) + '<b style="flex:1">' + e(s.name) + '</b><span class="mu">' + e(A.clsName(s.cls)) + '</span></div>'; }).join('') : A.empty('Nobody marked absent')));
    return { t: A.cfg.short, h: h };
  };
  X.dgo = function (el) { var v = el.dataset.v; if (v === 'addstu') return X.addstu(); if (v === 'chal') { A.go('fees', { tab: 'chal' }); return; } A.go(v); };
  X.gsearch = function () { A.go('students', { focus: 1 }); };

  /* ---- students ---- */
  var SF = { q: '', c: '' };
  V.students = function (p) {
    var l = A.sfilter(SF.q, SF.c);
    var h = '<input class="in" id="sq" data-c="sq" data-live="1" placeholder="' + A.t('Search name, father, roll, phone') + '" value="' + e(SF.q) + '" style="margin-bottom:10px">' + A.chips(A.clsOpts(true), SF.c, 'sfc') + '<div class="mu" style="margin:8px 2px">' + l.length + ' ' + A.t('students') + '</div><div id="slist">' + slist(l) + '</div>';
    return { t: 'Students', h: h, fab: { a: 'addstu' }, a: '<button class="ib" data-a="dgo" data-v="left" title="Left">' + A.ic('out') + '</button>', after: p.focus ? function () { A.$('#sq').focus(); } : null };
  };
  function slist(l) { return l.length ? l.map(function (s) { var d = A.due(s.id); return '<div class="li" data-a="prof" data-id="' + s.id + '">' + A.avatar(s) + '<div style="flex:1;min-width:0"><b>' + e(s.name) + '</b><div class="mu" style="font-size:12px">' + e(s.father || '-') + ' · ' + e(A.clsName(s.cls)) + ' · ' + A.t('Roll') + ' ' + e(s.roll || '-') + '</div></div>' + (d ? '<span class="pill" style="background:var(--badb);color:var(--bad)">' + A.money(d) + '</span>' : '<span class="pill ok">' + A.t('Clear') + '</span>') + '</div>'; }).join('') : A.empty('No students yet. Tap + to add.'); }
  A.chg.sq = function (el) { SF.q = el.value; A.$('#slist').innerHTML = slist(A.sfilter(SF.q, SF.c)); };
  X.sfc = function (el) { SF.c = el.dataset.v; A.refresh(); };
  X.prof = function (el) { A.go('prof', { id: el.dataset.id }); };

  var SFIELDS = function () {
    return [{ sec: 'Basic' }, { k: 'name', l: 'Student name', req: 1, w: 1 }, { k: 'father', l: 'Father name', req: 1, w: 1 }, { k: 'cls', l: 'Class', t: 'select', o: A.clsOpts() }, { k: 'roll', l: 'Roll No', t: 'number' }, { k: 'gender', l: 'Gender', t: 'select', o: [['M', 'Male'], ['F', 'Female']] }, { k: 'dob', l: 'Date of birth', t: 'date' },
      { sec: 'Contact' }, { k: 'phone', l: 'Student phone', t: 'tel' }, { k: 'fphone', l: 'Father phone', t: 'tel' }, { k: 'city', l: 'City' }, { k: 'cnic', l: 'B-Form / CNIC' }, { k: 'addr', l: 'Address', w: 1 },
      { sec: 'Academy' }, { k: 'adm', l: 'Admission date', t: 'date' }, { k: 'fee', l: 'Monthly fee (blank = class fee)', t: 'number' }, { k: 'disc', l: 'Monthly discount', t: 'number' }, { k: 'blood', l: 'Blood group (optional)', t: 'select', o: [['', '-'], ['A+', 'A+'], ['A-', 'A-'], ['B+', 'B+'], ['B-', 'B-'], ['O+', 'O+'], ['O-', 'O-'], ['AB+', 'AB+'], ['AB-', 'AB-']] }, { k: 'photo', l: 'Photo', t: 'photo', w: 1, sz: 220 }];
  };
  X.addstu = function (el, ev, pre) {
    var cid = SF.c || (A.D.classes[0] || {}).id;
    var v = Object.assign({ cls: cid, roll: A.nextRoll(cid), gender: 'M', adm: A.today(), city: A.cfg.city }, pre || {});
    A.form('Add student', SFIELDS(), v, function (o) { var s = Object.assign({ status: 'active', id: A.uid() }, o); A.save('students', s).then(function () { A.toast(A.t('Student added')); if (pre && pre.fromPre) { var q = A.get('preadm', pre.fromPre); if (q) { q.status = 'admitted'; A.save('preadm', q); } } if (A.route.v === 'prof') A.go('prof', { id: s.id }, 1); else A.refresh(); }); }, { full: 1 });
  };
  X.editstu = function (el) {
    var s = A.stu(el.dataset.id); A.form('Edit student', SFIELDS(), s, function (o) {
      Object.assign(s, o); if (s.cardLock) { /* snapshot kept until unlock */ } A.save('students', s).then(function () { A.toast(A.t('Saved')); A.refresh(); });
    }, { full: 1 });
  };

  V.prof = function (p) {
    var s = A.stu(p.id); if (!s) return { t: 'Student', back: 1, h: A.empty('Not found') };
    var ym = A.month(), f = A.feeOf(s.id, ym), d = A.due(s.id), pr = 0, ab = 0, lv = 0;
    A.D.attendance.forEach(function (r) { if (r.sid === s.id) { if (r.s === 'P') pr++; else if (r.s === 'A') ab++; else lv++; } });
    var row = function (l, v) { return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--ln);font-size:13px"><span class="mu" style="width:42%">' + A.t(l) + '</span><b style="flex:1">' + v + '</b></div>'; };
    var h = '<div class="g" style="text-align:center">' + A.avatar(s, 84).replace('class="av"', 'class="av" style="margin:0 auto 8px"').replace('style="width:84px', 'data-x="1" style="width:84px') + '<div style="font-size:19px;font-weight:800">' + e(s.name) + '</div><div class="mu">' + A.t('s/o') + ' ' + e(s.father || '-') + '</div><div class="cw" style="justify-content:center;margin-top:8px"><span class="pill">' + e(A.clsName(s.cls)) + '</span><span class="pill">' + A.t('Roll') + ' ' + e(s.roll || '-') + '</span>' + (s.status === 'left' ? '<span class="pill" style="background:var(--badb);color:var(--bad)">' + A.t('Left') + '</span>' : '') + '</div></div>';
    h += '<div class="grid2">' + A.stat('s1', A.pct(pr, pr + ab + lv) + '%', 'Attendance', pr + 'P ' + ab + 'A ' + lv + 'L') + A.stat('s4', A.money(d), 'Fee due') + '</div>';
    h += '<div class="cw" style="margin-bottom:12px"><button class="btn sm" data-a="pfee" data-id="' + s.id + '">' + A.ic('wallet', 16) + ' ' + A.t('Collect fee') + '</button><button class="btn s sm" data-a="pchal" data-id="' + s.id + '">' + A.ic('file', 16) + ' ' + A.t('Challan') + '</button><button class="btn s sm" data-a="phist" data-id="' + s.id + '">' + A.ic('print', 16) + ' ' + A.t('Fee history PDF') + '</button><button class="btn s sm" data-a="pcard" data-id="' + s.id + '">' + A.ic('card', 16) + ' ' + A.t('ID card') + '</button><button class="btn s sm" data-a="editstu" data-id="' + s.id + '">' + A.ic('edit', 16) + ' ' + A.t('Edit') + '</button></div>';
    h += A.card(row('Student phone', A.tel(s.phone)) + row('Father phone', A.tel(s.fphone) + (s.fphone ? ' <a href="' + A.wa(s.fphone) + '" style="color:#25d366;font-size:12px">WhatsApp</a>' : '')) + row('City', e(s.city || '-')) + row('Address', e(s.addr || '-')) + row('Date of birth', s.dob ? A.fd(s.dob) : '-') + row('Gender', A.t(s.gender === 'F' ? 'Female' : 'Male')) + row('B-Form / CNIC', e(s.cnic || '-')) + (s.blood ? row('Blood group', e(s.blood)) : '') + row('Admission date', A.fd(s.adm)) + row('Monthly fee', A.money(A.num(s.fee) || (A.cls(s.cls) || {}).fee)) + row('Monthly discount', A.money(s.disc)));
    var fl = A.sortBy(A.D.fees.filter(function (x) { return x.sid === s.id; }), function (x) { return x.month; }).reverse().slice(0, 6);
    h += A.card('<h3>' + A.t('Recent fees') + '</h3>' + (fl.length ? fl.map(function (x) { var b = A.balOf(x); return '<div class="li" data-a="fedit" data-id="' + x.id + '"><b style="flex:1">' + e(A.mname(x.month)) + '</b><span>' + A.money(A.feeTotal(x)) + '</span><span class="pill ' + (b ? '' : 'ok') + '" style="' + (b ? 'background:var(--badb);color:var(--bad)' : '') + '">' + (b ? A.money(b) : A.t('Paid')) + '</span></div>'; }).join('') : A.empty('No fee records')));
    var ex = A.D.exams.filter(function (x) { return x.classId === s.cls && x.marks && x.marks[s.id]; });
    h += A.card('<h3>' + A.t('Results') + '</h3>' + (ex.length ? ex.map(function (x) { var r = A.calc(x, s.id); return '<div class="li" data-a="bcard" data-ex="' + x.id + '" data-id="' + s.id + '"><b style="flex:1">' + e(x.name) + '</b><span>' + r.obt + '/' + r.tot + ' · ' + r.pct + '%</span><span class="pill ' + (r.pass ? 'ok' : '') + '">' + r.grade + '</span></div>'; }).join('') : A.empty('No results')));
    h += '<div class="cw">' + (s.status === 'left' ? '<button class="btn sm" data-a="restore" data-id="' + s.id + '">' + A.ic('restore', 16) + ' ' + A.t('Re-admit') + '</button>' : '<button class="btn s sm" style="color:var(--bad)" data-a="leave" data-id="' + s.id + '">' + A.ic('out', 16) + ' ' + A.t('Mark as left') + '</button>') + '<button class="btn s sm" style="color:var(--bad)" data-a="delstu" data-id="' + s.id + '">' + A.ic('trash', 16) + ' ' + A.t('Delete') + '</button></div>';
    return { t: 'Student profile', back: 1, h: h };
  };
  X.pfee = function (el) { A.go('fees', { sid: el.dataset.id, ym: A.month() }); };
  X.pchal = function (el) { A.docOut('Challan ' + A.stu(el.dataset.id).name, A.challanPages([el.dataset.id], A.month())); };
  X.phist = function (el) { var s = A.stu(el.dataset.id); A.docOut('Fee history ' + s.name, A.feeHistoryPages(s.id)); };
  X.pcard = function (el) { A.go('cards', { sid: el.dataset.id }); };
  X.leave = function (el) {
    var s = A.stu(el.dataset.id);
    A.form('Mark as left', [{ k: 'date', l: 'Leaving date', t: 'date' }, { k: 'why', l: 'Reason', t: 'textarea', w: 1 }], { date: A.today() }, function (o) { s.status = 'left'; s.leftDate = o.date; s.leftWhy = o.why; A.save('students', s).then(function () { A.toast(A.t('Moved to Left students')); A.back(); }); });
  };
  X.restore = function (el) { var s = A.stu(el.dataset.id); s.status = 'active'; s.leftDate = ''; A.save('students', s).then(function () { A.toast(A.t('Student re-admitted')); A.refresh(); }); };
  X.delstu = function (el) {
    var id = el.dataset.id; A.confirm('Delete this student and all his fee/attendance data? This cannot be undone.', function () {
      var fs = A.D.fees.filter(function (f) { return f.sid === id; }), as = A.D.attendance.filter(function (r) { return r.sid === id; });
      Promise.all(fs.map(function (f) { return A.remove('fees', f.id); }).concat(as.map(function (r) { return A.remove('attendance', r.id); })).concat([A.remove('students', id)])).then(function () { A.attIdx(); A.toast(A.t('Deleted')); A.hist = []; A.go('students', {}, 1); });
    }, 'Delete');
  };

  /* ---- left students ---- */
  V.left = function () {
    var l = A.D.students.filter(function (s) { return s.status === 'left'; });
    return { t: 'Left Students', back: 1, h: l.length ? l.map(function (s) { return '<div class="li" data-a="prof" data-id="' + s.id + '">' + A.avatar(s) + '<div style="flex:1"><b>' + e(s.name) + '</b><div class="mu" style="font-size:12px">' + e(A.clsName(s.cls)) + ' · ' + A.fd(s.leftDate) + (s.leftWhy ? ' · ' + e(s.leftWhy) : '') + '</div></div>' + (A.due(s.id) ? '<span class="pill" style="background:var(--badb);color:var(--bad)">' + A.money(A.due(s.id)) + '</span>' : '') + '</div>'; }).join('') : A.empty('No left students') };
  };
  /* ---- pre-9th ---- */
  V.pre = function () {
    var l = A.sortBy(A.D.preadm, function (x) { return x.name; }), st = { interested: 'Interested', confirmed: 'Confirmed', admitted: 'Admitted' };
    var h = '<div class="mu" style="margin:0 2px 10px">' + A.t('Students who will join next year') + '</div>' + (l.length ? l.map(function (x) { return '<div class="g"><div class="row"><b style="flex:1">' + e(x.name) + '</b><span class="pill ' + (x.status === 'admitted' ? 'ok' : '') + '">' + A.t(st[x.status] || 'Interested') + '</span></div><div class="mu" style="font-size:12px;margin:4px 0">' + A.t('s/o') + ' ' + e(x.father || '-') + ' · ' + e(x.school || '-') + ' · ' + e(x.city || '') + '</div><div style="font-size:13px">' + A.tel(x.phone) + (x.marks ? ' · ' + A.t('Marks') + ': ' + e(x.marks) : '') + '</div>' + (x.note ? '<div class="mu" style="font-size:12px">' + e(x.note) + '</div>' : '') + '<div class="cw" style="margin-top:8px"><button class="btn sm" data-a="preadm" data-id="' + x.id + '">' + A.t('Admit now') + '</button><button class="btn s sm" data-a="preedit" data-id="' + x.id + '">' + A.t('Edit') + '</button><button class="btn s sm" style="color:var(--bad)" data-a="predel" data-id="' + x.id + '">' + A.t('Delete') + '</button></div></div>'; }).join('') : A.empty('No entries yet. Tap + to add.'));
    return { t: 'Pre-9th (next year)', back: 1, h: h, fab: { a: 'preadd' } };
  };
  var PF = [{ k: 'name', l: 'Student name', req: 1, w: 1 }, { k: 'father', l: 'Father name', w: 1 }, { k: 'phone', l: 'Phone', t: 'tel' }, { k: 'city', l: 'City' }, { k: 'school', l: 'Previous school', w: 1 }, { k: 'marks', l: '8th marks' }, { k: 'status', l: 'Status', t: 'select', o: [['interested', 'Interested'], ['confirmed', 'Confirmed'], ['admitted', 'Admitted']] }, { k: 'note', l: 'Note', t: 'textarea', w: 1 }];
  X.preadd = function () { A.form('Pre-9th entry', PF, { status: 'interested' }, function (o) { A.save('preadm', o).then(A.refresh); }); };
  X.preedit = function (el) { var x = A.get('preadm', el.dataset.id); A.form('Pre-9th entry', PF, x, function (o) { Object.assign(x, o); A.save('preadm', x).then(A.refresh); }); };
  X.predel = function (el) { A.confirm('Delete this entry?', function () { A.remove('preadm', el.dataset.id).then(A.refresh); }, 'Delete'); };
  X.preadm = function (el) { var x = A.get('preadm', el.dataset.id); X.addstu(null, null, { name: x.name, father: x.father, phone: '', fphone: x.phone, city: x.city, fromPre: x.id }); };
})();
