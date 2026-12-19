/* Gouma QR Studio — UI controller */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CONTACT_EMAIL = 'hello@goumadesign.example'; // TODO: set your real address
  const DEF = { pattern: 'square', frame: 'square', ball: 'square', c1: '#171717', c2: '#C9A227', grad: false, angle: 45, bg: '#ffffff', transparent: false, logo: '', ec: 'M', margin: 4, modSize: 100 };
  const S = { type: 'url', ...DEF, logoSize: 20, logoPos: 'center', expPx: 2048, expMm: 60, zoom: 100 };
  const PRESETS = [
    ['Classic', {}], ['Gold Rounded', { pattern: 'rounded', frame: 'rounded', ball: 'circle', c1: '#8a6f12', c2: '#C9A227', grad: true }],
    ['Midnight Dots', { pattern: 'dots', frame: 'circle', ball: 'circle', c1: '#171717', c2: '#3a3a3a', grad: true, angle: 90 }],
    ['Liquid', { pattern: 'connected', frame: 'rounded', ball: 'rounded', c1: '#0b3d91', c2: '#00a3a3', grad: true }],
    ['Leaf', { pattern: 'classy', frame: 'leaf', ball: 'leaf', c1: '#1b5e20', c2: '#7cb342', grad: true }],
    ['Diamond Gold', { pattern: 'diamond', frame: 'octagon', ball: 'square', c1: '#C9A227', c2: '#171717', grad: true, angle: 135 }],
    ['Sunset', { pattern: 'rounded', frame: 'circle', ball: 'circle', c1: '#d62976', c2: '#fa7e1e', grad: true, angle: 45 }],
    ['Ink on Transparent', { pattern: 'classy', frame: 'leaf', ball: 'rounded', c1: '#171717', transparent: true }],
    ['Bars', { pattern: 'vbars', frame: 'squircle', ball: 'squircle', c1: '#171717', c2: '#C9A227', grad: true, angle: 90 }],
    ['Drops', { pattern: 'dots', frame: 'drop', ball: 'drop', c1: '#6a1b9a', c2: '#d81b60', grad: true }]
  ];
  let cur = null, raf;

  // ---------- routing ----------
  function route() {
    const id = (location.hash || '#home').slice(1), p = document.getElementById(id)?.classList.contains('page') ? id : 'home';
    $$('.page').forEach(s => s.hidden = s.id !== p);
    $$('#menu a').forEach(a => a.classList.toggle('on', a.hash === '#' + p));
    $('#menu').classList.remove('open'); scrollTo(0, 0);
    if (p === 'generator') update();
  }
  addEventListener('hashchange', route);
  $('#burger').onclick = () => $('#menu').classList.toggle('open');
  $('#yr').textContent = new Date().getFullYear();
  $('#tabStatic').onclick = () => tab(false); $('#tabDyn').onclick = () => tab(true);
  function tab(d) { $('#dyn').hidden = !d; $('#genMain').hidden = d; $('#tabDyn').classList.toggle('on', d); $('#tabStatic').classList.toggle('on', !d); }

  // ---------- content form ----------
  $('#types').innerHTML = Object.entries(QRPayloads.types).map(([k, t]) => `<button data-t="${k}">${t.label}</button>`).join('');
  $$('#types button').forEach(b => b.onclick = () => { S.type = b.dataset.t; renderForm(); update(); });
  function renderForm() {
    $$('#types button').forEach(b => b.classList.toggle('on', b.dataset.t === S.type));
    $('#fields').innerHTML = QRPayloads.types[S.type].fields.map(f => {
      const v = f.def ?? '', at = `data-f="${f.id}" placeholder="${esc(f.ph || '')}"`;
      const inp = f.options ? `<select data-f="${f.id}">${f.options.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`
        : f.area ? `<textarea ${at} rows="4"></textarea>` : `<input ${at} type="${f.type || 'text'}" value="${esc(v)}">`;
      return `<label class="fld"><span>${f.label}${f.req ? ' *' : ''}</span>${inp}</label>`;
    }).join('');
    $$('#fields [data-f]').forEach(e => e.addEventListener('input', update));
  }

  // ---------- design controls ----------
  $$('[data-k]').forEach(el => {
    if (el.tagName === 'BUTTON') el.onclick = () => { S[el.dataset.k] = el.dataset.v; sync(); update(); };
    else el.addEventListener('input', () => { S[el.dataset.k] = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.dataset.k.startsWith('exp')) ? +el.value : el.value; sync(); update(); });
  });
  function sync() {
    $$('[data-k]').forEach(el => {
      if (el.tagName === 'BUTTON') el.classList.toggle('on', S[el.dataset.k] === el.dataset.v);
      else if (el.type === 'checkbox') el.checked = S[el.dataset.k]; else el.value = S[el.dataset.k];
    });
    $$('.gr').forEach(e => e.hidden = !S.grad);
    $('#zv').textContent = S.zoom; $('#mgv').textContent = S.margin; $('#msv').textContent = S.modSize; $('#lsv').textContent = S.logoSize;
    $('#preview').style.setProperty('--z', S.zoom / 100);
    $$('#logos button').forEach(b => b.classList.toggle('on', !!S.logo && S.logo === QRLogos[b.dataset.l]));
  }
  $('#logos').innerHTML = Object.keys(QRLogos).map(k => `<button data-l="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  $$('#logos button').forEach(b => b.onclick = () => { S.logo = QRLogos[b.dataset.l]; sync(); update(); });
  $('#noLogo').onclick = () => { S.logo = ''; $('#logoFile').value = ''; sync(); update(); };
  $('#logoFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 1.5e6) { alert('Logo is too large (max 1.5 MB).'); e.target.value = ''; return; }
    const r = new FileReader(); r.onload = () => { S.logo = r.result; sync(); update(); }; r.readAsDataURL(f);
  };

  // ---------- live preview ----------
  function update() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  function fail(msg) { cur = null; $('#err').textContent = msg; $('#err').hidden = false; $('#preview').style.opacity = .3; $('#warn').hidden = true; $$('#dlPng,#dlSvg,#dlPdf').forEach(b => b.disabled = true); }
  function draw() {
    if ($('#generator').hidden) return;
    const vals = {}; $$('#fields [data-f]').forEach(e => vals[e.dataset.f] = e.value);
    let text, m;
    try { text = QRPayloads.build(S.type, vals); } catch (e) { return fail(e.message); }
    try { m = QREngine.matrix(text, S.logo ? 'H' : S.ec); } catch (e) { return fail('Content is too long for a QR code. Shorten it or lower the error correction level.'); }
    cur = { text, m };
    $('#preview').innerHTML = QREngine.svg(m, { ...S, size: 340 }); $('#preview').style.opacity = 1;
    $('#err').hidden = true; $$('#dlPng,#dlSvg,#dlPdf').forEach(b => b.disabled = false);
    const bg = S.transparent ? '#ffffff' : S.bg, cols = [S.c1, ...(S.grad ? [S.c2] : [])], w = [];
    if (cols.some(c => QREngine.ratio(c, bg) < 3)) w.push('Low contrast between code and background — it may not scan.');
    if (cols.some(c => QREngine.lum(c) > QREngine.lum(bg))) w.push('Light code on a dark background (inverted) is not read by some scanners.');
    if (S.modSize < 80) w.push('Small pattern modules reduce reliability: use error correction Q or H and test-scan.');
    if (S.margin < 4) w.push('Margin under 4 modules: some scanners may fail to read it.');
    if (['tiny', 'ring', 'plus', 'star'].includes(S.pattern) && !S.logo && !'QH'.includes(S.ec)) w.push('This pattern works best with error correction Q or H.');
    if (S.transparent) w.push('Transparent background: place the code on a light, plain surface.');
    if (S.logo && S.logoSize > 25) w.push('Large logos reduce reliability — keep it at 25% or less.');
    $('#warn').textContent = w.join(' '); $('#warn').hidden = !w.length;
    $('#info').textContent = `Version ${m.version} · ${m.n}×${m.n} modules · EC ${S.logo ? 'H' : S.ec} · Encoded: ${text.length > 120 ? text.slice(0, 120) + '…' : text}`;
  }

  // ---------- export ----------
  const PX = () => Math.max(256, Math.min(16384, Math.round(+S.expPx) || 2048));
  const svgAt = px => QREngine.svg(cur.m, { ...S, size: px });
  const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const canvasAt = px => new Promise((res, rej) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(i, 0, 0, px, px); res(c); }; i.onerror = () => rej(new Error('Rendering failed')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgAt(px)); });
  $('#dlSvg').onclick = () => cur && download(new Blob([svgAt(1024)], { type: 'image/svg+xml' }), 'gouma-qr.svg');
  $('#dlPng').onclick = async () => { if (!cur) return; try { const px = PX(); (await canvasAt(px)).toBlob(b => b ? download(b, `gouma-qr-${px}px.png`) : alert('Your browser cannot create an image this large. Try 8192 px or less, or download the SVG.')); } catch (e) { alert('Could not render this size. Try a smaller size or download the SVG.'); } };
  $('#dlPdf').onclick = async () => {
    if (!cur) return; if (!window.jspdf) return alert('PDF library failed to load (check your connection).');
    try { const c = await canvasAt(2048), d = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), s = S.expMm;
      d.addImage(c.toDataURL('image/png'), 'PNG', (210 - s) / 2, 40, s, s); d.setFontSize(9); d.text('Created with Gouma QR Studio', 105, 40 + s + 10, { align: 'center' }); d.save('gouma-qr.pdf');
    } catch (e) { alert(e.message); }
  };

  // ---------- templates ----------
  $('#tplGrid').innerHTML = PRESETS.map(([n, o], i) => {
    const m = QREngine.matrix('https://gouma.design', 'M');
    return `<div class="card tpl" data-i="${i}">${QREngine.svg(m, { ...DEF, ...o, logoSize: 20, logoPos: 'center', size: 200 })}<h4>${n}</h4><button class="btn sm">Use template</button></div>`;
  }).join('');
  $$('.tpl').forEach(c => c.onclick = () => { Object.assign(S, DEF, PRESETS[c.dataset.i][1]); sync(); location.hash = '#generator'; });

  // ---------- contact ----------
  $('#cf').onsubmit = e => {
    e.preventDefault(); const n = $('#cn').value.trim(), em = $('#ce').value.trim(), m = $('#cm').value.trim(), er = $('#cerr');
    const msg = !n ? 'Please enter your name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? 'Please enter a valid email.' : m.length < 10 ? 'Message is too short.' : '';
    er.textContent = msg; er.hidden = !msg; if (msg) return;
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Gouma QR Studio — message from ' + n)}&body=${encodeURIComponent(m + '\n\n' + n + ' <' + em + '>')}`;
  };

  renderForm(); sync(); route();
})();
