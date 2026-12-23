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
    var c = A.cfg; return '<div class="hd">' + A.logo(62) + '<div style="flex:1"><b>' + e(c.name) + '</b><small>' + e(c.address || '') + (c.phone ? ' · ' + e(c.phone) : '') + (c.phone2 ? ', ' + e(c.phone2) : '') + '</small></div><div class="r"><b style="font-size:15px">' + e(sub) + '</b><small>' + e(c.session) + '</small></div></div>';
  };
  A.dpage = function (inner, land, n, N) {
    return '<div class="dp" style="' + A.pageStyle(land) + ';padding:30px 30px 40px">' + inner + '<div class="ft"><span>' + e(A.cfg.name) + '</span><span>' + (N > 1 ? A.t('Page') + ' ' + n + '/' + N + ' · ' : '') + A.fd(A.today()) + '</span></div></div>';
  };
  A.signs = function (l1, l2) { var c = A.cfg; return '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px;font-size:11px"><div class="c" style="width:150px;border-top:1px solid #444;padding-top:4px">' + e(A.t(l1 || 'Receiver')) + '</div><div class="c" style="width:170px">' + (c.sign ? '<img src="' + c.sign + '" style="height:42px;max-width:160px"><br>' : '<div style="height:42px"></div>') + '<div style="border-top:1px solid #444;padding-top:4px">' + e(c.principal || '') + ' (' + e(A.t(c.desig || 'Principal')) + ')</div></div>' + (c.stamp ? '<img src="' + c.stamp + '" style="height:56px;width:56px;object-fit:contain">' : '') + '</div>'; };
  A.tablePages = function (title, head, rows, o) {
    o = o || {}; var land = !!o.land, per = o.per || (land ? 17 : 27), N = Math.max(1, Math.ceil(rows.length / per)), out = [];
    for (var p = 0; p < N; p++) {
      var r = rows.slice(p * per, (p + 1) * per);
      var t = '<table><tr>' + head.map(function (h) { return '<th>' + e(A.t(h)) + '</th>'; }).join('') + '</tr>' + r.map(function (x, i) { return '<tr' + (o.hl && o.hl(x) ? ' style="background:#f3f0ff;font-weight:bold"' : '') + '>' + x.map(function (c) { return '<td>' + (c == null ? '' : (String(c).charAt(0) === '<' ? c : e(c))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
      out.push(A.dpage(A.dhead(title) + (o.meta && p === 0 ? '<div style="font-size:12px;margin-bottom:8px">' + o.meta + '</div>' : '') + t + (p === N - 1 && o.after ? o.after : ''), land, p + 1, N));
    }
    return out;
  };

  /* ---- fees ---- */
  A.feeFor = function (sid, ym) {
    var f = A.feeOf(sid, ym); if (f) return f; var s = A.stu(sid), c = A.cls(s.cls);
    return { id: A.feeId(sid, ym), sid: sid, month: ym, items: [{ n: 'Monthly fee', a: A.num(s.fee) || (c ? A.num(c.fee) : 0) }], disc: A.num(s.disc), fine: 0, pays: [], draft: 1 };
  };
  A.stuLine = function (s) { return e(s.name) + ' ' + (A.cfg.lang === 'ur' ? 'ولد' : 's/o') + ' ' + e(s.father || '-') + ' · ' + A.t('Class') + ' ' + e(A.clsName(s.cls)) + ' · ' + A.t('Roll') + ' ' + e(s.roll || '-'); };
  function challanBlock(sid, ym, copy) {
    var s = A.stu(sid), f = A.feeFor(sid, ym), tot = A.feeTotal(f), paid = A.paidOf(f), bal = Math.max(0, tot - paid), due = ym + '-10';
    var items = f.items.map(function (i) { return '<tr><td>' + e(A.t(i.n)) + '</td><td class="r">' + A.num(i.a).toLocaleString() + '</td></tr>'; }).join('');
    if (A.num(f.fine)) items += '<tr><td>' + A.t('Fine') + '</td><td class="r">' + A.num(f.fine).toLocaleString() + '</td></tr>';
    if (A.num(f.disc)) items += '<tr><td>' + A.t('Discount') + '</td><td class="r">- ' + A.num(f.disc).toLocaleString() + '</td></tr>';
    return '<div style="height:512px;border:2px dashed #888;padding:14px;margin-bottom:8px;position:relative">' + A.dhead('FEE CHALLAN') + '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:8px"><span><b>' + e(copy) + '</b></span><span>' + A.t('Month') + ': <b>' + e(A.mname(ym)) + '</b> · ' + A.t('Due date') + ': <b>' + A.fd(due) + '</b></span></div><div style="font-size:13px;margin-bottom:8px">' + A.stuLine(s) + (s.fphone ? ' · ' + e(s.fphone) : '') + '</div><table><tr><th>' + A.t('Description') + '</th><th class="r" style="width:120px">' + A.t('Amount') + ' (Rs)</th></tr>' + items + '<tr><td><b>' + A.t('Total') + '</b></td><td class="r"><b>' + tot.toLocaleString() + '</b></td></tr>' + (paid ? '<tr><td>' + A.t('Paid') + '</td><td class="r">' + paid.toLocaleString() + '</td></tr>' : '') + '<tr><td><b>' + A.t('Payable') + '</b></td><td class="r"><b style="font-size:15px">' + bal.toLocaleString() + '</b></td></tr></table><div style="font-size:11px;margin-top:6px;color:#444">' + A.words(bal) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Receiver') + '</div>';
  }
  A.challanPages = function (ids, ym) {
    var pages = [], N = Math.ceil(ids.length / 2);
    for (var i = 0; i < ids.length; i += 2) {
      var h = challanBlock(ids[i], ym, 'Student copy') + (ids[i + 1] ? challanBlock(ids[i + 1], ym, 'Student copy') : '');
      pages.push('<div class="dp" style="' + A.pageStyle() + ';padding:20px 30px">' + h + '</div>');
    }
    return pages;
  };
  A.receiptPages = function (sid, ym, idx) {
    var s = A.stu(sid), f = A.feeFor(sid, ym), tot = A.feeTotal(f), p = f.pays[idx != null ? idx : f.pays.length - 1] || { a: 0, d: A.today(), r: '' }, paid = A.paidOf(f);
    var blk = function (c) {
      return '<div style="height:500px;border:2px solid #4b3fc4;padding:14px;margin-bottom:12px">' + A.dhead('FEE RECEIPT') + '<div style="display:flex;justify-content:space-between;font-size:12px"><span>' + A.t('Receipt No') + ': <b>' + e(p.r || '-') + '</b></span><span>' + A.t('Date') + ': <b>' + A.fd(p.d) + '</b></span><span><b>' + e(c) + '</b></span></div><div style="font-size:13px;margin:10px 0">' + A.stuLine(s) + '</div><table><tr><th>' + A.t('Description') + '</th><th class="r" style="width:120px">' + A.t('Amount') + ' (Rs)</th></tr>' + f.items.map(function (i) { return '<tr><td>' + e(A.t(i.n)) + '</td><td class="r">' + A.num(i.a).toLocaleString() + '</td></tr>'; }).join('') + (A.num(f.fine) ? '<tr><td>' + A.t('Fine') + '</td><td class="r">' + A.num(f.fine).toLocaleString() + '</td></tr>' : '') + (A.num(f.disc) ? '<tr><td>' + A.t('Discount') + '</td><td class="r">- ' + A.num(f.disc).toLocaleString() + '</td></tr>' : '') + '<tr><td>' + A.t('Month') + ' ' + e(A.mname(ym)) + ' ' + A.t('Total') + '</td><td class="r">' + tot.toLocaleString() + '</td></tr><tr><td><b>' + A.t('Received now') + ' (' + e(A.t(p.m === 'bank' ? 'Bank' : p.m === 'jazz' ? 'JazzCash/Easypaisa' : 'Cash')) + ')</b></td><td class="r"><b style="font-size:15px">' + A.num(p.a).toLocaleString() + '</b></td></tr><tr><td>' + A.t('Balance') + '</td><td class="r">' + Math.max(0, tot - paid).toLocaleString() + '</td></tr></table><div style="font-size:11px;margin-top:6px;color:#444">' + A.words(A.num(p.a)) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Parent') + '</div>';
    };
    return ['<div class="dp" style="' + A.pageStyle() + ';padding:20px 30px">' + blk('Student copy') + blk('Office copy') + '</div>'];
  };
  A.feeHistoryPages = function (sid) {
    var s = A.stu(sid), fs = A.sortBy(A.D.fees.filter(function (f) { return f.sid === sid; }), function (f) { return f.month; }), T = 0, P = 0;
    var rows = fs.map(function (f) { var t = A.feeTotal(f), p = A.paidOf(f); T += t; P += p; var lp = f.pays.length ? f.pays[f.pays.length - 1].d : ''; return [A.mname(f.month), f.items.map(function (i) { return A.t(i.n); }).join(', '), t.toLocaleString(), p.toLocaleString(), Math.max(0, t - p).toLocaleString(), A.fd(lp)]; });
    rows.push(['<b>' + A.t('Total') + '</b>', '', '<b>' + T.toLocaleString() + '</b>', '<b>' + P.toLocaleString() + '</b>', '<b>' + Math.max(0, T - P).toLocaleString() + '</b>', '']);
    return A.tablePages('FEE HISTORY', ['Month', 'Items', 'Total', 'Paid', 'Balance', 'Last paid'], rows, { meta: '<b>' + A.stuLine(s) + '</b>', per: 22 });
  };
  A.salaryPages = function (id) {
    var sl = A.get('salaries', id), st = A.get('staff', sl.staff);
    var blk = function (c) { return '<div style="height:430px;border:2px solid #4b3fc4;padding:14px;margin-bottom:12px">' + A.dhead('SALARY SLIP') + '<div style="display:flex;justify-content:space-between;font-size:12px"><span><b>' + e(c) + '</b></span><span>' + A.t('Date') + ': <b>' + A.fd(sl.date) + '</b></span></div><table style="margin-top:10px"><tr><td style="width:40%">' + A.t('Name') + '</td><td><b>' + e(st.name) + '</b></td></tr><tr><td>' + A.t('Designation') + '</td><td>' + e(st.role || '-') + '</td></tr><tr><td>' + A.t('Month') + '</td><td>' + e(A.mname(sl.month)) + '</td></tr><tr><td>' + A.t('Salary') + '</td><td>Rs ' + A.num(st.salary).toLocaleString() + '</td></tr><tr><td><b>' + A.t('Amount paid') + '</b></td><td><b style="font-size:16px">Rs ' + A.num(sl.amt).toLocaleString() + '</b></td></tr>' + (sl.note ? '<tr><td>' + A.t('Note') + '</td><td>' + e(sl.note) + '</td></tr>' : '') + '</table><div style="font-size:11px;margin-top:6px;color:#444">' + A.words(A.num(sl.amt)) + ' ' + A.t('Rupees only') + '</div>' + A.signs('Receiver') + '</div>'; };
    return ['<div class="dp" style="' + A.pageStyle() + ';padding:20px 30px">' + blk('Staff copy') + blk('Office copy') + '</div>'];
  };
  /* ---- result docs ---- */
  A.classResultPages = function (ex, only) {
    var R = A.ranked(ex), subs = ex.subjects, c = A.clsName(ex.classId), land = subs.length > 4;
    var list = R.list; if (only) list = list.filter(only);
    var rows = list.map(function (x) { var r = x.r; return [x.s.roll || '', x.s.name, x.s.father || ''].concat(r.rows.map(function (q) { return q.has ? (q.abs ? 'A' : q.o) : '-'; })).concat([r.any ? r.obt + '/' + r.tot : '-', r.any ? r.pct + '%' : '-', r.any ? r.grade : '-', r.any ? (r.pass ? 'PASS' : 'FAIL') : '-', x.pos ? A.ordinal(x.pos) : '-']); });
    var pass = R.sorted.filter(function (x) { return x.r.pass; }).length, fail = R.sorted.length - pass, top = R.sorted[0];
    var meta = '<b>' + e(ex.name) + '</b> · ' + A.t('Class') + ' ' + e(c) + ' · ' + A.t('Pass') + ': <b>' + pass + '</b> · ' + A.t('Fail') + ': <b>' + fail + '</b> · ' + A.t('Pass %') + ': <b>' + A.pct(pass, R.sorted.length) + '%</b>' + (top ? ' · ' + A.t('1st') + ': <b>' + e(top.s.name) + ' (' + top.r.obt + ')</b>' : '');
    return A.tablePages('RESULT SHEET', ['Roll', 'Name', 'Father'].concat(subs.map(function (s) { return s.n + ' (' + s.t + ')'; })).concat(['Total', '%', 'Grade', 'Result', 'Pos']), rows, { land: land, meta: meta, hl: function (x) { return x[x.length - 1] === '1st'; } });
  };
  A.subjectSheetPages = function (ex, sn) {
    var sub = ex.subjects.find(function (s) { return s.n === sn; }), R = A.ranked(ex);
    var rows = R.list.map(function (x) { var q = x.r.rows.find(function (z) { return z.n === sn; }); var p = q.has && sub.t ? q.o * 100 / sub.t : 0; return [x.s.roll || '', x.s.name, x.s.father || '', q.has ? (q.abs ? 'A' : q.o) : '-', sub.t, q.has ? A.grade(p) : '-', q.has ? (q.ok ? 'PASS' : 'FAIL') : '-']; });
    return A.tablePages('SUBJECT RESULT', ['Roll', 'Name', 'Father', 'Obtained', 'Total', 'Grade', 'Result'], rows, { meta: '<b>' + e(sn) + '</b> · ' + e(ex.name) + ' · ' + A.t('Class') + ' ' + e(A.clsName(ex.classId)) });
  };
  A.boardCardHtml = function (ex, sid, ps) {
    var s = A.stu(sid), r = A.calc(ex, sid), R = A.ranked(ex), x = R.list.find(function (z) { return z.s.id === sid; }), c = A.cfg;
    var rows = r.rows.map(function (q, i) { var p = q.t ? q.o * 100 / q.t : 0; return '<tr><td class="c">' + (i + 1) + '</td><td>' + e(q.n) + '</td><td class="c">' + q.t + '</td><td class="c"><b>' + (q.has ? (q.abs ? 'A' : q.o) : '-') + '</b></td><td class="c">' + (q.has ? A.grade(p) : '-') + '</td><td class="c">' + (q.has ? (q.ok ? 'Pass' : 'Fail') : '-') + '</td></tr>'; }).join('');
    return '<div style="border:4px double #4b3fc4;padding:16px;height:' + (ps || 520) + 'px;position:relative"><div style="text-align:center"><div style="display:flex;justify-content:center">' + A.logo(54) + '</div><div style="font-size:11px;letter-spacing:1px;color:#444;margin-top:4px">' + e(ex.board || 'Board') + ' · ' + A.t('Pattern result card') + '</div><div style="font-size:20px;font-weight:800;color:#2b2380">' + e(c.name) + '</div><div style="font-size:14px;font-weight:700;margin-top:3px">' + e(ex.name) + ' ' + e(ex.year || '') + ' · ' + A.t('Class') + ' ' + e(A.clsName(ex.classId)) + '</div></div>' +
      '<div style="display:flex;gap:12px;margin:12px 0;font-size:13px"><div style="flex:1;line-height:24px"><div>' + A.t('Name') + ': <b>' + e(s.name) + '</b></div><div>' + A.t('Father name') + ': <b>' + e(s.father || '-') + '</b></div><div>' + A.t('Roll No') + ': <b>' + e(s.roll || '-') + '</b> · ' + A.t('Session') + ': <b>' + e(c.session) + '</b></div></div>' + (s.photo ? '<img src="' + s.photo + '" style="width:70px;height:84px;object-fit:cover;border:1px solid #666">' : '') + '</div>' +
      '<table><tr><th class="c">#</th><th>' + A.t('Subject') + '</th><th class="c">' + A.t('Total') + '</th><th class="c">' + A.t('Obtained') + '</th><th class="c">' + A.t('Grade') + '</th><th class="c">' + A.t('Result') + '</th></tr>' + rows + '<tr><td></td><td><b>' + A.t('Grand total') + '</b></td><td class="c"><b>' + r.tot + '</b></td><td class="c"><b>' + r.obt + '</b></td><td class="c"><b>' + r.grade + '</b></td><td class="c"><b>' + (r.pass ? 'PASS' : 'FAIL') + '</b></td></tr></table>' +
      '<div style="display:flex;justify-content:space-around;margin-top:10px;font-size:13px"><span>' + A.t('Percentage') + ': <b>' + r.pct + '%</b></span><span>' + A.t('Grade') + ': <b>' + r.grade + '</b></span><span>' + A.t('Position') + ': <b>' + (x && x.pos ? A.ordinal(x.pos) : '-') + '</b></span></div>' + A.signs('Parent') + '<div style="position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:8px;color:#777">' + A.t('Academy-issued result card in board pattern. Not an official board document.') + '</div></div>';
  };
  A.boardCardPages = function (ex, ids) { return ids.map(function (id) { return '<div class="dp" style="' + A.pageStyle() + ';padding:30px">' + A.boardCardHtml(ex, id, 640) + '</div>'; }); };
  A.attReportPages = function (ym, cid) {
    var days = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), ss = A.actives(cid), hol = A.holMap();
    var head = ['Roll', 'Name']; for (var d = 1; d <= days; d++) head.push(String(d)); head.push('P', 'A', 'L', '%');
    var rows = ss.map(function (s) {
      var r = [s.roll || '', s.name], p = 0, a = 0, l = 0;
      for (var d = 1; d <= days; d++) { var k = ym + '-' + A.p2(d), v = A.attGet(k, s.id); if (v === 'P') p++; if (v === 'A') a++; if (v === 'L') l++; r.push(v || (hol[k] ? '·' : '')); }
      return r.concat([p, a, l, A.pct(p, p + a + l) + '%']);
    });
    return A.tablePages('ATTENDANCE REPORT', head, rows, { land: true, per: 18, meta: '<b>' + e(A.mname(ym)) + '</b> · ' + A.t('Class') + ' ' + e(cid ? A.clsName(cid) : A.t('All')) });
  };
})();
