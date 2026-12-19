/* Simplified social marks (placeholders). Upload official brand assets for production use. */
(function (g) {
  const w = b => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${b}</svg>`);
  const T = 'fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"', P = 'M36 14v24a6 6 0 1 1-6-6M36 14c1 5 4 8 10 8.5';
  g.QRLogos = {
    instagram: w('<defs><linearGradient id="a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".5" stop-color="#D62976"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#a)"/><rect x="16" y="16" width="32" height="32" rx="9" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="42" cy="22" r="2.5" fill="#fff"/>'),
    facebook: w('<circle cx="32" cy="32" r="32" fill="#1877F2"/><path d="M35 58V37h7l1-8h-8v-5c0-2.3.7-4 4-4h4v-7c-.7-.1-3.2-.3-6-.3-6 0-10 3.6-10 10.3V29h-7v8h7v21z" fill="#fff"/>'),
    whatsapp: w('<circle cx="32" cy="32" r="32" fill="#25D366"/><path d="M32 14a18 18 0 0 0-15.400 27.200L14 50l9-2.400A18 18 0 1 0 32 14z" fill="none" stroke="#fff" stroke-width="3.500"/><path d="M26 24c-1 1-2 3 0 6s5 6 9 7 5-1 5.500-2.500l-3.500-2-2 1.500c-2-1-4-3-5-5l1.500-2-2-4z" fill="#fff"/>'),
    tiktok: w(`<rect width="64" height="64" rx="16" fill="#000"/><path d="${P}" ${T} stroke="#25F4EE" transform="translate(-1.5 -1)"/><path d="${P}" ${T} stroke="#FE2C55" transform="translate(1.5 1)"/><path d="${P}" ${T} stroke="#fff"/>`),
    youtube: w('<rect y="12" width="64" height="40" rx="12" fill="#F00"/><path d="M26 22v20l17-10z" fill="#fff"/>'),
    x: w('<rect width="64" height="64" rx="14" fill="#000"/><path d="M18 18l28 28M46 18L18 46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'),
    linkedin: w('<rect width="64" height="64" rx="12" fill="#0A66C2"/><rect x="15" y="26" width="7" height="22" fill="#fff"/><circle cx="18.500" cy="18.500" r="4" fill="#fff"/><path d="M28 26h7v3c1.500-2.500 4-3.500 7-3.500 6 0 8 4 8 9.500V48h-7V36c0-3-1-5-4-5s-4 2-4 5v12h-7z" fill="#fff"/>')
  };
})(window);
