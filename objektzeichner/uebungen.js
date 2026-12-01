// Objekt-Zeichner – eingebaute Übungen
// ------------------------------------------------------------------
// Jede Übung ist eine fertige Zeichnung mit Arbeitsauftrag und Einstellungen.
// Sie erscheint unter „Übungen“ und lässt sich ohne Dateiverteilung laden.
//
// Eigene Übung ergänzen: Zeichnung im Objekt-Zeichner bauen, „Speichern“,
// aus der json-Datei den Inhalt von "zustand" kopieren und unten als neuen
// Eintrag mit titel, stufe und beschreibung einfügen.
//
// Kennwortschutz: Übungen mit Sperren werden automatisch mit dem Lehrkraft-Kennwort
// geschützt, sobald neben index.html eine eingerichtete lehrkraft.js liegt.
// Ohne diese Datei (z. B. Online-Fassung) bleiben sie ungeschützt.
// Für eine einzelne Übung abschalten:  schutz: false
(function () {
  // kleine Bauhelfer, damit die Szenen lesbar bleiben
  const linie = (farbe, staerke) => ({ Linienfarbe: farbe, Linienstärke: staerke, Linienart: 'durchgezogen' });
  const K = (n, x, y, r, fuell, l = linie('schwarz', 2)) =>
    ({ name: 'kreis' + n, klasse: 'KREIS', a: { MittelpunktX: x, MittelpunktY: y, Radius: r, Füllfarbe: fuell, ...l } });
  const R = (n, x, y, b, h, fuell, l = linie('schwarz', 0), winkel = 0) =>
    ({ name: 'rechteck' + n, klasse: 'RECHTECK', a: { PositionX: x, PositionY: y, Breite: b, Höhe: h, Drehwinkel: winkel, Füllfarbe: fuell, ...l } });
  const Q = (n, x, y, s, fuell, l = linie('schwarz', 2)) =>
    ({ name: 'quadrat' + n, klasse: 'QUADRAT', a: { PositionX: x, PositionY: y, Seitenlänge: s, Drehwinkel: 0, Füllfarbe: fuell, ...l } });
  const V = (n, x, y, b, h, ecken, fuell, l = linie('schwarz', 2), winkel = 0) =>
    ({ name: 'vieleck' + n, klasse: 'VIELECK', a: { MittelpunktX: x, MittelpunktY: y, Breite: b, Höhe: h, Eckenzahl: ecken, Drehwinkel: winkel, Füllfarbe: fuell, ...l } });
  const T = (n, x, y, b, h, text, groesse, farbe, stil = 'normal') =>
    ({ name: 'textfeld' + n, klasse: 'TEXTFELD', a: { PositionX: x, PositionY: y, Breite: b, Höhe: h, Drehwinkel: 0, Text: text, Schriftart: 'Arial',
      Schriftgröße: groesse, Schriftfarbe: farbe, Schriftstil: stil, Ausrichtung: 'links', Füllfarbe: 'transparent', ...linie('schwarz', 0) } });
  const G = (n, kinder) => ({ name: 'gruppe' + n, klasse: 'GRUPPE', a: {}, kinder });
  const zeichnung = (hintergrund, objekte, einstellungen) => ({
    dok: { name: 'dokument1', klasse: 'GRAFIKDOKUMENT', a: { Hintergrundfarbe: hintergrund, Breite: 800, Höhe: 560 } },
    objekte, zaehler: {}, einstellungen
  });
  const NUR_PUNKTNOTATION = { erzeugen: false, mausAendern: false, geschuetzt: false };

  window.OBJEKTZEICHNER_UEBUNGEN = [
    {
titel: 'Mission Schneemann',
      stufe: 'Einstieg',
      beschreibung: 'Vorlage zur Stunde „Einführung Methoden“. Keine Sperren, damit Aufgabe 1 (Symbolleiste) und Aufgabe 4 (neue Kreise) funktionieren.',
      zustand: zeichnung('hellgrün', [
        K(7, 680, 90, 15, 'grau', linie('grau', 0)),
        K(1, 400, 400, 80, 'weiß', linie('grau', 2)),
        K(2, 400, 275, 60, 'weiß', linie('grau', 2)),
        K(3, 400, 175, 45, 'grün', linie('grau', 2)),
        K(4, 384, 163, 5, 'schwarz', linie('grau', 0)),
        K(5, 416, 163, 5, 'schwarz', linie('grau', 0)),
        K(6, 130, 260, 8, 'orange', linie('grau', 0)),
        R(2, 345, 125, 110, 12, 'schwarz'),
        R(3, 560, 300, 60, 65, 'schwarz', linie('schwarz', 0), 35),
        T(1, 30, 25, 340, 60, 'Frohe Ostern!', 36, 'schwarz', 'fett'),
        R(1, 0, 430, 800, 130, 'weiß')
      ], { erzeugen: true, mausAendern: true, geschuetzt: false, auftrag:
        'Ein Wintersturm hat Frosti durcheinandergewirbelt! Repariere das Bild nur mit Methodenaufrufen in der Eingabezeile:\n' +
        'Himmel dunkelblau · Schnee hinter den Schneemann · Kopf weiß · Nase ins Gesicht · Hut gerade auf den Kopf · ' +
        'Mond groß und gelb · Text „Frohe Winterzeit!“ in Weiß.' })
    },
    {
      titel: 'Stromausfall Ampel',
      stufe: 'Basis',
      beschreibung: 'Attributwerte mit setzeFüllfarbe ändern. Nur Punktnotation.',
      zustand: zeichnung('hellblau', [
        R(2, 385, 410, 30, 150, 'grau'),
        R(1, 340, 80, 120, 330, 'dunkelgrau'),
        K(1, 400, 145, 38, 'grau'),
        K(2, 400, 245, 38, 'grau'),
        K(3, 400, 345, 38, 'grau')
      ], { ...NUR_PUNKTNOTATION, auftrag:
        'Die Ampel ist ausgefallen! Schalte sie nur mit Methodenaufrufen wieder ein.\n' +
        '1. Klicke die Lampen an und lies in der Objektkarte ihre Namen ab.\n' +
        '2. Färbe die obere Lampe rot, die mittlere gelb und die untere grün.\n' +
        '3. Schalte die Ampel auf „Halt“: Nur die obere Lampe leuchtet, die beiden anderen werden wieder grau.\n' +
        'Zusatz: Färbe das Gehäuse schwarz.' })
    },
    {
titel: 'Zerfallenes Haus',
      stufe: 'Basis',
      beschreibung: 'Positionen setzen (setzePosition, setzeMittelpunkt) und Ebenen ändern. Nur Punktnotation.',
      zustand: zeichnung('hellblau', [
        K(1, 680, 445, 45, 'gelb', linie('orange', 3)),
        R(1, 0, 430, 800, 130, 'hellgrün'),
        R(3, 60, 300, 60, 100, 'braun', linie('schwarz', 2)),
        R(2, 470, 250, 300, 190, 'beige', linie('schwarz', 2)),
        Q(1, 640, 60, 50, 'hellblau'),
        V(1, 170, 110, 340, 120, 3, 'rot')
      ], { ...NUR_PUNKTNOTATION, auftrag:
        'Beim Umzug ist das Haus in seine Einzelteile zerfallen. Baue es nur mit Methodenaufrufen wieder zusammen.\n' +
        '1. Setze die Hauswand mit ihrer linken oberen Ecke auf den Punkt (250 | 240).\n' +
        '2. Setze das Dach mit seinem Mittelpunkt auf den Punkt (400 | 180).\n' +
        '3. Setze das Fenster auf (280 | 280) und die Tür auf (370 | 330). Falls die Tür hinter der Wand verschwindet, hole sie mit einer Ebenen-Methode nach vorne.\n' +
        '4. Die Sonne ist hinter der Wiese untergegangen. Setze ihren Mittelpunkt auf (690 | 90).\n' +
        'Zusatz: Färbe die Tür dunkelrot und gib dem Dach einen schwarzen Rand der Stärke 4.' })
    },
    {
titel: 'Startklar zum Mond',
      stufe: 'Erweiterung',
      beschreibung: 'Gruppe als Objekt: verschiebe und strecke für die ganze Gruppe; ein Teil passend anfügen. Nur Punktnotation.',
      zustand: zeichnung('dunkelblau', [
        K(3, 80, 60, 3, 'weiß', linie('weiß', 0)),
        K(4, 300, 120, 2, 'weiß', linie('weiß', 0)),
        K(5, 520, 40, 3, 'weiß', linie('weiß', 0)),
        K(6, 760, 300, 2, 'weiß', linie('weiß', 0)),
        K(2, 680, 110, 55, 'hellgrau', linie('grau', 2)),
        V(3, 70, 500, 40, 40, 3, 'orange', linie('rot', 2), 180),
        G(1, [
          R(2, 96, 320, 24, 40, 'rot', linie('schwarz', 2)),
          R(3, 180, 320, 24, 40, 'rot', linie('schwarz', 2)),
          R(1, 120, 240, 60, 120, 'weiß', linie('schwarz', 2)),
          V(1, 150, 215, 60, 50, 3, 'rot', linie('schwarz', 2)),
          K(1, 150, 285, 14, 'hellblau', linie('schwarz', 2))
        ])
      ], { ...NUR_PUNKTNOTATION, auftrag:
        'Die Rakete soll zum Mond fliegen.\n' +
        '1. Die Rakete ist eine Gruppe. Bestimme im Objektbaum ihren Namen und die Objekte, die sie enthält.\n' +
        '2. Verschiebe die ganze Rakete mit einem einzigen Methodenaufruf um 300 nach rechts.\n' +
        '3. Vergrößere die Rakete mit der Methode strecke auf das 1,5-Fache.\n' +
        '4. Die Flamme liegt noch unten links. Setze sie mit setzeMittelpunkt genau unter die Rakete.\n' +
        '5. Begründe, warum du die ganze Rakete nicht mit einem einzigen Aufruf von setzeFüllfarbe einfärben kannst.' })
    
    }
  ];
})();
