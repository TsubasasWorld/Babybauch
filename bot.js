/* Babybauch – Fragebot ohne Server: sucht in der geprüften Wissensbasis (wissen.js). Auch in Node testbar. */
(function (root) {
  'use strict';

  const norm = (s) => String(s || '').toLowerCase().replace(/e-card/g, 'ecard')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9+]+/g, ' ').trim();

  const STOP = new Set(('a ab aber alle als also am an auch auf aus bei bin bis bitte da dann darf darfst das dass dem den der des die dies diese dir doch du durch ein eine einem einen einer eines er es etwas fuer gibt gut hab habe haben hat hier ich ihr im in ist ja jetzt kann kannst man mal mich mir mit muss musst nach nicht noch nur ob oder ohne sein sich sie sind so soll sollte ueber um und uns unser vom von vor war was weil welche welcher welches wenn wer wie wieder wieso wir wird wo zu zum zur ok okay hallo hi frage eigentlich normal schwanger schwangerschaft baby').split(' '));

  const SUFFIX = ['ungen', 'ung', 'chen', 'en', 'er', 'es', 'em', 'e', 'n', 's'];
  function stem(w) {
    if (w.length <= 4 || /\d/.test(w)) return w;
    for (const s of SUFFIX) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length);
    return w;
  }
  const tokens = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

  /* Index: je Eintrag Begriffe mit Gewicht (Suchwörter > Frage > Kategorie > Antworttext). */
  function index(liste) {
    return liste.map((e) => {
      const t = new Map();
      const add = (txt, g) => tokens(txt).forEach((w) => { if ((t.get(w) || 0) < g) t.set(w, g); });
      add(e.a, 0.4); add(e.kat, 1); add(e.f, 2); (e.k || []).forEach((k) => add(k, 3)); add(e.id.replace(/-/g, ' '), 3.5); // Kernthema steht im Kurznamen
      return { e, t };
    });
  }

  function treffer(q, w) {
    if (q === w) return 1;
    if (q.length >= 4 && w.length >= 4 && (q.startsWith(w) || w.startsWith(q))) return 0.7;
    // zusammengesetzte Wörter: "rohmilchkaese" enthält "kaese"
    if (w.length >= 5 && q.length > w.length && q.includes(w)) return 0.5;
    if (q.length >= 5 && w.length > q.length && w.includes(q)) return 0.5;
    return 0;
  }

  function suche(idx, frage, n) {
    const qs = [...new Set(tokens(frage))];
    if (!qs.length) return [];
    const res = idx.map(({ e, t }) => {
      let s = 0, hits = 0;
      for (const q of qs) {
        let best = 0;
        for (const [w, g] of t) { const m = treffer(q, w); if (m && m * g > best) best = m * g; }
        if (best) { s += best; hits++; }
      }
      return { e, s: s * (0.5 + 0.5 * hits / qs.length) };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
    return res.slice(0, n || 4);
  }

  /* Notfall-Wörter: dann immer zuerst den roten Hinweis zeigen. */
  const NOTFALL = /(blut|fruchtwasser|blasensprung|bewegt sich (nicht|kaum|weniger)|keine (kinds)?bewegung|spuer[a-z]* (nichts|kein)|augenflimmer|flimmer|ohnmacht|bewusstlos|atemnot|krampfanfall|fieber|starke[nr]? (schmerz|bauchschmerz|kopfschmerz)|wehen vor|unfall|sturz|gestuerzt)/;
  const notfall = (frage) => NOTFALL.test(norm(frage));

  /* Absichten, die aus dem eigenen Stand beantwortet werden. */
  function absicht(frage) {
    const n = norm(frage);
    // "SSW 20", "Woche 20", "20 SSW", "20+3"; nicht "8 Wochen Mutterschutz"
    const m = n.match(/\b(?:ssw|woche)\s*(\d{1,2})\b|\b(\d{1,2})\s*ssw\b|\b(\d{1,2})\s*\+\s*\d\b/);
    if (m) { const w = Number(m[1] || m[2] || m[3]); if (w >= 1 && w <= 42) return { typ: 'woche', w }; }
    if (/(welche|wievielte|wie vielte|in der wievielten) (ssw|woche)|wie weit (bin|sind)|wann (ist|kommt) (der )?(geburts)?termin|wie lange noch|wie viele tage/.test(n)) return { typ: 'stand' };
    if (/wie (gross|schwer|lang)/.test(n)) return { typ: 'groesse' };
    return null;
  }

  const api = { norm, tokens, index, suche, notfall, absicht };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bot = api;
})(this);
