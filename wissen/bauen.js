/* Baut wissen.js aus wissen/*.json und prüft jeden Eintrag. Aufruf: node wissen/bauen.js */
const fs = require('fs'), path = require('path');
const dir = __dirname, out = path.join(dir, '..', 'wissen.js');
const KAT = new Set(['Essen', 'Nährstoffe', 'Infektion', 'Medikamente', 'Alltag', 'Beschwerden', 'Warnzeichen', 'Geburt', 'Psyche', 'Arbeit', 'Geld', 'Behörden', 'Eltern-Kind-Pass', 'Wochenbett', 'Baby', 'Papa']);
const alle = [], ids = new Set(), fehler = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  for (const e of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) {
    const wo = `${f}:${e.id}`;
    if (!e.id || ids.has(e.id)) fehler.push(`${wo} id fehlt oder doppelt`);
    if (!KAT.has(e.kat)) fehler.push(`${wo} Kategorie "${e.kat}" unbekannt`);
    if (!e.f || !e.a || !Array.isArray(e.k) || e.k.length < 3) fehler.push(`${wo} Frage, Antwort oder Suchwörter fehlen`);
    if (!Array.isArray(e.q) || !e.q.length || e.q.some((q) => !/^https:\/\//.test(q.u || ''))) fehler.push(`${wo} Quelle fehlt oder ohne https`);
    if (/[—–]/.test(e.a + e.f)) fehler.push(`${wo} Gedankenstrich`);
    ids.add(e.id);
    alle.push({ id: e.id, kat: e.kat, f: e.f.trim(), k: e.k, a: e.a.trim(), q: e.q.map((q) => ({ t: q.t, u: q.u })) });
  }
}
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
fs.writeFileSync(out, `/* Babybauch – geprüfte Wissensbasis für den Fragebot. NICHT von Hand ändern: Quelle wissen/*.json, bauen mit node wissen/bauen.js */\n(function (root) { const W = ${JSON.stringify(alle)};\nif (typeof module !== 'undefined' && module.exports) module.exports = W; else root.Wissen = W; })(this);\n`);
console.log(`${alle.length} Einträge → wissen.js`);
