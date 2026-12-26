/* Babybauch – kleine eigene Zeichnungen zum Größenvergleich je Woche (SVG, 64×64, weich und rund, erkennbar auf Rosé, Salbei und dunkel). */
(function (root) {
  'use strict';
  const F = { gruen: '#93ad82', dunkel: '#6f9468', hell: '#c6d6a8', rot: '#d2645c', orange: '#e6995a', gelb: '#ecb65c', creme: '#f8ebcb', braun: '#a5775a', lila: '#96698f', blau: '#7488b6', rosa: '#d0607a' };
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const l = (d, w = 1.8, c = 'rgba(255,255,255,.42)') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const k = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, a, b, f, dreh = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${dreh ? ` transform="rotate(${dreh} ${x} ${y})"` : ''}/>`;
  const glanz = (d, w = 2.6) => l(d, w, 'rgba(255,255,255,.45)');
  const blatt = (x, y, dreh, s = 1, f = F.gruen) => `<path d="M0 0C3-7 11-9 18-6 14 2 6 4 0 0z" fill="${f}" transform="translate(${x} ${y}) rotate(${dreh}) scale(${s})"/>`;
  const stiel = (d, w = 3) => l(d, w, F.braun);
  const zitrus = (f) => e(32, 33, 21, 17, f, -20) + p('M50 23l6-2-2 7z', f) + p('M14 43l-6 3 3-7z', f) + glanz('M20 28c3-5 8-7 12-7') + l('M38 42h.01M44 36h.01M33 46h.01', 2.2);
  const kugelsalat = (a, b, c) => k(32, 34, 22, a) + p('M32 12c13 0 22 9 22 21-7 2-14-2-17-9-2-5-3-8-5-12z', b) + p('M10 34c0-12 9-22 21-22-1 9-4 16-10 20-4 2-8 3-11 2z', b) + p('M20 53c-2-12 3-21 12-24 9 3 14 12 12 24-7 4-17 4-24 0z', c) + l('M32 31v24M32 40l-6-5M32 40l6-5M32 48l-7-5M32 48l7-5');
  const melone = (a, b) => e(32, 34, a, b, F.dunkel) + [-0.62, -0.2, 0.2, 0.62].map((x) => `<path d="M32 ${34 - b}Q${32 + x * a * 1.9} 34 32 ${34 + b}" fill="none" stroke="${F.hell}" stroke-width="3.4" opacity=".75"/>`).join('') + stiel(`M32 ${34 - b}v-5`);
  const birne = (f) => p('M32 13c6 0 8 6 9 13 1 6 11 10 11 20 0 8-8 12-20 12s-20-4-20-12c0-10 10-14 11-20 1-7 3-13 9-13z', f);
  const zart = 'rgba(110,60,40,.24)';
  const kerne = (ps, f, a = 2.2, h = 2.1) => ps.map(([x, y]) => e(x, y, a, h, f)).join('');
  const reihen = (anz, y0, dy, dx) => anz.flatMap((n, r) => Array.from({ length: n }, (_, c) => [+(32 + (c - (n - 1) / 2) * dx).toFixed(2), +(y0 + r * dy).toFixed(2)]));
  const Z = {
    Mohnkorn: k(32, 32, 4, F.blau) + k(30.8, 30.8, 1.1, 'rgba(255,255,255,.5)'),
    Sesamkorn: p('M32 23c5 6 7 10 7 13a7 7 0 0 1-14 0c0-3 2-7 7-13z', '#e0bd80') + l('M32 28v5', 1.4, zart),
    Linse: e(32, 32, 12, 9, F.gruen) + glanz('M24 30c2-3 5-4 8-4', 2),
    Heidelbeere: k(32, 33, 15, F.blau) + p('M32 22l3 4 5-1-2 5 3 4-6 0-3 4-3-4-6 0 3-4-2-5 5 1z', '#5d6f9b') + glanz('M21 34c0-4 1-6 3-8', 2),
    Himbeere: [[24, 28], [32, 26], [40, 28], [22, 36], [29, 35], [36, 35], [42, 36], [26, 43], [32, 43], [38, 43], [32, 50]].map(([x, y]) => k(x, y, 5.4, F.rosa) + k(x - 1.5, y - 1.7, 1.2, 'rgba(255,255,255,.4)')).join('') + blatt(32, 23, -20, .8) + blatt(32, 23, -145, .8) + stiel('M32 22v-7', 2.4),
    Kirsche: stiel('M22 40C24 26 32 17 42 11M44 42C46 30 45 20 42 11', 2.6) + blatt(42, 12, 15, .8) + k(21, 44, 11, F.rot) + k(44, 46, 11, F.rot) + glanz('M14 43c0-3 2-5 4-6M37 45c0-3 2-5 4-6', 2.2),
    Erdbeere: p('M32 57C22 52 12 38 14 27c2-8 12-8 18-4 6-4 16-4 18 4 2 11-8 25-18 30z', F.rot) + l('M24 32v2M32 30v2M40 32v2M28 40v2M36 40v2M32 48v2', 2.2, '#f1d79a') + blatt(32, 23, 5, .95) + blatt(32, 23, -165, .95) + blatt(32, 23, -70, .7) + stiel('M32 22v-9', 2.6),
    Feige: p('M33 9c2 9 17 18 17 32 0 10-8 15-18 15s-18-5-18-15c0-14 15-22 16-32z', F.lila) + l('M32 20c-1 10-7 16-8 26M34 20c1 10 6 16 7 26') + glanz('M19 40c0-5 2-8 4-11', 2.2),
    Limette: zitrus(F.gruen), Zitrone: zitrus(F.gelb),
    Pfirsich: k(32, 36, 20, '#f0b080') + p('M36 17c10 4 16 11 16 20 0 11-9 19-20 19 10-8 12-25 4-39z', '#e08a6c') + l('M34 17c5 9 5 20 0 28') + blatt(33, 17, -15, 1) + stiel('M33 18l-2-6', 2.6),
    Apfel: p('M32 22c-5-4-19-4-19 13 0 12 8 22 14 22 3 0 3-1 5-1s2 1 5 1c6 0 14-10 14-22 0-17-14-17-19-13z', F.rot) + stiel('M32 23c0-5 1-8 3-11') + blatt(34, 16, -5, .9) + glanz('M19 36c0-5 2-7 5-8'),
    Avocado: p('M32 7c8 0 11 9 13 17 3 8 8 12 8 20 0 9-9 14-21 14s-21-5-21-14c0-8 5-12 8-20 2-8 5-17 13-17z', F.dunkel) + p('M32 12c6 0 8 7 9 14 2 8 7 11 7 18s-7 10-16 10-16-3-16-10 5-10 7-18c1-7 3-14 9-14z', '#dbe0a4') + k(32, 42, 8.5, F.braun) + glanz('M27 41c0-2 1-3 3-4', 2),
    Birne: birne('#b8bf62') + stiel('M32 14c0-4 1-6 3-8') + blatt(33, 11, 0, .85) + glanz('M19 45c0-4 2-6 5-8'),
    Paprika: p('M32 21c-8-5-20-1-19 12 1 12 7 23 13 23 3 0 4-2 6-2s3 2 6 2c6 0 12-11 13-23 1-13-11-17-19-12z', F.rot) + l('M26 21c-4 9-3 23 1 34M38 21c4 9 3 23-1 34') + p('M23 21c3-5 15-5 18 0-4 4-14 4-18 0z', F.gruen) + l('M32 19c0-5 2-7 5-9', 4, F.dunkel) + glanz('M18 33c0-4 1-6 3-7'),
    Fleischparadeiser: p('M32 18c13-4 25 3 25 17 0 13-11 21-25 21S7 48 7 35c0-14 12-21 25-17z', F.rot) + l('M20 21c-5 8-5 22 0 31M44 21c5 8 5 22 0 31') + [10, -30, -90, -150, 170].map((d) => blatt(32, 20, d, .75)).join('') + stiel('M32 19v-7', 2.8),
    Banane: p('M13 14c3-2 6-1 6 2 1 14 12 26 29 27 4 0 5 4 2 6-16 9-41-4-39-31 0-2 1-3 2-4z', F.gelb) + l('M16 20c2 15 13 26 29 28') + p('M12 15l1-6 5 0 1 6z', F.braun) + k(50, 46, 2.6, F.braun),
    Karotte: p('M41 17c8 3 9 9 5 13L15 56c-3 2-6-1-4-4l22-32c2-3 5-4 8-3z', F.orange) + l('M33 27l5 5M27 35l5 4M21 44l4 3') + blatt(43, 21, -75, .95) + blatt(43, 21, -35, 1) + blatt(43, 21, 5, .85),
    Zucchini: `<g transform="rotate(-38 32 32)"><rect x="5" y="22" width="50" height="20" rx="10" fill="${F.dunkel}"/>${l('M13 27h34M11 32h38M13 37h34', 1.8, F.hell)}<rect x="53" y="28" width="8" height="8" rx="2.5" fill="${F.gruen}"/></g>`,
    Mango: p('M42 13c11 4 16 16 10 28-6 11-20 17-31 12-10-4-12-15-5-23 7-9 14-20 26-17z', F.orange) + p('M42 13c11 4 16 16 10 28-3 6-9 11-15 12 11-13 12-27 5-40z', '#dc7f62') + blatt(43, 14, -40, .8) + glanz('M17 41c0-4 2-6 5-9'),
    Maiskolben: p('M32 5c9 0 12.5 13 12.5 27S40 57 32 57s-12.5-11-12.5-25S23 5 32 5z', '#ecb65c') + kerne(reihen([2, 3, 4, 4, 4, 4, 4, 3, 2], 11, 4.9, 4.9), '#f8d388') + p('M31 60C16 57 9 45 12 29c10 5 17 16 19 31z', '#a9bf95') + p('M33 60c15-3 22-15 19-31-10 5-17 16-19 31z', '#93ad82') + l('M29 56c-4-9-9-16-14-22M35 56c4-9 9-16 14-22', 1.3, 'rgba(255,255,255,.4)'),
    Karfiol: p('M8 34c4 16 12 23 24 23s20-7 24-23c-7-3-12 0-14 4H22c-2-4-7-7-14-4z', F.gruen) + [[20, 29, 9], [32, 23, 11], [44, 29, 9], [26, 36, 9], [38, 36, 9]].map(([x, y, r]) => k(x, y, r, '#f3e2bd')).join('') + [[18, 27, 4], [30, 19, 5], [42, 27, 4], [25, 33, 4], [37, 33, 4], [36, 24, 3]].map(([x, y, r]) => k(x, y, r, '#fdf5e0')).join('') + l('M20 47c4 5 8 6 12 6s8-1 12-6'),
    'Häuptelsalat': kugelsalat(F.dunkel, F.gruen, F.hell),
    Kohlrabi: l('M26 28C24 20 20 15 15 12M32 27V9M38 28c2-8 6-13 11-16', 3.2, F.hell) + blatt(16, 13, -150, .8) + blatt(32, 11, -90, .6) + blatt(48, 13, -30, .8) + e(32, 42, 20, 15.5, '#a9c08a') + l('M18 37c4 3 24 3 28 0M22 48c4 2 16 2 20 0') + glanz('M16 43c0-3 1-4 3-6'),
    Melanzani: p('M45 14c5 4 4 10 2 15-4 14-14 28-27 28-9 0-13-8-9-16 6-12 17-13 24-25 2-4 6-5 10-2z', F.lila) + p('M34 17c4-6 12-7 16 0-1 6-3 8-5 10-1-4-5-8-11-10z', F.gruen) + l('M44 13l5-7', 4, F.dunkel) + glanz('M16 46c1-4 4-6 7-8'),
    'Butternusskürbis': p('M32 11c8 0 10 5 9 13 0 7 11 9 11 20 0 9-9 13-20 13s-20-4-20-13c0-11 11-13 11-20-1-8 1-13 9-13z', '#dba663') + l('M26 15c0 14-7 20-7 32M38 15c0 14 7 20 7 32') + stiel('M32 12V6', 4),
    Krautkopf: kugelsalat('#8fae83', '#a9c396', '#d3dfb7'),
    Kokosnuss: k(32, 33, 22, F.braun) + l('M16 40c1 4 3 7 6 9M27 50c3 1 6 1 9 0M42 48c3-2 5-5 6-8M22 38c1 2 2 4 4 5M39 42c2-1 3-3 4-5', 1.8, 'rgba(255,255,255,.28)') + k(26, 21, 2.8, '#6e4a37') + k(37, 21, 2.8, '#6e4a37') + k(32, 28, 2.8, '#6e4a37'),
    Chinakohl: p('M32 5c6-2 9 2 11 5 6 1 7 7 6 11 4 14 1 36-17 36S11 35 15 21c-1-4 0-10 6-11 2-3 5-7 11-5z', F.gruen) + p('M32 17c5 8 9 38 0 40-9-2-5-32 0-40z', '#f2ead3') + l('M32 30l-9-8M32 30l9-8M32 40l-11-8M32 40l11-8', 1.8, 'rgba(255,255,255,.55)'),
    Ananas: blatt(32, 22, -90, .95, F.dunkel) + blatt(32, 23, -55, .9) + blatt(32, 23, -128, .9) + blatt(32, 24, -22, .75) + blatt(32, 24, -160, .75) + e(32, 40, 15, 19, F.gelb) + kerne(reihen([2, 3, 4, 3, 4, 3, 2], 27, 4.5, 6.4), '#f8d388', 2.3, 1.8),
    Zuckermelone: k(32, 35, 21, '#e6bd7c') + l('M32 15c-9 8-9 33 0 41M32 15c9 8 9 33 0 41M20 19c-7 9-7 23 0 32M44 19c7 9 7 23 0 32', 2, 'rgba(255,255,255,.45)') + stiel('M32 15V8', 3.4),
    Honigmelone: e(32, 34, 24, 18, '#efc772') + l('M12 30c10-5 30-5 40 0M12 39c10 5 30 5 40 0', 1.8) + glanz('M15 28c3-5 7-7 12-8') + stiel('M55 33l5-3', 3.2),
    Brotlaib: p('M6 40c0-13 11-21 26-21s26 8 26 21c0 7-5 9-10 9H16c-5 0-10-2-10-9z', '#cf9560') + l('M19 26l6 10M30 23l6 11M41 24l6 10', 3.4, F.creme),
    Mangold: p('M33 5c13 1 19 12 15 22-3 9-9 12-13 15h-6c-5-3-12-7-14-16C12 14 20 4 33 5z', F.dunkel) + l('M32 14v44', 5, F.rosa) + l('M32 24l-9-7M32 25l9-8M32 34l-10-7M32 34l10-7', 2.2, F.rosa),
    Lauchstange: `<g transform="rotate(35 32 32)">${p('M27 26L19 4c5-1 9 3 11 10L32 1l3 13c2-7 6-11 11-10L37 26z', F.dunkel)}${p('M27 25h10v14H27z', F.hell)}${p('M27 38h10v16c0 4-10 4-10 0z', '#fbf3dd')}${l('M30 27v11M34 27v11', 1.2)}${l('M29 57l-2 5M32 57v5M35 57l2 5', 1.4, F.braun)}</g>`,
    'Kleine Wassermelone': melone(18, 16), Wassermelone: melone(23, 19), 'Große Wassermelone': melone(27, 21),
    'Kürbis': e(17, 37, 11, 17, '#dd8c4c') + e(47, 37, 11, 17, '#dd8c4c') + e(24, 37, 11, 19, F.orange) + e(40, 37, 11, 19, F.orange) + e(32, 37, 9, 20, '#efab72') + l('M32 18c0-5 2-8 6-10', 4.5, F.dunkel),
  };
  const svg = (name, px) => (Z[name] ? `<svg class="frucht" width="${px}" height="${px}" viewBox="0 0 64 64" aria-hidden="true">${Z[name]}</svg>` : '');
  const api = { svg, namen: Object.keys(Z) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bilder = api;
})(typeof window !== 'undefined' ? window : globalThis);
