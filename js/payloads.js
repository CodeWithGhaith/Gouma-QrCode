/* Gouma QR Studio — content types: field definitions, validation, payload encoding. */
(function (g) {
  const bad = m => { throw new Error(m); };
  const esc = s => String(s).replace(/([\\;,:"])/g, '\\$1');
  const url = (v, label = 'URL') => { v = (v || '').trim(); if (!v) bad(`Enter a ${label}.`);
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = 'https://' + v;
    let u; try { u = new URL(v); } catch { bad(`"${v}" is not a valid ${label}.`); }
    if (!/^https?:$/.test(u.protocol) || (!u.hostname.includes('.') && u.hostname !== 'localhost')) bad(`"${v}" is not a valid web address.`);
    return v; };
  const email = v => { v = (v || '').trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) bad('Enter a valid email address.'); return v; };
  const phone = v => { v = (v || '').trim(); if (!/^\+?[0-9\s().-]{6,20}$/.test(v)) bad('Enter a valid phone number (e.g. +21612345678).'); return v.replace(/[^\d+]/g, ''); };
  const num = (v, a, b, l) => { const x = parseFloat(v); if (isNaN(x) || x < a || x > b) bad(`${l} must be between ${a} and ${b}.`); return x; };
  const SOC = { instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', tiktok: 'https://tiktok.com/@', x: 'https://x.com/', youtube: 'https://youtube.com/@', linkedin: 'https://linkedin.com/in/', snapchat: 'https://snapchat.com/add/', telegram: 'https://t.me/' };
  const links = Array.from({ length: 5 }, (_, i) => ({ id: 'l' + i, label: 'Link ' + (i + 1), ph: 'https://…' }));

  const types = {
    url: { label: 'Website / URL', fields: [{ id: 'u', label: 'Website URL', req: 1, def: 'https://example.com', ph: 'https://yoursite.com' }], build: v => url(v.u) },
    text: { label: 'Text', fields: [{ id: 't', label: 'Text', area: 1, req: 1, ph: 'Any text…' }], build: v => { if (!(v.t || '').trim()) bad('Enter some text.'); return v.t; } },
    email: { label: 'Email', fields: [{ id: 'to', label: 'Email address', req: 1, type: 'email' }, { id: 's', label: 'Subject' }, { id: 'b', label: 'Message', area: 1 }],
      build: v => `mailto:${email(v.to)}?subject=${encodeURIComponent(v.s || '')}&body=${encodeURIComponent(v.b || '')}` },
    phone: { label: 'Phone', fields: [{ id: 'p', label: 'Phone number', req: 1, type: 'tel', ph: '+216 12 345 678' }], build: v => 'tel:' + phone(v.p) },
    sms: { label: 'SMS', fields: [{ id: 'p', label: 'Phone number', req: 1, type: 'tel' }, { id: 'm', label: 'Message', area: 1 }], build: v => `SMSTO:${phone(v.p)}:${v.m || ''}` },
    whatsapp: { label: 'WhatsApp', fields: [{ id: 'p', label: 'Number (with country code)', req: 1, type: 'tel', ph: '+216 12 345 678' }, { id: 'm', label: 'Pre-filled message', area: 1 }],
      build: v => `https://wa.me/${phone(v.p).replace('+', '')}${v.m ? '?text=' + encodeURIComponent(v.m) : ''}` },
    wifi: { label: 'Wi-Fi', fields: [{ id: 'ssid', label: 'Network name (SSID)', req: 1 }, { id: 'pw', label: 'Password' },
      { id: 'sec', label: 'Security', options: [['WPA', 'WPA/WPA2/WPA3'], ['WEP', 'WEP'], ['nopass', 'No password']] }, { id: 'h', label: 'Hidden network', options: [['', 'No'], ['true', 'Yes']] }],
      build: v => { if (!(v.ssid || '').trim()) bad('Enter the network name.'); if (v.sec !== 'nopass' && !(v.pw || '').length) bad('Enter the Wi-Fi password.');
        return `WIFI:T:${v.sec || 'WPA'};S:${esc(v.ssid)};${v.sec === 'nopass' ? '' : `P:${esc(v.pw)};`}${v.h ? 'H:true;' : ''};`; } },
    location: { label: 'Location', fields: [{ id: 'la', label: 'Latitude', req: 1, ph: '36.8065' }, { id: 'lo', label: 'Longitude', req: 1, ph: '10.1815' }],
      build: v => `geo:${num(v.la, -90, 90, 'Latitude')},${num(v.lo, -180, 180, 'Longitude')}` },
    vcard: { label: 'Contact (vCard)', fields: [{ id: 'fn', label: 'First name', req: 1 }, { id: 'ln', label: 'Last name' }, { id: 'org', label: 'Company' }, { id: 'ti', label: 'Job title' },
      { id: 'ph', label: 'Phone', type: 'tel' }, { id: 'em', label: 'Email', type: 'email' }, { id: 'web', label: 'Website' }, { id: 'ad', label: 'Address' }],
      build: v => { if (!(v.fn || '').trim()) bad('Enter a first name.');
        const o = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(v.ln || '')};${esc(v.fn)};;;`, `FN:${esc(v.fn + (v.ln ? ' ' + v.ln : ''))}`];
        if (v.org) o.push('ORG:' + esc(v.org)); if (v.ti) o.push('TITLE:' + esc(v.ti)); if (v.ph) o.push('TEL:' + phone(v.ph)); if (v.em) o.push('EMAIL:' + email(v.em));
        if (v.web) o.push('URL:' + url(v.web, 'website')); if (v.ad) o.push('ADR:;;' + esc(v.ad) + ';;;;'); o.push('END:VCARD'); return o.join('\n'); } },
    social: { label: 'Social media', fields: [{ id: 'pl', label: 'Platform', options: Object.keys(SOC).map(k => [k, k[0].toUpperCase() + k.slice(1)]) }, { id: 'un', label: 'Username', req: 1, ph: 'yourname' }],
      build: v => { const u = (v.un || '').trim().replace(/^@/, ''); if (!/^[A-Za-z0-9._-]{1,50}$/.test(u)) bad('Enter a valid username (letters, numbers, . _ -).'); return SOC[v.pl || 'instagram'] + u; } },
    multilink: { label: 'Multi-link', fields: [{ id: 'ti', label: 'Title (optional)' }, ...links],
      build: v => { const ls = links.map(l => (v[l.id] || '').trim()).filter(Boolean).map(x => url(x)); if (!ls.length) bad('Add at least one link.'); return ((v.ti || '').trim() ? v.ti.trim() + '\n' : '') + ls.join('\n'); } }
  };
  g.QRPayloads = { types, build: (t, v) => types[t].build(v) };
})(window);
