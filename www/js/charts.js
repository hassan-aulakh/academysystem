'use strict';
(function () {
  var A = window.A, C = ['#6c5ce7', '#00b894', '#fdcb6e', '#e17055', '#0984e3', '#e84393', '#00cec9', '#a29bfe'];
  A.COL = C;
  function nice(m) { if (m <= 5) return 5; var p = Math.pow(10, Math.floor(Math.log10(m))), n = m / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  A.bars = function (labels, series, o) {
    o = o || {}; var W = 320, H = o.h || 170, L = 34, B = 22, T = 8, R = 6, pw = W - L - R, ph = H - B - T, ns = series.length, mx = 0;
    series.forEach(function (s) { s.d.forEach(function (v) { mx = Math.max(mx, v); }); }); mx = nice(mx || 1);
    var g = '', i;
    for (i = 0; i <= 4; i++) { var y = T + ph - ph * i / 4; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--ln)" stroke-width="1"/><text x="' + (L - 4) + '" y="' + (y + 3) + '" text-anchor="end" font-size="9" fill="var(--mu)">' + (o.fmt ? o.fmt(mx * i / 4) : Math.round(mx * i / 4)) + '</text>'; }
    var n = labels.length, gw = pw / Math.max(n, 1), bw = Math.min(22, gw * 0.7 / ns);
    labels.forEach(function (lb, j) {
      var x0 = L + gw * j + (gw - bw * ns) / 2;
      series.forEach(function (s, k) { var v = s.d[j] || 0, h = ph * v / mx; g += '<rect class="anm bg" style="animation-delay:' + (j * 70 + k * 40) + 'ms" x="' + (x0 + bw * k) + '" y="' + (T + ph - h) + '" width="' + (bw - 2) + '" height="' + Math.max(h, 0) + '" rx="4" fill="' + (s.c || C[k]) + '"/>'; });
      g += '<text x="' + (L + gw * j + gw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9" fill="var(--mu)">' + A.esc(lb) + '</text>';
    });
    var lg = ns > 1 ? '<div class="cw" style="margin-top:6px">' + series.map(function (s, k) { return '<span class="mu" style="font-size:11px"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + (s.c || C[k]) + ';margin-inline-end:4px"></i>' + A.t(s.n) + '</span>'; }).join('') + '</div>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;direction:ltr">' + g + '</svg>' + lg;
  };
  A.line = function (labels, d, o) {
    o = o || {}; var W = 320, H = 150, L = 34, B = 20, T = 10, R = 8, pw = W - L - R, ph = H - B - T, mx = nice(Math.max.apply(null, d.concat([1]))), c = o.c || C[0], n = d.length, g = '', i;
    for (i = 0; i <= 3; i++) { var y = T + ph - ph * i / 3; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--ln)"/><text x="' + (L - 4) + '" y="' + (y + 3) + '" text-anchor="end" font-size="9" fill="var(--mu)">' + (o.fmt ? o.fmt(mx * i / 3) : Math.round(mx * i / 3)) + '</text>'; }
    var pts = d.map(function (v, j) { return [L + (n > 1 ? pw * j / (n - 1) : pw / 2), T + ph - ph * v / mx]; });
    var p = pts.map(function (q, j) { return (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('');
    g += '<path class="anm fi2" d="' + p + 'L' + pts[n - 1][0] + ' ' + (T + ph) + 'L' + pts[0][0] + ' ' + (T + ph) + 'Z" fill="' + c + '" opacity=".13"/><path class="anm dw" pathLength="1" d="' + p + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    pts.forEach(function (q, j) { g += '<circle class="anm pp" style="animation-delay:' + (500 + j * 90) + 'ms" cx="' + q[0] + '" cy="' + q[1] + '" r="3" fill="' + c + '"/><text x="' + q[0] + '" y="' + (H - 5) + '" text-anchor="middle" font-size="9" fill="var(--mu)">' + A.esc(labels[j]) + '</text>'; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;direction:ltr">' + g + '</svg>';
  };
  A.donut = function (parts, o) {
    o = o || {}; var tot = parts.reduce(function (a, p) { return a + p.v; }, 0), r = 46, cx = 60, cy = 60, ci = 2 * Math.PI * r, off = 0, g = '';
    if (!tot) g = '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--ln)" stroke-width="16"/>';
    parts.forEach(function (p, i) { var l = ci * p.v / tot; if (l > 0) g += '<circle class="anm dn" style="--l:' + l + ';--c:' + ci + ';animation-delay:' + (i * 140) + 'ms" cx="60" cy="60" r="' + r + '" fill="none" stroke="' + (p.c || C[i]) + '" stroke-width="16" stroke-dasharray="' + l + ' ' + (ci - l) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 60 60)"/>'; off += l; });
    var ctr = '<text x="60" y="58" text-anchor="middle" font-size="17" font-weight="800" fill="var(--tx)">' + (o.c1 != null ? o.c1 : tot) + '</text><text x="60" y="72" text-anchor="middle" font-size="8" fill="var(--mu)">' + A.esc(o.c2 || '') + '</text>';
    var lg = parts.map(function (p, i) { return '<div class="row" style="gap:6px;font-size:12px"><i style="width:10px;height:10px;border-radius:3px;background:' + (p.c || C[i]) + '"></i><span style="flex:1">' + A.esc(A.t(p.n)) + '</span><b>' + p.v + '</b></div>'; }).join('');
    return '<div class="row" style="gap:14px"><svg viewBox="0 0 120 120" width="116" height="116" style="flex:none">' + g + ctr + '</svg><div style="flex:1">' + lg + '</div></div>';
  };
  A.hbar = function (items, mx, fmt) { // [{n,v,c}]
    mx = mx || Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    return items.map(function (i) { return '<div style="margin:7px 0"><div class="row" style="font-size:12px;margin-bottom:3px"><span style="flex:1">' + A.esc(i.n) + '</span><b>' + (fmt ? fmt(i.v) : i.v) + '</b></div><div class="bar"><i class="anm wg" style="width:' + Math.min(100, i.v * 100 / mx) + '%;background:' + (i.c || 'var(--ac)') + '"></i></div></div>'; }).join('');
  };
})();
