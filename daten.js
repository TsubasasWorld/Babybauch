/* Babybauch – Inhalte. Schlüssel = vollendete Wochen (20 = 20+0 bis 20+6, also die 21. SSW). Größen/Gewichte sind Durchschnittswerte (bis SSW 19 Scheitel-Steiß-Länge, danach Scheitel-Fersen-Länge). */
(function (root) {
  'use strict';
  // [SSW, Länge cm, Gewicht g, Vergleich, Emoji, Baby, Mama, Tipp, Partner]
  const W = [
    [4, 0.1, 0, 'Mohnkorn', '⚫', 'Die befruchtete Eizelle hat sich in der Gebärmutter eingenistet. Fruchtblase und Plazenta beginnen sich zu bilden.', 'Die Periode bleibt aus, ein Test kann jetzt positiv werden. Manche spüren schon Ziehen oder Spannen in der Brust.', 'Folsäure (400 µg täglich) weiter nehmen oder jetzt beginnen. Alkohol und Rauchen ab sofort weglassen.', 'Freut euch in Ruhe miteinander und frag, wie es ihr damit geht. Lass beim Alkohol mit, das macht ihr den Verzicht leichter.'],
    [5, 0.2, 0, 'Sesamkorn', '🌱', 'Neuralrohr, aus dem Gehirn und Rückenmark werden, schließt sich. Das Herz entsteht als kleiner Schlauch.', 'Müdigkeit, häufiger Harndrang und Geruchsempfindlichkeit sind häufig.', 'Frauenärztin anrufen und Ersttermin ausmachen. Viele Praxen sehen dich ab etwa SSW 7–8.', 'Sie kann jetzt sehr müde und geruchsempfindlich sein. Übernimm Einkauf und Müll und halt dir den Ersttermin in der Praxis frei.'],
    [6, 0.5, 0, 'Linse', '🫘', 'Im Ultraschall ist oft schon der Herzschlag als Flackern zu sehen.', 'Übelkeit beginnt bei vielen jetzt, oft nicht nur morgens.', 'Kleine Mahlzeiten über den Tag, trockene Kekse oder Zwieback neben dem Bett helfen vielen gegen Übelkeit.', 'Gerüche von Essen oder Parfum können sie jetzt stark stören. Übernimm das Kochen und leg etwas Trockenes zum Knabbern neben ihr Bett.'],
    [7, 1, 0, 'Heidelbeere', '🫐', 'Arm- und Beinknospen wachsen, das Gesicht nimmt Form an.', 'Die Gebärmutter wächst, leichtes Ziehen im Unterbauch ist meist normal.', 'Ausreichend trinken, besonders bei Übelkeit. Erbrichst du alles und kannst nichts bei dir behalten, zum Arzt.', 'Die Müdigkeit ist echte Erschöpfung, kein Faulsein. Nimm ihr am Abend Aufgaben ab, ohne dass sie darum bitten muss.'],
    [8, 1.6, 1, 'Himbeere', '🍓', 'Finger und Zehen beginnen sich zu bilden. Das Baby bewegt sich schon, spürbar ist das noch lange nicht.', 'Die Brust wird größer und empfindlicher.', 'Lebensmittel meiden: rohes Fleisch, roher Fisch, Rohmilchkäse, rohe Eier (Listerien, Toxoplasmose).', 'Redet darüber, wem ihr wann davon erzählt. Beim Einkaufen mitdenken: kein rohes Fleisch, kein roher Fisch, kein Rohmilchkäse.'],
    [9, 2.3, 2, 'Kirsche', '🍒', 'Alle wichtigen Organe sind angelegt und wachsen jetzt weiter.', 'Stimmungsschwankungen durch die Hormone sind häufig.', 'Ein bequemer BH ohne Bügel tut jetzt oft gut.', 'Stimmungsschwankungen sind häufig und selten gegen dich gerichtet. Hör zu, statt gleich eine Lösung anzubieten.'],
    [10, 3.1, 4, 'Erdbeere', '🍓', 'Aus dem Embryo wird ein Fötus. Fingernägel und Haarfollikel entstehen.', 'Blutvolumen steigt, Kreislauf kann schwächeln. Langsam aufstehen.', 'Fragen für den nächsten Arzttermin hier in der App notieren.', 'Beim Aufstehen kann ihr schwindlig werden, stell ihr etwas zu trinken hin. Schaut euch gemeinsam an, welche Spitäler für die Geburt in Frage kommen.'],
    [11, 4.1, 7, 'Feige', '🟣', 'Das Baby kann schlucken und sich strecken.', 'Bei vielen lässt die Übelkeit langsam nach.', 'Zahnarzt-Kontrolle einplanen: das Zahnfleisch ist in der Schwangerschaft empfindlicher.', 'Frag, was ihr gerade guttut: Essen, Ruhe oder Bewegung. Schreib auch deine Fragen für den nächsten Arzttermin in die App.'],
    [12, 5.4, 14, 'Limette', '🍋', 'Reflexe entstehen: das Baby öffnet und schließt die Finger.', 'Das Risiko einer Fehlgeburt sinkt deutlich. Viele erzählen es jetzt weiter.', 'Ersttrimester-Screening (Nackenfalte, Combined-Test) ist freiwillig und wird etwa SSW 12–14 gemacht. Vorher mit der Ärztin besprechen.', 'Entscheidet gemeinsam, wer es als Nächstes erfährt. Wenn ein Screening ansteht, besprecht vorher, was ihr wissen wollt, und geh mit.'],
    [13, 7.4, 23, 'Zitrone', '🍋', 'Stimmbänder bilden sich, die Darmschlingen ziehen in den Bauch.', 'Das erste Drittel ist bald geschafft, oft kommt Energie zurück.', 'Arbeitgeber informieren: in Österreich so früh wie möglich, dann gilt der Mutterschutz am Arbeitsplatz.', 'Oft kommt jetzt wieder etwas Energie zurück, plant etwas Schönes zu zweit. Fang die Bauchfotos an: gleiche Stelle, gleiches Licht, jede Woche eins.'],
    [14, 8.7, 43, 'Pfirsich', '🍑', 'Das Baby kann Grimassen schneiden, die Nieren produzieren Urin.', 'Zweites Drittel: für viele die angenehmste Zeit.', 'Bewegung tut gut: Spazieren, Schwimmen, Schwangerschaftsyoga. Kein Kontaktsport.', 'Geh mit ihr spazieren oder schwimmen. Eine gute Zeit für Unternehmungen zu zweit, solange alles noch leicht geht.'],
    [15, 10.1, 70, 'Apfel', '🍎', 'Das Baby nimmt Licht durch die Bauchdecke wahr.', 'Manchmal verstopfte Nase oder Nasenbluten durch stärkere Durchblutung.', 'Erste Eltern-Kind-Pass-Untersuchung muss bis Ende der 16. SSW (15+6) erledigt sein.', 'Kümmert euch gemeinsam um die Spitalsanmeldung und schaut nach Infoabenden. Du kannst die Termine heraussuchen und eintragen.'],
    [16, 11.6, 100, 'Avocado', '🥑', 'Augen und Ohren sind fast an der richtigen Stelle.', 'Manche spüren zum ersten Mal ein Blubbern. Beim ersten Kind meist erst ab SSW 18–22.', 'Spital zur Geburt anmelden: viele Häuser wollen das früh, in Wien wird bis ca. SSW 22 zugeteilt.', 'Frag, ob du zur Hebammenberatung mitkommen kannst. Notiert vorher gemeinsam, was ihr wissen wollt.'],
    [17, 13, 140, 'Birne', '🍐', 'Fettgewebe beginnt sich zu bilden, die Knochen werden fester.', 'Der Bauch wird sichtbar, Rückenschmerzen können beginnen.', 'Auf der Seite schlafen ist bequemer, ein Stillkissen zwischen den Knien hilft.', 'Rücken und Füße können jetzt weh tun, eine Massage hilft vielen. Übernimm das schwere Heben und Tragen.'],
    [18, 14.2, 190, 'Paprika', '🫑', 'Das Baby hört schon: Herzschlag und Stimme der Mama, bald auch deine.', 'Kindsbewegungen werden deutlicher.', 'Organscreening (Ultraschall) ist meist SSW 20–22. Termin rechtzeitig ausmachen.', 'Das Baby kann schon hören, rede ruhig mit dem Bauch. Frag, wann der große Ultraschall ist, und nimm dir frei.'],
    [19, 15.3, 240, 'Fleischparadeiser', '🍅', 'Eine schützende Käseschmiere bedeckt die Haut.', 'Runde Mutterbänder ziehen manchmal seitlich am Bauch.', 'Schwangerschaftsstreifen sind vor allem Veranlagung. Eincremen pflegt, verhindert sie aber nicht sicher.', 'Sucht gemeinsam einen Geburtsvorbereitungskurs und tragt die Abende ein. Frag sie, ob sie dich bei allen dabeihaben will.'],
    [20, 25.6, 300, 'Banane', '🍌', 'Halbzeit! Ab jetzt wird von Kopf bis Ferse gemessen.', 'Der Gebärmutterboden steht etwa auf Nabelhöhe.', 'Geburtsvorbereitungskurs buchen: gute Kurse sind schnell voll.', 'Halbzeit. Rechne jetzt deinen Papamonat durch: Beim Arbeitgeber musst du ihn spätestens 3 Monate vor dem Geburtstermin ankündigen.'],
    [21, 26.7, 360, 'Karotte', '🥕', 'Das Baby hat einen Schlaf-Wach-Rhythmus, oft genau dann aktiv, wenn Mama ruht.', 'Wadenkrämpfe in der Nacht sind häufig.', 'Bei Wadenkrämpfen helfen Dehnen und eventuell Magnesium, vorher Ärztin fragen.', 'Wenn sie nachts Wadenkrämpfe hat, hilf beim Dehnen. Leg die Hand auf den Bauch, bald spürst du die Tritte auch.'],
    [22, 27.8, 430, 'Zucchini', '🥒', 'Augenbrauen und Wimpern sind da.', 'Füße können anschwellen, besonders am Abend.', 'Beine hochlegen und Stützstrümpfe helfen bei Schwellungen.', 'Am Abend können ihre Füße anschwellen, bring ihr etwas zum Hochlagern. Fangt mit der Namensliste an, jeder vergibt seine Herzen.'],
    [23, 28.9, 500, 'Mango', '🥭', 'Die Lunge bereitet sich vor, die Haut ist noch faltig.', 'Übungswehen (der Bauch wird kurz hart, schmerzlos) können auftreten.', 'Regelmäßige oder schmerzhafte Wehen vor SSW 37: Kreißsaal anrufen.', 'Schaut die Erstausstattung durch: Was könnt ihr leihen oder gebraucht kaufen? Übernimm die Suche danach.'],
    [24, 30, 600, 'Maiskolben', '🌽', 'Ab jetzt hätte das Baby bei einer sehr frühen Geburt mit intensiver Betreuung eine Chance.', 'Zuckerbelastungstest (oGTT) steht zwischen SSW 24 und 28 an.', 'Zum oGTT nüchtern kommen, ca. 2 Stunden einplanen.', 'Bald steht der Zuckertest an, er dauert rund zwei Stunden. Begleite sie und pack etwas zu essen für danach ein.'],
    [25, 34.6, 660, 'Karfiol', '🥦', 'Das Baby reagiert auf laute Geräusche und Berührung.', 'Sodbrennen wird häufiger.', 'Gegen Sodbrennen: kleine Portionen, nicht direkt vor dem Schlafen essen, Oberkörper höher lagern.', 'Sucht gemeinsam eine Hebamme fürs Wochenbett, viele sind früh ausgebucht. Prüf, ob dein Papamonat schon angekündigt ist.'],
    [26, 35.6, 760, 'Häuptelsalat', '🥬', 'Die Augen öffnen sich langsam.', 'Schlaf wird schwieriger, der Bauch ist im Weg.', 'Wenn du dich viel bewegst: Ausruhen ist jetzt genauso wichtig.', 'Sie schläft jetzt oft schlecht, übernimm am Wochenende den Vormittag. Plant die Babyecke und fang mit dem Aufbauen an.'],
    [27, 36.6, 875, 'Kohlrabi', '🥗', 'Das Gehirn wächst schnell, das Baby hat Schluckauf, den Mama spürt.', 'Letzte Woche im zweiten Drittel.', 'Kindsbewegungen kennenlernen: wann ist dein Baby aktiv?', 'Überlegt, wer euch nach der Geburt mit Essen und Haushalt helfen kann. Frag die Leute jetzt schon konkret.'],
    [28, 37.6, 1000, 'Melanzani', '🍆', 'Ab jetzt kann das Baby blinzeln. Drittes Drittel beginnt.', 'Bei Rhesus-negativer Blutgruppe gibt es um diese Zeit oft die Anti-D-Spritze.', 'Kindsbewegungen bewusst wahrnehmen. Weniger Bewegung als gewohnt: noch am selben Tag Kreißsaal anrufen.', 'Lest gemeinsam die Warnzeichen unter Mehr. Speichere Kreißsaal und Praxis in deinem Handy ein.'],
    [29, 38.6, 1150, 'Butternusskürbis', '🎃', 'Muskeln und Lunge reifen weiter.', 'Kurzatmigkeit, weil die Gebärmutter nach oben drückt.', 'Kliniktasche langsam zusammenstellen (Checkliste in der App).', 'Fahr den Weg ins Spital einmal ab, mit Parkplatz und Eingang für die Nacht. Fang an, deine eigenen Sachen für den Kreißsaal zu sammeln.'],
    [30, 39.9, 1300, 'Krautkopf', '🥬', 'Das Baby legt Fett zu, die Haut wird glatter.', 'Müdigkeit kommt oft zurück. In zwei Wochen beginnt der Mutterschutz: Arbeit übergeben.', 'Beim Liegen eher auf der linken Seite, flach auf dem Rücken kann es schwindlig machen.', 'Besorg die Babyschale und üb den Einbau im Auto. Frag, was sie vor dem Mutterschutz noch von dir braucht.'],
    [31, 41.1, 1500, 'Kokosnuss', '🥥', 'Alle fünf Sinne funktionieren.', 'Häufiger Harndrang ist wieder da.', 'Beckenbodenübungen helfen jetzt und nach der Geburt.', 'Rechnet die Varianten beim Kinderbetreuungsgeld gemeinsam durch. Klärt, wer wann wie lange beim Kind bleibt.'],
    [32, 42.4, 1700, 'Chinakohl', '🥬', 'Viele Babys drehen sich bis jetzt mit dem Kopf nach unten.', 'Übungswehen werden häufiger.', 'Wochengeld: ab jetzt (8 Wochen vor dem Termin) bei der Krankenkasse beantragen, mit Bestätigung der Ärztin. Mutterschutz beginnt.', 'Besprecht die Geburt: Was wünscht sie sich, was soll im Kreißsaal deine Aufgabe sein? Schreib es auf, damit du es dort weißt.'],
    [33, 43.7, 1900, 'Ananas', '🍍', 'Die Knochen härten aus, nur der Schädel bleibt weich für die Geburt.', 'Rippen- und Beckenschmerzen sind häufig.', 'Dokumente für das Standesamt bereitlegen (Liste in der App).', 'Nicht verheiratet? Die Vaterschaft kannst du schon vor der Geburt anerkennen, etwa am Standesamt. Leg deine Dokumente für das Spital bereit.'],
    [34, 45, 2100, 'Zuckermelone', '🍈', 'Die Lunge ist fast ausgereift.', 'Im Mutterschutz ist endlich Zeit zum Nestbauen.', 'Karenz besprechen: Wer nimmt wann wie lange? Meldefristen beim Arbeitgeber beachten.', 'Wasch die Babykleidung und bau das Bett fertig auf. So kann sie ausruhen, statt das selbst zu machen.'],
    [35, 46.2, 2400, 'Honigmelone', '🍈', 'Das Baby hat kaum noch Platz, Bewegungen fühlen sich mehr wie Schieben an.', 'Kurzatmig und schwerfällig: völlig normal.', 'Ausruhen und Vorkochen: Portionen einfrieren für das Wochenbett.', 'Koch vor und friere Portionen für das Wochenbett ein. Kläre mit der Arbeit, wie du schnell weg kannst.'],
    [36, 47.4, 2600, 'Brotlaib', '🍞', 'Das Baby rutscht tiefer ins Becken.', 'Atmen wird leichter, dafür mehr Druck auf die Blase.', 'Kliniktasche fertig packen und griffbereit stellen.', 'Pack deine Tasche: Wechselshirt, Snacks, Ladekabel. Stell beide Taschen zur Tür.'],
    [37, 48.6, 2900, 'Mangold', '🥬', 'Ab 37+0 gilt das Baby als reif geboren.', 'Schleimpfropf kann abgehen, das ist noch kein Grund zur Eile.', 'Wehen-Timer in der App ausprobieren, damit er im Ernstfall vertraut ist.', 'Bleib erreichbar und halte den Tank oder Akku voll. Probier mit ihr den Wehen-Timer aus, du kannst ihn im Ernstfall bedienen.'],
    [38, 49.8, 3100, 'Lauchstange', '🥬', 'Das Baby übt Atmen und Saugen.', 'Ungeduld und Schlaflosigkeit sind völlig normal.', 'Zeichen für Geburtsbeginn: regelmäßige Wehen, Blasensprung, Blutung. Dann im Kreißsaal anrufen.', 'Merk dir die Zeichen für den Start: regelmäßige Wehen, Blasensprung, Blutung. Dann mit ihr im Kreißsaal anrufen.'],
    [39, 50.7, 3300, 'Kleine Wassermelone', '🍉', 'Fertig! Es wächst nur noch ein bisschen.', 'Jeder Tag fühlt sich lang an.', 'Spazieren gehen, ausruhen, Lieblingsessen.', 'Die Tage werden lang, sorg für Ablenkung und gutes Essen. Beantworte du die Nachfragen der Verwandten.'],
    [40, 51.2, 3450, 'Kürbis', '🎃', 'Geburtstermin! Nur etwa 4 von 100 Babys kommen genau heute.', 'Ab dem Termin wird meist alle 2–3 Tage kontrolliert (CTG, Ultraschall).', 'Kontrolltermine im Spital nicht auslassen.', 'Der Geburtstermin ist nur ein Richtwert, bleib gelassen. Begleite sie zu den Kontrollen und fahr du.'],
    [41, 51.7, 3600, 'Wassermelone', '🍉', 'Das Baby ist bereit.', 'Ab 41+0 wird die Einleitung besprochen.', 'Kindsbewegungen weiter gut beobachten.', 'Jetzt wird oft über eine Einleitung gesprochen, geh zum Termin mit. Stell die Fragen, die ihr euch vorher notiert habt.'],
    [42, 51.5, 3700, 'Große Wassermelone', '🍉', 'Spätestens jetzt wird die Geburt meist eingeleitet.', 'Engmaschige Kontrolle im Spital.', 'Bei Fragen immer den Kreißsaal anrufen.', 'Sei da und halte ihr den Rücken frei. Wenn ihr unsicher seid, ruft im Kreißsaal an.'],
  ];
  const wochen = {};
  W.forEach((r) => (wochen[r[0]] = { ssw: r[0], cm: r[1], g: r[2], vgl: r[3], emoji: r[4], baby: r[5], mama: r[6], tipp: r[7], partner: r[8] }));
  function woche(ssw) { return wochen[Math.max(4, Math.min(42, ssw))]; }
  const fruehe = { baby: 'Die Eizelle ist (oder wird bald) befruchtet. Gezählt wird ab dem ersten Tag der letzten Periode.', mama: 'Noch merkt man nichts.', partner: 'Noch ist nicht viel zu merken. Mit weniger Alkohol und Rauch zu Hause hilfst du jetzt schon mit.', tipp: 'Folsäure nehmen (400 µg täglich).' };

  /* Eltern-Kind-Pass Österreich (Programm ab 01.10.2026). Zeitfenster in SSW, Termin immer mit der Ärztin abstimmen. */
  const ekp = [
    { id: 'u1', t: '1. Untersuchung + Blutabnahme', von: 5, bis: 16, txt: 'Erste Untersuchung inkl. Blutuntersuchungen, spätestens Ende der 16. SSW.' },
    { id: 'us1', t: 'Ultraschall (1.)', von: 8, bis: 12, txt: 'Erster Ultraschall laut Eltern-Kind-Pass.' },
    { id: 'gs', t: 'Gesundheitsgespräch + Hebammenberatung', von: 14, bis: 20, txt: 'Neu seit 10/2026: Gesundheitsgespräch, Hebammenberatung und erweiterte Untersuchung.' },
    { id: 'u2', t: '2. Untersuchung', von: 17, bis: 20, txt: 'Gynäkologische Untersuchung.' },
    { id: 'us2', t: 'Ultraschall (2.)', von: 18, bis: 22, txt: 'Oft mit Organscreening (privat, freiwillig).' },
    { id: 'ogtt', t: 'Zuckertest (oGTT)', von: 25, bis: 28, txt: 'Nüchtern kommen, etwa 2 Stunden einplanen.' },
    { id: 'u3', t: '3. Untersuchung', von: 25, bis: 28, txt: 'Gynäkologische Untersuchung.' },
    { id: 'hb2', t: 'Hebammenberatung (2.)', von: 24, bis: 34, txt: 'Weitere Hebammenberatung laut neuem Programm.' },
    { id: 'u4', t: '4. Untersuchung', von: 30, bis: 34, txt: 'Gynäkologische Untersuchung.' },
    { id: 'us3', t: 'Ultraschall (3.)', von: 30, bis: 34, txt: 'Wachstum und Lage des Babys.' },
    { id: 'u5', t: '5. Untersuchung', von: 35, bis: 38, txt: 'Gynäkologische Untersuchung.' },
    { id: 'us4', t: 'Ultraschall (4.)', von: 35, bis: 38, txt: 'Neu seit 10/2026: zusätzlicher Ultraschall.' },
  ];

  /* Fristen & Behördenwege Österreich. off = Tage relativ zum ET (negativ = davor), nach = relativ zur Geburt.
     papa = betrifft den Vater, richtwert = keine gesetzliche Frist, nur Empfehlung.
     Papa-Angaben geprüft am 08.12.2026: oesterreich.gv.at (Papamonat, Familienzeitbonus, Karenz, Vaterschaft, Kinderbetreuungsgeld), arbeiterkammer.at (Meldefristen). */
  const fristen = [
    { id: 'ag', t: 'Arbeitgeber informieren', ssw: 12, richtwert: true, txt: 'Sobald die Schwangerschaft bekannt ist, mit ärztlicher Bestätigung. Dann gilt Kündigungs- und Mutterschutz.' },
    { id: 'spital', t: 'Spital zur Geburt anmelden', ssw: 14, richtwert: true, txt: 'So früh wie möglich, Regeln je Spital. Wien: Zuteilung bis ca. SSW 22 über geburtsinfo.wien.' },
    { id: 'papa', t: 'Papamonat beim Arbeitgeber ankündigen', off: -91, papa: true, txt: 'Spätestens 3 Monate vor dem Geburtstermin, mit Termin und geplantem Beginn. Unbezahlte Freistellung, Voraussetzung ist ein gemeinsamer Haushalt.' },
    { id: 'vat', t: 'Vaterschaft anerkennen (wenn nicht verheiratet)', ssw: 30, richtwert: true, papa: true, txt: 'Persönlich am Standesamt, Bezirksgericht, Notariat oder bei der Kinder- und Jugendhilfe. Schon vor der Geburt möglich, keine Frist.' },
    { id: 'wg', t: 'Wochengeld beantragen', off: -56, txt: 'Ab Beginn der 8. Woche vor dem Termin bei der Krankenkasse, mit ärztlicher Bestätigung des Geburtstermins.' },
    { id: 'ms', t: 'Mutterschutz beginnt', off: -56, txt: 'Absolutes Beschäftigungsverbot 8 Wochen vor dem Termin.' },
    { id: 'geb', t: 'Geburt anzeigen, Geburtsurkunde', nach: 7, richtwert: true, txt: 'Meist erledigt das Spital die Anzeige beim Standesamt. Urkunde, Staatsbürgerschaftsnachweis und Meldezettel fürs Kind holen.' },
    { id: 'pgeb', t: 'Geburt und Papamonat-Beginn melden', nach: 7, papa: true, txt: 'Geburt dem Arbeitgeber sofort melden, den Beginn des Papamonats spätestens 1 Woche nach der Geburt.' },
    { id: 'kar', t: 'Karenz beim Arbeitgeber melden', nach: 56, papa: true, txt: 'Mutter: bis zum Ende der Schutzfrist. Vater: spätestens 8 Wochen nach der Geburt, wenn er direkt nach der Schutzfrist beginnt, sonst 3 Monate vor Beginn.' },
    { id: 'kbg', t: 'Kinderbetreuungsgeld beantragen', nach: 30, richtwert: true, papa: true, txt: 'Bei der Krankenkasse, frühestens ab der Geburt, jeder Elternteil mit eigenem Antrag. Rückwirkend höchstens 182 Tage.' },
    { id: 'fzb', t: 'Familienzeitbonus beantragen', nach: 121, papa: true, txt: 'Spätestens 121 Tage nach der Geburt bei deiner Krankenkasse. 54,87 € pro Tag für 28 bis 31 Tage am Stück in den ersten 91 Tagen. Unter anderem nötig: 182 Tage durchgehend erwerbstätig davor.' },
  ];

  const listen = {
    tasche: { t: 'Kliniktasche', gruppen: {
      'Dokumente': ['e-card', 'Eltern-Kind-Pass', 'Lichtbildausweis', 'Geburtsurkunden beider Eltern', 'Heiratsurkunde bzw. Vaterschaftsanerkennung', 'Staatsbürgerschaftsnachweise', 'Meldezettel', 'Befunde, Allergiepass, Blutgruppe'],
      'Für Mama': ['Bequeme Kleidung für 3–4 Tage', 'Still-BHs (2–3)', 'Stilleinlagen', 'Große Netzhöschen / Wochenbett-Unterhosen', 'Warme Socken, Hausschuhe', 'Bademantel', 'Kulturbeutel, Haargummi, Lippenpflege', 'Handy-Ladekabel (langes Kabel)', 'Snacks und Getränk', 'Kleidung für die Heimfahrt'],
      'Fürs Baby': ['Bodys (2–3, Größe 50/56)', 'Strampler (2–3)', 'Mütze und Söckchen', 'Jacke oder Overall für die Heimfahrt', 'Decke', 'Babyschale fürs Auto'],
      'Für die Begleitung': ['Wechselshirt', 'Snacks, Getränke', 'Kleingeld / Karte fürs Parken', 'Powerbank', 'Musik / Playlist'],
    } },
    erst: { t: 'Erstausstattung', gruppen: {
      'Schlafen': ['Bett oder Beistellbett', 'Matratze', 'Schlafsäcke (2 Größen)', 'Spannleintücher'],
      'Kleidung (Gr. 50–62)': ['Bodys (6–8)', 'Strampler / Hosen (6–8)', 'Pullis / Jacken (3–4)', 'Mützen, Söckchen', 'Overall für draußen'],
      'Pflege': ['Wickelauflage', 'Windeln Größe 1', 'Waschlappen / Feuchttücher', 'Wundschutzcreme', 'Badewanne oder Badeeimer', 'Badethermometer', 'Nagelschere', 'Fieberthermometer'],
      'Unterwegs': ['Kinderwagen', 'Babyschale (Auto)', 'Tragetuch oder Trage', 'Wickeltasche'],
      'Stillen / Füttern': ['Stillkissen', 'Spucktücher (viele)', 'Brustwarzensalbe', 'Evtl. Milchpumpe ausleihen'],
    } },
  };

  const warnzeichen = [
    ['🩸', 'Blutung aus der Scheide', 'besonders mit Schmerzen'],
    ['💧', 'Fruchtwasser geht ab (Blasensprung)', 'vor allem vor SSW 37 oder grünlich'],
    ['👶', 'Baby bewegt sich weniger als gewohnt', 'nicht bis morgen warten'],
    ['⏱️', 'Regelmäßige Wehen vor SSW 37', ''],
    ['🤕', 'Starke Kopfschmerzen, Augenflimmern, Oberbauchschmerz', 'möglich: Präeklampsie'],
    ['🦶', 'Plötzliche starke Schwellung von Gesicht oder Händen', ''],
    ['🌡️', 'Fieber über 38 °C', ''],
    ['🤮', 'Dauerndes Erbrechen, nichts bleibt drin', ''],
    ['🔥', 'Brennen beim Wasserlassen, Flankenschmerz', ''],
    ['🦵', 'Einseitig geschwollenes, schmerzendes Bein', 'möglich: Thrombose'],
  ];

  const symptome = ['Übelkeit', 'Müdigkeit', 'Sodbrennen', 'Rückenweh', 'Kopfweh', 'Wadenkrämpfe', 'Schwellungen', 'Verstopfung', 'Schlafprobleme', 'Übungswehen', 'Harndrang', 'Stimmungstief'];
  const stimmung = ['😄', '🙂', '😐', '😔', '😣'];

  const api = { wochen, woche, fruehe, ekp, fristen, listen, warnzeichen, symptome, stimmung };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Daten = api;
})(this);
