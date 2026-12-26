/* Übungen für die Schwangerschaft: Yoga, Hüfte, Rücken, Beckenboden. Dazu die gezeichneten Figuren.
   Recherche 26.12.2026 (Quellen je Übung in q). Eigene Texte und Zeichnungen, nichts übernommen.
   Bewusst weggelassen: Rückenlage, Bauchlage, tiefe Hocke, Umkehrhaltungen, Hohlkreuz, Üben mit dem Harnstrahl.
   Nicht versprechen: „öffnet das Becken“, „leichtere Geburt“ (nicht belegt).
   takt = [Ansage, Sekunden, Figur A|B], wdh = Wiederholungen, sek = einmal halten, seite = beide Seiten,
   sym = 0: bei Schmerzen an Schambein oder Becken weglassen, nach = auch nach der Geburt. */
(function (root) {
  const Q = {
    bathyoga: { t: 'RUH Bath (NHS): Yoga in der Schwangerschaft, 2025', u: 'https://www.ruh.nhs.uk/patients/patient_information/PHY088_Antenatal_Yoga.pdf' },
    bathflex: { t: 'RUH Bath (NHS): Beweglichkeit und Entspannung, 2024', u: 'https://www.ruh.nhs.uk/patients/patient_information/PHY085_Pregnancy_Flexibility_Exercises.pdf' },
    norwich: { t: 'NNUH (NHS): Physiotherapie in der Schwangerschaft, 2024', u: 'https://www.nnuh.nhs.uk/publication/download/physiotherapy-advice-in-pregnancy-v12' },
    cambridge: { t: 'Cambridge (NHS): Beckenringschmerz, 2024', u: 'https://www.cuh.nhs.uk/patient-information/pelvic-girdle-pain-pgp-in-pregnancy/' },
    berkshire: { t: 'Royal Berkshire (NHS): Beckenringschmerz, 2025', u: 'https://www.royalberkshire.nhs.uk/media/bppn1ykw/physio-pgp-leaflet.pdf' },
    devon: { t: 'Royal Devon (NHS): Beckenringschmerz, 2024', u: 'https://www.royaldevon.nhs.uk/media/5qodtn4f/antenatal-physiotherapy-advice-for-pelvic-girdle-pain-rde-20-146-002.pdf' },
    glos: { t: 'Gloucestershire (NHS): Rücken und Becken, 2025', u: 'https://www.gloshospitals.nhs.uk/documents/24869/Looking_after_your_back_and_pelvis_in_pregnancy_GHPI0629_10_25.pdf' },
    glasgow: { t: 'NHS Glasgow: Rückenschmerzen', u: 'https://www.nhsggc.org.uk/media/260591/how-to-manage-back-pain-during-pregnancy.pdf' },
    nhsrueck: { t: 'NHS: Rückenschmerzen, 2024', u: 'https://www.nhs.uk/pregnancy/related-conditions/common-symptoms/back-pain/' },
    nhssport: { t: 'NHS: Bewegung in der Schwangerschaft, 2026', u: 'https://www.nhs.uk/pregnancy/keeping-well/exercise/' },
    nhsschlaf: { t: 'NHS: Schlafposition, 2024', u: 'https://www.nhs.uk/pregnancy/keeping-well/reducing-the-risk-of-stillbirth/' },
    nhsfrueh: { t: 'NHS: Vorzeitige Wehen', u: 'https://www.nhs.uk/pregnancy/labour-and-birth/signs-of-labour/premature-labour-and-birth/' },
    nhshilfe: { t: 'NHS: Wann Hilfe holen, 2026', u: 'https://www.nhs.uk/pregnancy/common-symptoms/pregnancy-symptoms-you-need-to-get-help-for/' },
    nhsnach: { t: 'NHS: Der Körper nach der Geburt', u: 'https://www.nhs.uk/pregnancy/labour-and-birth/your-body/' },
    nhskaiser: { t: 'NHS: Erholung nach dem Kaiserschnitt', u: 'https://www.nhs.uk/tests-and-treatments/caesarean-section/recovery/' },
    hse: { t: 'HSE Irland: Wann aufhören, 2026', u: 'https://www2.hse.ie/pregnancy-birth/keeping-well/exercise/when-to-stop' },
    kanada: { t: 'Kanadische Leitlinie Bewegung, 2019', u: 'https://csepguidelines.ca/?p=1037' },
    gvsport: { t: 'gesundheit.gv.at: Sport in der Schwangerschaft', u: 'https://www.gesundheit.gv.at/leben/eltern/schwangerschaft/gesund-schwanger/schwangerschaft-sport.html' },
    gvfrueh: { t: 'gesundheit.gv.at: Frühgeburt, 2025', u: 'https://www.gesundheit.gv.at/leben/eltern/geburt/geburtsvorbereitung/fruehgeburt.html' },
    embryotox: { t: 'Embryotox: Schmerztherapie', u: 'https://www.embryotox.de/erkrankungen/details/ansicht/erkrankung/schmerztherapie' },
    mhra: { t: 'MHRA: NSAR ab Woche 20, 2023', u: 'https://www.gov.uk/drug-safety-update/non-steroidal-anti-inflammatory-drugs-nsaids-potential-risks-following-prolonged-use-after-20-weeks-of-pregnancy' },
    yogameta: { t: 'Übersichtsarbeit Yoga, 2022', u: 'https://pubmed.ncbi.nlm.nih.gov/35337282/' },
    cochrane: { t: 'Cochrane: Beckenbodentraining, 2020', u: 'https://www.cochrane.org/CD007471/INCONT_pelvic-floor-muscle-training-preventing-and-treating-urinary-and-faecal-incontinence-antenatal-and-postnatal-women' },
    pogp: { t: 'POGP: Der Beckenboden, 2026', u: 'https://thepogp.co.uk/_userfiles/pages/files/372362_pelvic_floor_booklet_a5_web_01092026.pdf' },
    oegk: { t: 'ÖGK: Der Beckenboden, 2026', u: 'https://www.gesundheitskasse.at/cdscontent/load?contentid=10008.747000&version=1760698481' },
    george: { t: 'St George’s (NHS): Beckenboden entspannen, 2025', u: 'https://www.stgeorges.nhs.uk/wp-content/uploads/2025/05/PHP_PFR.pdf' },
    mkuh: { t: 'Milton Keynes (NHS): Nach dem Kaiserschnitt, 2023', u: 'https://www.mkuh.nhs.uk/wp-content/uploads/2025/06/Advice-and-exercises-following-a-caesarean-section.pdf' },
    mkpgp: { t: 'Milton Keynes (NHS): Rücken und Becken, 2023', u: 'https://www.mkuh.nhs.uk/wp-content/uploads/2021/01/Back-and-Pelvic-Pain-In-pregnancy-Advice-and-exercise-Jun-2023.pdf' },
    gvnach: { t: 'gesundheit.gv.at: Sport nach der Geburt', u: 'https://www.gesundheit.gv.at/leben/eltern/nach-der-geburt/sport-nach-der-geburt.html' },
    gvbb: { t: 'gesundheit.gv.at: Beckenboden-Übungen', u: 'https://www.gesundheit.gv.at/leben/eltern/nach-der-geburt/beckenboden-uebungen.html' },
    damm: { t: 'Cambridge (NHS): Dammmassage', u: 'https://www.cuh.nhs.uk/patient-information/antenatal-perineal-massage-explained/' },
    dammc: { t: 'Cochrane: Dammmassage', u: 'https://www.cochrane.org/CD005123/PREG_perineal-massage-towards-end-pregnancy-reduce-perineal-trauma' },
  };

  /* ---------- Figuren: Gelenkpunkte, Bein und Arm werden ausgerechnet ---------- */
  const STUHL = 'M50 117H96M53 117V152M93 117V152M51 117L47 68', TISCH = 'M126 68H190M131 68V152M186 68V152';
  const STEH = [-22, -52, 225], HOCH = [-10, -36, 200];
  const sitz = (x) => Object.assign({ huefte: [70, 107], schulter: [72, 57], kopf: [74, 34], bein: { knie: [109, 104], fuss: [108, 146] }, arm: { hand: [95, 88] } }, x);
  const vier = (x) => Object.assign({ huefte: [56, 105], bogen: [0, 2], schulter: [106, 101], kopf: [128, 97], dreh: 80, bein: { knie: [58, 146], fuss: [20, 149], zehe: [9, 150] }, arm: { ell: [107, 124], hand: [106, 147], finger: [116, 150] } }, x);
  const steht = (x) => Object.assign({ front: 1, huefte: [90, 68], schulter: [90, 18], kopf: [90, -6], bein: { fuss: [80, 146], zehe: [75, 150] }, bein2: { fuss: [100, 146], zehe: [105, 150] } }, x);
  const sitztVorn = (x) => Object.assign({ front: 1, huefte: [90, 100], schulter: [90, 50], kopf: [90, 26], bein: { knie: [70, 109], fuss: [70, 146], zehe: [65, 150] }, bein2: { knie: [110, 109], fuss: [110, 146], zehe: [115, 150] } }, x);
  const liegt = (x) => Object.assign({ huefte: [76, 92], schulter: [126, 88], kopf: [149, 86], dreh: 85, beinH: { knie: [44, 108], fuss: [8, 98], zehe: [-3, 102] }, bein: { knie: [50, 122], fuss: [13, 118], zehe: [3, 124] }, arm: { ell: [120, 113], hand: [100, 117] }, armH: { ell: [144, 110], hand: [160, 100] } }, x);
  const LIEGE = { matte: 'M-8 62H176Q184 62 184 70V138Q184 146 176 146H-8Q-16 146 -16 138V70Q-16 62 -8 62Z', kissen: 'M138 68H172V106H138ZM22 104H52V120H22Z', blick: [-22, 6, 212] };
  const SV = 'M58 114H122M62 114V152M118 114V152M62 114V58H118V114';
  const F = {
    atmen: { ding: STUHL, A: sitz({}), B: sitz({ schulter: [71, 55], kopf: [73, 32], dick: 3, pfeil: 'M128 84h16m-6-6 6 6-6 6' }) },
    sitz: { ding: STUHL, A: sitz({ arm: { hand: [98, 97] } }), B: sitz({ arm: { hand: [98, 97] }, pfeil: 'M124 104V80m-6 7 6-7 6 7' }) },
    seitsitz: { blick: HOCH, ding: SV, A: sitztVorn({ armH: { ell: [62, 30], hand: [76, 6] }, armV: { ell: [122, 74], hand: [118, 100] } }), B: sitztVorn({ schulter: [102, 52], kopf: [113, 30], armH: { ell: [84, 20], hand: [108, 4] }, armV: { ell: [128, 78], hand: [121, 104] }, pfeil: 'M118 -14Q142 -10 154 10m0-10v10h-10' }) },
    katze: { A: vier({}), B: vier({ huefte: [56, 106], bogen: [0, -25], kopf: [123, 120], dreh: 35, pfeil: 'M80 66V46m-6 7 6-7 6 7' }) },
    kindstuhl: { ding: 'M118 104H168M122 104V152M164 104V152', A: { huefte: [58, 110], schulter: [102, 88], kopf: [122, 80], dreh: 70, bein: { knie: [72, 146], fuss: [34, 149], zehe: [23, 150] }, arm: { ell: [118, 102], hand: [140, 98] } }, B: { huefte: [46, 122], schulter: [94, 102], kopf: [115, 97], dreh: 80, bein: { knie: [76, 146], fuss: [34, 149], zehe: [23, 150] }, arm: { ell: [116, 106], hand: [138, 98] }, pfeil: 'M40 92H20m7-6-7 6 7 6' } },
    kindball: { A: { kreis: [[126, 122, 29]], huefte: [58, 110], schulter: [98, 84], kopf: [116, 72], dreh: 60, bein: { knie: [70, 146], fuss: [32, 149], zehe: [21, 150] }, arm: { hand: [130, 90] } }, B: { kreis: [[138, 122, 29]], huefte: [44, 122], schulter: [92, 104], kopf: [114, 100], dreh: 80, bein: { knie: [74, 146], fuss: [32, 149], zehe: [21, 150] }, arm: { hand: [136, 90] }, pfeil: 'M38 92H18m7-6-7 6 7 6' } },
    palme: { blick: [-30, -68, 240], A: steht({ armH: { ell: [70, -6], hand: [87, -30] }, armV: { ell: [110, -6], hand: [93, -30] } }), B: steht({ huefte: [87, 68], schulter: [102, 20], kopf: [112, -3], armH: { ell: [96, -10], hand: [120, -26] }, armV: { ell: [128, 2], hand: [125, -23] }, pfeil: 'M134 -44Q152 -36 160 -18m2-10-2 10-9-4' }) },
    stuhl: { blick: STEH, ding: 'M18 117H60M21 117V152M57 117V152M19 117L15 70', A: { huefte: [90, 68], schulter: [90, 18], kopf: [92, -5], bein: { fuss: [88, 146] }, arm: { hand: [136, 14] } }, B: { huefte: [66, 93], schulter: [86, 47], kopf: [95, 25], bein: { fuss: [90, 146] }, arm: { hand: [132, 30] }, pfeil: 'M36 72v24m-6-7 6 7 6-7' } },
    tisch: { blick: STEH, ding: TISCH, A: { huefte: [84, 68], schulter: [92, 19], kopf: [96, -4], bein: { fuss: [80, 146] }, arm: { hand: [130, 49], finger: [136, 58] } }, B: { huefte: [46, 72], schulter: [95, 70], kopf: [118, 72], dreh: 90, bogen: [0, 2], bein: { fuss: [60, 146] }, arm: { hand: [144, 62] }, pfeil: 'M30 50H8m7-6-7 6 7 6' } },
    pendel: { blick: STEH, ding: TISCH, A: { huefte: [50, 72], schulter: [95, 66], kopf: [118, 66], dreh: 90, bogen: [0, 2], bein: { fuss: [60, 146] }, arm: { hand: [144, 62] } }, B: { huefte: [44, 74], schulter: [95, 67], kopf: [118, 68], dreh: 90, bogen: [0, 2], bein: { fuss: [60, 146] }, arm: { hand: [144, 62] }, pfeil: 'M22 40Q38 28 54 40m-1-9 1 9-9 1M31 41l-9-1 1-9' } },
    seitlage: Object.assign({ A: liegt({}), B: liegt({ dick: 2 }) }, LIEGE),
    wand: { blick: STEH, ding: 'M74 -40V153', A: { huefte: [92, 70], bogen: [5, 0], schulter: [87, 20], kopf: [91, -4], bein: { fuss: [104, 146] }, arm: { ell: [90, 46], hand: [97, 68] } }, B: { huefte: [86, 72], bogen: [-1, 0], schulter: [87, 21], kopf: [91, -3], bein: { fuss: [104, 146] }, arm: { ell: [90, 47], hand: [97, 69] }, pfeil: 'M148 62h-22m7-6-7 6 7 6' } },
    ball: { blick: HOCH, kreis: [[68, 124, 29]], A: { huefte: [64, 90], bogen: [7, 0], schulter: [71, 40], kopf: [74, 17], bein: { knie: [105, 100], fuss: [106, 146] }, arm: { hand: [96, 84] } }, B: { huefte: [73, 90], bogen: [-10, 0], schulter: [71, 41], kopf: [76, 18], bein: { knie: [108, 100], fuss: [106, 146] }, arm: { hand: [99, 84] }, pfeil: 'M20 78Q34 66 48 78m-1-9 1 9-9 1M29 79l-9-1 1-9' } },
    gesaess: { blick: HOCH, ding: SV, A: sitztVorn({ armH: { ell: [66, 76], hand: [74, 98] }, armV: { ell: [114, 76], hand: [106, 98] } }), B: sitztVorn({ armH: { ell: [66, 76], hand: [76, 100] }, armV: { ell: [120, 74], hand: [120, 96] }, bein2: { knie: [130, 104], fuss: [84, 106], zehe: [70, 103] }, pfeil: 'M150 96v20m-6-7 6 7 6-7' }) },
    schritt: { blick: STEH, ding: 'M136 72H178M140 72V152M174 72V152', A: { huefte: [88, 70], schulter: [91, 20], kopf: [94, -3], beinH: { fuss: [112, 146] }, bein: { fuss: [62, 144], zehe: [74, 150] }, arm: { hand: [136, 58] } }, B: { huefte: [92, 81], schulter: [92, 31], kopf: [95, 8], beinH: { fuss: [122, 146] }, bein: { fuss: [48, 140], zehe: [58, 150] }, arm: { hand: [138, 64] }, pfeil: 'M44 78h22m-7-6 7 6-7 6' } },
    wiegen: { A: { kreis: [[126, 121, 30]], huefte: [52, 107], schulter: [98, 88], kopf: [117, 77], dreh: 60, bein: { knie: [54, 146], fuss: [16, 149], zehe: [5, 150] }, arm: { ell: [112, 100], hand: [134, 90] } }, B: { kreis: [[136, 121, 30]], huefte: [60, 107], schulter: [107, 90], kopf: [127, 80], dreh: 70, bein: { knie: [54, 146], fuss: [16, 149], zehe: [5, 150] }, arm: { ell: [121, 100], hand: [143, 90] }, pfeil: 'M66 66h28m-7-6 7 6-7 6' } },
    ablehnen: { blick: STEH, ding: 'M108 74H184M113 74V152M179 74V152', A: { huefte: [74, 70], schulter: [104, 30], kopf: [116, 10], bein: { fuss: [70, 146] }, arm: { ell: [118, 54], hand: [142, 66] } }, B: { huefte: [66, 72], schulter: [110, 48], kopf: [131, 52], dreh: 80, bein: { fuss: [66, 146] }, arm: { ell: [120, 68], hand: [146, 67] } } },
    lift: { blick: STEH, A: steht({ armH: { ell: [66, 42], hand: [66, 68] }, armV: { ell: [114, 42], hand: [114, 68] } }), B: steht({ armH: { ell: [66, 42], hand: [66, 68] }, armV: { ell: [114, 42], hand: [114, 68] }, pfeil: 'M142 76V46m-7 8 7-8 7 8' }) },
    heben: { blick: STEH, A: { huefte: [66, 95], schulter: [93, 53], kopf: [104, 32], bein: { fuss: [90, 146] }, arm: { hand: [114, 98] }, kreis: [[114, 114, 13]] }, B: { huefte: [88, 68], schulter: [89, 18], kopf: [91, -5], bein: { fuss: [88, 146] }, arm: { hand: [114, 56] }, kreis: [[116, 71, 13]], pfeil: 'M150 104V72m-6 7 6-7 6 7' } },
    unterarm: { A: { huefte: [58, 107], schulter: [106, 114], kopf: [128, 122], dreh: 70, bein: { knie: [56, 146], fuss: [18, 149], zehe: [7, 150] }, arm: { ell: [108, 143], hand: [132, 147], finger: [138, 148] } }, B: { huefte: [54, 108], schulter: [101, 121], kopf: [122, 133], dreh: 60, bein: { knie: [56, 146], fuss: [18, 149], zehe: [7, 150] }, arm: { ell: [108, 144], hand: [132, 147], finger: [138, 148] } } },
  };

  const r = (n) => Math.round(n * 10) / 10, P = (p) => `${r(p[0])} ${r(p[1])}`, g = (c, d) => `<path class="${c}" d="${d}"/>`;
  function ik(a, b, l1, l2, s) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); const m = l1 + l2 - 0.05;
    if (d > m) { b = [a[0] + dx * m / d, a[1] + dy * m / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [[a[0] + dx * x / d - s * dy * h / d, a[1] + dy * x / d + s * dx * h / d], b];
  }
  function limb(a, b, ra, rb) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.atan2(b[1] - a[1], b[0] - a[0]), w = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
    const q = (c, R, x) => [c[0] + R * Math.cos(x), c[1] + R * Math.sin(x)];
    return `M${P(q(a, ra, t + w))}L${P(q(b, rb, t + w))}A${rb} ${rb} 0 0 0 ${P(q(b, rb, t - w))}L${P(q(a, ra, t - w))}A${ra} ${ra} 0 0 0 ${P(q(a, ra, t + w))}Z`;
  }
  function punkt(h, c, s, t) {   // Punkt und Richtung auf der Rumpflinie
    const m = [(h[0] + s[0]) / 2 + c[0], (h[1] + s[1]) / 2 + c[1]], k = 1 - t;
    const dx = 2 * k * (m[0] - h[0]) + 2 * t * (s[0] - m[0]), dy = 2 * k * (m[1] - h[1]) + 2 * t * (s[1] - m[1]), d = Math.hypot(dx, dy);
    return [k * k * h[0] + 2 * k * t * m[0] + t * t * s[0], k * k * h[1] + 2 * k * t * m[1] + t * t * s[1], dx / d, dy / d];
  }
  function rumpf(h, c, s) {
    const n = 14, o = [], u = [];
    for (let i = 0; i <= n; i++) { const t = i / n, [x, y, dx, dy] = punkt(h, c, s, t), w = 10.2 - 2.2 * Math.sin(Math.PI * Math.min(1, t * 1.25)) + 0.6 * t; o.push([x - dy * w, y + dx * w]); u.push([x + dy * w, y - dx * w]); }
    return `M${P(o[0])}${o.slice(1).map((p) => 'L' + P(p)).join('')}A10.8 10.8 0 0 0 ${P(u[n])}${u.reverse().slice(1).map((p) => 'L' + P(p)).join('')}A10.2 10.2 0 0 0 ${P(o[0])}Z`;
  }
  const bein = (h, b) => { let k, f = b.fuss; if (b.knie) k = b.knie; else [k, f] = ik(h, f, 40, 39, -1); return limb(h, k, 9.6, 6.6) + limb(k, f, 6.6, 4.2) + limb(f, b.zehe || [f[0] + 13, f[1] + 3], 4.2, 2.8); };
  const arm = (s, a) => { let e, h = a.hand; if (a.ell) e = a.ell; else [e, h] = ik(s, h, 25, 25, 1); return limb(s, e, 6.2, 4.6) + limb(e, h, 4.6, 3.6) + limb(h, a.finger || [h[0] + (h[0] - e[0]) * 0.2, h[1] + (h[1] - e[1]) * 0.2], 3.8, 2.6); };
  const kopf = (n, d) => `<ellipse class="nah" cx="${n[0]}" cy="${n[1]}" rx="9.4" ry="11.2" transform="rotate(${d || 0} ${n[0]} ${n[1]})"/>`;
  function vorn(p, bb) {
    const [hx, hy] = p.huefte, [sx, sy] = p.schulter, bx = hx + (sx - hx) * 0.3, by = hy + (sy - hy) * 0.3;
    return g('fern', arm([sx - 13, sy + 2], p.armH)) + g('fern', arm([sx + 13, sy + 2], p.armV))
      + g('nah', `M${sx - 13} ${sy - 5}Q${sx} ${sy - 9} ${sx + 13} ${sy - 5}Q${sx + 20} ${sy - 2} ${sx + 17} ${sy + 8}Q${(sx + hx) / 2 + 11} ${(sy + hy) / 2} ${hx + 15} ${hy + 4}Q${hx + 14} ${hy + 13} ${hx} ${hy + 13}Q${hx - 14} ${hy + 13} ${hx - 15} ${hy + 4}Q${(sx + hx) / 2 - 11} ${(sy + hy) / 2} ${sx - 17} ${sy + 8}Q${sx - 20} ${sy - 2} ${sx - 13} ${sy - 5}Z`)
      + g('nah', limb([sx, sy - 3], p.kopf, 5.6, 5)) + kopf(p.kopf)
      + [[p.bein, -8], [p.bein2, 8]].map(([b, d]) => g('rand', bein([hx + d, hy], b)) + g('nah', bein([hx + d, hy], b))).join('')
      + (bb ? `<circle class="nah" cx="${r(bx)}" cy="${r(by)}" r="18"/>${g('rand', `M${r(bx - 14)} ${r(by + 7)}A16 16 0 0 0 ${r(bx + 14)} ${r(by + 7)}`)}` : '');
  }
  function seite(p, bb) {
    let o = ''; const c = p.bogen || [0, 0];
    if (p.armH) o += g('fern', arm(p.schulter, p.armH));
    if (p.beinH) o += g('fern', bein(p.huefte, p.beinH));
    o += g('nah', bein(p.huefte, p.bein)) + g('nah', rumpf(p.huefte, c, p.schulter));
    if (bb) { const [x, y, dx, dy] = punkt(p.huefte, c, p.schulter, 0.4), v = 7 + (p.dick || 0) / 2; o += `<ellipse class="nah" cx="${r(x - dy * v)}" cy="${r(y + dx * v)}" rx="18" ry="${14 + (p.dick || 0)}" transform="rotate(${r(Math.atan2(dy, dx) * 180 / Math.PI)} ${r(x - dy * v)} ${r(y + dx * v)})"/>`; }
    o += g('nah', limb(p.schulter, p.kopf, 5.6, 5)) + kopf(p.kopf, p.dreh);
    return o + g('rand', arm(p.schulter, p.arm)) + g('nah', arm(p.schulter, p.arm));
  }
  const kreise = (a) => (a || []).map((q) => `<circle class="scheibe" cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('');
  /* Eine Haltung zeichnen. bauch = mit Babybauch, dreh = gespiegelt (andere Seite) */
  function svg(name, t, bauch, spiegel) {
    const f = F[name], p = f[t], b = f.blick || [0, 0, 180];
    return `<svg class="fig${spiegel ? ' um' : ''}" viewBox="${b[0]} ${b[1]} ${b[2]} ${157 - b[1]}" aria-hidden="true">${f.matte ? g('scheibe', f.matte) + g('kissen', f.kissen) : ''}${f.ding ? g('ding', f.ding) : ''}${kreise(f.kreis)}${f.matte ? '' : g('boden', `M${b[0] + 10} 153H${b[0] + b[2] - 10}`)}${p.front ? vorn(p, bauch) : seite(p, bauch)}${kreise(p.kreis)}${p.pfeil ? g('pf', p.pfeil) : ''}</svg>`;
  }

  /* ---------- Übungen ---------- */
  const AT = [['Einatmen', 4, 'B'], ['Ausatmen', 6, 'A']];
  const U = {
    atmen: { n: 'Ankommen und atmen', w: 'Zur Ruhe kommen, Spannung lösen', fig: 'atmen', takt: AT, wdh: 6, nach: 1, s: ['Setz dich aufrecht auf einen Sessel, die Füße flach am Boden.', 'Leg die Hände seitlich an Bauch oder Rippen.', 'Atme durch die Nase ein und spür, wie es unter den Händen weiter wird.', 'Atme locker aus. Bauch und Beckenboden bleiben weich.'], b: 'Füße breiter stellen, Polster ins Kreuz.', a: 'Wird dir schwindlig, atme normal weiter und mach Pause.', q: ['bathyoga', 'george'] },
    seitsitz: { n: 'Seitneigung im Sitzen', w: 'Dehnt Flanken und oberen Rücken', fig: 'seitsitz', sek: 20, seite: 1, s: ['Setz dich aufrecht auf einen Sessel.', 'Heb einen Arm über den Kopf.', 'Neig dich sanft zur anderen Seite, die andere Hand stützt am Sessel.', 'Atme dreimal ruhig, dann wechsle.'], b: 'Beine öffnen, nur ein kleines Stück neigen.', a: 'Nur zur Seite, nicht nach vorn und nicht verdrehen.', q: ['bathflex', 'devon'] },
    katze: { n: 'Katze', w: 'Macht den Rücken beweglich', fig: 'katze', takt: [['Ausatmen, Rücken rund', 4, 'B'], ['Einatmen, wieder gerade', 4, 'A']], wdh: 8, s: ['Komm auf Hände und Knie, Hände unter den Schultern, Knie unter der Hüfte.', 'Mach beim Ausatmen den Rücken rund und lass den Kopf sinken.', 'Komm beim Einatmen zurück, bis der Rücken gerade ist.'], b: 'Knie etwas weiter auseinander, Polster darunter.', a: 'Nur bis zum geraden Rücken, nicht durchhängen. Tun die Handgelenke weh, auf die Unterarme gehen.', q: ['nhsrueck', 'bathflex', 'cambridge'] },
    kindstuhl: { n: 'Kindhaltung am Sessel', w: 'Entlastet den Rücken', fig: 'kindstuhl', sek: 45, s: ['Knie dich auf ein Polster vor einen Sessel, der nicht wegrutscht.', 'Leg Unterarme und Kopf auf die Sitzfläche.', 'Schieb das Gesäß Richtung Fersen, so weit es angenehm ist.', 'Atme fünfmal tief und ruhig.'], b: 'Knie öffnen, damit der Bauch Platz hat. Gegen Ende nur, solange es angenehm ist.', a: 'Bei Schmerzen an Schambein oder Becken die Knie nur hüftbreit.', q: ['bathyoga', 'bathflex'] },
    palme: { n: 'Palme im Stehen', w: 'Haltung und Länge in den Flanken', fig: 'palme', sek: 20, seite: 1, s: ['Steh hüftbreit neben einer Wand, die Schultern locker.', 'Verschränk die Finger und streck die Arme nach oben.', 'Neig dich sanft zur Seite und atme ruhig.', 'Komm zur Mitte zurück und wechsle.'], b: 'Kleiner neigen oder die Seitneigung im Sitzen machen.', a: 'Wackelst du, halt dich an der Wand fest.', q: ['bathyoga'] },
    stuhl: { n: 'Stuhlhaltung', w: 'Kräftigt Beine und Gesäß', fig: 'stuhl', takt: [['Langsam beugen', 4, 'B'], ['Langsam hoch', 4, 'A']], wdh: 4, s: ['Stell dich hüftbreit vor einen Sessel und heb die Arme nach vorn.', 'Beug die Knie, als würdest du dich hinsetzen.', 'Bleib mit der Brust aufrecht und atme weiter.', 'Komm langsam wieder hoch.'], b: 'Mit den Händen an einer Lehne oder am Tisch festhalten.', a: 'Nur so tief, wie du sicher stehst.', q: ['bathyoga'] },
    tisch: { n: 'Vorbeuge am Tisch', w: 'Dehnt Rücken und Beinrückseiten', fig: 'tisch', sek: 40, s: ['Stell dich eine Armlänge vor einen festen Tisch.', 'Stütz die Hände auf und schieb das Gesäß nach hinten.', 'Lass die Knie leicht gebeugt und atme ruhig.'], b: 'Höher aufstützen und breiter stehen.', a: 'Kopf nicht tief hängen lassen, langsam aufrichten.', q: ['bathyoga', 'bathflex'] },
    seitlage: { n: 'Ausruhen in Seitenlage', w: 'Zum Abschluss loslassen', fig: 'seitlage', sek: 120, s: ['Leg dich auf die Seite, ein Polster unter den Kopf, eines zwischen die Knie.', 'Schließ die Augen und atme ruhig.', 'Zum Aufstehen stützt du dich seitlich mit den Armen hoch.'], b: 'Ein weiteres Polster unter den Bauch.', a: 'Auf der Seite bleiben, nicht auf den Rücken rollen.', q: ['bathyoga', 'nhssport'] },

    wand: { n: 'Beckenkippen an der Wand', w: 'Lockert Kreuz und Becken', fig: 'wand', takt: [['Kreuz sanft zur Wand', 5, 'B'], ['Loslassen', 4, 'A']], wdh: 5, s: ['Lehn dich mit dem Rücken an die Wand, Füße hüftbreit, Knie locker.', 'Zieh den Unterbauch sanft ein und drück das Kreuz zur Wand.', 'Halt fünf Sekunden und lass wieder los.'], b: 'Füße etwas weiter von der Wand weg.', a: 'Nicht pressen, weiteratmen.', q: ['norwich', 'cambridge'] },
    ball: { n: 'Becken kreisen am Ball', w: 'Macht Hüfte und Becken beweglich', fig: 'ball', takt: [['Nach vorne kippen', 3, 'A'], ['Nach hinten kippen', 3, 'B']], wdh: 10, s: ['Setz dich auf den Gymnastikball, Füße flach, die Hüfte etwas höher als die Knie.', 'Kipp das Becken langsam vor und zurück.', 'Danach nach links und rechts oder in kleinen Kreisen.'], b: 'Füße breiter, der Ball steht in einer Zimmerecke. Ohne Ball geht es auch am Sessel.', a: 'Am Anfang soll jemand dabei sein, der Ball kann wegrollen.', q: ['norwich', 'bathflex'] },
    kindball: { n: 'Kindhaltung mit Ball', w: 'Entlastet Kreuz und Becken', fig: 'kindball', sek: 45, s: ['Knie dich hin, der Ball liegt vor dir.', 'Leg Hände oder Unterarme auf den Ball.', 'Schieb das Gesäß Richtung Fersen, der Ball rollt mit nach vorne.', 'Atme fünfmal ruhig.'], b: 'Knie etwas öffnen und weniger tief gehen. Statt Ball geht ein Sessel.', a: 'Bei Schmerzen an Schambein oder Becken die Knie nur hüftbreit.', q: ['bathflex', 'cambridge'] },
    pendel: { n: 'Hüfte pendeln am Tisch', w: 'Nimmt das Bauchgewicht vom Rücken', fig: 'pendel', sek: 60, s: ['Stell dich eine Armlänge vor einen festen Tisch und halt dich an.', 'Schieb das Gesäß nach hinten, die Knie bleiben weich.', 'Beweg die Hüfte langsam nach links und rechts.'], b: 'Füße etwas breiter.', a: 'Beide Füße bleiben am Boden. Bei Beckenschmerzen nur kleine Bewegungen.', q: ['bathflex'] },
    gesaess: { n: 'Gesäß dehnen im Sitzen', w: 'Löst Gesäß und äußere Hüfte', fig: 'gesaess', sek: 30, seite: 1, sym: 0, s: ['Setz dich aufrecht auf einen festen Sessel.', 'Leg einen Knöchel auf das andere Knie.', 'Lass das Knie locker nach außen sinken und atme.', 'Wechsle die Seite.'], b: 'Aufrecht bleiben, nicht vorbeugen.', a: 'Nur ein sanftes Ziehen.', q: ['bathflex', 'berkshire'] },
    schritt: { n: 'Hüftbeuger in Schrittstellung', w: 'Dehnt die Vorderseite der Hüfte', fig: 'schritt', sek: 30, seite: 1, sym: 0, s: ['Halt dich an Tisch oder Sessellehne fest und mach einen Schritt nach vorne.', 'Beug das vordere Knie, das hintere Bein bleibt fast gestreckt.', 'Schieb die Hüfte sanft nach vorne und atme.', 'Wechsle die Seite.'], b: 'Kürzerer Schritt, Oberkörper aufrecht.', a: 'Nur, wenn du sicher stehst.', q: ['bathflex', 'mkpgp'] },

    kippsitz: { n: 'Beckenkippen im Sitzen', w: 'Entspannt den unteren Rücken', fig: 'ball', takt: [['Nach hinten kippen', 3, 'B'], ['Zurück', 3, 'A']], wdh: 10, s: ['Setz dich auf Ball oder Sessel, die Füße fest am Boden.', 'Kipp das Becken nach hinten, das Kreuz wird flach.', 'Kipp langsam zurück und atme weiter.'], b: 'Beine hüftbreit oder weiter.', a: 'Wackelt der Ball, nimm einen Sessel.', q: ['glasgow', 'norwich'] },
    tiefbauch: { n: 'Tiefer Bauch in Seitenlage', w: 'Stützt den Rücken von innen', fig: 'seitlage', takt: [['Ausatmen, Unterbauch sanft einziehen', 6, 'A'], ['Loslassen', 5, 'B']], wdh: 6, s: ['Leg dich mit gebeugten Knien auf die Seite, eine Hand unter den Nabel.', 'Zieh beim Ausatmen den Unterbauch sanft Richtung Rücken.', 'Halt kurz, atme dabei weiter und lass wieder los.'], b: 'Polster unter den Bauch.', a: 'Nichts darf sich vorwölben oder nach unten drücken.', q: ['glasgow', 'glos'] },
    wiegen: { n: 'Wiegen am Ball', w: 'Nimmt das Bauchgewicht vom Kreuz', fig: 'wiegen', takt: [['Nach vorne wiegen', 4, 'B'], ['Zurück', 4, 'A']], wdh: 10, s: ['Knie dich auf eine weiche Unterlage.', 'Leg die Unterarme auf den Ball oder einen Sessel, der Rücken ist möglichst waagrecht.', 'Wieg dich langsam vor und zurück.'], b: 'Knie auseinander, soweit es angenehm ist.', a: 'Bei Beckenschmerzen nur ein kleines Stück.', q: ['devon'] },
    ablehnen: { n: 'Am Tisch ablehnen', w: 'Kurze Pause für den Rücken, auch in der Arbeit', fig: 'ablehnen', sek: 60, s: ['Stell dich vor einen festen Tisch.', 'Leg die Unterarme darauf, wenn du magst, auf ein Polster.', 'Leg den Kopf auf die Hände und lass den Rücken locker.'], b: 'Breiter stehen, eine höhere Fläche nehmen.', a: 'Langsam wieder aufrichten.', q: ['devon'] },

    halten: { n: 'Lange halten', w: 'Kraft und Ausdauer', fig: 'seitlage', nach: 1, stufen: [{ takt: [['Anspannen und halten', 5, 'A'], ['Ganz loslassen', 5, 'B']], wdh: 5 }, { takt: [['Anspannen und halten', 10, 'A'], ['Ganz loslassen', 10, 'B']], wdh: 10 }], s: ['Leg dich auf die Seite oder setz dich hin.', 'Stell dir vor, du hältst Wind und Harn gleichzeitig zurück.', 'Zieh nach innen oben, halt und atme weiter.', 'Lass wieder ganz los.'], b: 'In Seitenlage mit Polster unter dem Bauch.', a: 'Lässt die Spannung früher nach, halt kürzer. Po und Beine bleiben locker.', q: ['pogp', 'mkuh', 'cochrane'] },
    impulse: { n: 'Schnelle Impulse', w: 'Hilft beim Husten und Niesen', fig: 'sitz', nach: 1, stufen: [{ takt: [['An', 1, 'B'], ['Los', 2, 'A']], wdh: 5 }, { takt: [['An', 1, 'B'], ['Los', 2, 'A']], wdh: 10 }], s: ['Setz dich aufrecht hin.', 'Spann den Beckenboden kurz und kräftig an.', 'Lass sofort wieder ganz los.'], b: 'Beine etwas weiter auseinander.', a: 'Das Loslassen ist genauso wichtig wie das Anspannen.', q: ['pogp', 'mkuh'] },
    aufzug: { n: 'Aufzug', w: 'Gefühl für die Spannung', fig: 'lift', nach: 1, takt: [['Langsam hinauf', 3, 'B'], ['Oben bleiben', 2, 'B'], ['Langsam hinunter', 3, 'A'], ['Ganz unten, loslassen', 5, 'A']], wdh: 5, s: ['Stell dich hüftbreit hin oder setz dich.', 'Spann langsam an, wie ein Lift, der hinauffährt.', 'Bleib kurz oben und fahr Stockwerk für Stockwerk hinunter.', 'Unten lässt du ganz los.'], b: 'Lieber im Sitzen.', a: 'Nicht die Luft anhalten. Nach der Geburt erst, wenn „Lange halten“ gut geht.', q: ['oegk', 'gvbb'] },
    knack: { n: 'Vor dem Husten, Niesen, Heben', w: 'Schützt den Beckenboden im Alltag', fig: 'heben', nach: 1, s: ['Spann den Beckenboden an, kurz bevor du hustest, niest oder etwas hebst.', 'Halt, bis es vorbei ist.', 'Lass wieder los.'], b: 'Beim Heben in die Knie gehen, alles nah am Körper.', a: 'Ausatmen statt pressen.', q: ['pogp'] },
    unterarm: { n: 'Entlasten auf den Unterarmen', w: 'Nimmt Druck vom Beckenboden', fig: 'unterarm', sek: 60, s: ['Knie dich auf eine Matte und stütz die Unterarme auf.', 'Öffne die Knie so weit, wie es angenehm ist.', 'Leg die Stirn auf die Hände und atme ruhig.'], b: 'Polster unter die Brust.', a: 'Bei Schwindel oder Schmerz aufhören und langsam aufrichten.', q: ['oegk'] },
    loslassen: { n: 'Loslassen in Seitenlage', w: 'Weich werden, wichtig vor der Geburt', fig: 'seitlage', takt: [['Einatmen, weich werden', 4, 'B'], ['Ausatmen, weich bleiben', 6, 'A']], wdh: 10, nach: 1, s: ['Leg dich bequem auf die Seite, ein Polster zwischen die Knie.', 'Spür beim Einatmen, wie der Beckenboden weich wird und sinkt.', 'Lass ihn beim Ausatmen weich, ohne zu drücken.'], b: 'Polster unter den Bauch.', a: 'Es soll sich angenehm anfühlen.', q: ['george', 'pogp'] },
  };

  /* ---------- Vier Bereiche ---------- */
  const B = [
    { id: 'yoga', n: 'Schwangerschafts\u00ADyoga', k: 'Atmen, dehnen, entspannen', intro: 'Yoga kann Stress und Anspannung lindern. Die Studien dazu sind noch schwach, aber viele fühlen sich danach besser.', iq: ['yogameta'], ab: [{ n: 'Yoga-Ablauf', x: ['atmen', 'seitsitz', 'katze', 'kindstuhl', 'palme', 'stuhl', 'tisch', 'seitlage'] }],
      meiden: ['Hot Yoga und Überhitzen', 'Kopfstand, Handstand und alles, wobei du stürzen kannst', 'Sehr intensives Dehnen', 'Länger flach am Rücken liegen, vor allem ab Woche 16', 'Bauchlage ab dem 2. Drittel'], mq: ['nhssport', 'gvsport'] },
    { id: 'huefte', n: 'Hüfte mobilisieren', k: 'Hüfte und Becken lockern', intro: 'Sanfte Bewegung hält Hüfte und Becken locker und kann Schmerzen etwas lindern. Dass solche Übungen das Becken für die Geburt öffnen, ist nicht belegt.', iq: ['bathflex', 'norwich'], ab: [{ n: 'Hüft-Ablauf', x: ['ball', 'katze', 'kindball', 'pendel', 'wand', 'gesaess', 'schritt'] }],
      meiden: ['Alles, was wehtut', 'Intensives Dehnen, das Gewebe ist jetzt nachgiebiger', 'Tiefe Hocke, solange nicht klar ist, wie das Baby liegt: zuerst die Hebamme fragen', 'Bei Schmerzen an Schambein oder Becken: Einbeinstand, Beine weit spreizen oder überkreuzen'], mq: ['gvsport', 'berkshire', 'mkpgp'] },
    { id: 'ruecken', n: 'Hilfe bei Rückenschmerzen', k: 'Schnelle Hilfe, Übungen, Schlaf', intro: 'Sanfte Bewegung kann Kreuzschmerzen lindern. Die Belege sind eher schwach, also nimm, was dir guttut.', iq: ['nhsrueck'], ab: [{ n: 'Rücken-Ablauf', x: ['kippsitz', 'katze', 'wiegen', 'seitsitz', 'tiefbauch', 'ablehnen'] }],
      meiden: ['Schwer heben, Bücken mit Drehen', 'Langes Stehen oder Sitzen, spätestens nach 30 Minuten wechseln', 'Länger flach am Rücken liegen, vor allem ab Woche 16'], mq: ['nhsrueck', 'nhssport'] },
    { id: 'becken', n: 'Beckenboden', k: 'Kräftigen und loslassen', intro: 'Am besten belegt: Wer in der Schwangerschaft übt, verliert später seltener Harn. Laut ÖGK zeigt dir am Anfang am besten eine Hebamme oder Physiotherapeutin, wie es geht.', iq: ['cochrane', 'oegk'], ab: [{ n: 'Kurze Runde, 3× am Tag', x: ['halten', 'impulse'] }, { n: 'Abendrunde', x: ['halten', 'impulse', 'atmen', 'loslassen'] }], extra: ['aufzug', 'unterarm', 'knack'],
      meiden: ['Luft anhalten, Po oder Oberschenkel zusammenkneifen', 'Nach unten drücken statt nach oben ziehen', 'Den Harnstrahl zum Üben stoppen, das kann die Blase stören', 'Am Klo stark pressen. Ein Hocker unter den Füßen hilft'], mq: ['pogp', 'oegk', 'mkuh'] },
  ];

  const T = {
    sofortRuecken: ['Position wechseln: auf alle viere oder kniend auf Ball oder Sessel lehnen.', 'Wärmflasche im Handtuch ans Kreuz, nicht direkt auf die Haut.', 'Seitlich hinlegen, Polster zwischen die Knie und unter den Bauch.', 'Warm duschen oder baden, nicht heiß.', 'Kurz rasten und danach wieder sanft bewegen.'],
    alltag: ['Ab Woche 28 auf der Seite einschlafen, links oder rechts. Wachst du am Rücken auf, dreh dich einfach zurück.', 'Aufstehen: auf die Seite rollen, Knie zusammen, mit den Armen hochdrücken.', 'Heben: wenig, nah am Körper, aus den Knien.', 'Sitzen: Polster ins Kreuz, Füße aufstellen, oft die Haltung wechseln.', 'Flache, stützende Schuhe. Zum Anziehen hinsetzen.'], alltagQ: ['nhsschlaf', 'nhsrueck', 'glos'],
    schmerzmittel: 'Schmerzmittel immer zuerst mit Ärztin oder Apotheke klären. Ibuprofen und ähnliche Mittel ab Woche 20 nur, wenn die Ärztin es verordnet, ab Woche 28 gar nicht.', schmerzmittelQ: ['embryotox', 'mhra'],
    partner: ['Kreuz und Po sanft massieren, während sie seitlich liegt oder am Ball lehnt. Nicht am Bauch und nicht fest an den Beinen.', 'Heben, Wäsche, Staubsaugen und Einkauf übernehmen.', 'Polster richten, Wärmflasche machen, bei den Schuhen helfen.', 'Ist ein Bein rot, heiß oder geschwollen: nicht massieren, gleich ärztlich abklären lassen.'],
    finden: 'Stell dir vor, du hältst gleichzeitig einen Wind und den Harn zurück. Es zieht sich zu und hebt sich innen leicht nach oben. Atme weiter, Po und Beine bleiben locker. Danach ganz loslassen. Drückt es nach unten statt nach oben, hör auf und lass es dir zeigen.', findenQ: ['pogp'],
    physio: ['Schmerzen beim Üben, beim Sex oder bei der Untersuchung', 'Probleme beim Entleeren von Blase oder Darm', 'Du verlierst Harn, Wind oder Stuhl, oder es fühlt sich schwer an', 'Du spürst nichts oder drückst nach unten'], physioQ: ['george', 'pogp'],
    damm: ['Ab der 34. Woche, 3- bis 4-mal pro Woche, 3 bis 5 Minuten.', 'Hände waschen, unparfümiertes Pflanzenöl nehmen. Die Daumen etwa 5 cm einführen, Richtung After dehnen und U-förmig ausstreichen.', 'Es darf ziehen, aber nicht wehtun.', 'Nicht bei möglichem Blasensprung oder einer Infektion wie Pilz oder Herpes. Bei Blutung, tiefer Plazenta oder drohender Frühgeburt vorher fragen.', 'Was es bringt: beim ersten Kind etwas weniger genähte Verletzungen und Dammschnitte.'], dammQ: ['damm', 'dammc'],
    nach: ['In den ersten Wochen nur spüren und ganz sanft. Wann du richtig anfängst, sagt dir die Hebamme. Die ÖGK nennt etwa 3 Wochen.', 'Im Liegen beginnen, zum Aufstehen über die Seite rollen, keine Sit-ups.', 'Nach einem Kaiserschnitt 6 Wochen nichts Schweres heben.', 'Schonender Sport nach etwa 2 Monaten, Laufen und Springen erst nach 4 bis 6 Monaten.'], nachQ: ['oegk', 'mkuh', 'gvnach'],
    fragen: ['Blutung, vorzeitige Wehen oder Blasensprung', 'Schwacher Muttermund, tiefe Plazenta, frühere Frühgeburt oder mehrere Fehlgeburten', 'Hoher Blutdruck oder Präeklampsie', 'Das Baby wächst zu langsam, oder es sind Mehrlinge', 'Krankheiten von Herz, Lunge, Schilddrüse, Diabetes, starke Blutarmut', 'Die Ärztin hat dir Schonung verordnet'], fragenQ: ['kanada', 'gvsport'],
    stopp: ['Blutung oder Fruchtwasserabgang', 'Regelmäßige Wehen oder Ziehen wie bei der Regel', 'Starke Schmerzen in Bauch, Rücken, Becken oder Brust', 'Schwindel, Atemnot, Herzrasen, Gefühl umzukippen', 'Starkes Kopfweh oder Sehstörungen', 'Wade schmerzt oder ist geschwollen', 'Das Baby bewegt sich weniger oder anders'], stoppQ: ['hse', 'nhshilfe', 'gvfrueh'],
    stoppNach: ['Starke Blutung', 'Fieber oder ein schmerzhafter, empfindlicher Bauch', 'Die Wunde wird röter, schmerzhafter, dicker oder nässt', 'Wasserlassen geht kaum oder tut weh', 'Eine Wade schmerzt, ist rot oder geschwollen', 'Starke Schmerzen'], stoppNachQ: ['nhsnach', 'nhskaiser'],
    notfallNach: 'Schmerzen in der Brust, Atemnot, Taubheit im Schritt oder Schwäche in den Beinen: gleich 144.',
    notfall: 'Taubheit im Schritt, plötzliche Probleme mit Blase oder Darm, Schwäche in den Beinen: gleich 144.', notfallQ: ['nhsrueck'],
    rueckenAnruf: 'Neue Rückenschmerzen ab dem 2. Drittel: lieber gleich in der Ordination oder im Kreißsaal anrufen, es können auch Wehen sein. Auch bei Fieber oder Brennen beim Wasserlassen.', rueckenAnrufQ: ['nhsrueck', 'nhsfrueh'],
  };

  /* ---------- Ablauf in Schritte zerlegen ---------- */
  const VOR = 10, WECHSEL = 6;
  const fassung = (u, stufe) => (u.stufen ? Object.assign({}, u, u.stufen[stufe === 2 ? 1 : 0]) : u);
  const liste = (ids, becken, nach) => ids.filter((id) => !(becken && U[id].sym === 0) && !(nach && !U[id].nach));
  function schritte(ids, stufe) {
    const st = [];
    ids.forEach((id, i) => {
      const u = fassung(U[id], stufe); if (!u.takt && !u.sek) return;
      st.push({ t: 'vor', id, i, sek: VOR });
      for (let s = 0; s < (u.seite ? 2 : 1); s++) {
        if (s) st.push({ t: 'wechsel', id, i, s, sek: WECHSEL });
        if (u.sek) st.push({ t: 'tun', id, i, s, ansage: 'Halten und ruhig atmen', sek: u.sek, f: 'B' });
        else for (let n = 0; n < u.wdh; n++) u.takt.forEach(([ansage, sek, f]) => st.push({ t: 'tun', id, i, s, n: n + 1, von: u.wdh, ansage, sek, f }));
      }
    });
    return st;
  }
  const dauer = (ids, stufe) => schritte(ids, stufe).reduce((a, x) => a + x.sek, 0);

  const api = { Q, F, U, B, T, svg, fassung, liste, schritte, dauer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Uebungen = api;
})(typeof window !== 'undefined' ? window : globalThis);
