/* Bote mit Zeitplan gegen nachgebaute D1-Datenbank (node:sqlite, ab Node 22.5). Ohne Internet. */
const assert = require('assert'), path = require('path'), C = require('crypto'), { DatabaseSync } = require('node:sqlite'), { pathToFileURL } = require('url');
(async () => {
  const w = (await import(pathToFileURL(path.join(__dirname, '../bote/worker.js')))).default, sq = new DatabaseSync(':memory:');
  const DB = { prepare: (q) => { const st = (a) => ({ bind: (...x) => st(x), run: async () => ({ meta: { changes: Number(sq.prepare(q).run(...a).changes) } }), first: async () => sq.prepare(q).get(...a), all: async () => ({ results: sq.prepare(q).all(...a) }) }); return st([]); } };
  const env = { DB }, raus = [], echtF = globalThis.fetch, echtN = Date.now; let jetzt = 1.8e12, status = 201, waehrend = null;
  Date.now = () => jetzt; globalThis.fetch = async (u, o) => { raus.push([u, Buffer.from(o.body).toString(), o.headers.Authorization]); if (waehrend) await waehrend(); return { status }; };
  const k = await C.webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), pub = Buffer.from(await C.webcrypto.subtle.exportKey('raw', k.publicKey)), d = (await C.webcrypto.subtle.exportKey('jwk', k.privateKey)).d;
  const id = 'a'.repeat(32), daten = (s) => Buffer.from(s.padEnd(40)).toString('base64'), min = 60000;
  const ab = async (o, von = 'https://tsubasasworld.github.io') => (await w.fetch(new Request('https://bote.test/plan', { method: 'POST', headers: { Origin: von }, body: JSON.stringify(o) }), env)).status;
  const p = (liste, mehr) => ({ id, ziel: 'https://web.push.apple.com/x', o: pub.toString('base64url'), d, liste, ...mehr }), n = () => sq.prepare('SELECT COUNT(*) n FROM geraet').get().n;
  const minute = async () => { raus.length = 0; await w.scheduled({}, env); return raus.map((x) => x[1].trim()); };
  assert.deepStrictEqual(await minute(), []);
  assert.strictEqual(await ab(p([{ t: jetzt + 2 * min, daten: daten('zwei') }, { t: jetzt + min, daten: daten('eins') }, { t: jetzt - min, daten: daten('alt') }])), 200);
  assert.deepStrictEqual(await minute(), []); jetzt += min; assert.deepStrictEqual(await minute(), ['eins']); assert.deepStrictEqual(await minute(), []);
  const [a, b, sig] = /t=([^,]+)/.exec('t=' + (await (async () => { jetzt += min; await minute(); return raus[0][2]; })()).slice(8).split(',')[0])[1].split('.');
  assert.ok(await C.webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k.publicKey, Buffer.from(sig, 'base64url'), Buffer.from(a + '.' + b))); assert.strictEqual(n(), 0);
  // neuer Plan ersetzt den alten, leerer löscht, zu Spätes bleibt still, abgemeldetes Handy fliegt raus
  await ab(p([{ t: jetzt + min, daten: daten('weg') }])); await ab(p([{ t: jetzt + 5 * min, daten: daten('neu') }])); jetzt += min; assert.deepStrictEqual(await minute(), []);
  jetzt += 40 * min; assert.deepStrictEqual(await minute(), []); assert.strictEqual(n(), 0);
  await ab(p([{ t: jetzt + min, daten: daten('x') }])); await ab({ id, liste: [] }); assert.strictEqual(n(), 0);
  await ab(p([{ t: jetzt + min, daten: daten('x') }, { t: jetzt + 9 * min, daten: daten('y') }])); jetzt += min; status = 410; await minute(); assert.strictEqual(n(), 0); status = 201;
  // Plan kommt genau beim Verschicken: der neue bleibt erhalten
  await ab(p([{ t: jetzt + min, daten: daten('x') }])); jetzt += min; waehrend = async () => { waehrend = null; await ab(p([{ t: jetzt + 9 * min, daten: daten('z') }])); }; await minute(); assert.strictEqual(n(), 1);
  // Unsinn und Fremde
  const eins = [{ t: jetzt + min, daten: daten('x') }];
  assert.strictEqual(await ab(p(eins), 'https://boese.example'), 403);
  for (const x of [{ ziel: 'https://boese.example/x' }, { id: "' OR 1=1" }, { d: 'x' }, { liste: 'x' }, { liste: Array(81).fill(eins[0]) }, { liste: [{ t: 'morgen', daten: daten('x') }] }, { liste: [{ t: jetzt + min, daten: '<b>' }] }]) assert.strictEqual(await ab(p(eins, x)), 400);
  Date.now = echtN; globalThis.fetch = echtF; console.log('ok Bote: Zeitplan, Ersetzen, Abmelden, Unsinn');
})().catch((e) => { console.error(e); process.exit(1); });
