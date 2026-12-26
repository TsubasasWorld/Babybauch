/* Benachrichtigung: Verschlüsselung (RFC 8291) mit unabhängigem Entschlüsseln, Ausweis, Bote. Ohne Internet. */
const assert = require('assert'), C = require('crypto'), path = require('path'), { pathToFileURL } = require('url');
const P = require('../push.js');
(async () => {
  const ua = C.createECDH('prime256v1'); ua.generateKeys(); const auth = C.randomBytes(16), k = await P.neueSchluessel();
  const paket = JSON.stringify({ e: 'https://web.push.apple.com/abc', p: ua.getPublicKey('base64url'), a: auth.toString('base64url'), o: k.o, d: k.d });
  const auf = (b) => {
    const salt = b.subarray(0, 16), n = b[20], pub = b.subarray(21, 21 + n), ct = b.subarray(21 + n);
    const h = (s, i, info, l) => Buffer.from(C.hkdfSync('sha256', i, s, info, l));
    const ikm = h(auth, ua.computeSecret(pub), Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), pub]), 32);
    const d = C.createDecipheriv('aes-128-gcm', h(salt, ikm, 'Content-Encoding: aes128gcm\0', 16), h(salt, ikm, 'Content-Encoding: nonce\0', 12));
    d.setAuthTag(ct.subarray(-16)); const pt = Buffer.concat([d.update(ct.subarray(0, -16)), d.final()]); assert.strictEqual(pt.at(-1), 2); return pt.subarray(0, -1).toString();
  };
  const bote = (await import(pathToFileURL(path.join(__dirname, '../bote/worker.js')))).default, echt = globalThis.fetch;
  let an = null, status = 201; globalThis.fetch = async (u, o) => { an = { u, o }; return { status }; };
  const ueber = (von) => (u, o) => bote.fetch(new Request(u, { ...o, headers: { ...o.headers, Origin: von } }));
  const los = (von = 'https://tsubasasworld.github.io', p = paket) => P.senden(p, 'Salzstangerl, süß & „warm“ 🥨', { bote: 'https://bote.test/', fetch: ueber(von) });
  assert.strictEqual(await los(), 'ok'); assert.strictEqual(an.u, 'https://web.push.apple.com/abc');
  assert.deepStrictEqual(JSON.parse(auf(Buffer.from(an.o.body))), { t: 'Salzstangerl, süß & „warm“ 🥨' });
  const [, jwt, pub] = /^vapid t=([^,]+), k=(.+)$/.exec(an.o.headers.Authorization), [a, b, sig] = jwt.split('.'), roh = Buffer.from(pub, 'base64url');
  const key = C.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: roh.subarray(1, 33).toString('base64url'), y: roh.subarray(33).toString('base64url') } });
  assert.ok(C.verify('sha256', Buffer.from(a + '.' + b), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')));
  assert.strictEqual(JSON.parse(Buffer.from(b, 'base64url')).aud, 'https://web.push.apple.com');
  status = 410; assert.strictEqual(await los(), 'weg'); status = 500; assert.strictEqual(await los(), 'fehler');
  an = null; status = 201; assert.strictEqual(await los('https://boese.example'), 'fehler');
  for (const e of ['https://boese.example/x', 'https://web.push.apple.com.boese.example/x', 'https://a@boese.example/web.push.apple.com']) assert.strictEqual(await los(undefined, JSON.stringify({ ...JSON.parse(paket), e })), 'fehler');
  assert.strictEqual(an, null, 'Bote darf Fremdes nicht weitergeben');
  assert.strictEqual(P.lesen('kaputt'), null); assert.ok(paket.length < 1000); globalThis.fetch = echt;
  // Service Worker: zeigt immer etwas an, auch bei kaputtem Inhalt; Antippen öffnet die App
  const h = {}, gezeigt = []; let offen = 0, fokus = 0, fenster = [];
  const self = { addEventListener: (n, f) => { h[n] = f; }, registration: { showNotification: async (t, o) => { gezeigt.push([t, o.body]); } }, clients: { matchAll: async () => fenster, openWindow: async () => { offen++; } } };
  new Function('self', 'location', 'caches', require('fs').readFileSync(path.join(__dirname, '../sw.js'), 'utf8'))(self, {}, {});
  const los2 = async (n, e) => { let p; h[n]({ ...e, waitUntil: (x) => { p = x; } }); await p; };
  await los2('push', { data: { json: () => ({ t: 'Massage' }) } }); await los2('push', { data: null });
  assert.deepStrictEqual(gezeigt, [['Sie braucht was', 'Massage'], ['Sie braucht was', 'Schau in die App.']]);
  const zu = { notification: { close() {} } }; await los2('notificationclick', zu); fenster = [{ focus: async () => { fokus++; } }]; await los2('notificationclick', zu);
  assert.deepStrictEqual([offen, fokus], [1, 1]);
  console.log('ok Benachrichtigung: Verschlüsselung, Ausweis und Bote');
})().catch((e) => { console.error(e); process.exit(1); });
