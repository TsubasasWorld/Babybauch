const assert = require('assert');
const B = require('../bot.js'), W = require('../wissen.js'), I = B.index(W);
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const top = (q) => (B.suche(I, q, 1)[0] || {}).e;

t('Wissen: mind. 150 Einträge, alle mit https-Quelle', () => { assert.ok(W.length >= 150); assert.ok(W.every((e) => e.q.length && e.q.every((q) => q.u.startsWith('https://')))); });
t('Bot findet typische Fragen', () => {
  for (const [q, id] of [
    ['Darf ich Sushi essen?', 'sushi'], ['kaffee wie viel', 'koffein'], ['Rohmilchkäse', 'rohmilchkaese'],
    ['Wadenkrampf nachts', 'wadenkraempfe'], ['Baby bewegt sich weniger', 'weniger-bewegungen'],
    ['Papamonat anmelden', 'papamonat-ankuendigen'], ['wann muss ich es dem Chef sagen', 'arbeit-melden-wann'],
    ['KBG Konto oder einkommensabhängig', 'kbg-systeme'], ['mir geht es psychisch schlecht', 'depression'],
    ['Ibuprofen', 'paracetamol-ibuprofen'], ['e-card fürs Baby', 'ecard-baby'], ['Kaiserschnitt', 'kaiserschnitt'],
  ]) assert.strictEqual((top(q) || {}).id, id, q);
});
t('Bot: Unsinn ohne Treffer', () => assert.strictEqual(top('asdf qwer'), undefined));
t('Bot: Notfall erkannt', () => { assert.ok(B.notfall('ich blute')); assert.ok(B.notfall('Fruchtwasser')); assert.ok(B.notfall('Baby bewegt sich weniger')); assert.ok(!B.notfall('Darf ich Sushi essen')); });
t('Bot: Absichten', () => {
  assert.deepStrictEqual(B.absicht('SSW 25'), { typ: 'woche', w: 25 });
  assert.deepStrictEqual(B.absicht('was passiert bei 12+3'), { typ: 'woche', w: 12 });
  assert.strictEqual(B.absicht('Mutterschutz 8 Wochen'), null);
  assert.strictEqual(B.absicht('Welche SSW bin ich').typ, 'stand');
});
console.log(`\n${n} Bot-Tests bestanden`);

const E = require('../essen.js');
t('Essen: Phasen lückenlos 0 bis 42, alles mit Quelle', () => { for (let w = 0; w <= 42; w++) assert.strictEqual(E.phasen.filter((p) => w >= p.von && w <= p.bis).length, 1, 'Woche ' + w); for (const x of [...E.phasen, ...E.supplemente, ...E.portionen, ...E.naehrstoffe, ...E.stillzeit]) assert.ok(x.q.length && x.q.every((q) => q.u.startsWith('https://')), x.id); });
