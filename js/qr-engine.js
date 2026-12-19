/* Gouma QR Studio — rendering engine. Matrix from qrcode-generator, SVG built by us (real vectors). */
(function (g) {
  const f = n => +n.toFixed(3);
  const rr = (x, y, w, h, r) => { const [a, b, c, d] = r;
    return `M${f(x + a)} ${f(y)}H${f(x + w - b)}${b ? `A${b} ${b} 0 0 1 ${f(x + w)} ${f(y + b)}` : ''}V${f(y + h - c)}${c ? `A${c} ${c} 0 0 1 ${f(x + w - c)} ${f(y + h)}` : ''}H${f(x + d)}${d ? `A${d} ${d} 0 0 1 ${f(x)} ${f(y + h - d)}` : ''}V${f(y + a)}${a ? `A${a} ${a} 0 0 1 ${f(x + a)} ${f(y)}` : ''}Z`; };
  const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const oct = (x, y, s, c) => `M${x + c} ${y}H${x + s - c}L${x + s} ${y + c}V${y + s - c}L${x + s - c} ${y + s}H${x + c}L${x} ${y + s - c}V${y + c}Z`;
  const R = (a) => [a, a, a, a];
  // Eye frames: ring = outer + inner (even-odd). Eye balls: 3x3 centre.
  const FRAME = {
    square: (x, y) => rr(x, y, 7, 7, R(0)) + rr(x + 1, y + 1, 5, 5, R(0)),
    rounded: (x, y) => rr(x, y, 7, 7, R(2)) + rr(x + 1, y + 1, 5, 5, R(1)),
    circle: (x, y) => circ(x + 3.5, y + 3.5, 3.5) + circ(x + 3.5, y + 3.5, 2.5),
    leaf: (x, y) => rr(x, y, 7, 7, [3, 0, 3, 0]) + rr(x + 1, y + 1, 5, 5, [2, 0, 2, 0]),
    octagon: (x, y) => oct(x, y, 7, 2) + oct(x + 1, y + 1, 5, 1.2),
    soft: (x, y) => rr(x, y, 7, 7, R(1)) + rr(x + 1, y + 1, 5, 5, R(.5)),
    squircle: (x, y) => rr(x, y, 7, 7, R(3)) + rr(x + 1, y + 1, 5, 5, R(2)),
    leaf2: (x, y) => rr(x, y, 7, 7, [0, 3, 0, 3]) + rr(x + 1, y + 1, 5, 5, [0, 2, 0, 2]),
    drop: (x, y) => rr(x, y, 7, 7, [0, 3.5, 3.5, 3.5]) + rr(x + 1, y + 1, 5, 5, [0, 2.5, 2.5, 2.5])
  };
  const BALL = {
    square: (x, y) => rr(x + 2, y + 2, 3, 3, R(0)),
    rounded: (x, y) => rr(x + 2, y + 2, 3, 3, R(.9)),
    circle: (x, y) => circ(x + 3.5, y + 3.5, 1.5),
    leaf: (x, y) => rr(x + 2, y + 2, 3, 3, [1.4, 0, 1.4, 0]),
    leaf2: (x, y) => rr(x + 2, y + 2, 3, 3, [0, 1.4, 0, 1.4]),
    squircle: (x, y) => rr(x + 2, y + 2, 3, 3, R(1.2)),
    drop: (x, y) => rr(x + 2, y + 2, 3, 3, [0, 1.5, 1.5, 1.5]),
    diamond: (x, y) => `M${x + 3.5} ${y + 1.6}L${x + 5.4} ${y + 3.5}L${x + 3.5} ${y + 5.4}L${x + 1.6} ${y + 3.5}Z`
  };
  const lum = h => { const c = [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

  function matrix(text, ec) {
    const fn = g.qrcode.stringToBytesFuncs && g.qrcode.stringToBytesFuncs['UTF-8'];
    if (fn) g.qrcode.stringToBytes = fn; // proper Unicode
    const q = g.qrcode(0, ec); q.addData(text); q.make();
    const n = q.getModuleCount();
    return { n, version: (n - 17) / 4, dark: (r, c) => r >= 0 && c >= 0 && r < n && c < n && q.isDark(r, c) };
  }

  function svg(m, o) {
    const n = m.n, Q = Math.max(0, Math.min(10, o.margin ?? 4)), T = n + 2 * Q, d = m.dark;
    const inEye = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    let p = '';
    const s = Math.max(.5, Math.min(1, (o.modSize ?? 100) / 100));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!d(r, c) || inEye(r, c)) continue;
      const X = u => c + .5 + (u - .5) * s, Y = v => r + .5 + (v - .5) * s;
      switch (o.pattern) {
        case 'rounded': p += rr(X(.05), Y(.05), .9 * s, .9 * s, R(.3 * s)); break;
        case 'dots': p += circ(X(.5), Y(.5), .45 * s); break;
        case 'diamond': p += `M${f(X(.5))} ${f(Y(-.02))}L${f(X(1.02))} ${f(Y(.5))}L${f(X(.5))} ${f(Y(1.02))}L${f(X(-.02))} ${f(Y(.5))}Z`; break;
        case 'classy': p += rr(X(0), Y(0), s, s, [.5 * s, 0, .5 * s, 0]); break;
        case 'connected': {
          const U = d(r - 1, c), D = d(r + 1, c), L = d(r, c - 1), Rr = d(r, c + 1), k = .5 * s;
          p += rr(X(0), Y(0), s, s, [!U && !L ? k : 0, !U && !Rr ? k : 0, !D && !Rr ? k : 0, !D && !L ? k : 0]); break; }
        case 'tiny': p += rr(X(.15), Y(.15), .7 * s, .7 * s, R(0)); break;
        case 'ring': p += circ(X(.5), Y(.5), .48 * s) + circ(X(.5), Y(.5), .2 * s); break;
        case 'plus': p += `M${f(X(.3))} ${f(Y(0))}H${f(X(.7))}V${f(Y(.3))}H${f(X(1))}V${f(Y(.7))}H${f(X(.7))}V${f(Y(1))}H${f(X(.3))}V${f(Y(.7))}H${f(X(0))}V${f(Y(.3))}H${f(X(.3))}Z`; break;
        case 'star': p += `M${f(X(.5))} ${f(Y(-.05))}L${f(X(.64))} ${f(Y(.36))}L${f(X(1.05))} ${f(Y(.5))}L${f(X(.64))} ${f(Y(.64))}L${f(X(.5))} ${f(Y(1.05))}L${f(X(.36))} ${f(Y(.64))}L${f(X(-.05))} ${f(Y(.5))}L${f(X(.36))} ${f(Y(.36))}Z`; break;
        case 'vbars': { if (d(r - 1, c)) break; let k = 1; while (d(r + k, c)) k++; p += rr(X(.08), r, .84 * s, k, R(.42 * s)); break; }
        case 'hbars': { if (d(r, c - 1)) break; let k = 1; while (d(r, c + k)) k++; p += rr(c, Y(.08), k, .84 * s, R(.42 * s)); break; }
        default: p += rr(X(0), Y(0), s, s, R(0));
      }
    }
    const eyes = [[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => (FRAME[o.frame] || FRAME.square)(x, y) + (BALL[o.ball] || BALL.square)(x, y)).join('');
    let defs = '', fill = o.c1;
    if (o.grad) {
      const a = o.angle * Math.PI / 180, dx = Math.cos(a) * n / 2, dy = Math.sin(a) * n / 2, h = n / 2;
      defs = `<defs><linearGradient id="gq" gradientUnits="userSpaceOnUse" x1="${f(h - dx)}" y1="${f(h - dy)}" x2="${f(h + dx)}" y2="${f(h + dy)}"><stop offset="0" stop-color="${o.c1}"/><stop offset="1" stop-color="${o.c2}"/></linearGradient></defs>`;
      fill = 'url(#gq)';
    }
    let logo = '';
    if (o.logo) {
      const s = n * o.logoSize / 100, pos = o.logoPos === 'corner' ? n - s - 1.5 : (n - s) / 2, pad = s * .12;
      logo = `<rect x="${f(pos - pad)}" y="${f((o.logoPos === 'corner' ? pos : (n - s) / 2) - pad)}" width="${f(s + 2 * pad)}" height="${f(s + 2 * pad)}" rx="${f(s * .15)}" fill="${o.transparent ? '#fff' : o.bg}"/>` +
        `<image href="${o.logo}" xlink:href="${o.logo}" x="${f(pos)}" y="${f(pos)}" width="${f(s)}" height="${f(s)}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${T} ${T}" width="${o.size}" height="${o.size}">${defs}` +
      (o.transparent ? '' : `<rect width="${T}" height="${T}" fill="${o.bg}"/>`) +
      `<g transform="translate(${Q} ${Q})"><path fill="${fill}" fill-rule="evenodd" d="${p}${eyes}"/>${logo}</g></svg>`;
  }
  g.QREngine = { matrix, svg, ratio, lum, FRAME, BALL };
})(window);
