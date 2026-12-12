/* Babybauch – Geburtsplan: Wünsche zum Ankreuzen. Keine medizinischen Aussagen, nur Wünsche fürs Gespräch mit Klinik und Hebamme.
   IDs: nur Kleinbuchstaben und Ziffern (werden beim Abgleich geprüft). */
(function (root) {
  'use strict';
  const gruppen = [
    { id: 'beg', t: 'Begleitung', o: [
      ['begpartner', 'Mein Partner ist die ganze Zeit dabei'],
      ['begweitere', 'Eine weitere Vertrauensperson soll dabei sein (Name unten)'],
      ['begraus', 'Bei Untersuchungen soll meine Begleitung kurz rausgehen dürfen, wenn ich das sage'],
    ] },
    { id: 'atm', t: 'Atmosphäre', o: [
      ['atmlicht', 'Gedimmtes Licht'],
      ['atmmusik', 'Eigene Musik'],
      ['atmruhe', 'Möglichst ruhig, wenig Personal im Raum'],
      ['atmkleid', 'Eigene Kleidung tragen'],
      ['atmstudent', 'Keine Studierenden oder Praktikanten im Raum'],
    ] },
    { id: 'bew', t: 'Bewegung und Positionen', o: [
      ['bewfrei', 'Mich frei bewegen und herumgehen'],
      ['bewball', 'Gymnastikball, Seil oder Sprossenwand nutzen'],
      ['bewwanne', 'Gebärwanne nutzen, wenn möglich'],
      ['bewaufrecht', 'Aufrecht gebären (Hocker, Vierfüßler, Knien), wenn möglich'],
      ['bewctg', 'CTG möglichst mobil oder mit Pausen'],
    ] },
    { id: 'sch', t: 'Schmerzlinderung', o: [
      ['schohne', 'Zuerst ohne Medikamente versuchen'],
      ['schwaerme', 'Wärme, Massage, Atemhilfe, Akupunktur'],
      ['schlachgas', 'Lachgas, wenn die Klinik es anbietet'],
      ['schpdabitte', 'PDA, wenn ich darum bitte'],
      ['schpdafrueh', 'PDA gern frühzeitig anbieten'],
      ['schnichtanbieten', 'Bitte keine Schmerzmittel aktiv anbieten, ich frage selbst'],
    ] },
    { id: 'ein', t: 'Eingriffe', o: [
      ['einerklaeren', 'Jeden Eingriff vorher erklären und mich fragen'],
      ['eindamm', 'Dammschnitt nach Möglichkeit vermeiden'],
      ['einwehen', 'Wehenmittel nur nach Rücksprache'],
      ['einblase', 'Fruchtblase nicht künstlich öffnen, wenn es nicht nötig ist'],
      ['einspiegel', 'Einen Spiegel, um den Kopf des Babys zu sehen'],
    ] },
    { id: 'nach', t: 'Nach der Geburt', o: [
      ['nachhaut', 'Baby sofort auf meine Brust (Haut an Haut)'],
      ['nachspaet', 'Nabelschnur auspulsieren lassen, bevor sie durchtrennt wird'],
      ['nachpapa', 'Mein Partner durchtrennt die Nabelschnur'],
      ['nachstillen', 'So bald wie möglich das erste Anlegen'],
      ['nachflasche', 'Ich möchte nicht stillen, bitte Fläschchen'],
      ['nachunters', 'Untersuchungen des Babys im Raum und in unserem Beisein'],
      ['nachgeschl', 'Wir möchten das Geschlecht selbst entdecken'],
      ['nachplazenta', 'Die Plazenta ansehen oder mitnehmen'],
    ] },
    { id: 'ks', t: 'Falls Kaiserschnitt', o: [
      ['kspartner', 'Mein Partner ist im OP dabei'],
      ['kstuch', 'Tuch kurz senken, damit ich die Geburt sehe'],
      ['kshaut', 'Haut an Haut schon im OP, wenn möglich'],
      ['ksbonding', 'Falls ich nicht kann: Bonding mit dem Papa'],
      ['ksmusik', 'Eigene Musik im OP'],
    ] },
    { id: 'wb', t: 'Wochenbett in der Klinik', o: [
      ['wbfamilie', 'Familienzimmer, wenn verfügbar'],
      ['wbrooming', 'Baby rund um die Uhr bei mir (Rooming-in)'],
      ['wbambulant', 'Ambulante Geburt, wenn alles gut geht'],
      ['wbbesuch', 'Besuch nur nach Absprache'],
      ['wbschnuller', 'Kein Schnuller und kein Zufüttern ohne Rücksprache'],
    ] },
  ];
  const felder = [
    ['person', 'Begleitperson(en)', 'z. B. Partner und Schwester'],
    ['gesund', 'Allergien, Medikamente, Vorerkrankungen', 'z. B. Penicillin-Allergie'],
    ['angst', 'Was mir Sorgen macht', 'z. B. Angst vor Nadeln'],
    ['wichtig', 'Was mir sonst wichtig ist', ''],
  ];
  const api = { gruppen, felder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Plan = api;
})(this);
