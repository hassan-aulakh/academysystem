'use strict';
(function () {
  var A = window.A, V = A.views, X = A.act, e = A.esc;
  var BOARDS = ['BISE DG Khan', 'BISE Multan', 'BISE Lahore', 'BISE Faisalabad', 'BISE Bahawalpur', 'BISE Sargodha', 'BISE Rawalpindi', 'BISE Gujranwala', 'BISE Sahiwal', 'AKU-EB', 'FBISE', 'Academy'];
  /* ---- exams ---- */
  V.exams = function () {
    var l = A.sortBy(A.D.exams, function (x) { return x.id; }).reverse();
    var h = l.map(function (x) { var R = A.ranked(x), pass = R.sorted.filter(function (y) { return y.r.pass; }).length; return '<div class="li" data-a="exopen" data-id="' + x.id + '"><div style="flex:1"><b>' + e(x.name) + '</b><div class="mu" style="font-size:12px">' + e(A.clsName(x.classId)) + ' · ' + e(x.board) + ' · ' + x.subjects.length + ' ' + A.t('subjects') + '</div></div><span class="pill ok">' + pass + '/' + R.sorted.length + '</span></div>'; }).join('') || A.empty('No exams yet. Tap + to create one.');
    return { t: 'Results', h: h, fab: { a: 'exadd' } };
  };
  var EF = function () { return [{ k: 'name', l: 'Exam name', req: 1, w: 1, ph: 'Annual 2026 / Send-up / Monthly test' }, { k: 'classId', l: 'Class', t: 'select', o: A.clsOpts() }, { k: 'year', l: 'Year', t: 'number' }, { k: 'board', l: 'Board', t: 'select', o: BOARDS.map(function (b) { return [b, b]; }), w: 1 }, { k: 'subs', l: 'Subjects (one per line: Name, Total)', t: 'textarea', w: 1 }]; };
  var DEFSUB = 'English, 75\nUrdu, 75\nMathematics, 75\nPhysics, 65\nChemistry, 65\nBiology, 65\nIslamiat, 50\nPak Studies, 50';
  function parseSubs(t) { return t.split('\n').map(function (l) { var p = l.split(','); return { n: p[0].trim(), t: A.num(p[1]) || 100 }; }).filter(function (s) { return s.n; }); }
  X.exadd = function () { A.form('New exam', EF(), { classId: A.D.classes[0].id, year: new Date().getFullYear(), board: A.cfg.board, subs: DEFSUB }, function (o) { var x = { name: o.name, classId: o.classId, year: o.year, board: o.board, subjects: parseSubs(o.subs), marks: {} }; if (!x.subjects.length) { A.toast('Add subjects'); return false; } A.save('exams', x).then(function () { A.go('exam', { id: x.id }); }); }); };
  X.exopen = function (el) { A.go('exam', { id: el.dataset.id }); };
  var ET = { tab: 'marks' };
  V.exam = function (p) {
    var x = A.get('exams', p.id); if (!x) return { t: 'Results', back: 1, h: A.empty('Not found') };
    var h = '<div class="mu" style="margin:0 2px 8px">' + e(A.clsName(x.classId)) + ' · ' + e(x.board) + ' ' + e(x.year || '') + '</div>' + A.chips([['marks', 'Marks'], ['sheet', 'Result sheet'], ['subj', 'Subject'], ['cards', 'Result cards']], ET.tab, 'ettab', '');
    var R = A.ranked(x);
    if (ET.tab === 'marks') {
      h += '<div class="g" style="padding:8px;overflow:auto"><table class="t"><tr><th>' + A.t('Roll') + '</th><th>' + A.t('Name') + '</th>' + x.subjects.map(function (s) { return '<th>' + e(s.n) + '<br>/' + s.t + '</th>'; }).join('') + '</tr>' + R.list.map(function (y) { var m = (x.marks || {})[y.s.id] || {}; return '<tr><td>' + e(y.s.roll || '') + '</td><td>' + e(y.s.name) + '</td>' + x.subjects.map(function (s, i) { return '<td><input data-live="1" data-c="mk" data-ex="' + x.id + '" data-sid="' + y.s.id + '" data-sn="' + e(s.n) + '" inputmode="decimal" value="' + e(m[s.n] == null ? '' : m[s.n]) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</table></div><div class="mu" style="font-size:11px">' + A.t('Type A for absent. Marks are saved automatically.') + '</div>';
    } else if (ET.tab === 'sheet') {
      var pass = R.sorted.filter(function (y) { return y.r.pass; }).length, tp = R.sorted.slice(0, 3);
      h += '<div class="grid2">' + A.stat('s2', pass, 'Pass') + A.stat('s4', R.sorted.length - pass, 'Fail') + '</div>' + A.card('<h3>' + A.t('Toppers') + '</h3>' + (tp.map(function (y, i) { return '<div class="li"><b style="width:30px">' + A.ordinal(y.rank) + '</b><span style="flex:1">' + e(y.s.name) + '</span><b>' + y.r.obt + '/' + y.r.tot + '</b></div>'; }).join('') || A.empty('No marks yet')));
      h += '<div class="cw"><button class="btn" data-a="exall">' + A.ic('print', 16) + ' ' + A.t('Full class sheet') + '</button><button class="btn s" data-a="expass">' + A.t('Pass list') + '</button><button class="btn s" data-a="exfail">' + A.t('Fail list') + '</button></div>';
    } else if (ET.tab === 'subj') {
      h += '<div class="g">' + x.subjects.map(function (s) { return '<div class="li" data-a="exsub" data-sn="' + e(s.n) + '"><b style="flex:1">' + e(s.n) + '</b><span class="mu">/' + s.t + '</span>' + A.ic('print', 18) + '</div>'; }).join('') + '</div>';
    } else {
      h += '<div class="cw" style="margin-bottom:10px"><button class="btn" data-a="excards">' + A.ic('print', 16) + ' ' + A.t('All students cards') + '</button></div>' + R.list.map(function (y) { return '<div class="li" data-a="bcard" data-ex="' + x.id + '" data-id="' + y.s.id + '">' + A.avatar(y.s, 36) + '<b style="flex:1">' + e(y.s.name) + '</b><span class="pill ' + (y.r.pass ? 'ok' : '') + '">' + (y.r.any ? y.r.pct + '%' : '-') + '</span></div>'; }).join('');
    }
    h += '<div class="cw" style="margin-top:14px"><button class="btn s sm" data-a="exedit" data-id="' + x.id + '">' + A.ic('edit', 16) + ' ' + A.t('Edit exam') + '</button><button class="btn s sm" style="color:var(--bad)" data-a="exdel" data-id="' + x.id + '">' + A.ic('trash', 16) + ' ' + A.t('Delete') + '</button></div>';
    return { t: x.name, back: 1, h: h };
  };
  X.ettab = function (el) { ET.tab = el.dataset.v; A.refresh(); };
  var svMk = A.deb(function () { A.saveMany('exams', [A.get('exams', A.mkId)]); }, 500);
  A.chg.mk = function (el) { var x = A.get('exams', el.dataset.ex); if (!x.marks) x.marks = {}; var m = x.marks[el.dataset.sid] = x.marks[el.dataset.sid] || {}; m[el.dataset.sn] = el.value.trim(); A.mkId = x.id; svMk(); };
  function cur() { return A.get('exams', A.route.p.id); }
  X.exall = function () { var x = cur(); A.docOut('Result sheet ' + x.name, A.classResultPages(x), x.subjects.length > 4); };
  X.expass = function () { var x = cur(); A.docOut('Pass list', A.classResultPages(x, function (y) { return A.calc(x, y.id).pass; }), x.subjects.length > 4); };
  X.exfail = function () { var x = cur(); A.docOut('Fail list', A.classResultPages(x, function (y) { var r = A.calc(x, y.id); return r.any && !r.pass; }), x.subjects.length > 4); };
  X.exsub = function (el) { var x = cur(); A.docOut(el.dataset.sn + ' result', A.subjectSheetPages(x, el.dataset.sn)); };
  X.excards = function () { var x = cur(); A.docOut('Result cards ' + x.name, A.boardCardPages(x, A.ranked(x).list.map(function (y) { return y.s.id; }))); };
  X.bcard = function (el) { var x = A.get('exams', el.dataset.ex); A.docOut('Result card ' + A.stu(el.dataset.id).name, A.boardCardPages(x, [el.dataset.id])); };
  X.exedit = function () { var x = cur(); A.form('Edit exam', EF(), { name: x.name, classId: x.classId, year: x.year, board: x.board, subs: x.subjects.map(function (s) { return s.n + ', ' + s.t; }).join('\n') }, function (o) { var s = parseSubs(o.subs); if (!s.length) return false; Object.assign(x, { name: o.name, classId: o.classId, year: o.year, board: o.board, subjects: s }); A.save('exams', x).then(A.refresh); }); };
  X.exdel = function () { var x = cur(); A.confirm('Delete this exam and all marks?', function () { A.remove('exams', x.id).then(function () { A.back(); }); }, 'Delete'); };

  /* ---- sheets ---- */
  var TPL = { blank: ['Blank sheet', ['A', 'B', 'C', 'D'], 6], syl: ['Syllabus', ['Subject', 'Chapters / Topics', 'Test date', 'Notes'], 8], date: ['Date sheet', ['Date', 'Day', 'Subject', 'Time'], 8], tt: ['Timetable', ['Period', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], 8], fee: ['Fee structure', ['Class', 'Monthly fee', 'Test fee', 'Notes'], 5] };
  V.sheets = function () {
    var h = '<div class="h">' + A.t('Create new sheet') + '</div><div class="cw" style="margin-bottom:12px">' + Object.keys(TPL).map(function (k) { return '<span class="chip" data-a="shnew" data-k="' + k + '">+ ' + A.t(TPL[k][0]) + '</span>'; }).join('') + '</div>';
    h += '<div class="h">' + A.t('Auto sheets') + '</div><div class="g"><div class="li" data-a="dgo" data-v="exams"><b style="flex:1">' + A.t('Result sheets (from exams)') + '</b>' + A.ic('chev', 18) + '</div><div class="li" data-a="dgo" data-v="att"><b style="flex:1">' + A.t('Attendance register') + '</b>' + A.ic('chev', 18) + '</div><div class="li" data-a="dgo" data-v="hol"><b style="flex:1">' + A.t('Holiday sheet') + '</b>' + A.ic('chev', 18) + '</div><div class="li" data-a="awardnew"><b style="flex:1">' + A.t('Award list / Attendance sheet') + '</b>' + A.ic('print', 18) + '</div><div class="li" data-a="shcls"><b style="flex:1">' + A.t('New sheet from class (auto fill)') + '</b>' + A.ic('chev', 18) + '</div><div class="li" data-a="stulist"><b style="flex:1">' + A.t('Student list (class)') + '</b>' + A.ic('print', 18) + '</div></div>';
    h += '<div class="h">' + A.t('My sheets') + '</div>' + (A.D.sheets.map(function (s) { return '<div class="li" data-a="shopen" data-id="' + s.id + '"><div style="flex:1"><b>' + e(s.title) + '</b><div class="mu" style="font-size:11px">' + s.rows.length + ' × ' + s.cols.length + '</div></div>' + A.ic('chev', 18) + '</div>'; }).join('') || A.empty('No sheets yet'));
    return { t: 'Sheets', h: h };
  };
  X.stulist = function () { var c = (A.D.classes[0] || {}).id; A.sheet('<div class="h">' + A.t('Choose class') + '</div>' + A.chips(A.clsOpts(true), '', 'stulist2')); };
  X.stulist2 = function (el) { A.closeOv(); var l = A.actives(el.dataset.v); A.docOut('Student list', A.tablePages('STUDENT LIST', ['Roll', 'Name', 'Father', 'Class', 'Phone', 'City'], l.map(function (s) { return [s.roll || '', s.name, s.father || '', A.clsName(s.cls), s.fphone || s.phone || '', s.city || '']; }))); };
  X.shnew = function (el) { var t = TPL[el.dataset.k], rows = []; for (var i = 0; i < t[2]; i++) rows.push(t[1].map(function () { return ''; })); var s = { title: A.t(t[0]), cols: t[1].slice(), rows: rows }; A.save('sheets', s).then(function () { A.go('shed', { id: s.id }); }); };
  X.shopen = function (el) { A.go('shed', { id: el.dataset.id }); };
  V.shed = function (p) {
    var s = A.get('sheets', p.id); if (!s) return { t: 'Sheet', back: 1, h: '' };
    var h = '<input class="in" data-c="sht" data-live="1" value="' + e(s.title) + '" style="margin-bottom:10px;font-weight:700"><div class="g" style="padding:6px;overflow:auto"><table class="t"><tr>' + s.cols.map(function (c, j) { return '<th><input class="tx" data-live="1" data-c="shc" data-j="' + j + '" value="' + e(c) + '" style="background:transparent;color:#fff;font-weight:700"></th>'; }).join('') + '<th></th></tr>' + s.rows.map(function (r, i) { return '<tr>' + r.map(function (c, j) { return '<td><input class="tx" data-live="1" data-c="shv" data-i="' + i + '" data-j="' + j + '" value="' + e(c) + '"></td>'; }).join('') + '<td><span data-a="shrd" data-i="' + i + '" style="color:var(--bad);cursor:pointer">✕</span></td></tr>'; }).join('') + '</table></div>';
    h += '<div class="cw"><button class="btn s sm" data-a="shfill">' + A.ic('users', 16) + ' ' + A.t('Fill from class') + '</button><button class="btn s sm" data-a="shar">+ ' + A.t('Row') + '</button><button class="btn s sm" data-a="shac">+ ' + A.t('Column') + '</button><button class="btn s sm" data-a="shdc">− ' + A.t('Column') + '</button><button class="btn sm" data-a="shpdf">' + A.ic('print', 16) + ' PDF</button><button class="btn s sm" style="color:var(--bad)" data-a="shdel">' + A.ic('trash', 16) + '</button></div>';
    return { t: 'Sheet', back: 1, h: h };
  };
  var shs = A.deb(function () { var s = A.get('sheets', A.route.p.id); if (s) A.save('sheets', s); }, 500);
  function csh() { return A.get('sheets', A.route.p.id); }
  A.chg.sht = function (el) { csh().title = el.value; shs(); }; A.chg.shc = function (el) { csh().cols[+el.dataset.j] = el.value; shs(); }; A.chg.shv = function (el) { csh().rows[+el.dataset.i][+el.dataset.j] = el.value; shs(); };
  X.shar = function () { var s = csh(); s.rows.push(s.cols.map(function () { return ''; })); A.save('sheets', s).then(A.refresh); };
  X.shac = function () { var s = csh(); s.cols.push('Col ' + (s.cols.length + 1)); s.rows.forEach(function (r) { r.push(''); }); A.save('sheets', s).then(A.refresh); };
  X.shdc = function () { var s = csh(); if (s.cols.length > 1) { s.cols.pop(); s.rows.forEach(function (r) { r.pop(); }); A.save('sheets', s).then(A.refresh); } };
  X.shrd = function (el) { var s = csh(); s.rows.splice(+el.dataset.i, 1); A.save('sheets', s).then(A.refresh); };
  X.shdel = function () { A.confirm('Delete this sheet?', function () { A.remove('sheets', A.route.p.id).then(A.back); }, 'Delete'); };
  X.shpdf = function () { var s = csh(); A.docOut(s.title, A.tablePages(s.title.toUpperCase(), s.cols, s.rows, { land: s.cols.length > 5, per: s.cols.length > 5 ? 16 : 26 })); };

  /* ---- ID cards ---- */
  A.cardData = function (s) {
    if (s.cardLock && s.cardSnap) return s.cardSnap;
    return { name: s.name, father: s.father, cls: A.clsName(s.cls), roll: s.roll, phone: s.fphone || s.phone, cnic: s.cnic, blood: s.blood, photo: s.photo, city: s.city, addr: s.addr, session: A.cfg.session, id: s.id };
  };
  function qr(txt, sz) {
    try { if (window.qrcode) { var q = window.qrcode(0, 'M'); q.addData(txt.replace(/[^\x20-\x7E]/g, '')); q.make(); var sv = q.createSvgTag(4, 0); sv = sv.replace(/(width|height)="[^"]*"/g, '').replace('<svg', '<svg width="' + sz + '" height="' + sz + '"'); return sv; } } catch (x) { }
    var b = ''; for (var i = 0; i < 49; i++) if ((i * 7 + txt.length * 3 + i % 5) % 3 === 0) b += '<rect x="' + (i % 7) * 4 + '" y="' + Math.floor(i / 7) * 4 + '" width="4" height="4"/>'; return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 28 28"><g fill="#111">' + b + '</g></svg>';
  }
  function row(l, v) { return v ? '<div style="font-size:11px;line-height:16px"><span style="color:#777;display:inline-block;width:56px">' + e(l) + '</span><b>' + e(v) + '</b></div>' : ''; }
  A.cardFront = function (s, d) {
    var c = A.cfg, ac = c.accent, ph = d.photo ? '<img src="' + d.photo + '" style="width:100%;height:100%;object-fit:cover">' : '<div style="font-size:34px;font-weight:800;color:#fff;display:flex;height:100%;align-items:center;justify-content:center">' + e(A.ini(d.name)) + '</div>';
    var info = row('Father', d.father) + row('Class', d.cls) + row('Roll No', d.roll) + row('B-Form', d.cnic) + row('Phone', d.phone) + row('Blood', d.blood);
    var W = 'width:428px;height:270px;position:relative;overflow:hidden;font-family:\'Plus Jakarta Sans\',Arial,sans-serif;border-radius:16px;';
    if (s === 2) return '<div style="' + W + 'background:linear-gradient(135deg,#17123f,' + ac + ');color:#fff;display:flex"><div style="width:150px;padding:18px 0 0 18px"><div style="width:114px;height:140px;border-radius:14px;overflow:hidden;background:rgba(255,255,255,.18);border:3px solid rgba(255,255,255,.6)">' + ph + '</div><div style="margin-top:10px;font-size:10px;opacity:.85">' + e(c.session) + '</div></div><div style="flex:1;padding:16px 14px 0 4px"><div style="display:flex;gap:8px;align-items:center">' + A.logo(34) + '<div style="font-size:11.5px;font-weight:800;line-height:14px">' + e(c.name) + '</div></div><div style="font-size:19px;font-weight:800;margin:14px 0 6px;line-height:22px">' + e(d.name) + '</div><div style="color:#111;background:rgba(255,255,255,.92);border-radius:10px;padding:6px 10px">' + info + '</div></div><div style="position:absolute;bottom:0;left:0;right:0;height:22px;background:rgba(0,0,0,.28);font-size:9.5px;text-align:center;line-height:22px;letter-spacing:2px">STUDENT ID CARD</div></div>';
    if (s === 3) return '<div style="' + W + 'background:#fff;color:#111;border:1px solid #ddd"><div style="position:absolute;left:0;top:0;bottom:0;width:8px;background:' + ac + '"></div><div style="padding:16px 20px 0 26px;display:flex;align-items:center;gap:10px">' + A.logo(36) + '<div style="flex:1"><div style="font-size:12px;font-weight:800;color:' + ac + '">' + e(c.name) + '</div><div style="font-size:9px;color:#777">' + e(c.address || '') + '</div></div></div><div style="display:flex;gap:16px;padding:14px 20px 0 26px"><div style="width:96px;height:96px;border-radius:48px;overflow:hidden;background:' + ac + ';flex:none">' + ph + '</div><div><div style="font-size:19px;font-weight:800;line-height:22px">' + e(d.name) + '</div><div style="margin-top:6px">' + info + '</div></div></div><div style="position:absolute;bottom:12px;left:26px;font-size:9px;color:#888;letter-spacing:1px">STUDENT ID · ' + e(c.session) + '</div></div>';
    return '<div style="' + W + 'background:#fff;color:#111;border:1px solid #ddd"><div style="height:62px;background:' + ac + ';color:#fff;display:flex;align-items:center;gap:10px;padding:0 16px">' + A.logo(40) + '<div><div style="font-size:14px;font-weight:800">' + e(c.name) + '</div><div style="font-size:9px;opacity:.9">' + e(c.address || '') + (c.phone ? ' · ' + e(c.phone) : '') + '</div></div></div><div style="display:flex;gap:16px;padding:14px 16px"><div style="width:104px;height:128px;background:' + ac + ';border:2px solid ' + ac + ';border-radius:8px;overflow:hidden;flex:none">' + ph + '</div><div style="flex:1"><div style="font-size:20px;font-weight:800;line-height:23px;margin-bottom:6px;color:' + ac + '">' + e(d.name) + '</div>' + info + '</div></div><div style="position:absolute;bottom:0;left:0;right:0;height:24px;background:' + ac + ';color:#fff;font-size:10px;text-align:center;line-height:24px;letter-spacing:2px">STUDENT ID CARD · ' + e(c.session) + '</div></div>';
  };
  A.cardBack = function (s, d) {
    var c = A.cfg, ac = c.accent, W = 'width:428px;height:270px;position:relative;overflow:hidden;font-family:\'Plus Jakarta Sans\',Arial,sans-serif;border-radius:16px;';
    var dark = s === 2, ln = dark ? '#fff' : '#555';
    return '<div style="' + W + (dark ? 'background:linear-gradient(135deg,#17123f,' + ac + ');color:#fff' : 'background:#fff;color:#111;border:1px solid #ddd') + ';padding:16px 20px"><div style="display:flex;gap:14px"><div style="flex:1;font-size:10px;line-height:14px"><div style="font-weight:800;font-size:12px;margin-bottom:4px">Terms &amp; Conditions</div>1. This card is property of ' + e(c.name) + '.<br>2. Carry it inside the academy at all times.<br>3. Report a lost card immediately; if found, please return it to the academy.<div style="margin-top:8px"><b style="font-size:11px">' + e(c.name) + '</b><br>' + e(c.address || '') + '<br>' + e(c.phone || '') + (c.phone2 ? ', ' + e(c.phone2) : '') + '</div></div><div style="background:#fff;padding:5px;border-radius:8px;flex:none;height:96px">' + qr('MERIT|' + d.name + '|' + d.cls + '|' + d.roll, 86) + '</div></div><div style="position:absolute;bottom:12px;left:20px;right:20px;display:flex;justify-content:space-between;align-items:flex-end;font-size:10px"><div style="text-align:center">' + (c.sign ? '<img src="' + c.sign + '" style="height:32px"><br>' : '<div style="height:32px"></div>') + '<div style="border-top:1px solid ' + ln + ';padding-top:2px;line-height:13px"><b>' + e(c.principal || '') + '</b> · ' + e(c.desig) + (c.pphone ? '<br>' + e(c.pphone) : '') + '</div></div>' + (c.stamp ? '<img src="' + c.stamp + '" style="height:46px;width:46px;object-fit:contain">' : '') + '<div style="opacity:.75">Valid: ' + e(d.session) + '</div></div></div>';
  };
  var CS = { sid: null, des: null };
  V.cards = function (p) {
    if (p.sid) { CS.sid = p.sid; p.sid = null; } var l = A.actives(); if (!CS.sid || !A.stu(CS.sid)) CS.sid = l[0] && l[0].id; if (!CS.des) CS.des = A.cfg.cardDesign || 1;
    if (!l.length) return { t: 'ID Cards', h: A.empty('Add students first') };
    var s = A.stu(CS.sid), d = A.cardData(s), sc = Math.min(1, (Math.min(window.innerWidth, 560) - 56) / 428);
    var box = function (h) { return '<div style="width:' + 428 * sc + 'px;height:' + 270 * sc + 'px;margin:0 auto 10px;direction:ltr"><div style="transform:scale(' + sc + ');transform-origin:0 0;width:428px;height:270px;box-shadow:0 6px 22px rgba(0,0,0,.25);border-radius:16px">' + h + '</div></div>'; };
    var h = '<select class="in" data-c="csid" style="margin-bottom:10px">' + l.map(function (x) { return '<option value="' + x.id + '"' + (x.id === CS.sid ? ' selected' : '') + '>' + e(x.name) + ' · ' + e(A.clsName(x.cls)) + ' · ' + (x.roll || '') + '</option>'; }).join('') + '</select>' + A.chips([[1, 'Classic'], [2, 'Modern'], [3, 'Minimal']], CS.des, 'cdes');
    h += '<div style="margin-top:10px">' + box(A.cardFront(+CS.des, d)) + box(A.cardBack(+CS.des, d)) + '</div>';
    h += '<div class="cw"><button class="btn sm" data-a="cphoto">' + A.ic('cam', 16) + ' ' + A.t('Photo') + '</button><button class="btn s sm" data-a="clock">' + A.ic('lock', 16) + ' ' + A.t(s.cardLock ? 'Unlock card' : 'Lock card') + '</button><button class="btn s sm" data-a="cshare">' + A.ic('share', 16) + ' PNG</button><button class="btn s sm" data-a="cpdf">' + A.ic('print', 16) + ' ' + A.t('Print / PDF') + '</button><button class="btn s sm" data-a="cbulk">' + A.ic('grid', 16) + ' ' + A.t('Bulk cards') + '</button></div>' + (s.cardLock ? '<div class="mu" style="margin-top:8px;font-size:12px">' + A.t('Card is locked: changes to student data will not change this card.') + '</div>' : '');
    return { t: 'ID Cards', h: h };
  };
  A.chg.csid = function (el) { CS.sid = el.value; A.refresh(); };
  X.cdes = function (el) { CS.des = +el.dataset.v; A.cfg.cardDesign = CS.des; A.saveCfg(); A.refresh(); };
  X.cphoto = function () { var s = A.stu(CS.sid); A.pickImage(260, function (d) { s.photo = d; if (s.cardLock) s.cardSnap = Object.assign({}, s.cardSnap, { photo: d }); A.save('students', s).then(A.refresh); }); };
  X.clock = function () { var s = A.stu(CS.sid); if (s.cardLock) { s.cardLock = false; s.cardSnap = null; } else { s.cardSnap = A.cardData(Object.assign({}, s, { cardLock: false })); s.cardLock = true; } A.save('students', s).then(function () { A.toast(A.t(s.cardLock ? 'Card locked' : 'Card unlocked')); A.refresh(); }); };
  X.cshare = function () {
    var s = A.stu(CS.sid), d = A.cardData(s), des = +CS.des;
    A.sheet('<div class="h">' + A.t('Share as image') + '</div><div class="cw"><button class="btn" data-a="cshf">' + A.t('Front') + '</button><button class="btn" data-a="cshb">' + A.t('Back') + '</button></div>');
  };
  function cimg(side) { var s = A.stu(CS.sid), d = A.cardData(s), h = side ? A.cardBack(+CS.des, d) : A.cardFront(+CS.des, d); A.closeOv(); A.toast(A.t('Please wait...')); return A.pngBlob('<div style="padding:0">' + h + '</div>', 428, 270, 3).then(function (b) { return A.shareFile(b, A.clean(s.name) + (side ? ' back' : ' front') + '.png', 'image/png'); }); }
  X.cshf = function () { return cimg(0); }; X.cshb = function () { return cimg(1); };
  function sheetPages(ids) {
    var pages = [], per = 8, sc = 0.757;
    for (var i = 0; i < ids.length; i += per) {
      var ch = ids.slice(i, i + per), f = '', b = '';
      ch.forEach(function (id, k) { var s = A.stu(id), d = A.cardData(s), x = (k % 2) * 340 + 20, y = Math.floor(k / 2) * 214 + 20, bx = (1 - k % 2) * 340 + 20; f += '<div style="position:absolute;left:' + x + 'px;top:' + y + 'px;width:324px;height:204px"><div style="transform:scale(' + sc + ');transform-origin:0 0;width:428px;height:270px">' + A.cardFront(+CS.des, d) + '</div></div>'; b += '<div style="position:absolute;left:' + bx + 'px;top:' + y + 'px;width:324px;height:204px"><div style="transform:scale(' + sc + ');transform-origin:0 0;width:428px;height:270px">' + A.cardBack(+CS.des, d) + '</div></div>'; });
      pages.push('<div class="dp" style="' + A.pageStyle() + '">' + f + '</div>', '<div class="dp" style="' + A.pageStyle() + '">' + b + '</div>');
    }
    return pages;
  }
  X.cpdf = function () { var s = A.stu(CS.sid); A.docOut('ID card ' + s.name, sheetPages([s.id]).slice(0, 2)); };
  X.cbulk = function () { A.sheet('<div class="h">' + A.t('Choose class') + '</div>' + A.chips(A.clsOpts(true), '', 'cbulk2')); };
  X.cbulk2 = function (el) { var ids = A.actives(el.dataset.v).map(function (s) { return s.id; }); A.closeOv(); if (!ids.length) return A.toast(A.t('No students')); A.docOut('ID cards', sheetPages(ids)); };
})();
