/* Live-Abgleich gegen ein nachgebautes Firebase (Auth + Firestore REST) mit zwei Handys. */
const assert = require('assert');
const L = require('../logik.js');
const S = require('../sync.js');

function fakeFirebase() {
  const docs = {}; let n = 0, uhr = 0; const log = [];
  const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  async function fetch(url, o = {}) {
    const m = o.method || 'GET'; log.push(m + ' ' + url.split('?')[0].split('/').pop());
    if (url.includes('accounts:signUp')) { n++; return antwort(200, { idToken: 'id' + n, refreshToken: 'r' + n, expiresIn: '3600' }); }
    if (url.includes('securetoken')) return antwort(200, { id_token: 'idx', refresh_token: 'rx', expires_in: '3600' });
    assert.ok(/^Bearer id/.test(o.headers.Authorization), 'ohne Token');
    const id = url.split('?')[0].split('/').pop(), q = new URLSearchParams(url.split('?')[1] || '');
    assert.strictEqual(id.length, 64, 'Dokument-ID ist ein Hash');
    if (m === 'GET') return docs[id] ? antwort(200, { fields: docs[id].fields, updateTime: docs[id].zeit }) : antwort(404, {});
    if (m === 'PATCH') {
      if (fb.kaputtSchreiben) return antwort(400, { error: { status: 'INVALID_ARGUMENT' } });
      if (q.get('currentDocument.exists') === 'false' && docs[id]) return antwort(409, { error: { status: 'ALREADY_EXISTS' } });
      if (q.get('currentDocument.updateTime') && (!docs[id] || docs[id].zeit !== q.get('currentDocument.updateTime'))) return antwort(400, { error: { status: 'FAILED_PRECONDITION' } });
      const body = JSON.parse(o.body); docs[id] = { fields: body.fields, zeit: 'T' + (++uhr) };
      return antwort(200, {});
    }
    throw new Error('unbekannt ' + m);
  }
  const fb = { fetch, docs, log, kaputtSchreiben: false };
  return fb;
}
const leer = (rolle) => ({ settings: { rolle, et: null, baby: '', geboren: null, zwillinge: false, lang: false, startKg: null, cm: null }, termine: [], ekp: {}, fristen: {}, haken: {}, eigeneItems: {}, gewicht: [], tagebuch: {}, tritte: [], wehen: [], namen: [], fragen: [], zeit: {}, kontakte: [], plan: {}, planNotiz: {}, babylog: [] });
let jetzt = 1e12;
function handy(fb, rolle) {
  const h = { state: leer(rolle), mem: {} };
  h.aendern = (fn) => { const v = L.flach(h.state); fn(h.state); L.stempeln(h.state.zeit, v, L.flach(h.state), ++jetzt); h.sync.geaendert(); };
  h.sync = S.create({
    config: { apiKey: 'k', projectId: 'p' }, fetch: fb.fetch, ohneEvents: true, intervall: 1e9,
    store: { get: () => JSON.parse(JSON.stringify(h.mem)), set: (o) => { h.mem = JSON.parse(JSON.stringify(o)); } },
    lokal: () => L.paket(h.state, '2027-01-01'), rolle: () => h.state.settings.rolle,
    mischen: (o) => { const r = L.abgleichen(h.state, L.paketLesen(o)); if (r.neu) h.state = r.state; return r.neu; },
  });
  return h;
}
const tests = [];
const t = (name, fn) => tests.push([name, fn]);

t('Code: 16 Zeichen, gültig, Tippfehler-tolerant', async () => {
  const c = S.neuerCode(); assert.ok(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(c)); assert.ok(S.gueltig(c)); assert.ok(S.gueltig(c.toLowerCase().replace(/-/g, ' ')));
  assert.ok(!S.gueltig('ABCD-EFGH')); assert.ok(!S.gueltig('ABCD-EFGH-JKLM-NPQ1'));
});
t('Verschlüsselung: Server sieht keine Inhalte', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama');
  m.aendern((s) => { s.settings.et = '2027-08-13'; s.termine.push({ id: 'a1', t: 'Hebamme Simon', datum: '2027-02-01', zeit: '', notiz: 'geheim' }); });
  await m.sync.neu(); m.sync.stop();
  const roh = JSON.stringify(fb.docs);
  assert.ok(!roh.includes('Hebamme') && !roh.includes('2027-08-13') && !roh.includes('geheim'));
});
t('Mama erstellt, Papa verbindet und bekommt alles', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; s.termine.push({ id: 'a1', t: 'Ultraschall', datum: '2027-02-01', zeit: '10:00', notiz: '' }); s.gewicht.push({ d: '2027-01-01', kg: 70 }); });
  const code = await m.sync.neu(); m.sync.stop();
  const n = await p.sync.verbinden(code); p.sync.stop();
  assert.ok(n > 0); assert.strictEqual(p.state.settings.et, '2027-08-13'); assert.strictEqual(p.state.termine[0].t, 'Ultraschall');
  assert.strictEqual(p.state.gewicht.length, 0, 'Gewicht bleibt privat'); assert.strictEqual(p.state.settings.rolle, 'papa');
});
t('Falscher Code wird abgelehnt, nichts gespeichert', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.stop();
  await assert.rejects(p.sync.verbinden(S.neuerCode()), /noch nichts/); assert.strictEqual(p.sync.aktiv(), false);
  await assert.rejects(p.sync.verbinden('ABC'), /16 Zeichen/);
});
t('Änderungen gehen in beide Richtungen, Löschen inklusive', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; s.fragen.push({ id: 'q1', t: 'Eisen nehmen?', done: false }); });
  const code = await m.sync.neu(); await p.sync.verbinden(code); m.sync.stop(); p.sync.stop();
  p.aendern((s) => { s.termine.push({ id: 'p1', t: 'Kreißsaalführung', datum: '2027-06-26', zeit: '13:00', notiz: '' }); }); await p.sync.runde();
  await m.sync.runde(); assert.strictEqual(m.state.termine.length, 1);
  m.aendern((s) => { s.fragen = []; }); await m.sync.runde();
  await p.sync.runde(); assert.strictEqual(p.state.fragen.length, 0, 'gelöschte Frage verschwindet auch bei Papa');
  assert.strictEqual(p.state.termine.length, 1);
});
t('Gleichzeitig geschrieben: nichts geht verloren', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); const code = await m.sync.neu(); await p.sync.verbinden(code); m.sync.stop(); p.sync.stop();
  m.aendern((s) => s.namen.push({ id: 'n1', n: 'Emma', g: 'w', a: 3, b: 0 }));
  p.aendern((s) => s.namen.push({ id: 'n2', n: 'Paul', g: 'm', a: 0, b: 2 }));
  await Promise.all([m.sync.runde(), p.sync.runde()]); await m.sync.runde(); await p.sync.runde();
  const namen = (h) => h.state.namen.map((x) => x.n).sort().join(',');
  assert.strictEqual(namen(m), 'Emma,Paul'); assert.strictEqual(namen(p), 'Emma,Paul');
});
t('Ohne Änderung wird nicht neu geschrieben', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.stop();
  const vorher = fb.log.filter((x) => x.startsWith('PATCH')).length; await m.sync.runde(); await m.sync.runde();
  assert.strictEqual(fb.log.filter((x) => x.startsWith('PATCH')).length, vorher);
});
t('Trennen löscht den Code am Handy', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.trennen();
  assert.strictEqual(m.sync.aktiv(), false); assert.strictEqual(m.mem.code, undefined);
});

t('Code mit 0/O/1/I: verständliche Meldung', async () => {
  assert.ok(/0, O, 1 und I/.test(S.codeFehler('ABCD-EFGH-JKLM-NPQ0'))); assert.ok(/eingegeben sind 8/.test(S.codeFehler('ABCD-EFGH'))); assert.strictEqual(S.codeFehler(S.neuerCode()), '');
});
t('Während verbinden läuft keine Runde mit ungeprüftem Code', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.stop();
  p.aendern((s) => { s.fragen.push({ id: 'x', t: 'Papa vorher', done: false }); });
  const falsch = S.neuerCode(); const v = p.sync.verbinden(falsch); const r = p.sync.runde();
  await assert.rejects(v, /noch nichts/); await r;
  assert.strictEqual(Object.keys(fb.docs).length, 1, 'kein Dokument unter falschem Code angelegt'); assert.strictEqual(p.sync.aktiv(), false);
});
t('Anderer 400-Fehler ist kein Konflikt (keine 5 Wiederholungen, klare Meldung)', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.stop();
  await m.sync.runde(); fb.kaputtSchreiben = true; const vorher = fb.log.length;
  m.aendern((s) => { s.fragen.push({ id: 'y', t: 'neu', done: false }); }); await m.sync.runde();
  assert.strictEqual(fb.log.slice(vorher).filter((x) => x.startsWith('PATCH')).length, 1);
  assert.strictEqual(m.sync.status().art, 'fehler'); assert.ok(/INVALID_ARGUMENT/.test(m.sync.status().text));
});
t('Kaputter Server-Stand: Fehler mit Ersetzen-Möglichkeit, danach wieder ok', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama'), p = handy(fb, 'papa');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); const code = await m.sync.neu(); await p.sync.verbinden(code); m.sync.stop(); p.sync.stop();
  const id = Object.keys(fb.docs)[0]; fb.docs[id].fields.d.stringValue = '{"v":1,"iv":"AAAAAAAAAAAAAAAA","ct":"AAAA"}';
  await m.sync.runde(); assert.strictEqual(m.sync.status().kaputt, true); assert.strictEqual(m.state.settings.et, '2027-08-13', 'lokal bleibt alles');
  await m.sync.ersetzen(); assert.strictEqual(m.sync.status().art, 'ok');
  await p.sync.runde(); assert.strictEqual(p.sync.status().art, 'ok'); assert.strictEqual(p.state.settings.et, '2027-08-13');
});
t('Trennen während einer Runde: kein Fehler, nichts hochgeladen', async () => {
  const fb = fakeFirebase(), m = handy(fb, 'mama');
  m.aendern((s) => { s.settings.et = '2027-08-13'; }); await m.sync.neu(); m.sync.stop();
  m.aendern((s) => { s.fragen.push({ id: 'z', t: 'nach dem Trennen', done: false }); });
  const r = m.sync.runde(); m.sync.trennen(); await r;
  assert.strictEqual(m.sync.status().art, 'aus'); assert.ok(!JSON.stringify(fb.docs).includes('nach dem Trennen'));
});

(async () => {
  for (const [name, fn] of tests) { await fn(); console.log('ok', name); }
  console.log(tests.length + ' Sync-Tests bestanden');
})().catch((e) => { console.error('FEHLER', e); process.exit(1); });
