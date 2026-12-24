'use strict';
(function () {
  var A = window.A, e = A.esc;
  /* ---- results logic ---- */
  A.calc = function (ex, sid) {
    var m = (ex.marks || {})[sid] || {}, rows = [], tot = 0, obt = 0, pass = true, any = false;
    ex.subjects.forEach(function (s) {
      var raw = m[s.n], has = raw !== undefined && raw !== '' && raw !== null, o = has ? A.num(raw) : 0, abs = has && /^a/i.test(String(raw));
      if (abs) o = 0; if (has) any = true;
      tot += A.num(s.t); obt += o; var ok = has && o >= A.num(s.t) * A.cfg.subjPct / 100; if (!ok) pass = false;
      rows.push({ n: s.n, t: A.num(s.t), o: o, has: has, abs: abs, ok: ok, raw: raw });
    });
    var pct = tot ? obt * 100 / tot : 0; if (pct < A.cfg.passPct) pass = false;
    return { rows: rows, tot: tot, obt: obt, pct: Math.round(pct * 10) / 10, grade: A.grade(pct), pass: pass && any, any: any };
  };
  A.ranked = function (ex) {
    var ss = A.actives(ex.classId).concat(A.D.students.filter(function (s) { return s.status === 'left' && s.cls === ex.classId && ((ex.marks || {})[s.id]); }));
    var l = ss.map(function (s) { return { s: s, r: A.calc(ex, s.id) }; });
    var sorted = l.filter(function (x) { return x.r.any; }).sort(function (a, b) { return b.r.obt - a.r.obt; }), pos = 0, last = null, i = 0;
    sorted.forEach(function (x) { i++; if (last === null || x.r.obt !== last) { pos = i; last = x.r.obt; } x.pos = x.r.pass ? pos : 0; x.rank = pos; });
    l.sort(function (a, b) { return (A.num(a.s.roll) - A.num(b.s.roll)); });
    return { list: l, sorted: sorted };
  };
  A.ordinal = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  /* ---- layout helpers ---- */
  A.dhead = function (sub) {
    var c = A.cfg, ph = [c.phone, c.phone2].filter(Boolean).join(', ');
    return '<div class="hd"><div class="hl">' + A.logo(64) + '</div><div class="hn"><b class="an">' + e(c.name) + '</b><small class="ad">' + e(c.address || '') + (ph ? ' · ' + e(ph) : '') + '</small></div><div class="hr"><b class="ht">' + e(sub) + '</b><small>' + e(c.session) + '</small></div></div>';
  };
  A.pg = function (inner, land, pad) { return '<div class="dp ds' + (A.cfg.docStyle || 1) + '" style="' + A.pageStyle(land) + ';padding:' + (pad || '30px 30px 40px') + '">' + inner + '</div>'; };
  A.dpage = function (inner, land, n, N) {
    return A.pg(inner + '<div class="ft"><span>' + e(A.cfg.name) + '</span><span>' + (N > 1 ? A.t('Page') + ' ' + n + '/' + N + ' · ' : '') + A.fd(A.today()) + '</span></div>', land);
  };
  A.signs = function (l1) {
    var c = A.cfg;
    return '<div class="sg"><div><div style="height:42px"></div><div class="ln">' + e(A.t(l1 || 'Receiver')) + '</div></div><div>' + (c.sign ? '<img src="' + c.sign + '" style="height:42px;max-width:160px"><br>' : '<div style="height:42px"></div>') + '<div class="ln">' + e(c.principal || '') + ' (' + e(A.t(c.desig || 'Principal')) + ')' + (c.pphone ? '<br>' + e(c.pphone) : '') + '</div></div>' + (c.stamp ? '<img src="' + c.stamp + '" style="height:56px;width:56px;object-fit:contain">' : '') + '</div>';
  };
  A.tablePages = function (title, head, rows, o) {
    o = o || {}; var land = !!o.land, per = o.per || (land ? 17 : 27), N = Math.max(1, Math.ceil(rows.length / per)), out = [];
    for (var p = 0; p < N; p++) {
      var r = rows.slice(p * per, (p + 1) * per);
      var t = '<table' + (o.cls ? ' class="' + o.cls + '"' : '') + '><tr>' + head.map(function (h) { return '<th>' + e(A.t(h)) + '</th>'; }).join('') + '</tr>' + r.map(function (x) { return '<tr' + (o.hl && o.hl(x) ? ' class="hlr"' : '') + '>' + x.map(function (c) { return '<td>' + (c == null ? '' : (String(c).charAt(0) === '<' ? c : e(c))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
      out.push(A.dpage(A.dhead(title) + (o.meta && p === 0 ? '<div class="meta">' + o.meta + '</div>' : '') + t + (p === N - 1 && o.after ? o.after : ''), land, p + 1, N));
    }
    return out;
  };
  A.abbr = function (n, t) {
    var k = { english: 'ENG', urdu: 'Urdu', mathematics: 'Math', maths: 'Math', physics: 'PHY', chemistry: 'CHM', biology: 'BIO', islamiat: 'ISL', 'pak studies': 'P.S', 'pakistan studies': 'P.S', computer: 'COM', 'computer science': 'COM', 'tarjuma tul quran': 'T.Q', 'tarjuma-tul-quran': 'T.Q', quran: 'T.Q', general: 'Gen', science: 'Sci' };
    var a = k[String(n).toLowerCase().trim()] || (String(n).length > 6 ? String(n).slice(0, 3).toUpperCase() : n);
    return a + '(' + t + ')';
  };

  /* ---- fees ---- */
  A.feeFor = function (sid, ym) {
    var f = A.feeOf(sid, ym); if (f) return f; var s = A.stu(sid), c = A.cls(s.cls);
    return { id: A.feeId(sid, ym), sid: sid, month: ym, items: [{ n: 'Monthly fee', a: A.num(s.fee) || (c ? A.num(c.fee) : 0) }], disc: A.num(s.disc), fine: 0, pays: [], draft: 1 };
  };
  A.stuLine = function (s) { return e(s.name) + ' ' + (A.cfg.lang === 'ur' ? 'ولد' : 's/o') + ' ' + e(s.father || '-') + ' · ' + A.t('Class') + ' ' + e(A.clsName(s.cls)) + ' · ' + A.t('Roll') + ' ' + e(s.roll || '-'); };
  function feeRows(f) {
    var r = f.items.map(function (i) { return '<tr><td>' + e(A.t(i.n)) + '</td><td class="r">' + A.num(i.a).toLocaleString() + '</td></tr>'; }).join('');
    if (A.num(f.fine)) r += '<tr><td>' + A.t('Fine') + '</td><td class="r">' + A.num(f.fine).toLocaleString() + '</td></tr>';
    if (A.num(f.disc)) r += '<tr><td>' + A.t('Discount') + '</td><td class="r">- ' + A.num(f.disc).toLocaleString() + '</td></tr>';
    return r;
  }
  function challanBlock(sid, ym, copy) {
    var s = A.stu(sid), f = A.feeFor(sid, ym), tot = A.feeTotal(f), paid = A.paidOf(f), bal = Math.max(0, tot - paid), due = ym + '-10';
    return '<div class="bx dsh" style="height:512px">' + A.dhead('FEE CHALLAN') + '<div style="display:flex;justify-content:space-between;margin-bottom:8px"><span><b>' + e(copy) + '</b></span><span>' + A.t('Month') + ': <b>' + e(A.mname(ym)) + '</b> · ' + A.t('Due date') + ': <b>' + A.fd(due) + '</b></span></div><div style="font-size:1.08em;margin-bottom:8px">' + A.stuLine(s) + (s.fphone ? ' · ' + e(s.fphone) : '') + '</div><table><tr><th>' + A.t('Description') + '</th><th class="r" style="width:120px">' + A.t('Amount') + ' (Rs)</th></tr>' + feeRows(f) + '<tr><td><b>' + A.t('Total') + '</b></td><td class="r"><b>' + tot.toLocaleString() + '</b></td></tr>' + (paid ? '<tr><td>' + A.t('Paid') + '</td><td class="r">' + paid.toLocaleString() + '</td></tr>' : '') + '<tr><td><b>' + A.t('Payable') + '</b></td><td class="r"><b class="big">' + bal.toLocaleString() + '</b></td></tr></table><div class="w">' + A.words(bal) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Receiver') + '</div>';
  }
  A.challanPages = function (ids, ym) {
    var pages = [];
    for (var i = 0; i < ids.length; i += 2) pages.push(A.pg(challanBlock(ids[i], ym, 'Student copy') + (ids[i + 1] ? challanBlock(ids[i + 1], ym, 'Student copy') : ''), false, '20px 30px'));
    return pages;
  };
  A.receiptPages = function (sid, ym, idx) {
    var s = A.stu(sid), f = A.feeFor(sid, ym), tot = A.feeTotal(f), p = f.pays[idx != null ? idx : f.pays.length - 1] || { a: 0, d: A.today(), r: '' }, paid = A.paidOf(f);
    var blk = function (c) {
      return '<div class="bx" style="height:500px">' + A.dhead('FEE RECEIPT') + '<div style="display:flex;justify-content:space-between"><span>' + A.t('Receipt No') + ': <b>' + e(p.r || '-') + '</b></span><span>' + A.t('Date') + ': <b>' + A.fd(p.d) + '</b></span><span><b>' + e(c) + '</b></span></div><div style="font-size:1.08em;margin:10px 0">' + A.stuLine(s) + '</div><table><tr><th>' + A.t('Description') + '</th><th class="r" style="width:120px">' + A.t('Amount') + ' (Rs)</th></tr>' + feeRows(f) + '<tr><td>' + A.t('Month') + ' ' + e(A.mname(ym)) + ' ' + A.t('Total') + '</td><td class="r">' + tot.toLocaleString() + '</td></tr><tr><td><b>' + A.t('Received now') + ' (' + e(A.t(p.m === 'bank' ? 'Bank' : p.m === 'jazz' ? 'JazzCash/Easypaisa' : 'Cash')) + ')</b></td><td class="r"><b class="big">' + A.num(p.a).toLocaleString() + '</b></td></tr><tr><td>' + A.t('Balance') + '</td><td class="r">' + Math.max(0, tot - paid).toLocaleString() + '</td></tr></table><div class="w">' + A.words(A.num(p.a)) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Parent') + '</div>';
    };
    return [A.pg(blk('Student copy') + blk('Office copy'), false, '20px 30px')];
  };
  A.feeHistoryPages = function (sid) {
    var s = A.stu(sid), fs = A.sortBy(A.D.fees.filter(function (f) { return f.sid === sid; }), function (f) { return f.month; }), T = 0, P = 0;
    var rows = fs.map(function (f) { var t = A.feeTotal(f), p = A.paidOf(f); T += t; P += p; var lp = f.pays.length ? f.pays[f.pays.length - 1].d : ''; return [A.mname(f.month), f.items.map(function (i) { return A.t(i.n); }).join(', '), t.toLocaleString(), p.toLocaleString(), Math.max(0, t - p).toLocaleString(), A.fd(lp)]; });
    rows.push(['<b>' + A.t('Total') + '</b>', '', '<b>' + T.toLocaleString() + '</b>', '<b>' + P.toLocaleString() + '</b>', '<b>' + Math.max(0, T - P).toLocaleString() + '</b>', '']);
    return A.tablePages('FEE HISTORY', ['Month', 'Items', 'Total', 'Paid', 'Balance', 'Last paid'], rows, { meta: '<b>' + A.stuLine(s) + '</b>', per: 22 });
  };
  A.salaryPages = function (id) {
    var sl = A.get('salaries', id), st = A.get('staff', sl.staff);
    var blk = function (c) { return '<div class="bx" style="height:430px">' + A.dhead('SALARY SLIP') + '<div style="display:flex;justify-content:space-between"><span><b>' + e(c) + '</b></span><span>' + A.t('Date') + ': <b>' + A.fd(sl.date) + '</b></span></div><table style="margin-top:10px"><tr><td style="width:40%">' + A.t('Name') + '</td><td><b>' + e(st.name) + '</b></td></tr><tr><td>' + A.t('Designation') + '</td><td>' + e(st.role || '-') + '</td></tr><tr><td>' + A.t('Month') + '</td><td>' + e(A.mname(sl.month)) + '</td></tr><tr><td>' + A.t('Salary') + '</td><td>Rs ' + A.num(st.salary).toLocaleString() + '</td></tr><tr><td><b>' + A.t('Amount paid') + '</b></td><td><b class="big">Rs ' + A.num(sl.amt).toLocaleString() + '</b></td></tr>' + (sl.note ? '<tr><td>' + A.t('Note') + '</td><td>' + e(sl.note) + '</td></tr>' : '') + '</table><div class="w">' + A.words(A.num(sl.amt)) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Receiver') + '</div>'; };
    return [A.pg(blk('Staff copy') + blk('Office copy'), false, '20px 30px')];
  };
  /* ---- result docs ---- */
  A.classResultPages = function (ex, only) {
    var R = A.ranked(ex), subs = ex.subjects, c = A.clsName(ex.classId), land = subs.length > 3;
    var list = R.list; if (only) list = list.filter(only);
    var pass = R.sorted.filter(function (x) { return x.r.pass; }).length, fail = R.sorted.length - pass, top = R.sorted[0];
    var per = land ? 24 : 36, N = Math.max(1, Math.ceil(list.length / per)), out = [];
    var head = '<tr><th rowspan="2">Sr#</th><th rowspan="2">' + A.t('Student Name') + '</th><th rowspan="2">' + A.t('Father Name') + '</th><th colspan="' + subs.length + '" class="c">' + A.t('Subjects') + '</th><th rowspan="2">' + A.t('Obtained Marks') + '</th><th rowspan="2">' + A.t('Total Marks') + '</th><th rowspan="2">' + A.t('Percentage') + '</th><th rowspan="2">' + A.t('Position') + '</th><th rowspan="2">' + A.t('Remarks') + '</th></tr><tr>' + subs.map(function (s) { return '<th class="c">' + e(A.abbr(s.n, s.t)) + '</th>'; }).join('') + '</tr>';
    for (var pn = 0; pn < N; pn++) {
      var rows = list.slice(pn * per, (pn + 1) * per).map(function (x, i) {
        var r = x.r, n = pn * per + i + 1;
        return '<tr><td class="c">' + n + '</td><td>' + e(x.s.name) + '</td><td>' + e(x.s.father || '') + '</td>' + r.rows.map(function (q) { return '<td class="c">' + (q.has ? (q.abs ? '<span class="ab">Absent</span>' : q.o) : '-') + '</td>'; }).join('') + '<td class="c"><b>' + (r.any ? r.obt : '-') + '</b></td><td class="c">' + r.tot + '</td><td class="c">' + (r.any ? r.pct.toFixed(2) + '%' : '-') + '</td><td class="c">' + (r.any ? A.ordinal(x.rank) : '-') + '</td><td class="c">' + (r.any ? (r.pass ? 'Pass' : '<span class="ab">Fail</span>') : '-') + '</td></tr>';
      }).join('');
      out.push(A.dpage(A.dhead('Class ' + c + ' Result Card') + '<div class="meta"><b>' + e(ex.name) + '</b> ' + e(ex.year || '') + ' · ' + A.t('Pass') + ': <b>' + pass + '</b> · ' + A.t('Fail') + ': <b>' + fail + '</b> · ' + A.t('Pass %') + ': <b>' + A.pct(pass, R.sorted.length) + '%</b>' + (top ? ' · ' + A.t('1st') + ': <b>' + e(top.s.name) + ' (' + top.r.obt + ')</b>' : '') + '</div><table class="cmp">' + head + rows + '</table>', land, pn + 1, N));
    }
    return out;
  };
  /* award list / attendance sheet: class students auto-filled, marks optional */
  A.awardPages = function (o) {
    var ss = A.actives(o.cid), total = A.num(o.total) || 0, rows = [], pres = 0, abs = 0, any = false;
    ss.forEach(function (s, i) {
      var raw = o.marks ? o.marks[s.id] : undefined, has = raw !== undefined && raw !== '' && raw !== null, ab = has && /^a/i.test(String(raw));
      if (has) { any = true; if (ab) abs++; else pres++; }
      rows.push({ n: i + 1, s: s, has: has, ab: ab, v: has ? (ab ? 'Absent' : raw) : '' });
    });
    var per = 26, N = Math.max(1, Math.ceil(rows.length / per)), out = [], dt = o.date ? A.fd(o.date) : '';
    for (var p = 0; p < N; p++) {
      var tb = '<table class="tall"><tr><th class="c" style="width:50px">Sr.</th><th>' + A.t('Student Name') + '</th><th>' + A.t('Father Name') + '</th><th class="c" style="width:110px">' + A.t('Obtained') + '</th><th class="c" style="width:80px">' + A.t('Total') + '</th></tr>' + rows.slice(p * per, (p + 1) * per).map(function (r) { return '<tr><td class="c">' + r.n + '</td><td>' + e(r.s.name) + '</td><td>' + e(r.s.father || '') + '</td><td class="c">' + (r.ab ? '<span class="ab">Absent</span>' : '<b>' + e(r.v) + '</b>') + '</td><td class="c">' + (total || '') + '</td></tr>'; }).join('') + '</table>';
      var mt = '<table class="mt"><tr><td>' + A.t('Class') + ': <span>' + e(A.clsName(o.cid)) + '</span></td><td>' + A.t('Date') + ': <span>' + e(dt) + '</span></td><td>' + A.t('Subject') + ': <span>' + e(o.subject || '') + '</span></td><td>' + e(o.gts || '') + '</td></tr><tr><td>' + A.t('Total Students') + ': <span>' + rows.length + '</span></td><td>' + A.t('Present') + ': <span>' + (any ? A.p2(pres) : '') + '</span></td><td>' + A.t('Absent') + ': <span>' + (any ? A.p2(abs) : '') + '</span></td><td>' + A.t('Total Marks') + ': <span>' + (total || '') + '</span></td></tr></table>';
      var note = p === N - 1 && abs ? '<div class="nt">' + A.t('Note') + ': ' + rows.filter(function (r) { return r.ab; }).map(function (r) { return e(r.s.name); }).join(', ') + ' - ' + A.t('Absent') + ' (' + A.p2(abs) + ')</div>' : '';
      var sgn = p === N - 1 ? '<div class="sg" style="margin-top:14px"><div class="ln">' + A.t('Signature Teacher') + ':</div><div class="ln">' + A.t('Signature Principal') + ':</div></div>' : '';
      out.push(A.dpage(A.dhead(o.title || 'AWARD LIST') + mt + tb + note + sgn, false, p + 1, N));
    }
    return out;
  };
  A.subjectSheetPages = function (ex, sn) {
    var sub = ex.subjects.find(function (s) { return s.n === sn; }), marks = {};
    Object.keys(ex.marks || {}).forEach(function (sid) { marks[sid] = (ex.marks[sid] || {})[sn]; });
    return A.awardPages({ cid: ex.classId, subject: sn, total: sub ? sub.t : 0, date: A.today(), gts: ex.name, marks: marks, title: 'AWARD LIST' });
  };
  A.boardCardHtml = function (ex, sid, ps) {
    var s = A.stu(sid), r = A.calc(ex, sid), R = A.ranked(ex), x = R.list.find(function (z) { return z.s.id === sid; }), c = A.cfg;
    var rows = r.rows.map(function (q, i) { var p = q.t ? q.o * 100 / q.t : 0; return '<tr><td class="c">' + (i + 1) + '</td><td>' + e(q.n) + '</td><td class="c">' + q.t + '</td><td class="c"><b>' + (q.has ? (q.abs ? 'A' : q.o) : '-') + '</b></td><td class="c">' + (q.has ? A.grade(p) : '-') + '</td><td class="c">' + (q.has ? (q.ok ? 'Pass' : 'Fail') : '-') + '</td></tr>'; }).join('');
    return '<div class="bx" style="border-style:double;border-width:5px;height:' + (ps || 520) + 'px">' + A.dhead('Result Card') + '<div style="text-align:center;margin:-2px 0 6px"><div style="letter-spacing:1px;color:#444">' + e(ex.board || 'Board') + ' · ' + A.t('Pattern result card') + '</div><div class="big">' + e(ex.name) + ' ' + e(ex.year || '') + ' · ' + A.t('Class') + ' ' + e(A.clsName(ex.classId)) + '</div></div>' +
      '<div style="display:flex;gap:12px;margin:10px 0;font-size:1.08em"><div style="flex:1;line-height:2"><div>' + A.t('Name') + ': <b>' + e(s.name) + '</b></div><div>' + A.t('Father name') + ': <b>' + e(s.father || '-') + '</b></div><div>' + A.t('Roll No') + ': <b>' + e(s.roll || '-') + '</b> · ' + A.t('Session') + ': <b>' + e(c.session) + '</b></div></div>' + (s.photo ? '<img src="' + s.photo + '" style="width:70px;height:84px;object-fit:cover;border:1px solid #666">' : '') + '</div>' +
      '<table><tr><th class="c">#</th><th>' + A.t('Subject') + '</th><th class="c">' + A.t('Total') + '</th><th class="c">' + A.t('Obtained') + '</th><th class="c">' + A.t('Grade') + '</th><th class="c">' + A.t('Result') + '</th></tr>' + rows + '<tr><td></td><td><b>' + A.t('Grand total') + '</b></td><td class="c"><b>' + r.tot + '</b></td><td class="c"><b>' + r.obt + '</b></td><td class="c"><b>' + r.grade + '</b></td><td class="c"><b>' + (r.pass ? 'PASS' : 'FAIL') + '</b></td></tr></table>' +
      '<div style="display:flex;justify-content:space-around;margin-top:10px;font-size:1.08em"><span>' + A.t('Percentage') + ': <b>' + r.pct + '%</b></span><span>' + A.t('Grade') + ': <b>' + r.grade + '</b></span><span>' + A.t('Position') + ': <b>' + (x && x.pos ? A.ordinal(x.pos) : '-') + '</b></span></div>' + A.signs('Parent') + '<div style="position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:.7em;color:#777">' + A.t('Academy-issued result card in board pattern. Not an official board document.') + '</div></div>';
  };
  A.boardCardPages = function (ex, ids) { return ids.map(function (id) { return A.pg(A.boardCardHtml(ex, id, 700), false, '30px'); }); };
  A.attReportPages = function (ym, cid) {
    var days = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), ss = A.actives(cid), hol = A.holMap();
    var head = ['Roll', 'Name']; for (var d = 1; d <= days; d++) head.push(String(d)); head.push('P', 'A', 'L', '%');
    var rows = ss.map(function (s) {
      var r = [s.roll || '', s.name], p = 0, a = 0, l = 0;
      for (var d = 1; d <= days; d++) { var k = ym + '-' + A.p2(d), v = A.attGet(k, s.id); if (v === 'P') p++; if (v === 'A') a++; if (v === 'L') l++; r.push(v || (hol[k] ? '·' : '')); }
      return r.concat([p, a, l, A.pct(p, p + a + l) + '%']);
    });
    return A.tablePages('ATTENDANCE REPORT', head, rows, { land: true, per: 18, cls: 'cmp', meta: '<b>' + e(A.mname(ym)) + '</b> · ' + A.t('Class') + ' ' + e(cid ? A.clsName(cid) : A.t('All')) });
  };
})();
