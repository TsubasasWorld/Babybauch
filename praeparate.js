/* Babybauch – Schwangerschafts-Präparate: Schnellauswahl und Bewertung gegen die Studienlage (siehe essen.js). Werte je Tagesdosis laut Hersteller. */
(function (root) {
  'use strict';
  // Felder: folat, folsaeure (µg), jod (µg), dha (mg), eisen (mg), vitd (µg), b12 (µg), vita (µg), cholin (mg), calcium (mg), magnesium (mg)
  const liste = [ { "id": "femibion1", "name": "Femibion 1 Frühschwangerschaft", "phase": "Kinderwunsch bis Ende 12. Woche", "dosis": "1 Tablette", "bis": 12, "w": { "folat": 800, "folsaeure": 400, "jod": 150, "dha": 0, "eisen": 10, "vitd": 20, "b12": 4.5, "vita": null, "cholin": 130, "calcium": null, "magnesium": null }, "u": "https://www.shop-apotheke.at/baby/A8000287/femibion-1-fruehschwangerschaft.htm" }, { "id": "femibion2", "name": "Femibion 2 Schwangerschaft", "phase": "ab 13. Woche", "dosis": "1 Tablette + 1 Kapsel", "bis": null, "w": { "folat": 400, "folsaeure": 200, "jod": 150, "dha": 200, "eisen": 14, "vitd": 20, "b12": 4.5, "vita": null, "cholin": 130, "calcium": null, "magnesium": 75 }, "u": "https://www.shop-apotheke.at/baby/A5204434/femibion-2-schwangerschaft.htm" }, { "id": "elevit1", "name": "Elevit 1 Kinderwunsch & Schwangerschaft", "phase": "Kinderwunsch bis Ende 12. Woche", "dosis": "1 Tablette", "bis": 12, "w": { "folat": 800, "folsaeure": 400, "jod": 150, "dha": 0, "eisen": 14, "vitd": 5, "b12": 2.6, "vita": 770, "cholin": 0, "calcium": 126, "magnesium": 100 }, "u": "https://www.shop-apotheke.at/baby/D11677800/elevit-1-kinderwunsch-schwangerschaft.htm" }, { "id": "elevit2", "name": "Elevit 2 Schwangerschaft", "phase": "ab 13. Woche", "dosis": "1 Kapsel", "bis": null, "w": { "folat": 400, "folsaeure": 200, "jod": 150, "dha": 200, "eisen": 14, "vitd": 5, "b12": 2.6, "vita": 770, "cholin": 0, "calcium": null, "magnesium": 57 }, "u": "https://www.shop-apotheke.at/baby/D11865944/elevit-2-schwangerschaft.htm" }, { "id": "orthomol", "name": "Orthomol Natal", "phase": "Schwangerschaft und Stillzeit", "dosis": "1 Tablette + 1 Kapsel", "bis": null, "w": { "folat": 500, "folsaeure": 300, "jod": 150, "dha": 300, "eisen": 5, "vitd": 15, "b12": 9, "vita": 333, "cholin": 100, "calcium": 200, "magnesium": 100 }, "u": "https://www.shop-apotheke.at/baby/D0775994/orthomol-natal-30er-tabletten-kapseln-mikronaehrstoffe-fuer-schwangerschaft-und-stillzeit.htm" }, { "id": "pregnavit1", "name": "Pregnavit Plus Select Phase I", "phase": "Kinderwunsch bis Ende 12. Woche", "dosis": "1 Tablette", "bis": 12, "w": { "folat": 600, "folsaeure": 0, "jod": 180, "dha": 0, "eisen": 8, "vitd": 5, "b12": 3.5, "vita": 0, "cholin": 0, "calcium": null, "magnesium": null }, "u": "https://www.shop-apotheke.at/baby/A4552386/pregnavit-plus-select-phase-i.htm" }, { "id": "pregnavit2", "name": "Pregnavit Plus Select Phase II + DHA", "phase": "ab 13. Woche bis Stillzeit", "dosis": "1 Tablette + 1 Kapsel", "bis": null, "w": { "folat": 600, "folsaeure": 0, "jod": 180, "dha": 200, "eisen": 15, "vitd": 5, "b12": 3.5, "vita": 500, "cholin": 0, "calcium": 155, "magnesium": 56 }, "u": "https://www.shop-apotheke.at/baby/A4552392/pregnavit-plus-select-phase-ii-dha.htm" }, { "id": "novalac", "name": "Novalac Prenatal", "phase": "Kinderwunsch bis Stillzeit", "dosis": "1 Kapsel", "bis": null, "w": { "folat": 600, "folsaeure": 300, "jod": 150, "dha": 200, "eisen": 14, "vitd": 10, "b12": 2.6, "vita": 0, "cholin": 0, "calcium": 0, "magnesium": 56 }, "u": "https://www.shop-apotheke.at/baby/A8000581/novalac-prenatal-kapseln.htm" }, { "id": "folio1", "name": "Folio 1 basic", "phase": "Kinderwunsch bis Ende 12. Woche", "dosis": "1 Tablette", "bis": 12, "w": { "folat": 800, "folsaeure": 800, "jod": 150, "dha": 0, "eisen": 0, "vitd": 20, "b12": 9, "vita": 0, "cholin": 0, "calcium": 0, "magnesium": 0 }, "u": "https://www.shop-apotheke.at/baby/D18671338/folio-1-basic-filmtabletten.htm" }, { "id": "mamagynial", "name": "MamaGynial", "phase": "Kinderwunsch bis Stillzeit", "dosis": "1 Kapsel", "bis": null, "w": { "folat": 600, "folsaeure": 0, "jod": 150, "dha": 200, "eisen": 0, "vitd": 20, "b12": 3.5, "vita": 0, "cholin": 0, "calcium": 0, "magnesium": 0 }, "u": "https://www.shop-apotheke.at/baby/A4607236/mamagynial.htm" } ];

  const FELDER = [
    ['folat', 'Folat', 'µg'], ['jod', 'Jod', 'µg'], ['dha', 'DHA', 'mg'], ['eisen', 'Eisen', 'mg'], ['vitd', 'Vitamin D', 'µg'],
    ['b12', 'Vitamin B12', 'µg'], ['vita', 'Vitamin A', 'µg'], ['cholin', 'Cholin', 'mg'], ['calcium', 'Calcium', 'mg'], ['magnesium', 'Magnesium', 'mg'],
  ];

  // Bewertung je Nährstoff: [Stufe 'ok' | 'info' | 'warn', Text]. kost: alles | vegetarisch | vegan, fisch: ja | selten, w: vollendete SSW
  function bewerten(p, o) {
    const v = p.w || {}, n = (k) => Number(v[k]) || 0, r = [];
    const fol = n('folat');
    r.push(['folat', fol >= 400 ? ['ok', 'Mindestens 400 µg, passt.'] : fol > 0 ? ['warn', 'Unter 400 µg. Empfohlen sind mindestens 400 µg bis Ende der 12. Woche.'] : ['warn', 'Keine Folsäure. Bis Ende der 12. Woche brauchst du 400 µg täglich.']]);
    if (n('folsaeure') > 1000) r[0][1] = ['warn', 'Mehr als 1.000 µg Folsäure. Das ist die Höchstmenge, bitte mit der Ärztin klären.'];
    const j = n('jod');
    r.push(['jod', j === 0 ? ['info', 'Kein Jod. Österreich empfiehlt 100 bis 150 µg, mit der Ärztin klären.'] : j > 250 ? ['warn', 'Viel Jod. Zusammen mit Jodsalz und Milch nicht über 600 µg am Tag kommen.'] : ['ok', 'Passt zu 100 bis 150 µg. Kein extra Jod dazunehmen.']]);
    const d = n('dha'), fischArm = o.fisch === 'selten' || o.kost !== 'alles';
    r.push(['dha', d >= 200 ? ['ok', 'Mindestens 200 mg, passt.'] : d > 0 ? ['info', 'Unter 200 mg. Mit 1 bis 2 Mal fettem Fisch pro Woche reicht es.'] : fischArm ? ['warn', 'Kein DHA, und du isst wenig Fisch. Ein DHA-Präparat mit ca. 200 mg mit der Ärztin besprechen.'] : ['info', 'Kein DHA. Mit 1 bis 2 Mal fettem Fisch pro Woche reicht es.']]);
    const e = n('eisen');
    r.push(['eisen', e > 30 ? ['info', 'Hohe Dosis. Eisen in dieser Menge nur nach Laborwert.'] : e > 0 ? ['ok', 'Grundversorgung. Den Eisenwert trotzdem messen lassen, bei Mangel reicht das nicht.'] : ['info', 'Kein Eisen. Den Eisenwert früh und später nochmal messen lassen.']]);
    const vd = n('vitd');
    r.push(['vitd', vd > 100 ? ['warn', 'Über 100 µg, das ist mehr als die Höchstmenge.'] : vd >= 20 ? ['ok', 'Mindestens 20 µg, passt auch im Winter.'] : vd > 0 ? ['info', 'Unter 20 µg. Wenn du wenig draußen bist oder es Winter ist, eine Extra-Dosis mit der Ärztin besprechen.'] : ['info', 'Kein Vitamin D. Bei wenig Sonne oder im Winter mit der Ärztin besprechen.']]);
    const b = n('b12');
    r.push(['b12', o.kost === 'vegan' ? (b >= 25 ? ['ok', 'Bei veganer Ernährung trotzdem die Dosis mit der Ärztin abstimmen.'] : ['warn', 'Bei veganer Ernährung zu wenig. B12 extra und Blutwert mit der Ärztin klären.']) : b > 0 ? ['ok', 'Bei Mischkost reicht das.'] : ['info', 'Kein B12. Bei Mischkost meist kein Problem.']]);
    const a = n('vita');
    if (a > 0) r.push(['vita', a > 1500 ? ['warn', 'Viel Vitamin A. Bitte mit der Ärztin klären, zu viel schadet dem Baby.'] : ['info', 'Enthält Vitamin A. Kein weiteres Vitamin A und keine Leber dazu.']]);
    const c = n('cholin');
    r.push(['cholin', c >= 200 ? ['ok', 'Deckt einen guten Teil, den Rest über Eier, Fleisch, Milch.'] : ['info', c > 0 ? 'Wenig Cholin. Den Rest über Eier, Fleisch, Fisch und Milch.' : 'Kein Cholin. Eier, Fleisch, Fisch und Milch decken es.']]);
    const ca = n('calcium');
    r.push(['calcium', ca >= 500 ? ['ok', 'Enthält Calcium, dazu Milchprodukte.'] : ['info', 'Calcium kommt übers Essen: täglich Milch, Joghurt oder Käse.']]);
    for (const row of r) if (v[row[0]] === null) row[1] = ['info', 'Keine Angabe gefunden, auf der Packung nachschauen.'];
    if (v.vita === null && !r.some((x) => x[0] === 'vita')) r.splice(6, 0, ['vita', ['info', 'Keine Angabe gefunden, auf der Packung nachschauen.']]);
    if (p.bis != null && o.w > p.bis) r.unshift(['folat', ['warn', 'Dieses Präparat ist bis zur 12. Woche gedacht. Jetzt passt die Variante für ab der 13. Woche.']]);
    return r.map(([k, [s, t]], i) => i === 0 && p.bis != null && o.w > p.bis ? { k: 'phase', name: 'Phase', wert: 0, leer: 'vorbei', einheit: '', s, t } : ({ k, name: FELDER.find((f) => f[0] === k)[1], wert: n(k), leer: v[k] === null ? 'keine Angabe' : 'nicht drin', einheit: FELDER.find((f) => f[0] === k)[2], s, t }));
  }

  // Welche Einzel-Supplemente (ids aus essen.js) das Präparat ersetzt
  function ersetzt(p) {
    const v = p.w || {}, n = (k) => Number(v[k]) || 0, out = [];
    if (n('folat') >= 400) out.push('folsaeure');
    if (n('jod') >= 100) out.push('jod');
    if (n('dha') >= 200) out.push('dha');
    return out;
  }

  const api = { liste, FELDER, bewerten, ersetzt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Praep = api;
})(typeof self !== 'undefined' ? self : this);
