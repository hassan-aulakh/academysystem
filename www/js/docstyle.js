'use strict';
(function () {
  var A = window.A;
  /* 10 document styles: every sheet (challan, receipt, result, award list, slips, reports...) can use any of them */
  var DS = [
    { n: 'Classic', f: 'Libre Baskerville', hf: 'Libre Baskerville', ac: '#111111', ac2: '#111111', hl: 'center', tb: 'grid', th: '#e4e4e4', thc: '#111', bd: '#222', z: '', fr: 0, pad: 5 },
    { n: 'Navy', f: 'Plus Jakarta Sans', hf: 'Plus Jakarta Sans', ac: '#1c3d5a', ac2: '#1c3d5a', hl: 'center', tb: 'navy', z: '#eef2f7', fr: 0, pad: 6 },
    { n: 'Boxed', f: 'Playfair Display', hf: 'Playfair Display', ac: '#111111', ac2: '#111111', hl: 'stack', lo: 'below', tb: 'box', th: '#fff', thc: '#111', bd: '#111', z: '', fr: 0, pad: 6, mtb: 1 },
    { n: 'Minimal', f: 'Raleway', hf: 'Raleway', ac: '#3a3a3a', ac2: '#3a3a3a', hl: 'center', tb: 'grid', th: '#ececec', thc: '#222', bd: '#b5b5b5', z: '', fr: 0, pad: 7 },
    { n: 'Royal', f: 'Lora', hf: 'Cinzel', ac: '#0b2a6b', ac2: '#c9a227', hl: 'stack', lo: 'top', tb: 'navy', z: '#f5f1e3', fr: 2, pad: 6 },
    { n: 'Modern', f: 'Montserrat', hf: 'Montserrat', ac: '#6c5ce7', ac2: '#a29bfe', hl: 'band', tb: 'navy', z: '#f1efff', fr: 0, pad: 6 },
    { n: 'Emerald', f: 'Merriweather', hf: 'Merriweather', ac: '#0b6b4f', ac2: '#0b6b4f', hl: 'left', tb: 'lines', fr: 0, pad: 6 },
    { n: 'Compact', f: 'Plus Jakarta Sans', hf: 'Oswald', ac: '#b3261e', ac2: '#b3261e', hl: 'left', tb: 'grid', th: '#b3261e', thc: '#fff', bd: '#999', z: '#fbeeee', fr: 0, pad: 3 },
    { n: 'Elegant', f: 'Source Serif 4', hf: 'Playfair Display', ac: '#7a1f3d', ac2: '#c9a227', hl: 'stack', lo: 'top', tb: 'lines', fr: 1, pad: 6 },
    { n: 'Slate', f: 'Plus Jakarta Sans', hf: 'Roboto Slab', ac: '#2d3748', ac2: '#38b2ac', hl: 'band', tb: 'box', th: '#2d3748', thc: '#fff', bd: '#2d3748', z: '#f3f5f7', fr: 0, pad: 6 }
  ];
  A.DSTYLES = DS;
  A.DFONTS = ['Plus Jakarta Sans', 'Playfair Display', 'Merriweather', 'Lora', 'Montserrat', 'Oswald', 'Roboto Slab', 'Libre Baskerville', 'Cinzel', 'Raleway', 'Source Serif 4'];
  A.FONTFILE = { 'Plus Jakarta Sans': 'plus-jakarta-sans', 'Playfair Display': 'playfair-display', 'Merriweather': 'merriweather', 'Lora': 'lora', 'Montserrat': 'montserrat', 'Oswald': 'oswald', 'Roboto Slab': 'roboto-slab', 'Libre Baskerville': 'libre-baskerville', 'Cinzel': 'cinzel', 'Raleway': 'raleway', 'Source Serif 4': 'source-serif-4', 'Noto Naskh Arabic': 'noto-naskh-arabic' };

  var o = '.dp{box-sizing:border-box;background:#fff;color:#1b1b1b;position:relative;overflow:hidden;font-family:var(--df,var(--sf)),"Noto Naskh Arabic",Arial,sans-serif;font-size:calc(12px*var(--fz,1));line-height:1.35;--fz:1}' +
    '.dp *{box-sizing:border-box}.dp table{border-collapse:collapse;width:100%;margin-bottom:8px}.dp .r{text-align:end}.dp .c{text-align:center}.dp small{font-size:.85em;color:#444;display:block}' +
    '.dp .an{font-family:var(--df,var(--hf)),"Noto Naskh Arabic",serif;font-weight:800;line-height:1.12;display:block}.dp .ht{font-family:var(--df,var(--hf)),"Noto Naskh Arabic",serif;display:block}' +
    '.dp .ft{position:absolute;left:30px;right:30px;bottom:14px;font-size:.82em;color:#666;display:flex;justify-content:space-between;border-top:1px solid #ccc;padding-top:5px}' +
    '.dp .hl{flex:none;display:flex}.dp .hl img,.dp .hl svg{display:block}.dp .meta{margin:0 0 8px}.dp [contenteditable=true]{outline:0}' +
    '.dp .bx{border:2px solid var(--ac);padding:14px;margin-bottom:10px;position:relative}.dp .bx.dsh{border-style:dashed;border-color:#777}.dp .bx .hd{margin-bottom:8px}' +
    '.dp .sg{display:flex;justify-content:space-between;align-items:flex-end;margin-top:16px;font-size:.92em}.dp .sg>div{text-align:center}.dp .sg .ln{border-top:1px solid #444;padding-top:4px;min-width:140px}' +
    '.dp .mt{margin-bottom:6px}.dp .mt td{border:0!important;padding:3px 6px!important;font-weight:700;background:transparent!important}.dp .mt td span{font-weight:500}' +
    '.dp .hlr td{font-weight:700;background:rgba(0,0,0,.07)!important}.dp .ab{color:#b3261e;font-weight:700}.dp .cmp td,.dp .cmp th{padding:2px 4px!important;font-size:.95em}.dp .cmp td:nth-child(2),.dp .cmp td:nth-child(3){white-space:nowrap}.dp .cmp th{line-height:1.15}.dp .tall td{padding-top:8px!important;padding-bottom:8px!important}' +
    '.dp .tt{font-size:1.35em;font-weight:800;text-align:center;margin:2px 0 8px;font-family:var(--df,var(--hf)),"Noto Naskh Arabic",serif}.dp .nt{font-size:.9em;color:#b3261e;font-weight:700;text-align:center;margin-top:6px}' +
    '.dp .big{font-size:1.25em;font-weight:800}.dp .w{font-size:.9em;color:#444;margin-top:6px}';
  DS.forEach(function (t, i) {
    var P = '.dp.ds' + (i + 1), bd = t.bd || '#cfd6df', pd = t.pad;
    o += P + '{--sf:"' + t.f + '";--hf:"' + t.hf + '";--ac:' + t.ac + ';--ac2:' + t.ac2 + '}';
    // header layouts
    if (t.hl === 'left') o += P + ' .hd{display:flex;align-items:center;gap:14px;border-bottom:3px solid var(--ac);padding-bottom:10px;margin-bottom:12px}' + P + ' .hn{flex:1}' + P + ' .an{font-size:2em;color:var(--ac)}' + P + ' .hr{text-align:end;max-width:42%}' + P + ' .ht{font-size:1.2em;font-weight:700;color:var(--ac)}';
    if (t.hl === 'center') o += P + ' .hd{position:relative;text-align:center;border-bottom:2px solid var(--ac);padding-bottom:8px;margin-bottom:12px}' + P + ' .hl{position:absolute;inset-inline-start:0;top:0}' + P + ' .hn{padding:0 76px}' + P + ' .an{font-size:2.35em;color:var(--ac)}' + P + ' .hr{margin-top:6px}' + P + ' .ht{font-size:1.3em;font-weight:800;letter-spacing:.4px;color:var(--ac)}';
    if (t.hl === 'stack') o += P + ' .hd{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;border-bottom:2px solid var(--ac);padding-bottom:8px;margin-bottom:12px}' + P + ' .hn{order:' + (t.lo === 'top' ? 2 : 1) + '}' + P + ' .hl{order:' + (t.lo === 'top' ? 1 : 2) + '}' + P + ' .hr{order:3}' + P + ' .an{font-size:2.25em;color:var(--ac)}' + P + ' .ht{font-size:1.25em;font-weight:800;color:var(--ac)}';
    if (t.hl === 'band') o += P + ' .hd{display:flex;align-items:center;gap:14px;background:var(--ac);color:#fff;border-radius:12px;padding:12px 16px;margin-bottom:12px;border-bottom:4px solid var(--ac2)}' + P + ' .hn{flex:1}' + P + ' .an{font-size:1.9em;color:#fff}' + P + ' .hd small{color:#fff;opacity:.9}' + P + ' .hr{text-align:end;max-width:42%}' + P + ' .ht{font-size:1.15em;font-weight:700;color:#fff}';
    if (t.hl === 'center' || t.hl === 'stack') o += P + ' .bx .hd{display:flex;flex-direction:row;align-items:center;text-align:start;gap:12px;padding-bottom:8px}' + P + ' .bx .hl{position:static;order:0}' + P + ' .bx .hn{order:1;padding:0;flex:1}' + P + ' .bx .hr{order:2;margin:0;text-align:end}' + P + ' .bx .an{font-size:1.55em}';
    // tables
    if (t.tb === 'grid') o += P + ' td,' + P + ' th{border:1px solid ' + bd + ';padding:' + pd + 'px 7px;text-align:start}' + P + ' th{background:' + t.th + ';color:' + t.thc + ';font-weight:700}' + (t.z ? P + ' tr:nth-child(even) td{background:' + t.z + '}' : '');
    if (t.tb === 'navy') o += P + ' table{border:2px solid var(--ac)}' + P + ' td,' + P + ' th{border:1px solid #cfd6df;padding:' + pd + 'px 7px;text-align:start}' + P + ' th{background:var(--ac);color:#fff;border-color:var(--ac);font-weight:700;border-bottom:3px solid var(--ac2)}' + P + ' tr:nth-child(even) td{background:' + t.z + '}';
    if (t.tb === 'lines') o += P + ' td,' + P + ' th{border:0;border-bottom:1px solid #d9d9d9;padding:' + pd + 'px 7px;text-align:start}' + P + ' th{border-bottom:2px solid var(--ac);color:var(--ac);text-transform:uppercase;font-size:.88em;letter-spacing:.6px}';
    if (t.tb === 'box') o += P + ' td,' + P + ' th{border:1.4px solid ' + bd + ';padding:' + pd + 'px 7px;text-align:start}' + P + ' th{background:' + t.th + ';color:' + t.thc + ';font-weight:800}' + (t.z ? P + ' tr:nth-child(even) td{background:' + t.z + '}' : '');
    if (t.mtb) o += P + ' .mt{border:1.4px solid ' + bd + '}' + P + ' .mt td{border:1px solid ' + bd + '!important}';
    // page frame
    if (t.fr) o += P + '::before{content:"";position:absolute;inset:12px;border:' + (t.fr === 2 ? '5px double' : '2px solid') + (t.fr === 2 ? '' : '') + ' var(--ac);pointer-events:none}';
    o += P + ' .bx{border-radius:' + (t.hl === 'band' ? 14 : 0) + 'px}' + P + ' .tt{color:var(--ac)}';
  });
  A.docCss = o;
  A.dsName = function (i) { return DS[i - 1].n; };
})();
