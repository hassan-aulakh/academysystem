'use strict';
(function () {
  var A = window.A, X = A.act, e = A.esc;
  Object.assign(A.UR, {
    'Style': 'اسٹائل', 'Font': 'فونٹ', 'Edit sheet': 'شیٹ میں ترمیم', 'Edit mode on': 'ایڈٹ موڈ آن', 'Edit mode off': 'ایڈٹ موڈ آف',
    'Tap "Edit sheet" then tap any text on the page to change it.': '"شیٹ میں ترمیم" دبائیں پھر صفحے پر کسی بھی لکھائی پر ٹیپ کر کے بدلیں۔',
    'Award list / Attendance sheet': 'ایوارڈ لسٹ / حاضری شیٹ', 'Award list': 'ایوارڈ لسٹ', 'Attendance sheet': 'حاضری شیٹ', 'Attendance + Award': 'حاضری + ایوارڈ', 'Type': 'قسم',
    'Take marks from exam (subject name must match)': 'امتحان سے نمبر لیں (مضمون کا نام وہی ہو)', 'No - blank marks': 'نہیں - خالی نمبر', 'Subject not found in that exam': 'اس امتحان میں یہ مضمون نہیں ملا',
    'Test no (GTS-09)': 'ٹیسٹ نمبر (GTS-09)', 'Total marks': 'کل نمبر', 'New sheet from class (auto fill)': 'کلاس سے نئی شیٹ (خود بھر جائے)', 'Fill from class': 'کلاس سے بھریں',
    'Student Name': 'طالب علم کا نام', 'Father Name': 'والد کا نام', 'Obtained Marks': 'حاصل کردہ نمبر', 'Total Marks': 'کل نمبر', 'Subjects': 'مضامین', 'Remarks': 'ریمارکس',
    'Total Students': 'کل طلبہ', 'Present': 'حاضر', 'Absent': 'غیر حاضر', 'Signature Teacher': 'دستخط استاد', 'Signature Principal': 'دستخط پرنسپل', 'Sheet': 'شیٹ',
    'Principal phone': 'پرنسپل کا فون', 'B-Form': 'ب فارم'
  });
  /* ---- award list / attendance sheet (class students auto-filled) ---- */
  X.awardnew = function () {
    var ex = A.sortBy(A.D.exams, function (x) { return x.id; }).reverse();
    A.form('Award list / Attendance sheet', [
      { k: 'title', l: 'Type', t: 'select', o: [['AWARD LIST', 'Award list'], ['ATTENDANCE SHEET', 'Attendance sheet'], ['ATTENDANCE SHEET / AWARD LIST', 'Attendance + Award']], w: 1 },
      { k: 'cid', l: 'Class', t: 'select', o: A.clsOpts() },
      { k: 'subject', l: 'Subject', req: 1 },
      { k: 'date', l: 'Date', t: 'date' },
      { k: 'gts', l: 'Test no (GTS-09)', ph: 'GTS-01' },
      { k: 'total', l: 'Total marks', t: 'number' },
      { k: 'exid', l: 'Take marks from exam (subject name must match)', t: 'select', o: [['', 'No - blank marks']].concat(ex.map(function (x) { return [x.id, x.name + ' (' + A.clsName(x.classId) + ')']; })), w: 1 }
    ], { title: 'AWARD LIST', cid: (A.D.classes[0] || {}).id, date: A.today(), total: 50 }, function (o) {
      var marks = null;
      if (o.exid) {
        var x = A.get('exams', o.exid), sj = x && x.subjects.find(function (s) { return s.n.toLowerCase() === o.subject.toLowerCase(); });
        if (x && sj) { marks = {}; Object.keys(x.marks || {}).forEach(function (sid) { marks[sid] = (x.marks[sid] || {})[sj.n]; }); if (!A.num(o.total)) o.total = sj.t; } else A.toast(A.t('Subject not found in that exam'));
      }
      setTimeout(function () { A.docOut('Award list ' + o.subject, A.awardPages({ cid: o.cid, subject: o.subject, date: o.date, gts: o.gts, total: o.total, marks: marks, title: o.title })); }, 40);
    });
  };
  /* ---- editable sheet filled from a class ---- */
  X.shcls = function () { A.sheet('<div class="h">' + A.t('Choose class') + '</div>' + A.chips(A.clsOpts(), '', 'shcls2')); };
  X.shcls2 = function (el) {
    var cid = el.dataset.v, cols = ['Sr', 'Student Name', 'Father Name', 'Roll No', 'Marks', 'Remarks'], rows = A.actives(cid).map(function (s, i) { return [String(i + 1), s.name, s.father || '', String(s.roll || ''), '', '']; });
    var sh = { title: A.t('Class') + ' ' + A.clsName(cid) + ' ' + A.t('Sheet'), cols: cols, rows: rows.length ? rows : [['', '', '', '', '', '']] };
    A.closeOv(); A.save('sheets', sh).then(function () { A.go('shed', { id: sh.id }); });
  };
  X.shfill = function () { A.sheet('<div class="h">' + A.t('Choose class') + '</div>' + A.chips(A.clsOpts(), '', 'shfill2')); };
  X.shfill2 = function (el) {
    var s = A.get('sheets', A.route.p.id); if (!s) return;
    var rows = A.actives(el.dataset.v).map(function (st, i) {
      return s.cols.map(function (c) { c = String(c); if (/father|walid|والد/i.test(c)) return st.father || ''; if (/name|naam|نام/i.test(c)) return st.name; if (/roll/i.test(c)) return String(st.roll || ''); if (/^sr|serial|^#|^no$/i.test(c)) return String(i + 1); if (/class/i.test(c)) return A.clsName(st.cls); if (/phone|contact/i.test(c)) return st.fphone || st.phone || ''; return ''; });
    });
    s.rows = rows.length ? rows : s.rows; A.closeOv(); A.save('sheets', s).then(A.refresh);
  };
})();
