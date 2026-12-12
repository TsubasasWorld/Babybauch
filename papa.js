/* Babybauch – Papa-Modus: Einsatzplan, Aufgaben, Wochenbett. Stand Dezember 2026, Quellen je Abschnitt. */
(function (root) {
  'use strict';
  const Q = {
    anzeige: { t: 'oesterreich.gv.at: Anzeige der Geburt', u: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/geburt-eines-kindes/3/1/Seite.080900.html' },
    check: { t: 'oesterreich.gv.at: Checkliste Geburt', u: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/geburt-eines-kindes/1/Seite.080055.html' },
    melde: { t: 'oesterreich.gv.at: Anmeldung des Kindes', u: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/geburt-eines-kindes/3/1/Seite.080200.html' },
    fbh: { t: 'oesterreich.gv.at: Familienbeihilfe', u: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/familienbeihilfe/Seite.450233.html' },
    kbg: { t: 'Bundeskanzleramt: Kinderbetreuungsgeld beantragen', u: 'https://www.bundeskanzleramt.gv.at/agenda/familie/kinderbetreuungsgeld/antragstellung-formulare-kinderbetreuungsgeld.html' },
    fzb: { t: 'oesterreich.gv.at: Familienzeitbonus', u: 'https://www.oesterreich.gv.at/de/themen/familie_und_partnerschaft/finanzielle-unterstuetzungen/Seite.080623' },
    papa: { t: 'oesterreich.gv.at: Papamonat', u: 'https://www.oesterreich.gv.at/de/themen/arbeit_beruf_und_pension/Karenz-und-Mutterschutz/elternkarenz_und_elternteilzeit/papamonat_%E2%80%93_freistellung_f%C3%BCr_vaeter_aus_anlass_der_geburt_ihres_kindes' },
    oeamtc: { t: 'ÖAMTC: Kindersitz', u: 'https://www.oeamtc.at/thema/kindersicherheit/kindersitz-27519473' },
    kfz: { t: 'oesterreich.gv.at: Kindersicherung im Auto', u: 'https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Seite.063800.html' },
    wb: { t: 'gesundheit.gv.at: Wochenbett', u: 'https://www.gesundheit.gv.at/leben/eltern/nach-der-geburt/wochenbett.html' },
    heb: { t: 'gesundheit.gv.at: Spitalsgeburt, Hausgeburt, Hebammenbesuche', u: 'https://www.gesundheit.gv.at/leben/eltern/geburt/spitalsgeburt-hausgeburt.html' },
    msd: { t: 'MSD Manual: Wochenbett, wann zur Ärztin', u: 'https://www.msdmanuals.com/de/heim/multimedia/table/nach-schwangerschaft-und-geburt-wochenbett-wann-sie-den-arzt-anrufen-sollten' },
    blues: { t: 'gesundheit.gv.at: Baby-Blues und Wochenbettdepression', u: 'https://www.gesundheit.gv.at/leben/eltern/nach-der-geburt/baby-blues.html' },
    praek: { t: 'Apotheken Umschau: Präeklampsie und HELLP', u: 'https://www.apotheken-umschau.de/familie/schwangerschaft/beschwerden/praeeklampsie-eklampsie-und-hellp-syndrom-790359.html' },
    paulson: { t: 'Paulson & Bazemore, JAMA 2010: Depression bei Vätern (Metaanalyse)', u: 'https://pubmed.ncbi.nlm.nih.gov/20483973/' },
    krise: { t: 'gesundheit.gv.at: Krisentelefonnummern', u: 'https://www.gesundheit.gv.at/leben/suizidpraevention/betroffene/krisentelefonnummern.html' },
    schlaf: { t: 'gesundheit.gv.at: Baby schläft nicht (sicherer Schlaf)', u: 'https://www.gesundheit.gv.at/leben/eltern/kleinkind/baby-schlaeft-nicht.html' },
    karenz: { t: 'Sozialministerium: Elternkarenz', u: 'https://www.sozialministerium.gv.at/Themen/Arbeit/Arbeitsrecht/Karenz-und-Teilzeit/Elternkarenz.html' },
    fh: { t: 'Sozialministerium: Frühe Hilfen', u: 'https://www.sozialministerium.gv.at/Themen/Gesundheit/Eltern-und-Kind/Fr%C3%BChe-Hilfen.html' },
  };

  const einsatz = {
    ruhe: 'Beim ersten Kind dauert es meist viele Stunden. Erst anrufen, dann in Ruhe losfahren. Fahr selbst vorsichtig oder ruf ein Taxi, bei Notfall 144.',
    wann: [
      'Sofort anrufen oder fahren: Blasensprung, Blutung, Fieber, deutlich weniger Kindsbewegungen, Wehen vor der 37. Woche.',
      'Beim ersten Kind oft: Wehen alle 5 Minuten, je etwa 1 Minute lang, seit 1 Stunde. Der Wehen-Timer zeigt das an.',
      'Im Zweifel immer im Kreißsaal anrufen. Dort sagt man euch, ob ihr kommen sollt.',
      'Starke Schmerzen, Atemnot, Ohnmacht oder Krampfanfall: 144.',
    ],
    q: [],
    mit: ['Kliniktasche', 'e-card und Lichtbildausweis', 'Eltern-Kind-Pass', 'Handy und Ladekabel', 'Babyschale (für die Heimfahrt)', 'Parkgeld oder Karte', 'Snacks und Wasser für dich'],
    notizen: [
      ['eadr', 'Adresse der Klinik (für die Route)', 'z. B. Straße, Ort, Eingang Kreißsaal'],
      ['einfo', 'Wen informieren wir?', 'z. B. Eltern, Arbeitgeber, Hebamme'],
      ['ehaus', 'Wer kümmert sich um Wohnung, Haustier, Geschwister?', 'Name und Nummer'],
    ],
  };

  // ab = ab dieser vollendeten SSW sinnvoll
  const aufgaben = [
    { id: 'hebamme', t: 'Wochenbett-Hebamme suchen', ab: 12, txt: 'Gemeinsam früh eine Hebamme für die Zeit nach der Geburt suchen, Hausbesuche zahlt die Kasse.' },
    { id: 'vater', t: 'Vaterschaft anerkennen (wenn nicht verheiratet)', ab: 20, txt: 'Persönlich am Standesamt, schon vor der Geburt möglich. Danach geht auch die gemeinsame Obsorge.' },
    { id: 'karenz', t: 'Karenz gemeinsam planen', ab: 20, txt: 'Wer bleibt wann daheim? Karenz kann zweimal geteilt werden, jeder Teil dauert mindestens 2 Monate.', q: 'karenz' },
    { id: 'fzb', t: 'Familienzeitbonus klären', ab: 24, txt: 'Voraussetzungen: 182 Tage erwerbstätig davor und gemeinsamer Hauptwohnsitz.' },
    { id: 'kurs', t: 'Geburtsvorbereitungskurs zu zweit', ab: 24, txt: 'Viele Kliniken und Hebammen bieten Paarkurse an. Früh anmelden, die Plätze sind oft schnell weg.' },
    { id: 'papamonat', t: 'Papamonat beim Arbeitgeber ankündigen', ab: 26, txt: 'Spätestens 3 Monate vor dem Geburtstermin, am besten schriftlich.' },
    { id: 'unterlagen', t: 'Unterlagen bündeln', ab: 30, txt: 'Geburtsurkunden, Ausweise, Meldezettel, Heiratsurkunde oder Vaterschaftsanerkennung. Im Spital nach dem Babypoint fragen.' },
    { id: 'name', t: 'Vornamen festlegen', ab: 30, txt: 'Ohne Vornamen gibt es keine Geburtsurkunde.' },
    { id: 'schale', t: 'Babyschale kaufen oder leihen', ab: 30, txt: 'Ohne Schale keine Heimfahrt im Auto. Der ÖAMTC berät gratis und hilft beim Einbau, Mitglieder können leihen.' },
    { id: 'airbag', t: 'Beifahrer-Airbag-Schalter finden', ab: 30, txt: 'Am besten fährt die Schale hinten. Vorne nur rückwärts mit abgeschaltetem Airbag.' },
    { id: 'probe', t: 'Weg zur Klinik probefahren', ab: 34, txt: 'Auch nachts, Parkplatz und Eingang zum Kreißsaal anschauen. Adresse unter „Es geht los“ eintragen.' },
    { id: 'nummern', t: 'Nummern speichern', ab: 34, txt: 'Kreißsaal, Hebamme, 144 und 1450. Unter Wichtige Nummern eintragen.' },
    { id: 'kinderarzt', t: 'Kinderärztin suchen', ab: 34, txt: 'Eine Praxis in der Nähe aussuchen, die neue Babys nimmt. Nummer unter Wichtige Nummern eintragen.' },
    { id: 'schlaf', t: 'Schlafplatz fürs Baby sicher machen', ab: 34, txt: 'Eigenes Bett im Elternschlafzimmer, Rückenlage ohne Polster, Schlafsack statt Decke, 16 bis 18 Grad, rauchfreie Wohnung.', q: 'schlaf' },
    { id: 'tank', t: 'Auto bereit halten', ab: 36, txt: 'Tank voll, Babyschale eingebaut, Tasche griffbereit.' },
    { id: 'vorkochen', t: 'Essen vorkochen und einfrieren', ab: 36, txt: 'Für die ersten 2 Wochen. Das spart Nerven, wenn ihr kaum schlaft.' },
  ];

  aufgaben.forEach((x) => { if (x.q) x.q = Q[x.q]; });

  const behoerden = [
    { t: 'Geburt wird gemeldet', txt: 'Das macht das Spital ans Standesamt, innerhalb einer Woche.' },
    { t: 'Vorname, Staatsbürgerschaft, Urkunden', txt: 'Ihr gebt den Vornamen bekannt und legt Nachweise vor, oft schon im Spital oder online über den Digitalen Babypoint. Dann gibt es Geburtsurkunde und auf Antrag gratis den Staatsbürgerschaftsnachweis.' },
    { t: 'Meldezettel', txt: 'Geht meist mit der Geburtsanzeige mit. Sonst innerhalb von 3 Tagen nach der Heimkehr bei der Meldebehörde.' },
    { t: 'e-card und Familienbeihilfe', txt: 'Kommen automatisch, die e-card per Post. Für die Familienbeihilfe braucht es bei Geburt in Österreich meist keinen Antrag.' },
    { t: 'Papamonat beginnen', txt: 'Geburt dem Arbeitgeber sofort melden, den Beginn des Papamonats spätestens 1 Woche nach der Geburt.' },
    { t: 'Kinderbetreuungsgeld beantragen', txt: 'Bei der Krankenkasse. Rückwirkend gibt es höchstens 182 Tage, also früh beantragen.' },
    { t: 'Familienzeitbonus beantragen', txt: 'Bei der Krankenkasse, spätestens 121 Tage nach der Geburt.' },
  ];
  const behoerdenQ = [Q.anzeige, Q.check, Q.melde, Q.fbh, Q.kbg, Q.fzb, Q.papa];

  const wochenbett = {
    intro: 'Das Wochenbett dauert 6 bis 8 Wochen. Ihr Körper heilt, das Baby will alle paar Stunden trinken. Deine Aufgabe: alles andere abfangen.',
    vorbereiten: ['Essen für 2 Wochen vorkochen', 'Einkäufe und Haushalt aufteilen oder Hilfe organisieren', 'Besuch-Regeln ausmachen (wer, wann, wie lange)', 'Nächte aufteilen, z. B. du übernimmst Wickeln und Bringen', 'Wochenbett-Hebamme steht fest', 'Wasser und Snacks beim Stillplatz bereitstellen'],
    abschnitte: [
      { t: 'Was normal ist', punkte: ['Wochenfluss (Blutung) über mehrere Wochen, er wird langsam weniger und heller.', 'Baby-Blues: viel Weinen und Stimmungsschwankungen, meist 2 bis 3 Tage, selten bis 2 Wochen.', 'Müdigkeit, Nachwehen beim Stillen, wunde Brustwarzen am Anfang.'], q: [Q.wb, Q.blues] },
      { t: 'Hebamme zahlt die Kasse', punkte: ['Die ersten 5 Tage ein Besuch täglich, nach Kaiserschnitt, Frühgeburt oder Mehrlingen bis zum 6. Tag.', 'Dazu 7 weitere Besuche bis zur 8. Lebenswoche.', 'Wahlhebamme: Die Kasse ersetzt 80 % des Kassentarifs.'], q: [Q.heb] },
      { t: 'Hilfe, die nichts kostet', punkte: ['Frühe Hilfen begleiten Familien kostenlos von der Schwangerschaft bis zum 3. Geburtstag.', 'Gesundheitsnummer 1450 rund um die Uhr, wenn ihr unsicher seid.'], q: [Q.fh] },
    ],
    warnSie: [
      'Starke Blutung: Binden in einer Stunde durchgeblutet, über 2 Stunden lang.',
      'Fieber über 38 °C, Schüttelfrost, Schmerzen im Unterbauch oder übel riechender Wochenfluss.',
      'Neue starke Kopfschmerzen, Sehstörungen, Schmerzen im Oberbauch, Atemnot oder Krämpfe (kann eine Präeklampsie nach der Geburt sein).',
      'Atemnot oder Brustschmerz: sofort 144.',
      'Gerötete, heiße, schmerzende Stelle an der Brust, Bein geschwollen und schmerzhaft, Kaiserschnittnarbe wird rot oder schmerzt stärker: ärztlich abklären lassen.',
      'Traurigkeit länger als 2 Wochen, sie freut sich über nichts mehr, oder sie hat Gedanken, sich oder dem Baby etwas anzutun: sofort Hilfe holen, 1450 oder 144.',
    ],
    warnSieQ: [Q.msd, Q.praek, Q.blues, Q.wb],
    papaText: 'Auch Väter können nach der Geburt depressiv werden: laut einer großen Metaanalyse etwa jeder zehnte, am häufigsten 3 bis 6 Monate nach der Geburt. Das Risiko ist höher, wenn auch die Mutter betroffen ist. Darüber reden ist keine Schwäche.',
    papaZeichen: ['Du bist dauernd gereizt oder wütend, nicht nur müde.', 'Du ziehst dich zurück, flüchtest in Arbeit, Handy oder Alkohol.', 'Nichts macht mehr Freude, du schläfst schlecht, obwohl du könntest.', 'Das hält länger als 2 Wochen an: mit Hausärztin, Hebamme oder einer der Nummern unten reden.'],
    hilfe: [['Telefonseelsorge', '142'], ['Männerinfo', '0800 400 777'], ['Gesundheitsnummer', '1450']],
    papaQ: [Q.paulson, Q.krise, Q.fh],
  };

  const fuerSie = {"p1":["Mach ihr ein Frühstück, das sie gerade verträgt, und bring es ans Bett.","Übernimm heute das Kochen, Gerüche können jetzt schwer sein.","Frag sie, wie es ihr wirklich geht, und hör nur zu.","Stell ihr eine Flasche Wasser und Salzstangerl oder Zwieback ans Bett.","Übernimm heute einen Einkauf oder eine Erledigung, die sonst sie macht.","Schlag einen ruhigen Abend vor: Serie, Decke, kein Programm.","Kümmer dich heute um den Müll, das Katzenklo oder alles, was stark riecht.","Schreib ihr untertags eine liebe Nachricht.","Plant zusammen, wann ihr es Familie und Freunden erzählt.","Lass sie heute früh schlafen gehen und mach den Rest allein.","Begleite sie zum nächsten Termin oder frag nach, wann er ist.","Sag ihr heute, was du an ihr schätzt."],"p2":["Massier ihr den Rücken oder die Füße, 10 Minuten reichen.","Macht einen gemeinsamen Spaziergang an der frischen Luft.","Leg die Hand auf den Bauch und red mit dem Baby.","Übernimm heute das Bettenmachen oder Wäsche-Aufhängen.","Plant zusammen ein Wochenende nur für euch zwei.","Kauf ihr etwas, worauf sie gerade Lust hat.","Schaut gemeinsam die Namensliste in der App an.","Fragt euch gegenseitig, worauf ihr euch am meisten freut.","Mach ein Bauchfoto von ihr, wenn sie mag.","Kümmer dich um eine Sache aus deinen Papa-Aufgaben.","Koch heute etwas mit Eisen oder Calcium, z. B. Linsen oder Käse-Gemüse-Auflauf.","Frag sie, ob du zum nächsten Ultraschall mitkommen kannst."],"p3":["Hilf ihr beim Schuhe-Anziehen und Socken, das wird jetzt mühsam.","Massier ihr die Füße, sie sind abends oft geschwollen.","Pack heute mit ihr ein Stück Kliniktasche.","Bring ihr ein zusätzliches Polster für die Seitenlage.","Übernimm heute alles, wofür sie sich bücken müsste.","Lass ihr ein warmes (nicht heißes) Bad ein oder mach eine Wärmeflasche für den Rücken.","Fahr einmal den Weg zur Klinik ab und sag ihr, dass alles bereit ist.","Frag, was ihr gerade Sorgen macht, und redet darüber.","Stell sicher, dass dein Handy immer geladen und laut ist.","Koch heute eine doppelte Portion und friere die Hälfte ein.","Sag ihr, dass sie das großartig macht.","Plant einen letzten ruhigen Abend zu zweit vor der Geburt."],"wb":["Übernimm heute eine Nachtschicht: Wickeln und das Baby zum Stillen bringen.","Bring ihr beim Stillen Wasser und einen Snack.","Halte heute Besuch fern oder kurz, wenn sie Ruhe braucht.","Kümmer dich um Wäsche und Küche, ohne zu fragen.","Nimm das Baby für eine Stunde, damit sie schlafen oder duschen kann.","Frag sie, wie es ihr seelisch geht, nicht nur dem Baby.","Mach heute die Einkäufe und denk an Binden und Stilleinlagen.","Erledige einen Behördenweg aus deiner Liste.","Sag ihr, dass sie eine gute Mama ist.","Geht kurz gemeinsam mit dem Kinderwagen an die frische Luft, wenn sie mag.","Achte auf Warnzeichen im Wochenbett, die stehen in der App.","Gönn auch dir eine Pause und sag, wenn es dir zu viel wird."]};

  const api = { fuerSie, einsatz, aufgaben, behoerden, behoerdenQ, wochenbett };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Papa = api;
})(typeof self !== 'undefined' ? self : this);
