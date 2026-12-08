/* Babybauch – Inhalte. Schlüssel = vollendete Wochen (20 = 20+0 bis 20+6, also die 21. SSW). Größen/Gewichte sind Durchschnittswerte (bis SSW 19 Scheitel-Steiß-Länge, danach Scheitel-Fersen-Länge). */
(function (root) {
  'use strict';
  // [SSW, Länge cm, Gewicht g, Vergleich, Emoji, Baby, Mama, Tipp, Partner]
  const W = [
    [4, 0.1, 0, 'Mohnkorn', '⚫', 'Die befruchtete Eizelle hat sich in der Gebärmutter eingenistet. Fruchtblase und Plazenta beginnen sich zu bilden.', 'Die Periode bleibt aus, ein Test kann jetzt positiv werden. Manche spüren schon Ziehen oder Spannen in der Brust.', 'Folsäure (400 µg täglich) weiter nehmen oder jetzt beginnen. Alkohol und Rauchen ab sofort weglassen.', 'Freut euch gemeinsam. Ab jetzt ist Alkohol für sie tabu, ein Mitmachen beim Verzicht hilft.'],
    [5, 0.2, 0, 'Sesamkorn', '🌱', 'Neuralrohr, aus dem Gehirn und Rückenmark werden, schließt sich. Das Herz entsteht als kleiner Schlauch.', 'Müdigkeit, häufiger Harndrang und Geruchsempfindlichkeit sind häufig.', 'Frauenärztin anrufen und Ersttermin ausmachen. Viele Praxen sehen dich ab etwa SSW 7–8.', 'Arzttermine im Kalender eintragen, gern mitkommen.'],
    [6, 0.5, 0, 'Linse', '🫘', 'Im Ultraschall ist oft schon der Herzschlag als Flackern zu sehen.', 'Übelkeit beginnt bei vielen jetzt, oft nicht nur morgens.', 'Kleine Mahlzeiten über den Tag, trockene Kekse oder Zwieback neben dem Bett helfen vielen gegen Übelkeit.', 'Gerüche (Parfum, Essen) können sie jetzt stark stören. Küche übernehmen, wenn es geht.'],
    [7, 1, 0, 'Heidelbeere', '🫐', 'Arm- und Beinknospen wachsen, das Gesicht nimmt Form an.', 'Die Gebärmutter wächst, leichtes Ziehen im Unterbauch ist meist normal.', 'Ausreichend trinken, besonders bei Übelkeit. Erbrichst du alles und kannst nichts bei dir behalten, zum Arzt.', 'Müdigkeit ist jetzt echte Erschöpfung, kein Faulsein. Abends Aufgaben abnehmen.'],
    [8, 1.6, 1, 'Himbeere', '🍓', 'Finger und Zehen beginnen sich zu bilden. Das Baby bewegt sich schon, spürbar ist das noch lange nicht.', 'Die Brust wird größer und empfindlicher.', 'Lebensmittel meiden: rohes Fleisch, roher Fisch, Rohmilchkäse, rohe Eier (Listerien, Toxoplasmose).', 'Gemeinsam überlegen, wem ihr es wann erzählt.'],
    [9, 2.3, 2, 'Kirsche', '🍒', 'Alle wichtigen Organe sind angelegt und wachsen jetzt weiter.', 'Stimmungsschwankungen durch die Hormone sind häufig.', 'Ein bequemer BH ohne Bügel tut jetzt oft gut.', 'Geduld bei Stimmungsschwankungen, nicht persönlich nehmen.'],
    [10, 3.1, 4, 'Erdbeere', '🍓', 'Aus dem Embryo wird ein Fötus. Fingernägel und Haarfollikel entstehen.', 'Blutvolumen steigt, Kreislauf kann schwächeln. Langsam aufstehen.', 'Fragen für den nächsten Arzttermin hier in der App notieren.', 'Recherchiert gemeinsam Spitäler oder Geburtshäuser.'],
    [11, 4.1, 7, 'Feige', '🟣', 'Das Baby kann schlucken und sich strecken.', 'Bei vielen lässt die Übelkeit langsam nach.', 'Zahnarzt-Kontrolle einplanen: das Zahnfleisch ist in der Schwangerschaft empfindlicher.', 'Fragt nach, was ihr guttut: Essen, Ruhe, Bewegung.'],
    [12, 5.4, 14, 'Limette', '🍋', 'Reflexe entstehen: das Baby öffnet und schließt die Finger.', 'Das Risiko einer Fehlgeburt sinkt deutlich. Viele erzählen es jetzt weiter.', 'Ersttrimester-Screening (Nackenfalte, Combined-Test) ist freiwillig und wird etwa SSW 12–14 gemacht. Vorher mit der Ärztin besprechen.', 'Wer soll es zuerst erfahren? Gemeinsam ankündigen.'],
    [13, 7.4, 23, 'Zitrone', '🍋', 'Stimmbänder bilden sich, die Darmschlingen ziehen in den Bauch.', 'Das erste Drittel ist bald geschafft, oft kommt Energie zurück.', 'Arbeitgeber informieren: in Österreich so früh wie möglich, dann gilt der Mutterschutz am Arbeitsplatz.', 'Babybauch-Fotos starten: jede Woche gleiche Pose, gleiches Licht.'],
    [14, 8.7, 43, 'Pfirsich', '🍑', 'Das Baby kann Grimassen schneiden, die Nieren produzieren Urin.', 'Zweites Drittel: für viele die angenehmste Zeit.', 'Bewegung tut gut: Spazieren, Schwimmen, Schwangerschaftsyoga. Kein Kontaktsport.', 'Zeit für Unternehmungen zu zweit, solange es leicht geht.'],
    [15, 10.1, 70, 'Apfel', '🍎', 'Das Baby nimmt Licht durch die Bauchdecke wahr.', 'Manchmal verstopfte Nase oder Nasenbluten durch stärkere Durchblutung.', 'Erste Eltern-Kind-Pass-Untersuchung muss bis Ende der 16. SSW (15+6) erledigt sein.', 'Spitalsanmeldung gemeinsam erledigen, Infoabende anschauen.'],
    [16, 11.6, 100, 'Avocado', '🥑', 'Augen und Ohren sind fast an der richtigen Stelle.', 'Manche spüren zum ersten Mal ein Blubbern. Beim ersten Kind meist erst ab SSW 18–22.', 'Spital zur Geburt anmelden: viele Häuser wollen das früh, in Wien wird bis ca. SSW 22 zugeteilt.', 'Fragt die Hebammenberatung (Eltern-Kind-Pass), du darfst mit.'],
    [17, 13, 140, 'Birne', '🍐', 'Fettgewebe beginnt sich zu bilden, die Knochen werden fester.', 'Der Bauch wird sichtbar, Rückenschmerzen können beginnen.', 'Auf der Seite schlafen ist bequemer, ein Stillkissen zwischen den Knien hilft.', 'Massage für Rücken und Füße kommt jetzt sehr gut an.'],
    [18, 14.2, 190, 'Paprika', '🫑', 'Das Baby hört schon: Herzschlag und Stimme der Mama, bald auch deine.', 'Kindsbewegungen werden deutlicher.', 'Organscreening (Ultraschall) ist meist SSW 20–22. Termin rechtzeitig ausmachen.', 'Mit dem Bauch reden: das Baby lernt eure Stimmen.'],
    [19, 15.3, 240, 'Fleischparadeiser', '🍅', 'Eine schützende Käseschmiere bedeckt die Haut.', 'Runde Mutterbänder ziehen manchmal seitlich am Bauch.', 'Schwangerschaftsstreifen sind vor allem Veranlagung. Eincremen pflegt, verhindert sie aber nicht sicher.', 'Plant, ob ihr einen Geburtsvorbereitungskurs zu zweit macht.'],
    [20, 25.6, 300, 'Banane', '🍌', 'Halbzeit! Ab jetzt wird von Kopf bis Ferse gemessen.', 'Der Gebärmutterboden steht etwa auf Nabelhöhe.', 'Geburtsvorbereitungskurs buchen: gute Kurse sind schnell voll.', 'Papamonat planen: der Arbeitgeber muss spätestens 3 Monate vor dem Termin informiert werden.'],
    [21, 26.7, 360, 'Karotte', '🥕', 'Das Baby hat einen Schlaf-Wach-Rhythmus, oft genau dann aktiv, wenn Mama ruht.', 'Wadenkrämpfe in der Nacht sind häufig.', 'Bei Wadenkrämpfen helfen Dehnen und eventuell Magnesium, vorher Ärztin fragen.', 'Bauch anfassen, wenn es tritt: bald spürst du es auch.'],
    [22, 27.8, 430, 'Zucchini', '🥒', 'Augenbrauen und Wimpern sind da.', 'Füße können anschwellen, besonders am Abend.', 'Beine hochlegen und Stützstrümpfe helfen bei Schwellungen.', 'Fangt mit der Namensliste an, jeder darf bewerten.'],
    [23, 28.9, 500, 'Mango', '🥭', 'Die Lunge bereitet sich vor, die Haut ist noch faltig.', 'Übungswehen (der Bauch wird kurz hart, schmerzlos) können auftreten.', 'Regelmäßige oder schmerzhafte Wehen vor SSW 37: Kreißsaal anrufen.', 'Erstausstattung anschauen: was leihen, was gebraucht kaufen?'],
    [24, 30, 600, 'Maiskolben', '🌽', 'Ab jetzt hätte das Baby bei einer sehr frühen Geburt mit intensiver Betreuung eine Chance.', 'Zuckerbelastungstest (oGTT) steht zwischen SSW 24 und 28 an.', 'Zum oGTT nüchtern kommen, ca. 2 Stunden einplanen.', 'Begleite sie zum Zuckertest, das Warten ist lang.'],
    [25, 34.6, 660, 'Karfiol', '🥦', 'Das Baby reagiert auf laute Geräusche und Berührung.', 'Sodbrennen wird häufiger.', 'Gegen Sodbrennen: kleine Portionen, nicht direkt vor dem Schlafen essen, Oberkörper höher lagern.', 'Fragt nach einer Hebamme fürs Wochenbett: die Kasse zahlt Hausbesuche nach der Geburt.'],
    [26, 35.6, 760, 'Häuptelsalat', '🥬', 'Die Augen öffnen sich langsam.', 'Schlaf wird schwieriger, der Bauch ist im Weg.', 'Wenn du dich viel bewegst: Ausruhen ist jetzt genauso wichtig.', 'Babyzimmer oder Babyecke planen.'],
    [27, 36.6, 875, 'Kohlrabi', '🥗', 'Das Gehirn wächst schnell, das Baby hat Schluckauf, den Mama spürt.', 'Letzte Woche im zweiten Drittel.', 'Kindsbewegungen kennenlernen: wann ist dein Baby aktiv?', 'Überlegt, wer euch nach der Geburt hilft (Essen, Haushalt).'],
    [28, 37.6, 1000, 'Melanzani', '🍆', 'Ab jetzt kann das Baby blinzeln. Drittes Drittel beginnt.', 'Bei Rhesus-negativer Blutgruppe gibt es um diese Zeit oft die Anti-D-Spritze.', 'Kindsbewegungen bewusst wahrnehmen. Weniger Bewegung als gewohnt: noch am selben Tag Kreißsaal anrufen.', 'Lernt die Warnzeichen (Mehr → Warnzeichen) gemeinsam.'],
    [29, 38.6, 1150, 'Butternusskürbis', '🎃', 'Muskeln und Lunge reifen weiter.', 'Kurzatmigkeit, weil die Gebärmutter nach oben drückt.', 'Kliniktasche langsam zusammenstellen (Checkliste in der App).', 'Weg zum Spital ausprobieren, auch nachts und mit Parkplatz.'],
    [30, 39.9, 1300, 'Krautkopf', '🥬', 'Das Baby legt Fett zu, die Haut wird glatter.', 'Müdigkeit kommt oft zurück. In zwei Wochen beginnt der Mutterschutz: Arbeit übergeben.', 'Beim Liegen eher auf der linken Seite, flach auf dem Rücken kann es schwindlig machen.', 'Babyschale fürs Auto kaufen und Einbau üben.'],
    [31, 41.1, 1500, 'Kokosnuss', '🥥', 'Alle fünf Sinne funktionieren.', 'Häufiger Harndrang ist wieder da.', 'Beckenbodenübungen helfen jetzt und nach der Geburt.', 'Kinderbetreuungsgeld-Varianten gemeinsam durchrechnen (Rechner auf frauen-familien-jugend.bka.gv.at).'],
    [32, 42.4, 1700, 'Chinakohl', '🥬', 'Viele Babys drehen sich bis jetzt mit dem Kopf nach unten.', 'Übungswehen werden häufiger.', 'Wochengeld: ab jetzt (8 Wochen vor dem Termin) bei der Krankenkasse beantragen, mit Bestätigung der Ärztin. Mutterschutz beginnt.', 'Geburtsplan besprechen: Wünsche, Schmerzmittel, wer schneidet die Nabelschnur?'],
    [33, 43.7, 1900, 'Ananas', '🍍', 'Die Knochen härten aus, nur der Schädel bleibt weich für die Geburt.', 'Rippen- und Beckenschmerzen sind häufig.', 'Dokumente für das Standesamt bereitlegen (Liste in der App).', 'Nicht verheiratet? Vaterschaft kann schon vor der Geburt am Standesamt anerkannt werden.'],
    [34, 45, 2100, 'Zuckermelone', '🍈', 'Die Lunge ist fast ausgereift.', 'Im Mutterschutz ist endlich Zeit zum Nestbauen.', 'Karenz besprechen: Wer nimmt wann wie lange? Meldefristen beim Arbeitgeber beachten.', 'Babykleidung waschen, Bett aufbauen.'],
    [35, 46.2, 2400, 'Honigmelone', '🍈', 'Das Baby hat kaum noch Platz, Bewegungen fühlen sich mehr wie Schieben an.', 'Kurzatmig und schwerfällig: völlig normal.', 'Ausruhen und Vorkochen: Portionen einfrieren für das Wochenbett.', 'Kochen und einfrieren, das ist dein Job.'],
    [36, 47.4, 2600, 'Brotlaib', '🍞', 'Das Baby rutscht tiefer ins Becken.', 'Atmen wird leichter, dafür mehr Druck auf die Blase.', 'Kliniktasche fertig packen und griffbereit stellen.', 'Handy-Akku und Ladekabel für den Kreißsaal einpacken.'],
    [37, 48.6, 2900, 'Mangold', '🥬', 'Ab 37+0 gilt das Baby als reif geboren.', 'Schleimpfropf kann abgehen, das ist noch kein Grund zur Eile.', 'Wehen-Timer in der App ausprobieren, damit er im Ernstfall vertraut ist.', 'Erreichbar bleiben, Tank voll.'],
    [38, 49.8, 3100, 'Lauchstange', '🥬', 'Das Baby übt Atmen und Saugen.', 'Ungeduld und Schlaflosigkeit sind völlig normal.', 'Zeichen für Geburtsbeginn: regelmäßige Wehen, Blasensprung, Blutung. Dann im Kreißsaal anrufen.', 'Nach der Geburt: Geburt beim Standesamt (oft über das Spital) und Dokumente erledigen.'],
    [39, 50.7, 3300, 'Kleine Wassermelone', '🍉', 'Fertig! Es wächst nur noch ein bisschen.', 'Jeder Tag fühlt sich lang an.', 'Spazieren gehen, ausruhen, Lieblingsessen.', 'Gute Laune verbreiten, Nachfragen von Verwandten abfangen.'],
    [40, 51.2, 3450, 'Kürbis', '🎃', 'Geburtstermin! Nur etwa 4 von 100 Babys kommen genau heute.', 'Ab dem Termin wird meist alle 2–3 Tage kontrolliert (CTG, Ultraschall).', 'Kontrolltermine im Spital nicht auslassen.', 'Ihr schafft das.'],
    [41, 51.7, 3600, 'Wassermelone', '🍉', 'Das Baby ist bereit.', 'Ab 41+0 wird die Einleitung besprochen.', 'Kindsbewegungen weiter gut beobachten.', 'Für Ablenkung sorgen.'],
    [42, 51.5, 3700, 'Große Wassermelone', '🍉', 'Spätestens jetzt wird die Geburt meist eingeleitet.', 'Engmaschige Kontrolle im Spital.', 'Bei Fragen immer den Kreißsaal anrufen.', 'Da sein.'],
  ];
  const wochen = {};
  W.forEach((r) => (wochen[r[0]] = { ssw: r[0], cm: r[1], g: r[2], vgl: r[3], emoji: r[4], baby: r[5], mama: r[6], tipp: r[7], partner: r[8] }));
  function woche(ssw) { return wochen[Math.max(4, Math.min(42, ssw))]; }
  const fruehe = { baby: 'Die Eizelle ist (oder wird bald) befruchtet. Gezählt wird ab dem ersten Tag der letzten Periode.', mama: 'Noch merkt man nichts.', tipp: 'Folsäure nehmen (400 µg täglich).' };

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

  /* Fristen & Behördenwege Österreich. off = Tage relativ zum ET (negativ = davor), nach = relativ zur Geburt */
  const fristen = [
    { id: 'ag', t: 'Arbeitgeber informieren', ssw: 12, txt: 'Sobald die Schwangerschaft bekannt ist, mit ärztlicher Bestätigung. Dann gilt Kündigungs- und Mutterschutz.' },
    { id: 'spital', t: 'Spital zur Geburt anmelden', ssw: 14, txt: 'So früh wie möglich, Regeln je Spital. Wien: Zuteilung bis ca. SSW 22 über geburtsinfo.wien.' },
    { id: 'papa', t: 'Papamonat beim Arbeitgeber ankündigen', off: -91, txt: 'Spätestens 3 Monate vor dem Geburtstermin vorankündigen (Rechtsanspruch).' },
    { id: 'vat', t: 'Vaterschaft anerkennen (wenn nicht verheiratet)', ssw: 30, txt: 'Am Standesamt, schon vor der Geburt möglich.' },
    { id: 'wg', t: 'Wochengeld beantragen', off: -56, txt: 'Ab Beginn der 8. Woche vor dem Termin bei der Krankenkasse, mit ärztlicher Bestätigung des Geburtstermins.' },
    { id: 'ms', t: 'Mutterschutz beginnt', off: -56, txt: 'Absolutes Beschäftigungsverbot 8 Wochen vor dem Termin.' },
    { id: 'geb', t: 'Geburt anzeigen, Geburtsurkunde', nach: 7, txt: 'Meist erledigt das Spital die Anzeige beim Standesamt. Urkunde, Staatsbürgerschaftsnachweis und Meldezettel fürs Kind holen.' },
    { id: 'kar', t: 'Karenz beim Arbeitgeber melden', nach: 56, txt: 'Mutter: bis zum Ende der Schutzfrist. Vater: spätestens 8 Wochen nach der Geburt.' },
    { id: 'kbg', t: 'Kinderbetreuungsgeld beantragen', nach: 30, txt: 'Bei der Krankenkasse, jeder Elternteil eigener Antrag. Wirkt höchstens 182 Tage rückwirkend.' },
    { id: 'fzb', t: 'Familienzeitbonus (Papamonat) beantragen', nach: 30, txt: 'Antrag bei der Krankenkasse nach der Geburt, Frist dort prüfen.' },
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
