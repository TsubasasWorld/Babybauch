/* Babybauch – Schwangerschafts-Präparate: Schnellauswahl und Bewertung gegen die Studienlage (siehe essen.js). Werte je Tagesdosis laut Hersteller. */
(function (root) {
  'use strict';
  // Felder: folat, folsaeure (µg), jod (µg), dha (mg), eisen (mg), vitd (µg), b12 (µg), vita (µg), cholin (mg), calcium (mg), magnesium (mg)
  const liste = [/*LISTE*/];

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
    return r.map(([k, [s, t]]) => ({ k, name: FELDER.find((f) => f[0] === k)[1], wert: n(k), einheit: FELDER.find((f) => f[0] === k)[2], s, t }));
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
