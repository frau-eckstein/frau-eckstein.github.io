/* Objekt-Zeichner – Vektorgrafik mit Punktnotation (NT 6, Bayern)
   Jede Änderung über die Oberfläche wird als Methodenaufruf formuliert
   und durch denselben Interpreter ausgeführt wie die Eingabezeile.
   So stimmen Anzeige und Wirkung immer überein. */
'use strict';
(function () {

/* ══ Wertebereiche ═══════════════════════════════════════════════ */
// Farbnamen (deutsch) → CSS-Farbnamen
const FARBEN = {
  'schwarz': 'black', 'dunkelgrau': 'dimgray', 'grau': 'gray', 'hellgrau': 'lightgray', 'weiß': 'white',
  'dunkelrot': 'darkred', 'rot': 'red', 'rosa': 'pink', 'pink': 'hotpink', 'orange': 'orange',
  'gelb': 'yellow', 'gold': 'gold', 'beige': 'beige', 'braun': 'saddlebrown',
  'hellgrün': 'lightgreen', 'grün': 'green', 'dunkelgrün': 'darkgreen', 'türkis': 'turquoise',
  'hellblau': 'lightskyblue', 'blau': 'blue', 'dunkelblau': 'navy', 'violett': 'violet', 'lila': 'purple'
};
const FARBLISTE = Object.keys(FARBEN);
const LINIENARTEN = ['durchgezogen', 'gestrichelt', 'gepunktet'];
const SCHRIFTARTEN = { 'Arial': 'Arial, Helvetica, sans-serif', 'Verdana': 'Verdana, Geneva, sans-serif',
  'Times': '"Times New Roman", Times, serif', 'Courier': '"Courier New", Courier, monospace' };
const SCHRIFTSTILE = ['normal', 'fett', 'kursiv', 'fettkursiv'];
const AUSRICHTUNGEN = ['links', 'zentriert', 'rechts'];
const WAHRHEITSWERTE = ['wahr', 'falsch'];

const TYPEN = {
  farbe:       { liste: FARBLISTE, name: 'Farbe' },
  fuellfarbe:  { liste: [...FARBLISTE, 'transparent'], name: 'Farbe' },
  linienart:   { liste: LINIENARTEN, name: 'Linienart' },
  schriftart:  { liste: Object.keys(SCHRIFTARTEN), name: 'Schriftart' },
  schriftstil: { liste: SCHRIFTSTILE, name: 'Schriftstil' },
  ausrichtung: { liste: AUSRICHTUNGEN, name: 'Ausrichtung' },
  wahrheitswert: { liste: WAHRHEITSWERTE, name: 'Wahrheitswert' },
  zahl: {}, text: {}
};

/* ══ Methoden ════════════════════════════════════════════════════ */
const P = (n, t, extra) => Object.assign({ n, t }, extra || {});
const KOORD = { min: -1000, max: 3000 };
const GROESSE = { min: 1, max: 3000 };

function setzer(attrs) { return (o, w) => attrs.forEach((a, i) => { o.a[a] = w[i]; }); }

const METHODEN = {
  setzePosition:      { p: [P('x', 'zahl', KOORD), P('y', 'zahl', KOORD)], attrs: ['PositionX', 'PositionY'], doku: 'setzt die linke obere Ecke auf den Punkt (x | y)' },
  setzeMittelpunkt:   { p: [P('x', 'zahl', KOORD), P('y', 'zahl', KOORD)], attrs: ['MittelpunktX', 'MittelpunktY'], doku: 'setzt den Mittelpunkt auf (x | y)' },
  setzeAnfangspunkt:  { p: [P('x', 'zahl', KOORD), P('y', 'zahl', KOORD)], attrs: ['AnfangX', 'AnfangY'], doku: 'setzt den Anfangspunkt der Linie auf (x | y)' },
  setzeEndpunkt:      { p: [P('x', 'zahl', KOORD), P('y', 'zahl', KOORD)], attrs: ['EndeX', 'EndeY'], doku: 'setzt den Endpunkt der Linie auf (x | y)' },
  setzeBreite:        { p: [P('Breite', 'zahl', GROESSE)], attrs: ['Breite'], doku: 'ändert die Breite' },
  setzeHöhe:          { p: [P('Höhe', 'zahl', GROESSE)], attrs: ['Höhe'], doku: 'ändert die Höhe' },
  setzeSeitenlänge:   { p: [P('Seitenlänge', 'zahl', GROESSE)], attrs: ['Seitenlänge'], doku: 'ändert die Seitenlänge' },
  setzeRadius:        { p: [P('Radius', 'zahl', GROESSE)], attrs: ['Radius'], doku: 'ändert den Radius' },
  setzeRadiusX:       { p: [P('Radius', 'zahl', GROESSE)], attrs: ['RadiusX'], doku: 'ändert den waagrechten Radius' },
  setzeRadiusY:       { p: [P('Radius', 'zahl', GROESSE)], attrs: ['RadiusY'], doku: 'ändert den senkrechten Radius' },
  setzeFüllfarbe:     { p: [P('Farbe', 'fuellfarbe')], attrs: ['Füllfarbe'], doku: 'ändert die Füllfarbe (auch transparent)' },
  setzeLinienfarbe:   { p: [P('Farbe', 'farbe')], attrs: ['Linienfarbe'], doku: 'ändert die Farbe der Linie bzw. des Rands' },
  setzeLinienstärke:  { p: [P('Stärke', 'zahl', { min: 0, max: 20 })], attrs: ['Linienstärke'], doku: 'ändert die Linienstärke (0 bis 20, 0 = keine Linie)' },
  setzeLinienart:     { p: [P('Linienart', 'linienart')], attrs: ['Linienart'], doku: 'durchgezogen, gestrichelt oder gepunktet' },
  setzeDrehwinkel:    { p: [P('Winkel', 'zahl', { min: -360, max: 360 })], attrs: ['Drehwinkel'], doku: 'dreht auf den angegebenen Winkel (im Uhrzeigersinn)',
                        f: (o, [w]) => { o.a.Drehwinkel = normWinkel(w); } },
  setzeText:          { p: [P('Text', 'text')], attrs: ['Text'], doku: 'ändert den Text, z. B. setzeText("Hallo")' },
  setzeSchriftart:    { p: [P('Schriftart', 'schriftart')], attrs: ['Schriftart'], doku: 'Arial, Verdana, Times oder Courier' },
  setzeSchriftgröße:  { p: [P('Größe', 'zahl', { min: 6, max: 120 })], attrs: ['Schriftgröße'], doku: 'ändert die Schriftgröße (6 bis 120)' },
  setzeSchriftfarbe:  { p: [P('Farbe', 'farbe')], attrs: ['Schriftfarbe'], doku: 'ändert die Farbe der Schrift' },
  setzeSchriftstil:   { p: [P('Schriftstil', 'schriftstil')], attrs: ['Schriftstil'], doku: 'normal, fett, kursiv oder fettkursiv' },
  setzeAusrichtung:   { p: [P('Ausrichtung', 'ausrichtung')], attrs: ['Ausrichtung'], doku: 'links, zentriert oder rechts' },
  setzeEckenzahl:     { p: [P('Eckenzahl', 'zahl', { min: 3, max: 20 })], attrs: ['Eckenzahl'], doku: 'legt die Anzahl der Ecken fest (3 bis 20)' },
  setzeGeschlossen:   { p: [P('Geschlossen', 'wahrheitswert')], attrs: ['Geschlossen'], doku: 'wahr: letzter und erster Punkt werden verbunden; falsch: offen' },
  setzePunkt:         { p: [P('Nummer', 'zahl', { min: 1, max: 999 }), P('x', 'zahl', KOORD), P('y', 'zahl', KOORD)], doku: 'verschiebt den Punkt mit der angegebenen Nummer nach (x | y)',
                        pruefe: (o, [n]) => n > o.a.Punkte.length ? `${o.name} hat nur ${o.a.Punkte.length} Punkte. Die Nummer muss zwischen 1 und ${o.a.Punkte.length} liegen.` : null,
                        f: (o, [n, x, y]) => { o.a.Punkte[n - 1] = [x, y]; } },
  setzeHintergrundfarbe: { p: [P('Farbe', 'farbe')], attrs: ['Hintergrundfarbe'], doku: 'ändert die Hintergrundfarbe des Dokuments' },
  drehe:              { p: [P('Winkel', 'zahl', { min: -360, max: 360 })], doku: 'dreht um den angegebenen Winkel weiter',
                        f: (o, [w]) => { o.a.Drehwinkel = normWinkel((o.a.Drehwinkel || 0) + w); } },
  verschiebe:         { p: [P('x', 'zahl', { min: -3000, max: 3000 }), P('y', 'zahl', { min: -3000, max: 3000 })], doku: 'verschiebt um x nach rechts und um y nach unten (negativ: links bzw. oben)',
                        f: (o, [dx, dy]) => verschiebeIntern(o, dx, dy) },
  strecke:            { p: [P('Faktor', 'zahl', { min: 0.1, max: 10, dez: true })], doku: 'vergrößert (Faktor > 1) oder verkleinert (Faktor < 1), z. B. strecke(1.5)',
                        f: (o, [k]) => { const a = anker(o); streckeUm(o, k, a.x, a.y); rundeObjekt(o); } },
  bringeNachVorne:      { p: [], doku: 'eine Ebene nach vorne', f: o => ebene(o, +1) },
  bringeNachHinten:     { p: [], doku: 'eine Ebene nach hinten', f: o => ebene(o, -1) },
  bringeGanzNachVorne:  { p: [], doku: 'ganz nach vorne (vor alle anderen Objekte)', f: o => ebene(o, +Infinity) },
  bringeGanzNachHinten: { p: [], doku: 'ganz nach hinten (hinter alle anderen Objekte)', f: o => ebene(o, -Infinity) }
};
for (const [name, m] of Object.entries(METHODEN)) { m.name = name; if (!m.f) m.f = setzer(m.attrs); }

const FARB = ['setzeFüllfarbe', 'setzeLinienfarbe', 'setzeLinienstärke', 'setzeLinienart'];
const LAGE = ['setzeDrehwinkel', 'drehe', 'verschiebe', 'strecke'];
const EBENE = ['bringeNachVorne', 'bringeNachHinten', 'bringeGanzNachVorne', 'bringeGanzNachHinten'];
const LINIE_ATTR = ['Füllfarbe', 'Linienfarbe', 'Linienstärke', 'Linienart'];

const KLASSEN = {
  GRAFIKDOKUMENT: { attribute: ['Hintergrundfarbe', 'Breite', 'Höhe'], methoden: ['setzeHintergrundfarbe'] },
  RECHTECK: { attribute: ['PositionX', 'PositionY', 'Breite', 'Höhe', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzePosition', 'setzeBreite', 'setzeHöhe', ...FARB, ...LAGE, ...EBENE] },
  QUADRAT:  { attribute: ['PositionX', 'PositionY', 'Seitenlänge', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzePosition', 'setzeSeitenlänge', ...FARB, ...LAGE, ...EBENE] },
  ELLIPSE:  { attribute: ['MittelpunktX', 'MittelpunktY', 'RadiusX', 'RadiusY', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzeMittelpunkt', 'setzeRadiusX', 'setzeRadiusY', ...FARB, ...LAGE, ...EBENE] },
  KREIS:    { attribute: ['MittelpunktX', 'MittelpunktY', 'Radius', ...LINIE_ATTR],
              methoden: ['setzeMittelpunkt', 'setzeRadius', ...FARB, 'verschiebe', 'strecke', ...EBENE] },
  LINIE:    { attribute: ['AnfangX', 'AnfangY', 'EndeX', 'EndeY', 'Linienfarbe', 'Linienstärke', 'Linienart'],
              methoden: ['setzeAnfangspunkt', 'setzeEndpunkt', 'setzeLinienfarbe', 'setzeLinienstärke', 'setzeLinienart', 'verschiebe', 'strecke', ...EBENE] },
  TEXTFELD: { attribute: ['PositionX', 'PositionY', 'Breite', 'Höhe', 'Drehwinkel', 'Text', 'Schriftart', 'Schriftgröße', 'Schriftfarbe', 'Schriftstil', 'Ausrichtung', ...LINIE_ATTR],
              methoden: ['setzePosition', 'setzeBreite', 'setzeHöhe', 'setzeText', 'setzeSchriftart', 'setzeSchriftgröße', 'setzeSchriftfarbe', 'setzeSchriftstil', 'setzeAusrichtung', ...FARB, ...LAGE, ...EBENE] },
  LINIENZUG: { attribute: ['Punktanzahl', 'Geschlossen', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzePunkt', 'setzeGeschlossen', ...FARB, ...LAGE, ...EBENE] },
  KURVENZUG: { attribute: ['Punktanzahl', 'Geschlossen', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzePunkt', 'setzeGeschlossen', ...FARB, ...LAGE, ...EBENE] },
  VIELECK:  { attribute: ['MittelpunktX', 'MittelpunktY', 'Breite', 'Höhe', 'Eckenzahl', 'Drehwinkel', ...LINIE_ATTR],
              methoden: ['setzeMittelpunkt', 'setzeBreite', 'setzeHöhe', 'setzeEckenzahl', ...FARB, ...LAGE, ...EBENE] },
  GRUPPE:   { attribute: [], methoden: ['verschiebe', 'strecke', ...EBENE] }
};
const ZEICHENKLASSEN = ['RECHTECK', 'QUADRAT', 'ELLIPSE', 'KREIS', 'LINIE', 'LINIENZUG', 'KURVENZUG', 'VIELECK', 'TEXTFELD'];
const ZUEGE = ['LINIENZUG', 'KURVENZUG'];
const istZug = o => ZUEGE.includes(o.klasse);
const hatMethode = (klasse, m) => KLASSEN[klasse].methoden.includes(m);
// Setze-Methoden in sinnvoller Reihenfolge (für Anfangswerte und Änderungen per Maus)
const setzerVon = klasse => KLASSEN[klasse].methoden.filter(m => METHODEN[m].attrs);

/* ══ Zustand ═════════════════════════════════════════════════════ */
const SPEICHER = 'objektzeichner_v1';
let zustand = neuerZustand();
let auswahl = [];             // Namen der ausgewählten Objekte
let werkzeug = 'auswahl';
let raster = false;
const undoStapel = [];
const verlauf = []; let verlaufPos = 0;

function neuerZustand() {
  const z = { dok: { name: 'dokument1', klasse: 'GRAFIKDOKUMENT', a: { Hintergrundfarbe: 'weiß', Breite: 800, Höhe: 560 } }, objekte: [], zaehler: {} };
  ZEICHENKLASSEN.concat('GRUPPE').forEach(k => { z.zaehler[k] = 0; });
  z.einstellungen = standardEinstellungen();
  return z;
}
// Einstellungen der Lehrkraft – werden mit der Zeichnung (auch in der json-Datei) gespeichert
function standardEinstellungen() { return { erzeugen: true, mausAendern: true, auftrag: '', geschuetzt: false }; }
const erlaubt = art => zustand.einstellungen[art] !== false;

// Ältere oder fremde Zeichnungen: fehlende Zähler ergänzen und kaputte Namen (z. B. „vieleckNaN“) reparieren
function zustandPruefen(z) {
  z.zaehler = z.zaehler || {};
  z.einstellungen = Object.assign(standardEinstellungen(), z.einstellungen || {});
  const alle = alleObjekte(z.objekte);
  for (const k of ZEICHENKLASSEN.concat('GRUPPE')) {
    const prefix = k.toLowerCase();
    const nummern = alle.filter(o => o.klasse === k).map(o => parseInt(o.name.slice(prefix.length), 10)).filter(n => Number.isFinite(n));
    const hoechste = nummern.length ? Math.max(...nummern) : 0;
    if (!Number.isFinite(z.zaehler[k]) || z.zaehler[k] < hoechste) z.zaehler[k] = hoechste;
    alle.filter(o => o.klasse === k && !/^\d+$/.test(o.name.slice(prefix.length))).forEach(o => { o.name = prefix + (++z.zaehler[k]); });
  }
  return z;
}
function alleObjekte(liste = zustand.objekte, erg = []) {
  for (const o of liste) { erg.push(o); if (o.kinder) alleObjekte(o.kinder, erg); }
  return erg;
}
function finde(name) {
  if (name === zustand.dok.name) return zustand.dok;
  return alleObjekte().find(o => o.name === name) || null;
}
function elternListe(o, liste = zustand.objekte) {
  if (liste.includes(o)) return liste;
  for (const k of liste) if (k.kinder) { const r = elternListe(o, k.kinder); if (r) return r; }
  return null;
}
function oberstes(o) { return zustand.objekte.find(t => t === o || (t.kinder && alleObjekte(t.kinder).includes(o))) || o; }

/* ══ Geometrie ═══════════════════════════════════════════════════ */
function normWinkel(w) { w = Math.round(w) % 360; return w < 0 ? w + 360 : w; }
function rund(n) { return Math.round(n); }
function rundeObjekt(o) {
  if (o.kinder) { o.kinder.forEach(rundeObjekt); return; }
  for (const k of ['PositionX', 'PositionY', 'MittelpunktX', 'MittelpunktY', 'AnfangX', 'AnfangY', 'EndeX', 'EndeY']) if (k in o.a) o.a[k] = rund(o.a[k]);
  for (const k of ['Breite', 'Höhe', 'Seitenlänge', 'Radius', 'RadiusX', 'RadiusY']) if (k in o.a) o.a[k] = Math.max(1, rund(o.a[k]));
  if (o.a.Punkte) o.a.Punkte = o.a.Punkte.map(([x, y]) => [rund(x), rund(y)]);
  if ('Schriftgröße' in o.a) o.a.Schriftgröße = Math.min(120, Math.max(6, rund(o.a.Schriftgröße)));
}
// lokaler (ungedrehter) Rahmen
function rahmen(o) {
  const a = o.a;
  switch (o.klasse) {
    case 'RECHTECK': case 'TEXTFELD': return { x: a.PositionX, y: a.PositionY, w: a.Breite, h: a.Höhe };
    case 'QUADRAT': return { x: a.PositionX, y: a.PositionY, w: a.Seitenlänge, h: a.Seitenlänge };
    case 'ELLIPSE': return { x: a.MittelpunktX - a.RadiusX, y: a.MittelpunktY - a.RadiusY, w: 2 * a.RadiusX, h: 2 * a.RadiusY };
    case 'KREIS': return { x: a.MittelpunktX - a.Radius, y: a.MittelpunktY - a.Radius, w: 2 * a.Radius, h: 2 * a.Radius };
    case 'LINIE': { const x = Math.min(a.AnfangX, a.EndeX), y = Math.min(a.AnfangY, a.EndeY);
      return { x, y, w: Math.abs(a.EndeX - a.AnfangX), h: Math.abs(a.EndeY - a.AnfangY) }; }
    case 'VIELECK': return { x: a.MittelpunktX - a.Breite / 2, y: a.MittelpunktY - a.Höhe / 2, w: a.Breite, h: a.Höhe };
    case 'LINIENZUG': case 'KURVENZUG': {
      const xs = a.Punkte.map(p => p[0]), ys = a.Punkte.map(p => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    }
    case 'GRUPPE': return huelle(o.kinder);
  }
}
function drehung(o) { return o.a && o.a.Drehwinkel ? o.a.Drehwinkel : 0; }
function dreheP(p, w, c) {
  const r = w * Math.PI / 180, s = Math.sin(r), k = Math.cos(r);
  const dx = p.x - c.x, dy = p.y - c.y;
  return { x: c.x + dx * k - dy * s, y: c.y + dx * s + dy * k };
}
// achsenparalleler Rahmen inkl. Drehung
function huelleObjekt(o) {
  const r = rahmen(o), w = drehung(o);
  if (!w) return r;
  const c = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  const ps = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]].map(([x, y]) => dreheP({ x, y }, w, c));
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
function huelle(liste) {
  if (!liste.length) return { x: 0, y: 0, w: 0, h: 0 };
  const rs = liste.map(huelleObjekt);
  const x1 = Math.min(...rs.map(r => r.x)), y1 = Math.min(...rs.map(r => r.y));
  const x2 = Math.max(...rs.map(r => r.x + r.w)), y2 = Math.max(...rs.map(r => r.y + r.h));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
function verschiebeIntern(o, dx, dy) {
  const a = o.a;
  switch (o.klasse) {
    case 'RECHTECK': case 'QUADRAT': case 'TEXTFELD': a.PositionX += dx; a.PositionY += dy; break;
    case 'ELLIPSE': case 'KREIS': case 'VIELECK': a.MittelpunktX += dx; a.MittelpunktY += dy; break;
    case 'LINIENZUG': case 'KURVENZUG': a.Punkte = a.Punkte.map(([x, y]) => [x + dx, y + dy]); break;
    case 'LINIE': a.AnfangX += dx; a.AnfangY += dy; a.EndeX += dx; a.EndeY += dy; break;
    case 'GRUPPE': o.kinder.forEach(k => verschiebeIntern(k, dx, dy)); break;
  }
}
function anker(o) {
  const a = o.a;
  switch (o.klasse) {
    case 'ELLIPSE': case 'KREIS': case 'VIELECK': return { x: a.MittelpunktX, y: a.MittelpunktY };
    case 'LINIENZUG': case 'KURVENZUG': { const r = rahmen(o); return { x: r.x, y: r.y }; }
    case 'LINIE': return { x: a.AnfangX, y: a.AnfangY };
    case 'GRUPPE': { const r = rahmen(o); return { x: r.x, y: r.y }; }
    default: return { x: a.PositionX, y: a.PositionY };
  }
}
function streckeUm(o, k, ax, ay) {
  const a = o.a, s = (v, z) => z + (v - z) * k;
  switch (o.klasse) {
    case 'RECHTECK': case 'TEXTFELD':
      a.PositionX = s(a.PositionX, ax); a.PositionY = s(a.PositionY, ay); a.Breite *= k; a.Höhe *= k;
      if (o.klasse === 'TEXTFELD') a.Schriftgröße *= k; break;
    case 'QUADRAT': a.PositionX = s(a.PositionX, ax); a.PositionY = s(a.PositionY, ay); a.Seitenlänge *= k; break;
    case 'ELLIPSE': a.MittelpunktX = s(a.MittelpunktX, ax); a.MittelpunktY = s(a.MittelpunktY, ay); a.RadiusX *= k; a.RadiusY *= k; break;
    case 'KREIS': a.MittelpunktX = s(a.MittelpunktX, ax); a.MittelpunktY = s(a.MittelpunktY, ay); a.Radius *= k; break;
    case 'VIELECK': a.MittelpunktX = s(a.MittelpunktX, ax); a.MittelpunktY = s(a.MittelpunktY, ay); a.Breite *= k; a.Höhe *= k; break;
    case 'LINIENZUG': case 'KURVENZUG': a.Punkte = a.Punkte.map(([x, y]) => [s(x, ax), s(y, ay)]); break;
    case 'LINIE': a.AnfangX = s(a.AnfangX, ax); a.AnfangY = s(a.AnfangY, ay); a.EndeX = s(a.EndeX, ax); a.EndeY = s(a.EndeY, ay); break;
    case 'GRUPPE': o.kinder.forEach(c => streckeUm(c, k, ax, ay)); break;
  }
}
function ebene(o, schritt) {
  const liste = elternListe(o); const i = liste.indexOf(o);
  let j = schritt === Infinity ? liste.length - 1 : schritt === -Infinity ? 0 : i + schritt;
  j = Math.max(0, Math.min(liste.length - 1, j));
  liste.splice(i, 1); liste.splice(j, 0, o);
}

/* ══ Interpreter ═════════════════════════════════════════════════ */
const ID = '[\\p{L}_][\\p{L}\\p{N}_]*';
const RE_AUFRUF = new RegExp(`^(${ID})\\s*\\.\\s*(${ID})\\s*(\\((.*)\\))?\\s*$`, 'us');
const RE_ZUWEISUNG = new RegExp(`^(${ID})\\s*\\.\\s*(${ID})\\s*:?=(?!=)`, 'u');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const code = s => `<code>${esc(s)}</code>`;
function signatur(m) { return `${m.name}(${METHODEN[m.name].p.map(p => p.n).join(', ')})`; }
function zahlText(n) { return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100); }

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function aehnlich(wort, kandidaten) {
  const w = wort.toLowerCase();
  let best = null, bd = 99;
  for (const k of kandidaten) { const d = levenshtein(w, k.toLowerCase()); if (d < bd) { bd = d; best = k; } }
  return bd <= Math.max(2, Math.floor(wort.length / 4)) ? best : null;
}
function umlaute(s) { return s.replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/ss/g, 'ß'); }

function teileArgumente(s) {
  const teile = []; let akt = '', inText = false, zu = '';
  for (const ch of s) {
    if (inText) { akt += ch; if (ch === zu || (zu === '"' && ch === '“')) inText = false; continue; }
    if (ch === '"' || ch === '„' || ch === '“' || ch === "'") { inText = true; zu = ch === '„' ? '“' : ch === '“' ? '”' : ch; if (ch === '„') zu = '“'; akt += ch; continue; }
    if (ch === ',') { teile.push(akt.trim()); akt = ''; continue; }
    akt += ch;
  }
  if (inText) return { fehler: 'Ein Text muss in Anführungszeichen stehen – das schließende Anführungszeichen fehlt.' };
  if (akt.trim() !== '' || teile.length) teile.push(akt.trim());
  return { teile };
}

function wandle(roh, p, m, nr) {
  const name = `${m.name}`;
  if (p.t === 'zahl') {
    if (!/^[-+]?\d+(\.\d+)?$/.test(roh)) {
      if (roh === '') return { fehler: `Für <b>${esc(p.n)}</b> fehlt ein Wert.` };
      return { fehler: `Für <b>${esc(p.n)}</b> muss eine Zahl stehen – ${code(roh)} ist keine Zahl.` };
    }
    let v = parseFloat(roh);
    if (!p.dez) v = Math.round(v);
    if (v < p.min || v > p.max) return { fehler: `Der Wert ${code(roh)} für <b>${esc(p.n)}</b> ist nicht erlaubt. Erlaubt sind Werte von ${zahlText(p.min)} bis ${zahlText(p.max)}.` };
    return { wert: v, anzeige: zahlText(v) };
  }
  if (p.t === 'text') {
    const t = roh.match(/^["„“'](.*)["“”']$/s);
    if (!t) return { fehler: `Ein Text muss in Anführungszeichen stehen, z. B. ${code(name + '("Hallo")')}.` };
    if (t[1].includes('"')) return { fehler: 'Im Text darf kein weiteres Anführungszeichen vorkommen.' };
    return { wert: t[1], anzeige: `"${t[1]}"` };
  }
  const typ = TYPEN[p.t];
  const sauber = roh.replace(/^["„“']|["“”']$/g, '');
  const kl = sauber.toLowerCase();
  let treffer = typ.liste.find(w => w.toLowerCase() === kl) || typ.liste.find(w => w.toLowerCase() === umlaute(kl));
  if (treffer) return { wert: treffer, anzeige: treffer };
  if (roh === '') return { fehler: `Für <b>${esc(p.n)}</b> fehlt ein Wert.` };
  if (/^#|^rgb/i.test(roh) || /^\d/.test(roh)) return { fehler: `Farben gibst du mit ihrem Namen an, z. B. ${code('rot')} oder ${code('hellblau')}.` };
  const v = aehnlich(sauber, typ.liste);
  return { fehler: `${code(roh)} ist kein erlaubter Wert für <b>${esc(p.n)}</b>.${v ? ` Meintest du ${code(v)}?` : ''} Erlaubt sind: ${typ.liste.join(', ')}.` };
}

function analysiere(text) {
  text = text.trim().replace(/;\s*$/, '');
  if (!text) return { fehler: 'Gib einen Methodenaufruf ein, z. B. ' + code('kreis1.setzeFüllfarbe(rot)') + '.' };
  const zw = text.match(RE_ZUWEISUNG);
  if (zw) {
    const attr = zw[2]; const meth = 'setze' + attr.charAt(0).toUpperCase() + attr.slice(1);
    return { fehler: `Attributwerte änderst du nicht mit „=“, sondern mit einer <b>Methode</b>, z. B. ${code(zw[1] + '.' + meth + '(…)')}.` };
  }
  const t = text.match(RE_AUFRUF);
  if (!t) {
    if (!text.includes('.')) return { fehler: `Zwischen Objektname und Methode steht ein <b>Punkt</b>: ${code('objektname.methode(Wert)')}, z. B. ${code('kreis1.setzeRadius(50)')}.` };
    return { fehler: `So ist ein Methodenaufruf aufgebaut: ${code('objektname.methode(Wert)')}, z. B. ${code('rechteck1.setzeFüllfarbe(rot)')}. Prüfe Punkt, Klammern und Leerzeichen.` };
  }
  const [, oname, mname, klammer, argText] = t;
  // Objekt
  let obj = finde(oname);
  if (!obj) {
    if (KLASSEN[oname.toUpperCase()]) return { fehler: `${code(oname)} ist der Name einer <b>Klasse</b>. Methoden rufst du für ein <b>Objekt</b> auf, z. B. ${code(oname.toLowerCase() + '1.' + mname + '(…)')}.` };
    const namen = [zustand.dok.name, ...alleObjekte().map(o => o.name)];
    const gross = namen.find(n => n.toLowerCase() === oname.toLowerCase());
    if (gross) return { fehler: `Achte auf Groß- und Kleinschreibung: Das Objekt heißt ${code(gross)}.` };
    const v = aehnlich(oname, namen);
    return { fehler: `Es gibt kein Objekt mit dem Namen ${code(oname)}.${v ? ` Meintest du ${code(v)}?` : ''} Vorhanden: ${namen.join(', ')}.` };
  }
  // Methode
  const k = obj.klasse, liste = KLASSEN[k].methoden;
  if (!liste.includes(mname)) {
    const gr = liste.find(n => n.toLowerCase() === mname.toLowerCase());
    if (gr) return { fehler: `Achte auf Groß- und Kleinschreibung: Die Methode heißt ${code(gr)}.` };
    const alt = mname.match(/^(.+)Setzen$/);
    if (alt) { const neu = 'setze' + alt[1].charAt(0).toUpperCase() + alt[1].slice(1); if (liste.includes(neu)) return { fehler: `Hier heißen die Methoden anders: ${code(neu)} statt ${code(mname)}.` }; }
    let zusatz = '';
    if (KLASSEN[k].attribute.includes(mname)) zusatz = ` ${code(mname)} ist ein <b>Attribut</b>. Seinen Wert änderst du mit ${code('setze' + mname + '(…)')}.`;
    else if (METHODEN[mname] && METHODEN[mname].attrs) zusatz = ` Objekte der Klasse ${k} haben kein Attribut ${code(METHODEN[mname].attrs[0].replace(/X$/, ''))}.`;
    else if (METHODEN[mname]) zusatz = ` Diese Methode gibt es nur bei anderen Klassen.`;
    else { const v = aehnlich(mname, liste); if (v) zusatz = ` Meintest du ${code(v)}?`; }
    return { fehler: `Die Klasse <b>${k}</b> hat keine Methode ${code(mname)}.${zusatz} Schau in der Klassenkarte nach.` };
  }
  const m = METHODEN[mname];
  if (!klammer) return { fehler: `Nach dem Methodennamen stehen runde Klammern – auch wenn kein Wert übergeben wird: ${code(oname + '.' + signatur(m))}.` };
  const ta = teileArgumente(argText);
  if (ta.fehler) return { fehler: ta.fehler };
  const roh = ta.teile;
  if (roh.length !== m.p.length) {
    let f = `Die Methode ${code(signatur(m))} braucht ${m.p.length === 0 ? 'keinen Wert' : m.p.length === 1 ? 'genau einen Wert' : m.p.length + ' Werte'}. Du hast ${roh.length === 0 ? 'keinen' : roh.length} angegeben.`;
    if (roh.length === m.p.length + 1 && roh.every(r => /^\d+$/.test(r))) f += ` Kommazahlen schreibst du mit Punkt, z. B. ${code('1.5')}.`;
    return { fehler: f };
  }
  const werte = [], anzeige = [];
  for (let i = 0; i < roh.length; i++) {
    const r = wandle(roh[i], m.p[i], m, i);
    if (r.fehler) return { fehler: r.fehler };
    werte.push(r.wert); anzeige.push({ text: r.anzeige });
  }
  if (m.pruefe) { const f = m.pruefe(obj, werte); if (f) return { fehler: f }; }
  return { obj, m, werte, anzeige, text: `${obj.name}.${m.name}(${anzeige.map(a => a.text).join(', ')})` };
}

function merkeUndo() {
  undoStapel.push(JSON.stringify(zustand));
  if (undoStapel.length > 150) undoStapel.shift();
}
function rueckgaengig() {
  if (!undoStapel.length) return;
  const einst = zustand.einstellungen; // Rückgängig darf die Einstellungen nicht zurücksetzen
  zustand = JSON.parse(undoStapel.pop()); zustand.einstellungen = einst;
  auswahl = auswahl.filter(n => finde(n));
  logHinweis('Letzte Änderung rückgängig gemacht.');
  nachAenderung();
}

// führt einen Aufruf aus; quelle: 'leiste' | 'eingabe'
function fuehreAus(text, quelle, ohneUndo) {
  const r = analysiere(text);
  if (r.fehler) { logFehler(text, r.fehler); return false; }
  if (!ohneUndo) merkeUndo();
  r.m.f(r.obj, r.werte);
  logAufruf(r.obj.name, r.m.name, r.anzeige, quelle);
  return true;
}
function fuehreListeAus(texte, quelle) {
  if (!texte.length) return;
  merkeUndo();
  texte.forEach(t => fuehreAus(t, quelle, true));
  nachAenderung();
}

/* ══ Protokoll ═══════════════════════════════════════════════════ */
const elProt = document.getElementById('rProtokoll');
function aufrufHTML(obj, meth, anzeige) {
  return `<span class="pn-obj">${esc(obj)}</span>.<span class="pn-meth">${esc(meth)}</span>(${anzeige.map(a => `<span class="pn-wert">${esc(a.text)}</span>`).join(', ')})`;
}
function quelleHTML(q) { return q === 'eingabe' ? '<span class="p-quelle p-quelle--eingabe">Eingabe</span>' : '<span class="p-quelle">Maus</span>'; }
function anhaengen(el) { elProt.appendChild(el); const box = document.getElementById('reiterInhalt'); if (!document.getElementById('rProtokoll').hidden) box.scrollTop = box.scrollHeight; }
function zeile(html, text) {
  const d = document.createElement('div'); d.className = 'p-zeile'; d.innerHTML = html;
  if (text) { d.dataset.text = text; d.title = 'Antippen: in die Eingabezeile übernehmen'; }
  return d;
}
function logAufruf(obj, meth, anzeige, quelle) {
  anhaengen(zeile(quelleHTML(quelle) + '<span>' + aufrufHTML(obj, meth, anzeige) + '</span>', `${obj}.${meth}(${anzeige.map(a => a.text).join(', ')})`));
}
function logNeu(o) {
  const b = document.createElement('div'); b.className = 'p-block';
  b.appendChild(zeile(`${quelleHTML('leiste')}<span class="p-neu">${esc(o.name)} : <span class="pn-klasse">${o.klasse}</span></span>`));
  if (o.klasse === 'GRUPPE') {
    b.appendChild(zeile(`<span class="p-hinweis">enthält ${o.kinder.map(k => esc(k.name)).join(', ')}</span>`));
  } else {
    anfangsAufrufe(o).forEach(([m, anz]) => b.appendChild(zeile('<span class="p-quelle" aria-hidden="true">&nbsp;</span><span>' + aufrufHTML(o.name, m, anz) + '</span>', `${o.name}.${m}(${anz.map(a => a.text).join(', ')})`)));
  }
  anhaengen(b);
}
function logHinweis(t) { const d = document.createElement('div'); d.className = 'p-hinweis'; d.textContent = t; anhaengen(d); }
function logFehler(text, html) {
  const d = document.createElement('div'); d.className = 'p-fehler'; d.setAttribute('role', 'alert');
  d.innerHTML = `<span class="icon icon--warnung" aria-hidden="true"></span> <code>${esc(text)}</code><br>${html}`;
  anhaengen(d);
}
function werteAnzeige(o, m) {
  return METHODEN[m].attrs.map(a => {
    const v = o.a[a]; const typ = METHODEN[m].p[METHODEN[m].attrs.indexOf(a)].t;
    return { text: typ === 'text' ? `"${v}"` : typeof v === 'number' ? zahlText(v) : v };
  });
}
function anfangsAufrufe(o) {
  const punkte = istZug(o) ? o.a.Punkte.map((p, i) => ['setzePunkt', [{ text: String(i + 1) }, { text: zahlText(p[0]) }, { text: zahlText(p[1]) }]]) : [];
  return punkte.concat(setzerVon(o.klasse).filter(m => !(m === 'setzeDrehwinkel' && !o.a.Drehwinkel)).map(m => [m, werteAnzeige(o, m)]));
}
function aufrufText(o, m) { return `${o.name}.${m}(${werteAnzeige(o, m).map(a => a.text).join(', ')})`; }

/* ══ Darstellung ═════════════════════════════════════════════════ */
const svg = document.getElementById('zeichenflaeche');
const ebObj = document.getElementById('ebeneObjekte');
const ebAusw = document.getElementById('ebeneAuswahl');
const cssFarbe = f => f === 'transparent' ? 'none' : (FARBEN[f] || 'black');

function strich(o) {
  const a = o.a, s = a.Linienstärke;
  if (!s) return 'stroke="none"';
  let d = '';
  if (a.Linienart === 'gestrichelt') d = ` stroke-dasharray="${Math.max(4, s * 4)} ${Math.max(3, s * 2.5)}"`;
  if (a.Linienart === 'gepunktet') d = ` stroke-dasharray="0 ${Math.max(3, s * 2.2)}" stroke-linecap="round"`;
  return `stroke="${cssFarbe(a.Linienfarbe)}" stroke-width="${s}"${d}`;
}
function drehAttr(o) {
  const w = drehung(o); if (!w) return '';
  const r = rahmen(o); return ` transform="rotate(${w} ${r.x + r.w / 2} ${r.y + r.h / 2})"`;
}
function objektSVG(o) {
  const a = o.a, n = esc(o.name);
  switch (o.klasse) {
    case 'RECHTECK': case 'QUADRAT': {
      const r = rahmen(o);
      return `<g data-name="${n}"${drehAttr(o)}><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${cssFarbe(a.Füllfarbe)}" ${strich(o)} pointer-events="visible"/></g>`;
    }
    case 'ELLIPSE': case 'KREIS': {
      const r = rahmen(o);
      return `<g data-name="${n}"${drehAttr(o)}><ellipse cx="${r.x + r.w / 2}" cy="${r.y + r.h / 2}" rx="${r.w / 2}" ry="${r.h / 2}" fill="${cssFarbe(a.Füllfarbe)}" ${strich(o)} pointer-events="visible"/></g>`;
    }
    case 'LINIE':
      return `<g data-name="${n}"><line x1="${a.AnfangX}" y1="${a.AnfangY}" x2="${a.EndeX}" y2="${a.EndeY}" ${strich(o)} pointer-events="none"/>` +
             `<line x1="${a.AnfangX}" y1="${a.AnfangY}" x2="${a.EndeX}" y2="${a.EndeY}" stroke="transparent" stroke-width="${Math.max(12, a.Linienstärke + 8)}" pointer-events="stroke"/></g>`;
    case 'TEXTFELD': {
      const r = rahmen(o), st = a.Schriftstil;
      const stil = `width:100%;height:100%;box-sizing:border-box;padding:4px 6px;overflow:hidden;white-space:pre-wrap;overflow-wrap:break-word;line-height:1.25;` +
        `font-family:${SCHRIFTARTEN[a.Schriftart]};font-size:${a.Schriftgröße * 4 / 3}px;color:${cssFarbe(a.Schriftfarbe)};` +
        `font-weight:${st.includes('fett') ? 'bold' : 'normal'};font-style:${st.includes('kursiv') ? 'italic' : 'normal'};` +
        `text-align:${a.Ausrichtung === 'zentriert' ? 'center' : a.Ausrichtung === 'rechts' ? 'right' : 'left'}`;
      return `<g data-name="${n}"${drehAttr(o)}><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${cssFarbe(a.Füllfarbe)}" ${strich(o)} pointer-events="visible"/>` +
             `<foreignObject x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" pointer-events="none"><div xmlns="http://www.w3.org/1999/xhtml" style="${esc(stil)}">${esc(a.Text)}</div></foreignObject></g>`;
    }
    case 'VIELECK': {
      const pts = vieleckPunkte(o).map(p => p.join(',')).join(' ');
      return `<g data-name="${n}"${drehAttr(o)}><polygon points="${pts}" fill="${cssFarbe(a.Füllfarbe)}" ${strich(o)} stroke-linejoin="round" pointer-events="visible"/></g>`;
    }
    case 'LINIENZUG': case 'KURVENZUG': {
      const d = zugPfad(o);
      return `<g data-name="${n}"${drehAttr(o)}><path d="${d}" fill="${cssFarbe(a.Füllfarbe)}" ${strich(o)} stroke-linejoin="round" pointer-events="none"/>` +
             `<path d="${d}" fill="${a.Füllfarbe === 'transparent' ? 'none' : 'transparent'}" stroke="transparent" stroke-width="${Math.max(12, a.Linienstärke + 8)}" pointer-events="${a.Füllfarbe === 'transparent' ? 'stroke' : 'visible'}"/></g>`;
    }
    case 'GRUPPE':
      return `<g data-name="${n}">${o.kinder.map(objektSVG).join('')}</g>`;
  }
  return '';
}
// regelmäßiges Vieleck: Ecken auf einem Kreis, danach auf Breite × Höhe gestreckt (erste Ecke oben)
function vieleckPunkte(o) {
  const a = o.a, n = a.Eckenzahl;
  const roh = Array.from({ length: n }, (_, i) => { const w = -Math.PI / 2 + 2 * Math.PI * i / n; return [Math.cos(w), Math.sin(w)]; });
  const xs = roh.map(p => p[0]), ys = roh.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return roh.map(([x, y]) => [
    rund2(a.MittelpunktX - a.Breite / 2 + (x - x0) / (x1 - x0) * a.Breite),
    rund2(a.MittelpunktY - a.Höhe / 2 + (y - y0) / (y1 - y0) * a.Höhe)]);
}
function rund2(v) { return Math.round(v * 100) / 100; }
// Linienzug: gerade Strecken; Kurvenzug: glatte Kurve durch alle Punkte (Catmull-Rom → Bézier)
function zugPfad(o) {
  const p = o.a.Punkte, zu = o.a.Geschlossen === 'wahr';
  if (p.length < 2) return `M${p[0][0]} ${p[0][1]}`;
  if (o.klasse === 'LINIENZUG') return 'M' + p.map(q => q.join(' ')).join(' L') + (zu ? ' Z' : '');
  const n = p.length, punkt = i => zu ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${p[0][0]} ${p[0][1]}`;
  const anz = zu ? n : n - 1;
  for (let i = 0; i < anz; i++) {
    const p0 = punkt(i - 1), p1 = punkt(i), p2 = punkt(i + 1), p3 = punkt(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${rund2(c1[0])} ${rund2(c1[1])} ${rund2(c2[0])} ${rund2(c2[1])} ${p2[0]} ${p2[1]}`;
  }
  return d + (zu ? ' Z' : '');
}
function massstab() { const m = svg.getScreenCTM(); return m ? m.a : 1; }
function zeichneAuswahl() {
  const k = 1 / massstab(), hs = 10 * k;
  let s = '';
  auswahl.map(finde).filter(o => o && o !== zustand.dok).forEach(o => {
    const r = o.klasse === 'GRUPPE' ? rahmen(o) : rahmen(o);
    const pad = 3 * k;
    s += `<g${o.klasse === 'GRUPPE' ? '' : drehAttr(o)} pointer-events="none"><rect x="${r.x - pad}" y="${r.y - pad}" width="${r.w + 2 * pad}" height="${r.h + 2 * pad}" fill="none" stroke="var(--color-primary)" stroke-width="${1.5 * k}" stroke-dasharray="${5 * k} ${4 * k}"/>` +
         (o.klasse === 'GRUPPE' ? `<text x="${r.x}" y="${r.y - 6 * k}" font-size="${12 * k}" fill="var(--color-primary)" font-family="var(--font-mono)">${esc(o.name)}</text>` : '') + '</g>';
  });
  if (auswahl.length === 1 && erlaubt('mausAendern')) {
    const o = finde(auswahl[0]);
    if (o && o !== zustand.dok && o.klasse !== 'GRUPPE') {
      const griffe = griffPositionen(o);
      s += `<g${o.klasse === 'LINIE' ? '' : drehAttr(o)}>` + griffe.map(g =>
        `<rect data-griff="${g.id}" x="${g.x - hs / 2}" y="${g.y - hs / 2}" width="${hs}" height="${hs}" fill="var(--color-white)" stroke="var(--color-primary)" stroke-width="${2 * k}" style="cursor:${g.cursor}"/>`).join('') + '</g>';
    }
  }
  ebAusw.innerHTML = s;
}
function griffPositionen(o) {
  if (o.klasse === 'LINIE') return [{ id: 'a', x: o.a.AnfangX, y: o.a.AnfangY, cursor: 'move' }, { id: 'e', x: o.a.EndeX, y: o.a.EndeY, cursor: 'move' }];
  if (istZug(o)) return o.a.Punkte.map((p, i) => ({ id: 'p' + (i + 1), x: p[0], y: p[1], cursor: 'move' }));
  const r = rahmen(o), xs = { w: r.x, m: r.x + r.w / 2, e: r.x + r.w }, ys = { n: r.y, m: r.y + r.h / 2, s: r.y + r.h };
  const ecken = ['nw', 'ne', 'sw', 'se'], kanten = ['n', 's', 'w', 'e'];
  const ids = (o.klasse === 'QUADRAT' || o.klasse === 'KREIS') ? ecken : ecken.concat(kanten);
  return ids.map(id => {
    const v = id.includes('n') ? 'n' : id.includes('s') ? 's' : 'm';
    const h = id.includes('w') ? 'w' : id.includes('e') ? 'e' : 'm';
    return { id, x: xs[h], y: ys[v], cursor: id.length === 2 ? (id === 'nw' || id === 'se' ? 'nwse-resize' : 'nesw-resize') : (v === 'm' ? 'ew-resize' : 'ns-resize') };
  });
}
function zeichne() {
  document.getElementById('dokHintergrund').setAttribute('fill', cssFarbe(zustand.dok.a.Hintergrundfarbe));
  document.getElementById('rasterFlaeche').setAttribute('display', raster ? 'inline' : 'none');
  let extra = vorschau ? `<g pointer-events="none">${objektSVG(vorschau)}</g>` : '';
  if (zug) {
    const k = 1 / massstab(), p0 = zug.punkte[0];
    extra += `<circle cx="${p0[0]}" cy="${p0[1]}" r="${6 * k}" fill="var(--color-secondary-light)" stroke="var(--color-secondary-teal)" stroke-width="${1.5 * k}" pointer-events="none"/>`;
  }
  ebObj.innerHTML = zustand.objekte.map(objektSVG).join('') + extra;
  zeichneAuswahl();
}

/* ══ Analysebereich ══════════════════════════════════════════════ */
let reiter = 'protokoll', klassenWahl = null;
function wertText(o, attr) {
  const v = attr === 'Punktanzahl' ? o.a.Punkte.length : o.a[attr];
  return attr === 'Text' ? `"${esc(v)}"` : typeof v === 'number' ? zahlText(v) : esc(v);
}
function objektkarteHTML(o) {
  const attrs = KLASSEN[o.klasse].attribute;
  let inhalt = attrs.map(a => `<div>${esc(a)} = <span class="k-wert">${wertText(o, a)}</span></div>`).join('');
  if (o.klasse === 'GRUPPE') inhalt = `<div class="klein">enthält ${o.kinder.map(k => esc(k.name)).join(', ')}</div>`;
  return `<div class="karte-uml karte-uml--objekt"><div class="k-kopf">${esc(o.name)} : ${o.klasse}</div><div>${inhalt || '&nbsp;'}</div></div>`;
}
function zeigeObjektkarten() {
  const os = auswahl.map(finde).filter(Boolean);
  const liste = os.length ? os : [zustand.dok];
  let h = liste.slice(0, 3).map(objektkarteHTML).join('');
  if (liste.length > 3) h += `<p class="klein">… und ${liste.length - 3} weitere Objekte</p>`;
  document.getElementById('objektkarten').innerHTML = h;
}
function zeigeBaum() {
  const knoten = o => {
    const kinder = o === zustand.dok ? zustand.objekte : o.kinder;
    const gew = (o === zustand.dok ? (!auswahl.length || auswahl.includes(o.name)) : auswahl.includes(o.name)) ? ' gewaehlt' : '';
    let h = `<li><button type="button" class="${gew}" data-waehle="${esc(o.name)}">${esc(o.name)} : ${o.klasse}</button>`;
    if (kinder && kinder.length) h += `<span class="baum-rel">enthält</span><ul>${kinder.slice().reverse().map(knoten).join('')}</ul>`;
    return h + '</li>';
  };
  document.getElementById('rBaum').innerHTML = `<ul class="baum">${knoten(zustand.dok)}</ul><p class="klein" style="margin-top:.6rem">Reihenfolge: oben steht das vorderste Objekt.</p>`;
}
function zeigeKlassen() {
  const ausgew = auswahl.length ? finde(auswahl[0]) : zustand.dok;
  const k = klassenWahl || (ausgew ? ausgew.klasse : 'RECHTECK');
  const wahl = `<label class="eig"><span>Klasse</span><select class="eingabe" id="klassenWahl">` +
    Object.keys(KLASSEN).map(n => `<option value="${n}"${n === k ? ' selected' : ''}>${n}</option>`).join('') + '</select></label>';
  const kl = KLASSEN[k];
  const attrs = kl.attribute.map(a => `<div>${esc(a)}</div>`).join('') || '<div class="klein">(keine eigenen Attribute)</div>';
  const meth = kl.methoden.map(m => `<button type="button" class="k-meth" data-methode="${m}" title="${esc(METHODEN[m].doku)}">${esc(signatur(METHODEN[m]))}</button>`).join('');
  document.getElementById('rKlassen').innerHTML =
    `<div class="karten-wahl">${wahl}</div><div class="karte-uml"><div class="k-kopf">${k}</div><div>${attrs}</div><div>${meth}</div></div>` +
    `<p class="klein">Tippe auf eine Methode: Sie wird für das ausgewählte Objekt in die Eingabezeile übernommen.</p><p class="neben" id="methodenDoku"></p>`;
}
function aktualisiereAnalyse() {
  zeigeObjektkarten();
  if (reiter === 'baum') zeigeBaum();
  if (reiter === 'klassen') zeigeKlassen();
}

/* ══ Symbolleisten ═══════════════════════════════════════════════ */
const WERKZEUGE = [
  ['auswahl', 'Auswahl', '<path d="M5 3l13 8-6 1.5L9 19z"/>'],
  ['RECHTECK', 'Rechteck', '<rect x="3" y="6" width="18" height="12"/>'],
  ['QUADRAT', 'Quadrat', '<rect x="5" y="5" width="14" height="14"/>'],
  ['ELLIPSE', 'Ellipse', '<ellipse cx="12" cy="12" rx="10" ry="6.5"/>'],
  ['KREIS', 'Kreis', '<circle cx="12" cy="12" r="8"/>'],
  ['LINIE', 'Linie', '<path d="M4 20L20 4"/>'],
  ['LINIENZUG', 'Linienzug', '<path d="M3 18L8 6l5 10 4-9 4 6"/>'],
  ['KURVENZUG', 'Kurvenzug', '<path d="M3 17C5 5 10 5 12 12s7 7 9-6"/>'],
  ['VIELECK', 'Vieleck', '<path d="M12 3l9 6.5-3.4 10.5H6.4L3 9.5z"/>'],
  ['TEXTFELD', 'Textfeld', '<rect x="3" y="5" width="18" height="14" stroke-dasharray="3 2"/><path d="M8 9h8M12 9v7"/>']
];
const elWz = document.getElementById('werkzeuge');
elWz.innerHTML = WERKZEUGE.map(([id, t, p]) =>
  `<button class="wz" type="button" data-werkzeug="${id}" aria-pressed="${id === 'auswahl'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>${t}</button>`).join('');
elWz.addEventListener('click', e => { const b = e.target.closest('[data-werkzeug]'); if (b) setzeWerkzeug(b.dataset.werkzeug); });
function setzeWerkzeug(w) {
  if (w !== 'auswahl' && !erlaubt('erzeugen')) w = 'auswahl';
  if (zug && w !== werkzeug) { zug = null; vorschau = null; zeichne(); }
  werkzeug = w;
  elWz.querySelectorAll('[data-werkzeug]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.werkzeug === w)));
  svg.classList.toggle('zeichnen', w !== 'auswahl');
  status(w === 'auswahl' ? 'Klicke ein Objekt an, um es auszuwählen. Mit gedrückter Umschalttaste wählst du mehrere aus.'
    : ZUEGE.includes(w) ? `${w}: Klicke nacheinander die Punkte an. Doppelklick oder Eingabetaste beendet, Klick auf den ersten Punkt schließt den Zug. Esc bricht ab.`
    : `Ziehe auf der Zeichenfläche, um ein Objekt der Klasse ${w} zu erzeugen.`);
}
function status(t) { document.getElementById('statusText').textContent = t; }

const fuelle = (id, werte, text) => { document.getElementById(id).innerHTML = werte.map(v => `<option value="${v}">${text ? text(v) : v}</option>`).join(''); };
fuelle('selStaerke', Array.from({ length: 21 }, (_, i) => i));
fuelle('selArt', LINIENARTEN);
fuelle('selSchrift', Object.keys(SCHRIFTARTEN));
fuelle('selGroesse', [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 60, 72]);
fuelle('selStil', SCHRIFTSTILE);
fuelle('selAusr', AUSRICHTUNGEN);
fuelle('selEcken', Array.from({ length: 18 }, (_, i) => i + 3));
fuelle('selGeschlossen', WAHRHEITSWERTE);

// Ziele einer Methode in der aktuellen Auswahl
function zieleFuer(methode) {
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  if (!os.length && methode === 'setzeFüllfarbe') return [zustand.dok];
  return os.filter(o => hatMethode(o.klasse, methode));
}
const nurDokument = () => !auswahl.some(n => n !== zustand.dok.name);
function aendereAuswahl(methode, wertText) {
  const m = methode === 'setzeFüllfarbe' && nurDokument() ? 'setzeHintergrundfarbe' : methode;
  const ziele = m === 'setzeHintergrundfarbe' ? [zustand.dok] : zieleFuer(m);
  if (!ziele.length) return;
  fuehreListeAus(ziele.map(o => `${o.name}.${m}(${wertText})`), 'leiste');
}
['selStaerke', 'selArt', 'selSchrift', 'selGroesse', 'selStil', 'selAusr', 'selEcken', 'selGeschlossen'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('change', () => aendereAuswahl(el.dataset.methode, el.value));
});
const inWinkel = document.getElementById('inWinkel'), inText = document.getElementById('inText');
function winkelUebernehmen() { const v = inWinkel.value.trim().replace(',', '.'); if (v !== '' && v !== inWinkel.dataset.alt) aendereAuswahl('setzeDrehwinkel', v); }
inWinkel.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); winkelUebernehmen(); } });
inWinkel.addEventListener('change', winkelUebernehmen);
function textUebernehmen() { const v = inText.value.replace(/"/g, "'"); if (v !== inText.dataset.alt) aendereAuswahl('setzeText', `"${v}"`); }
inText.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); textUebernehmen(); } });
inText.addEventListener('change', textUebernehmen);

// Farbpalette
const palette = document.getElementById('palette');
let paletteFuer = null;
function farbfeld(f) { return f === 'transparent' ? '<span class="farbfeld farbfeld--transparent"></span>' : `<span class="farbfeld" style="background:${FARBEN[f]}"></span>`; }
document.querySelectorAll('.farbknopf').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  if (paletteFuer === b && palette.classList.contains('offen')) { palette.classList.remove('offen'); return; }
  paletteFuer = b;
  const mitTransparent = b.dataset.methode === 'setzeFüllfarbe' && !nurDokument();
  const liste = mitTransparent ? [...FARBLISTE, 'transparent'] : FARBLISTE;
  palette.innerHTML = liste.map(f => `<button type="button" data-farbe="${f}" class="${b.dataset.wert === f ? 'aktiv' : ''}">${farbfeld(f)}${f}</button>`).join('');
  const r = b.getBoundingClientRect();
  palette.classList.add('offen');
  const pw = palette.offsetWidth, ph = palette.offsetHeight;
  palette.style.left = Math.max(8, Math.min(r.left, innerWidth - pw - 8)) + 'px';
  palette.style.top = (r.bottom + ph + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - ph - 6)) + 'px';
}));
palette.addEventListener('click', e => {
  const b = e.target.closest('[data-farbe]'); if (!b) return;
  palette.classList.remove('offen');
  aendereAuswahl(paletteFuer.dataset.methode, b.dataset.farbe);
});
document.addEventListener('pointerdown', e => { if (!palette.contains(e.target) && !e.target.closest('.farbknopf')) palette.classList.remove('offen'); });

function setzeFarbknopf(id, wert, aktiv) {
  const b = document.getElementById(id);
  b.disabled = !aktiv; b.dataset.wert = wert || '';
  b.innerHTML = wert ? `${farbfeld(wert)}<span>${wert}</span>` : '<span class="farbfeld"></span><span>–</span>';
}
function gemeinsam(os, attr) { const ws = [...new Set(os.map(o => o.a[attr]))]; return ws.length === 1 ? ws[0] : null; }
function aktualisiereLeisten() {
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  const mit = m => os.filter(o => hatMethode(o.klasse, m));
  const dok = !os.length;
  document.getElementById('beschrFuell').textContent = dok ? 'Hintergrund' : 'Füllfarbe';
  if (dok) setzeFarbknopf('fbFuell', zustand.dok.a.Hintergrundfarbe, true);
  else { const l = mit('setzeFüllfarbe'); setzeFarbknopf('fbFuell', gemeinsam(l, 'Füllfarbe'), l.length > 0); }
  { const l = mit('setzeLinienfarbe'); setzeFarbknopf('fbLinie', gemeinsam(l, 'Linienfarbe'), l.length > 0); }
  { const l = mit('setzeSchriftfarbe'); setzeFarbknopf('fbSchrift', gemeinsam(l, 'Schriftfarbe'), l.length > 0); }
  const sel = (id, m, attr) => { const el = document.getElementById(id); const l = mit(m); el.disabled = !l.length;
    const v = gemeinsam(l, attr); if (v !== null && ![...el.options].some(o => o.value === String(v))) el.add(new Option(v, v));
    el.value = v === null ? '' : String(v); };
  sel('selStaerke', 'setzeLinienstärke', 'Linienstärke');
  sel('selArt', 'setzeLinienart', 'Linienart');
  sel('selSchrift', 'setzeSchriftart', 'Schriftart');
  sel('selGroesse', 'setzeSchriftgröße', 'Schriftgröße');
  sel('selStil', 'setzeSchriftstil', 'Schriftstil');
  sel('selAusr', 'setzeAusrichtung', 'Ausrichtung');
  sel('selEcken', 'setzeEckenzahl', 'Eckenzahl');
  sel('selGeschlossen', 'setzeGeschlossen', 'Geschlossen');
  { const l = mit('setzeDrehwinkel'); inWinkel.disabled = !l.length; const v = gemeinsam(l, 'Drehwinkel'); inWinkel.value = v === null ? '' : v; inWinkel.dataset.alt = inWinkel.value; }
  { const l = mit('setzeText'); inText.disabled = !l.length; const v = gemeinsam(l, 'Text'); if (document.activeElement !== inText) inText.value = v === null ? '' : v; inText.dataset.alt = v === null ? '' : v; }
  // Sichtbarkeit: nur Attribute zeigen, die zur Auswahl passen
  const dokGewaehlt = auswahl.includes(zustand.dok.name) && !os.length;
  const zeige = (id, an) => { document.getElementById(id).hidden = !an; };
  zeige('attributLeiste', erlaubt('mausAendern') && (os.length > 0 || dokGewaehlt));
  zeige('eigFuell', dokGewaehlt || mit('setzeFüllfarbe').length > 0);
  zeige('eigLinie', mit('setzeLinienfarbe').length > 0);
  zeige('eigStaerke', mit('setzeLinienstärke').length > 0);
  zeige('eigArt', mit('setzeLinienart').length > 0);
  zeige('eigWinkel', mit('setzeDrehwinkel').length > 0);
  zeige('eigEcken', mit('setzeEckenzahl').length > 0);
  zeige('eigGeschlossen', mit('setzeGeschlossen').length > 0);
  zeige('eigAusrichten', os.length >= 2);
  zeige('formGruppe', [...document.querySelectorAll('#formGruppe > .eig')].some(e => !e.hidden));
  zeige('textGruppe', mit('setzeText').length > 0);
  const ober = os.filter(o => zustand.objekte.includes(o));
  document.getElementById('knopfGruppieren').disabled = ober.length < 2;
  document.getElementById('knopfAufloesen').disabled = !os.some(o => o.klasse === 'GRUPPE' && zustand.objekte.includes(o));
  document.getElementById('knopfLoeschen').disabled = !os.length;
  document.getElementById('selAusrichten').disabled = os.length < 2;
  document.querySelectorAll('[data-ebene]').forEach(b => { b.disabled = !os.length; });
  document.getElementById('knopfRueck').disabled = !undoStapel.length;
  zeigeModus();
}
function zeigeModus() {
  const ez = erlaubt('erzeugen'), ma = erlaubt('mausAendern');
  document.getElementById('werkzeuge').hidden = !ez;
  document.getElementById('knopfLoeschen').hidden = !ez;
  document.querySelector('[aria-label="Gruppe"]').hidden = !ez;
  document.querySelector('[aria-label="Ebenen"]').hidden = !ma;
  const chip = document.getElementById('modusChip');
  chip.hidden = ez && ma;
  document.getElementById('modusText').textContent = !ez && !ma ? 'Änderungen nur mit Punktnotation'
    : !ma ? 'Ändern nur mit Punktnotation' : 'Keine neuen Objekte';
  const t = (zustand.einstellungen.auftrag || '').trim();
  document.getElementById('auftragBox').hidden = !t;
  document.getElementById('auftragText').textContent = t;
}

document.querySelectorAll('[data-ebene]').forEach(b => b.addEventListener('click', () => {
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  // bei "nach vorne" vorderste zuerst bewegen, damit sich die Objekte nicht gegenseitig überholen
  const liste = os.slice().sort((x, y) => elternListe(x).indexOf(x) - elternListe(y).indexOf(y));
  if (b.dataset.ebene.includes('Vorne')) liste.reverse();
  fuehreListeAus(liste.map(o => `${o.name}.${b.dataset.ebene}()`), 'leiste');
}));

document.getElementById('selAusrichten').addEventListener('change', e => {
  const art = e.target.value; e.target.value = ''; if (!art) return;
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  const g = huelle(os);
  const befehle = [];
  os.forEach(o => {
    const h = huelleObjekt(o); let dx = 0, dy = 0;
    if (art === 'links') dx = g.x - h.x; if (art === 'rechts') dx = (g.x + g.w) - (h.x + h.w);
    if (art === 'hmitte') dx = (g.x + g.w / 2) - (h.x + h.w / 2);
    if (art === 'oben') dy = g.y - h.y; if (art === 'unten') dy = (g.y + g.h) - (h.y + h.h);
    if (art === 'vmitte') dy = (g.y + g.h / 2) - (h.y + h.h / 2);
    dx = rund(dx); dy = rund(dy);
    if (dx || dy) befehle.push(`${o.name}.verschiebe(${dx}, ${dy})`);
  });
  fuehreListeAus(befehle, 'leiste');
});

document.getElementById('knopfGruppieren').addEventListener('click', gruppieren);
document.getElementById('knopfAufloesen').addEventListener('click', aufloesen);
document.getElementById('knopfLoeschen').addEventListener('click', loeschen);
document.getElementById('knopfRueck').addEventListener('click', rueckgaengig);
document.getElementById('knopfRaster').addEventListener('change', e => {
  raster = e.target.checked; zeichne();
  status(raster ? 'Raster ist an: Objekte rasten auf 10er-Schritte ein.' : 'Raster ist aus.');
});

function gruppieren() {
  if (!erlaubt('erzeugen')) return;
  const os = auswahl.map(finde).filter(o => o && zustand.objekte.includes(o));
  if (os.length < 2) return;
  merkeUndo();
  const idx = Math.max(...os.map(o => zustand.objekte.indexOf(o)));
  const kinder = zustand.objekte.filter(o => os.includes(o));
  const g = { name: 'gruppe' + (++zustand.zaehler.GRUPPE), klasse: 'GRUPPE', a: {}, kinder };
  const davor = zustand.objekte.slice(0, idx + 1).filter(o => !os.includes(o)).length;
  zustand.objekte = zustand.objekte.filter(o => !os.includes(o));
  zustand.objekte.splice(davor, 0, g);
  auswahl = [g.name];
  logNeu(g);
  nachAenderung();
}
function aufloesen() {
  if (!erlaubt('erzeugen')) return;
  const gs = auswahl.map(finde).filter(o => o && o.klasse === 'GRUPPE' && zustand.objekte.includes(o));
  if (!gs.length) return;
  merkeUndo();
  const neu = [];
  gs.forEach(g => { const i = zustand.objekte.indexOf(g); zustand.objekte.splice(i, 1, ...g.kinder); neu.push(...g.kinder.map(k => k.name)); logHinweis(`${g.name} wurde aufgelöst.`); });
  auswahl = neu;
  nachAenderung();
}
function loeschen() {
  if (!erlaubt('erzeugen')) return;
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  if (!os.length) return;
  merkeUndo();
  os.forEach(o => { const l = elternListe(o); if (l) l.splice(l.indexOf(o), 1); logHinweis(`${o.name} wurde gelöscht.`); });
  // leere oder einelementige Gruppen bleiben bestehen – das ist bewusst einfach gehalten
  auswahl = [];
  nachAenderung();
}

/* ══ Zeichenfläche: Maus/Stift ═══════════════════════════════════ */
let vorschau = null, aktion = null, zug = null;
function zugObjekt(punkte, geschlossen) {
  const k = zug.klasse;
  const o = { name: k.toLowerCase() + (zustand.zaehler[k] + 1), klasse: k,
    a: { Punkte: punkte.map(p => p.slice()), Geschlossen: geschlossen ? 'wahr' : 'falsch', Drehwinkel: 0,
         Füllfarbe: 'transparent', Linienfarbe: 'schwarz', Linienstärke: 2, Linienart: 'durchgezogen' } };
  rundeObjekt(o); return o;
}
function beendeZug(geschlossen) {
  if (!zug) return;
  const pts = zug.punkte.filter((p, i, l) => i === 0 || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 2);
  const klasse = zug.klasse;
  if (pts.length < 2) { zug = null; vorschau = null; zeichne(); status('Ein Zug braucht mindestens zwei Punkte.'); return; }
  const o = zugObjekt(pts, geschlossen && pts.length >= 3);
  zug = null; vorschau = null;
  merkeUndo();
  zustand.zaehler[klasse]++;
  zustand.objekte.push(o);
  auswahl = [o.name];
  logNeu(o);
  setzeWerkzeug('auswahl');
  status(`${o.name} wurde erzeugt – ein Objekt der Klasse ${o.klasse} mit ${o.a.Punkte.length} Punkten.`);
  nachAenderung();
}
function punkt(e) {
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse());
  return { x: q.x, y: q.y };
}
const einrasten = v => raster ? Math.round(v / 10) * 10 : Math.round(v);

function neuesObjekt(klasse, x1, y1, x2, y2, klick) {
  const z = zustand.zaehler; const name = klasse.toLowerCase() + (z[klasse] + 1);
  const basis = { Füllfarbe: 'weiß', Linienfarbe: 'schwarz', Linienstärke: 2, Linienart: 'durchgezogen' };
  let w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
  const lx = Math.min(x1, x2), ly = Math.min(y1, y2);
  let a;
  switch (klasse) {
    case 'RECHTECK': if (klick) { w = 120; h = 80; } a = { PositionX: klick ? x1 : lx, PositionY: klick ? y1 : ly, Breite: w || 1, Höhe: h || 1, Drehwinkel: 0, ...basis }; break;
    case 'QUADRAT': { const s = klick ? 80 : Math.max(w, h) || 1;
      a = { PositionX: klick ? x1 : (x2 < x1 ? x1 - s : x1), PositionY: klick ? y1 : (y2 < y1 ? y1 - s : y1), Seitenlänge: s, Drehwinkel: 0, ...basis }; break; }
    case 'ELLIPSE': if (klick) { w = 120; h = 80; } a = { MittelpunktX: klick ? x1 : lx + w / 2, MittelpunktY: klick ? y1 : ly + h / 2, RadiusX: Math.max(1, w / 2), RadiusY: Math.max(1, h / 2), Drehwinkel: 0, ...basis }; break;
    case 'KREIS': { const s = klick ? 80 : Math.max(w, h);
      const ox = x2 < x1 ? x1 - s : x1, oy = y2 < y1 ? y1 - s : y1;
      a = { MittelpunktX: klick ? x1 : ox + s / 2, MittelpunktY: klick ? y1 : oy + s / 2, Radius: Math.max(1, s / 2), ...basis }; break; }
    case 'LINIE': a = { AnfangX: x1, AnfangY: y1, EndeX: klick ? x1 + 120 : x2, EndeY: klick ? y1 : y2, Linienfarbe: 'schwarz', Linienstärke: 2, Linienart: 'durchgezogen' }; break;
    case 'VIELECK': if (klick) { w = 100; h = 100; } a = { MittelpunktX: klick ? x1 : lx + w / 2, MittelpunktY: klick ? y1 : ly + h / 2, Breite: Math.max(1, w), Höhe: Math.max(1, h), Eckenzahl: 5, Drehwinkel: 0, ...basis }; break;
    case 'TEXTFELD': if (klick) { w = 180; h = 50; } a = { PositionX: klick ? x1 : lx, PositionY: klick ? y1 : ly, Breite: Math.max(w, 20), Höhe: Math.max(h, 20), Drehwinkel: 0,
      Text: 'Text', Schriftart: 'Arial', Schriftgröße: 16, Schriftfarbe: 'schwarz', Schriftstil: 'normal', Ausrichtung: 'links', Füllfarbe: 'transparent', Linienfarbe: 'schwarz', Linienstärke: 0, Linienart: 'durchgezogen' }; break;
  }
  const o = { name, klasse, a };
  rundeObjekt(o);
  return o;
}

svg.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  palette.classList.remove('offen');
  const p = punkt(e);
  svg.setPointerCapture(e.pointerId);
  if (ZUEGE.includes(werkzeug) && erlaubt('erzeugen')) {
    const q = [einrasten(p.x), einrasten(p.y)];
    const jetzt = Date.now();
    if (!zug) zug = { klasse: werkzeug, punkte: [q], zeit: jetzt };
    else {
      const p0 = zug.punkte[0], k = 1 / massstab(), pl = zug.punkte[zug.punkte.length - 1];
      // Doppelklick: zweiter Klick kurz nach dem letzten an fast derselben Stelle
      if (jetzt - zug.zeit < 450 && Math.hypot(q[0] - pl[0], q[1] - pl[1]) < 6 * k) { beendeZug(false); return; }
      zug.zeit = jetzt;
      if (zug.punkte.length >= 3 && Math.hypot(q[0] - p0[0], q[1] - p0[1]) < 10 * k) { beendeZug(true); return; }
      zug.punkte.push(q);
    }
    vorschau = zugObjekt(zug.punkte, false); zeichne(); return;
  }
  if (werkzeug !== 'auswahl' && erlaubt('erzeugen')) {
    const x = einrasten(p.x), y = einrasten(p.y);
    aktion = { art: 'zeichnen', x, y };
    vorschau = neuesObjekt(werkzeug, x, y, x, y, false);
    zeichne(); return;
  }
  const griff = erlaubt('mausAendern') && e.target.closest('[data-griff]');
  if (griff && auswahl.length === 1) {
    const o = finde(auswahl[0]);
    aktion = { art: 'griff', o, id: griff.dataset.griff, alt: JSON.parse(JSON.stringify(o.a)), rahmen: rahmen(o) };
    return;
  }
  const g = e.target.closest('[data-name]');
  if (g) {
    let o = finde(g.dataset.name);
    // Doppelklick selbst erkennen: Firefox schickt dblclick wegen Pointer-Capture an die Zeichenfläche
    const jetzt = Date.now(), doppelt = letzterKlick.name === o.name && jetzt - letzterKlick.zeit < 450;
    letzterKlick = { name: o.name, zeit: doppelt ? 0 : jetzt };
    if (doppelt && o.klasse === 'TEXTFELD' && erlaubt('mausAendern')) {
      // erst nach dem Klick öffnen, sonst nimmt der Browser dem Editor den Fokus gleich wieder weg
      e.preventDefault(); auswahl = [o.name]; nachAuswahl(); aktion = null; setTimeout(() => oeffneTextEditor(o), 0); return;
    }
    // innerhalb einer Gruppe: das ausgewählte Teilobjekt, sonst die äußerste Gruppe
    let kand = o; let gewaehlt = null;
    while (kand) { if (auswahl.includes(kand.name)) { gewaehlt = kand; break; } const l = elternListe(kand); kand = alleObjekte().find(x => x.kinder === l) || null; }
    o = gewaehlt || oberstes(o);
    if (e.shiftKey) {
      auswahl = auswahl.includes(o.name) ? auswahl.filter(n => n !== o.name) : [...auswahl, o.name];
      nachAuswahl(); aktion = null; return;
    }
    if (!auswahl.includes(o.name)) { auswahl = [o.name]; nachAuswahl(); }
    if (o.klasse === 'TEXTFELD' && erlaubt('mausAendern')) status('Doppelklick auf das Textfeld: Text direkt bearbeiten.');
    if (!erlaubt('mausAendern')) { aktion = null; return; }
    aktion = { art: 'ziehen', start: p, dx: 0, dy: 0, objekte: auswahl.map(finde).filter(x => x && x !== zustand.dok) };
    return;
  }
  // Hintergrund: Auswahlrahmen
  aktion = { art: 'rahmen', start: p, ende: p, shift: e.shiftKey };
});

svg.addEventListener('pointermove', e => {
  const p = punkt(e);
  document.getElementById('statusPos').textContent = `x = ${Math.round(p.x)}  y = ${Math.round(p.y)}`;
  if (zug) { vorschau = zugObjekt(zug.punkte.concat([[einrasten(p.x), einrasten(p.y)]]), false); zeichne(); return; }
  if (!aktion) return;
  if (aktion.art === 'zeichnen') {
    vorschau = neuesObjekt(werkzeug, aktion.x, aktion.y, einrasten(p.x), einrasten(p.y), false);
    zeichne();
  } else if (aktion.art === 'ziehen') {
    let dx = p.x - aktion.start.x, dy = p.y - aktion.start.y;
    dx = raster ? Math.round(dx / 10) * 10 : Math.round(dx); dy = raster ? Math.round(dy / 10) * 10 : Math.round(dy);
    aktion.objekte.forEach(o => verschiebeIntern(o, dx - aktion.dx, dy - aktion.dy));
    aktion.dx = dx; aktion.dy = dy;
    zeichne();
  } else if (aktion.art === 'griff') {
    griffZiehen(aktion, p); zeichne();
  } else if (aktion.art === 'rahmen') {
    aktion.ende = p;
    const x = Math.min(aktion.start.x, p.x), y = Math.min(aktion.start.y, p.y);
    zeichneAuswahl();
    ebAusw.insertAdjacentHTML('beforeend', `<rect x="${x}" y="${y}" width="${Math.abs(p.x - aktion.start.x)}" height="${Math.abs(p.y - aktion.start.y)}" fill="var(--color-secondary-light)" fill-opacity=".35" stroke="var(--color-secondary-teal)" stroke-dasharray="4 3" pointer-events="none"/>`);
  }
});

function griffZiehen(ak, p) {
  const o = ak.o, alt = ak.alt;
  o.a = JSON.parse(JSON.stringify(alt));
  if (istZug(o)) {
    const nr = +ak.id.slice(1), r0 = ak.rahmen, w0 = alt.Drehwinkel || 0;
    const q = w0 ? dreheP(p, -w0, { x: r0.x + r0.w / 2, y: r0.y + r0.h / 2 }) : p;
    o.a.Punkte[nr - 1] = [einrasten(q.x), einrasten(q.y)];
    return;
  }
  if (o.klasse === 'LINIE') {
    if (ak.id === 'a') { o.a.AnfangX = einrasten(p.x); o.a.AnfangY = einrasten(p.y); } else { o.a.EndeX = einrasten(p.x); o.a.EndeY = einrasten(p.y); }
    return;
  }
  const r = ak.rahmen, w = alt.Drehwinkel || 0;
  const q = w ? dreheP(p, -w, { x: r.x + r.w / 2, y: r.y + r.h / 2 }) : p;
  const qx = einrasten(q.x), qy = einrasten(q.y);
  let L = r.x, R = r.x + r.w, T = r.y, B = r.y + r.h;
  if (ak.id.includes('w')) L = qx; if (ak.id.includes('e')) R = qx;
  if (ak.id.includes('n')) T = qy; if (ak.id.includes('s')) B = qy;
  if (L > R) [L, R] = [R, L]; if (T > B) [T, B] = [B, T];
  if (o.klasse === 'QUADRAT' || o.klasse === 'KREIS') {
    const s = Math.max(R - L, B - T, 2);
    if (ak.id.includes('w')) L = R - s; else R = L + s;
    if (ak.id.includes('n')) T = B - s; else B = T + s;
  }
  const bw = Math.max(1, R - L), bh = Math.max(1, B - T);
  if (w) { // neuer Mittelpunkt muss mitgedreht werden, sonst springt das Objekt
    const c0 = { x: r.x + r.w / 2, y: r.y + r.h / 2 }, cl = { x: L + bw / 2, y: T + bh / 2 };
    const cw = dreheP(cl, w, c0); L += cw.x - cl.x; T += cw.y - cl.y;
  }
  switch (o.klasse) {
    case 'RECHTECK': case 'TEXTFELD': Object.assign(o.a, { PositionX: L, PositionY: T, Breite: bw, Höhe: bh }); break;
    case 'QUADRAT': Object.assign(o.a, { PositionX: L, PositionY: T, Seitenlänge: bw }); break;
    case 'ELLIPSE': Object.assign(o.a, { MittelpunktX: L + bw / 2, MittelpunktY: T + bh / 2, RadiusX: bw / 2, RadiusY: bh / 2 }); break;
    case 'KREIS': Object.assign(o.a, { MittelpunktX: L + bw / 2, MittelpunktY: T + bh / 2, Radius: bw / 2 }); break;
    case 'VIELECK': Object.assign(o.a, { MittelpunktX: L + bw / 2, MittelpunktY: T + bh / 2, Breite: bw, Höhe: bh }); break;
  }
  rundeObjekt(o);
}

svg.addEventListener('pointerup', e => {
  const ak = aktion; aktion = null;
  if (!ak) return;
  const p = punkt(e);
  if (ak.art === 'zeichnen') {
    const klick = Math.abs(p.x - ak.x) < 4 && Math.abs(p.y - ak.y) < 4;
    const o = neuesObjekt(werkzeug, ak.x, ak.y, einrasten(p.x), einrasten(p.y), klick);
    vorschau = null;
    merkeUndo();
    zustand.zaehler[werkzeug]++;
    zustand.objekte.push(o);
    auswahl = [o.name];
    logNeu(o);
    setzeWerkzeug('auswahl');
    status(`${o.name} wurde erzeugt – ein Objekt der Klasse ${o.klasse}.`);
    nachAenderung();
    if (o.klasse === 'TEXTFELD' && erlaubt('mausAendern')) setTimeout(() => oeffneTextEditor(o), 0);
  } else if (ak.art === 'ziehen') {
    if (!ak.dx && !ak.dy) return;
    ak.objekte.forEach(o => verschiebeIntern(o, -ak.dx, -ak.dy));
    fuehreListeAus(ak.objekte.map(o => `${o.name}.verschiebe(${ak.dx}, ${ak.dy})`), 'leiste');
  } else if (ak.art === 'griff') {
    const o = ak.o, neu = o.a; o.a = ak.alt;
    if (istZug(o)) {
      const b = neu.Punkte.map((q, i) => (q[0] !== ak.alt.Punkte[i][0] || q[1] !== ak.alt.Punkte[i][1]) ? `${o.name}.setzePunkt(${i + 1}, ${q[0]}, ${q[1]})` : null).filter(Boolean);
      if (b.length) fuehreListeAus(b, 'leiste'); else zeichne();
      return;
    }
    const befehle = setzerVon(o.klasse).filter(m => METHODEN[m].attrs.some(a => neu[a] !== ak.alt[a]))
      .map(m => `${o.name}.${m}(${METHODEN[m].attrs.map(a => zahlText(neu[a])).join(', ')})`);
    if (befehle.length) fuehreListeAus(befehle, 'leiste'); else zeichne();
  } else if (ak.art === 'rahmen') {
    const x1 = Math.min(ak.start.x, p.x), x2 = Math.max(ak.start.x, p.x), y1 = Math.min(ak.start.y, p.y), y2 = Math.max(ak.start.y, p.y);
    if (x2 - x1 < 3 && y2 - y1 < 3) { auswahl = []; nachAuswahl(); return; }
    const drin = zustand.objekte.filter(o => { const h = huelleObjekt(o); return h.x >= x1 && h.y >= y1 && h.x + h.w <= x2 && h.y + h.h <= y2; }).map(o => o.name);
    auswahl = ak.shift ? [...new Set([...auswahl, ...drin])] : drin;
    nachAuswahl();
    status(drin.length ? `${drin.length} Objekt(e) innerhalb des Rahmens ausgewählt.` : 'Kein Objekt liegt ganz innerhalb des Rahmens.');
  }
});
svg.addEventListener('pointerleave', () => { document.getElementById('statusPos').textContent = 'x = –  y = –'; });

svg.addEventListener('dblclick', () => { if (zug) beendeZug(false); });

/* ══ Text direkt auf der Zeichenfläche bearbeiten ════════════════ */
let letzterKlick = { name: null, zeit: 0 };
const textEditor = document.getElementById('textEditor');
let editorFuer = null;
function oeffneTextEditor(o) {
  const m = svg.getScreenCTM(); if (!m) return;
  const r = rahmen(o), a = o.a, k = m.a;
  const fr = textEditor.parentElement.getBoundingClientRect();
  Object.assign(textEditor.style, {
    left: (m.e + r.x * k - fr.left) + 'px', top: (m.f + r.y * k - fr.top) + 'px',
    width: Math.max(80, r.w * k) + 'px', height: Math.max(28, r.h * k) + 'px',
    fontFamily: SCHRIFTARTEN[a.Schriftart], fontSize: (a.Schriftgröße * 4 / 3 * k) + 'px',
    fontWeight: a.Schriftstil.includes('fett') ? 'bold' : 'normal', fontStyle: a.Schriftstil.includes('kursiv') ? 'italic' : 'normal',
    textAlign: a.Ausrichtung === 'zentriert' ? 'center' : a.Ausrichtung === 'rechts' ? 'right' : 'left',
    color: cssFarbe(a.Schriftfarbe) === 'white' ? 'black' : cssFarbe(a.Schriftfarbe),
    transform: a.Drehwinkel ? `rotate(${a.Drehwinkel}deg)` : 'none'
  });
  textEditor.value = a.Text;
  editorFuer = o.name;
  textEditor.hidden = false;
  textEditor.focus(); textEditor.select();
  status('Tippe den neuen Text. Eingabetaste übernimmt, Esc bricht ab.');
}
function schliesseTextEditor(uebernehmen) {
  if (!editorFuer) return;
  const name = editorFuer; editorFuer = null;
  textEditor.hidden = true;
  const o = finde(name);
  const v = textEditor.value.replace(/[\r\n]+/g, ' ').replace(/"/g, "'");
  if (uebernehmen && o && v !== o.a.Text) fuehreListeAus([`${name}.setzeText("${v}")`], 'leiste');
}
textEditor.addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Enter') { e.preventDefault(); schliesseTextEditor(true); }
  else if (e.key === 'Escape') { e.preventDefault(); schliesseTextEditor(false); status('Textänderung abgebrochen.'); }
});
textEditor.addEventListener('blur', () => schliesseTextEditor(true));
window.addEventListener('resize', () => schliesseTextEditor(true));

/* ══ Tastatur ════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (!document.getElementById('einstDialog').hidden) { if (e.key === 'Escape') schliesseEinstellungen(); return; }
  if (!document.getElementById('resetDialog').hidden) { if (e.key === 'Escape') schliesseReset(); return; }
  if (!document.getElementById('uebDialog').hidden) { if (e.key === 'Escape') schliesseUebungen(); return; }
  const imFeld = e.target.closest('input, select, textarea');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !imFeld) { e.preventDefault(); rueckgaengig(); return; }
  if (imFeld) return;
  if (zug && e.key === 'Enter') { e.preventDefault(); beendeZug(false); return; }
  if (zug && e.key === 'Escape') { zug = null; vorschau = null; zeichne(); status('Zeichnen abgebrochen.'); return; }
  if (e.key === 'Escape') { auswahl = []; setzeWerkzeug('auswahl'); nachAuswahl(); return; }
  const os = auswahl.map(finde).filter(o => o && o !== zustand.dok);
  if (!os.length) return;
  if ((e.key === 'Delete' || e.key === 'Backspace') && erlaubt('erzeugen')) { e.preventDefault(); loeschen(); return; }
  const s = e.shiftKey ? 10 : 1;
  const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
  if (d && erlaubt('mausAendern')) { e.preventDefault(); fuehreListeAus(os.map(o => `${o.name}.verschiebe(${d[0]}, ${d[1]})`), 'leiste'); }
});

/* ══ Eingabezeile mit Vorschlägen ════════════════════════════════ */
const eingabe = document.getElementById('eingabe');
const elVor = document.getElementById('vorschlaege');
const elSig = document.getElementById('signatur');
let vorschlaege = [], vAktiv = -1, vGewaehlt = false;

function berechneVorschlaege() {
  const vor = eingabe.value.slice(0, eingabe.selectionStart);
  const nachher = eingabe.value.slice(eingabe.selectionStart);
  elSig.innerHTML = '';
  let m;
  if ((m = vor.match(new RegExp(`^\\s*(${ID})?$`, 'u')))) {
    const pre = (m[1] || '').toLowerCase();
    const objs = [zustand.dok, ...alleObjekte()];
    return objs.filter(o => o.name.toLowerCase().startsWith(pre)).map(o => ({ haupt: o.name, info: o.klasse, ersetze: vor.length, einf: o.name + '.' }));
  }
  if ((m = vor.match(new RegExp(`^\\s*(${ID})\\s*\\.\\s*(${ID})?$`, 'u')))) {
    const o = finde(m[1]); if (!o) return [];
    const pre = (m[2] || '').toLowerCase();
    return KLASSEN[o.klasse].methoden.filter(n => n.toLowerCase().startsWith(pre)).map(n => ({
      haupt: signatur(METHODEN[n]), info: METHODEN[n].doku, ersetze: (m[2] || '').length,
      einf: n + (METHODEN[n].p.length ? '(' : '()'), methode: n }));
  }
  if ((m = vor.match(new RegExp(`^\\s*(${ID})\\s*\\.\\s*(${ID})\\s*\\((.*)$`, 'us')))) {
    const o = finde(m[1]); const meth = METHODEN[m[2]];
    if (!o || !meth || !hatMethode(o.klasse, m[2])) return [];
    const args = m[3]; if (args.includes(')')) return [];
    const nr = (args.match(/,/g) || []).length;
    elSig.innerHTML = `${esc(o.name)}.${esc(meth.name)}(` + meth.p.map((p, i) => i === nr ? `<b>${esc(p.n)}</b>` : esc(p.n)).join(', ') + `)  <span>– ${esc(meth.doku)}</span>`;
    const p = meth.p[nr]; if (!p || !TYPEN[p.t].liste) return [];
    const tok = args.split(',').pop().replace(/^\s+/, '');
    const pre = tok.toLowerCase();
    const letzter = nr === meth.p.length - 1;
    return TYPEN[p.t].liste.filter(w => w.toLowerCase().startsWith(pre)).map(w => ({
      haupt: w, info: p.n, ersetze: tok.length, einf: w + (letzter ? (nachher.startsWith(')') ? '' : ')') : ', '), farbe: p.t.includes('farbe') ? w : null }));
  }
  return [];
}
function zeigeVorschlaege() {
  vorschlaege = berechneVorschlaege(); vAktiv = vorschlaege.length ? 0 : -1; vGewaehlt = false;
  if (!vorschlaege.length || document.activeElement !== eingabe) { elVor.classList.remove('offen'); return; }
  elVor.innerHTML = vorschlaege.slice(0, 40).map((v, i) =>
    `<li role="option" data-i="${i}" class="${i === vAktiv ? 'aktiv' : ''}"><span class="v-haupt">${v.farbe ? farbfeld(v.farbe) + ' ' : ''}${esc(v.haupt)}</span><span class="v-info">${esc(v.info)}</span></li>`).join('');
  elVor.querySelectorAll('.farbfeld').forEach(f => { f.style.display = 'inline-block'; f.style.verticalAlign = 'middle'; f.style.width = '1rem'; f.style.height = '1rem'; });
  elVor.classList.add('offen');
}
function markiere() { elVor.querySelectorAll('li').forEach((li, i) => li.classList.toggle('aktiv', i === vAktiv)); const a = elVor.querySelector('li.aktiv'); if (a) a.scrollIntoView({ block: 'nearest' }); }
function uebernehme(i) {
  const v = vorschlaege[i]; if (!v) return;
  const pos = eingabe.selectionStart;
  const vor = eingabe.value.slice(0, pos - v.ersetze), nach = eingabe.value.slice(pos);
  eingabe.value = vor + v.einf + nach;
  const neuPos = (vor + v.einf).length;
  eingabe.setSelectionRange(neuPos, neuPos);
  eingabe.focus();
  zeigeVorschlaege();
}
eingabe.addEventListener('input', zeigeVorschlaege);
eingabe.addEventListener('click', zeigeVorschlaege);
eingabe.addEventListener('focus', zeigeVorschlaege);
eingabe.addEventListener('blur', () => setTimeout(() => elVor.classList.remove('offen'), 150));
elVor.addEventListener('pointerdown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); uebernehme(+li.dataset.i); } });
eingabe.addEventListener('keydown', e => {
  const offen = elVor.classList.contains('offen');
  if (offen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault(); vGewaehlt = true;
    vAktiv = (vAktiv + (e.key === 'ArrowDown' ? 1 : -1) + Math.min(40, vorschlaege.length)) % Math.min(40, vorschlaege.length);
    markiere(); return;
  }
  if (offen && e.key === 'Tab') { e.preventDefault(); uebernehme(vAktiv < 0 ? 0 : vAktiv); return; }
  if (offen && e.key === 'Enter' && vGewaehlt) { e.preventDefault(); uebernehme(vAktiv); return; }
  if (e.key === 'Escape') { elVor.classList.remove('offen'); return; }
  if (e.key === 'Enter') { e.preventDefault(); ausfuehrenEingabe(); return; }
  if (!offen && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && verlauf.length) {
    e.preventDefault();
    verlaufPos = Math.max(0, Math.min(verlauf.length, verlaufPos + (e.key === 'ArrowUp' ? -1 : 1)));
    eingabe.value = verlauf[verlaufPos] || '';
  }
});
function ausfuehrenEingabe() {
  const t = eingabe.value.trim(); if (!t) return;
  verlauf.push(t); verlaufPos = verlauf.length;
  elVor.classList.remove('offen');
  waehleReiter('protokoll');
  if (fuehreAus(t, 'eingabe')) {
    eingabe.value = '';
    const r = analysiere(t); // Objekt nach Erfolg auswählen (Name ist gültig)
    const o = r.obj || finde(t.split('.')[0].trim());
    if (o) auswahl = [o.name];
    nachAenderung();
  } else {
    nachAenderung();
  }
  elSig.innerHTML = '';
}
document.getElementById('knopfAusfuehren').addEventListener('click', ausfuehrenEingabe);

/* ══ Reiter, Protokoll, Baum, Klassenkarten ══════════════════════ */
function waehleReiter(r) {
  reiter = r;
  document.querySelectorAll('[data-reiter]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.reiter === r)));
  document.getElementById('rProtokoll').hidden = r !== 'protokoll';
  document.getElementById('rBaum').hidden = r !== 'baum';
  document.getElementById('rKlassen').hidden = r !== 'klassen';
  document.getElementById('protokollFuss').hidden = r !== 'protokoll';
  aktualisiereAnalyse();
  if (r === 'protokoll') { const box = document.getElementById('reiterInhalt'); box.scrollTop = box.scrollHeight; }
}
document.querySelectorAll('[data-reiter]').forEach(b => b.addEventListener('click', () => waehleReiter(b.dataset.reiter)));
elProt.addEventListener('click', e => {
  const z = e.target.closest('[data-text]'); if (!z) return;
  eingabe.value = z.dataset.text; eingabe.focus(); eingabe.setSelectionRange(eingabe.value.length, eingabe.value.length);
  status('Der Aufruf steht jetzt in der Eingabezeile. Ändere einen Wert und führe ihn aus.');
});
document.getElementById('knopfLeeren').addEventListener('click', () => { elProt.innerHTML = ''; });
document.getElementById('knopfKopieren').addEventListener('click', async () => {
  const text = [...elProt.querySelectorAll('.p-zeile, .p-hinweis')].map(z => z.dataset.text || z.textContent.replace(/^(Maus|Eingabe)/, '').trim()).filter(Boolean).join('\n');
  try { await navigator.clipboard.writeText(text); status('Das Protokoll wurde in die Zwischenablage kopiert.'); }
  catch (_) { status('Kopieren war nicht möglich. Markiere das Protokoll und kopiere es mit Strg+C.'); }
});
document.getElementById('rBaum').addEventListener('click', e => {
  const b = e.target.closest('[data-waehle]'); if (!b) return;
  auswahl = [b.dataset.waehle];
  nachAuswahl();
});
document.getElementById('rKlassen').addEventListener('change', e => {
  if (e.target.id === 'klassenWahl') { klassenWahl = e.target.value; zeigeKlassen(); }
});
document.getElementById('rKlassen').addEventListener('click', e => {
  const m = e.target.closest('.k-meth');
  if (m) {
    const name = m.dataset.methode;
    document.getElementById('methodenDoku').textContent = `${signatur(METHODEN[name])}: ${METHODEN[name].doku}`;
    const o = auswahl.length ? finde(auswahl[0]) : zustand.dok;
    if (o && hatMethode(o.klasse, name)) {
      eingabe.value = `${o.name}.${name}(` + (METHODEN[name].p.length ? '' : ')');
      eingabe.focus(); eingabe.setSelectionRange(eingabe.value.length, eingabe.value.length); zeigeVorschlaege();
    }
  }
});

/* ══ Datei ═══════════════════════════════════════════════════════ */
let plattformDownloads = null;
if (window.claude && typeof window.claude.use === 'function') {
  window.claude.use('downloads').then(d => { plattformDownloads = d; }).catch(() => {});
}
async function herunterladen(name, inhalt, typ) {
  if (plattformDownloads) {
    try { await plattformDownloads.save({ filename: name, data: new Blob([inhalt], { type: typ }) }); return true; }
    catch (_) { status('Die Datei wurde nicht gespeichert.'); return false; }
  }
  const url = URL.createObjectURL(new Blob([inhalt], { type: typ }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
document.getElementById('knopfSpeichern').addEventListener('click', () => {
  herunterladen('zeichnung.json', JSON.stringify({ format: 'objektzeichner', version: 1, zustand }, null, 2), 'application/json')
    .then(ok => { if (ok) status('Die Zeichnung wird als Datei „zeichnung.json“ gespeichert. Mit „Öffnen“ kannst du sie wieder laden.'); });
});
document.getElementById('knopfOeffnen').addEventListener('click', () => document.getElementById('dateiOeffnen').click());
document.getElementById('dateiOeffnen').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d.format !== 'objektzeichner' || !d.zustand || !d.zustand.dok) throw new Error();
      merkeUndo(); zustand = zustandPruefen(d.zustand); auswahl = [];
      logHinweis(`Datei „${f.name}“ geöffnet.`); nachAenderung();
    } catch (_) { logFehler(f.name, 'Diese Datei ist keine Zeichnung des Objekt-Zeichners.'); }
    e.target.value = '';
  };
  r.readAsText(f);
});
document.getElementById('knopfNeu').addEventListener('click', () => {
  const einst = zustand.einstellungen;
  merkeUndo(); zustand = neuerZustand(); zustand.einstellungen = Object.assign({}, einst, { auftrag: '' }); // Sperren bleiben, der Auftrag gehört zur alten Zeichnung auswahl = []; elProt.innerHTML = '';
  logHinweis('Neue Zeichnung: dokument1 : GRAFIKDOKUMENT'); nachAenderung();
  status('Neue Zeichnung begonnen. Aus Versehen? Mit „Rückgängig“ holst du die alte zurück.');
});
document.getElementById('knopfSvg').addEventListener('click', () => {
  const d = zustand.dok.a;
  const inhalt = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.Breite} ${d.Höhe}" width="${d.Breite}" height="${d.Höhe}">` +
    `<rect width="${d.Breite}" height="${d.Höhe}" fill="${cssFarbe(d.Hintergrundfarbe)}"/>` +
    zustand.objekte.map(objektSVG).join('').replace(/ pointer-events="[^"]*"/g, '').replace(/<line[^>]*stroke="transparent"[^>]*\/>/g, '') + '</svg>';
  herunterladen('zeichnung.svg', inhalt, 'image/svg+xml');
});

/* ══ Einstellungen (Lehrkraft) ═══════════════════════════════════ */
// ── Kennwort: steht als SHA-256-Prüfwert in lehrkraft.js, nicht in der Zeichnung ──
// eigene SHA-256-Umsetzung, weil crypto.subtle auf Servern ohne HTTPS fehlt
function sha256(text) {
  const b = Array.from(new TextEncoder().encode(text));
  const l = b.length * 8;
  b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i >= 4 ? 0 : (l >>> (i * 8)) & 0xff);
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < b.length; o += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [A, B, C, D, E, F, G, X] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (X + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0;
      const t2 = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      X = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A, B, C, D, E, F, G, X].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const pruefwert = kw => sha256('objektzeichner:' + kw);
// ältere Zeichnungen (Version vom 27.11.) hatten den Prüfwert noch in der Datei (FNV-1a)
function pruefwertAlt(t) { let h = 0x811c9dc5; for (const c of 'objektzeichner:' + t) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
const LEHRKRAFT = (() => { const l = window.OBJEKTZEICHNER_LEHRKRAFT; return l && typeof l.pruefwert === 'string' && /^[0-9a-f]{64}$/.test(l.pruefwert.trim()) ? l.pruefwert.trim() : null; })();
const istGeschuetzt = e => !!(e.geschuetzt || e.kennwort);
function kennwortStimmt(kw) {
  if (LEHRKRAFT && pruefwert(kw) === LEHRKRAFT) return true;
  const alt = zustand.einstellungen.kennwort;
  return !!alt && pruefwertAlt(kw) === alt;
}

const einstDialog = document.getElementById('einstDialog');
let einstVorher = null;
function oeffneEinstellungen() {
  einstVorher = document.activeElement;
  const e = zustand.einstellungen, geschuetzt = istGeschuetzt(e);
  einstDialog.hidden = false;
  document.getElementById('einstSperre').hidden = !geschuetzt;
  document.getElementById('einstInhalt').hidden = geschuetzt;
  document.getElementById('einstFehler').textContent = '';
  if (!geschuetzt) { fuelleEinstellungen(); return; }
  const moeglich = !!LEHRKRAFT || !!e.kennwort;
  const f = document.getElementById('einstKennwortPruefen');
  f.value = ''; f.disabled = !moeglich; document.getElementById('einstEntsperren').disabled = !moeglich;
  document.getElementById('einstSperreText').textContent = moeglich
    ? 'Diese Zeichnung ist mit dem Lehrkraft-Kennwort geschützt.'
    : 'Diese Zeichnung ist geschützt, aber neben index.html liegt keine eingerichtete Datei lehrkraft.js. Die Einstellungen lassen sich hier deshalb nicht entsperren.';
  if (moeglich) f.focus();
}
function fuelleEinstellungen() {
  const e = zustand.einstellungen;
  document.getElementById('einstSperre').hidden = true;
  document.getElementById('einstInhalt').hidden = false;
  document.getElementById('einstErzeugen').checked = e.erzeugen !== false;
  document.getElementById('einstAendern').checked = e.mausAendern !== false;
  document.getElementById('einstAuftrag').value = e.auftrag || '';
  const schutz = document.getElementById('einstSchutz');
  schutz.checked = istGeschuetzt(e) && !!LEHRKRAFT;
  schutz.disabled = !LEHRKRAFT;
  document.getElementById('einstSchutzInfo').textContent = LEHRKRAFT
    ? 'Das Kennwort steht in der Datei lehrkraft.js, nicht in dieser Zeichnung.'
    : 'Noch nicht möglich: Neben index.html liegt keine eingerichtete Datei lehrkraft.js. Lege sie unten an.';
  document.getElementById('dateiErgebnis').hidden = true;
  document.getElementById('neuFehler').textContent = '';
  ['neuKennwort1', 'neuKennwort2'].forEach(id => { document.getElementById(id).value = ''; });
  document.getElementById('einstErzeugen').focus();
}
function schliesseEinstellungen() { einstDialog.hidden = true; if (einstVorher && einstVorher.focus) einstVorher.focus(); }
document.getElementById('knopfEinstellungen').addEventListener('click', oeffneEinstellungen);
einstDialog.addEventListener('click', e => { if (e.target === einstDialog || e.target.closest('[data-dialog="abbrechen"]')) schliesseEinstellungen(); });
function entsperren() {
  const f = document.getElementById('einstKennwortPruefen');
  if (kennwortStimmt(f.value)) fuelleEinstellungen();
  else { document.getElementById('einstFehler').textContent = 'Das Kennwort stimmt nicht.'; f.select(); }
}
document.getElementById('einstEntsperren').addEventListener('click', entsperren);
document.getElementById('einstKennwortPruefen').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); entsperren(); } });
document.getElementById('einstUebernehmen').addEventListener('click', () => {
  const e = zustand.einstellungen;
  e.erzeugen = document.getElementById('einstErzeugen').checked;
  e.mausAendern = document.getElementById('einstAendern').checked;
  e.auftrag = document.getElementById('einstAuftrag').value.trim();
  if (LEHRKRAFT) { e.geschuetzt = document.getElementById('einstSchutz').checked; delete e.kennwort; }
  if (!e.erzeugen) setzeWerkzeug('auswahl');
  zug = null; vorschau = null;
  schliesseEinstellungen();
  logHinweis(`Einstellungen geändert: Objekte erzeugen ${e.erzeugen ? 'erlaubt' : 'gesperrt'}, Ändern mit der Maus ${e.mausAendern ? 'erlaubt' : 'gesperrt'}${istGeschuetzt(e) ? ', mit Lehrkraft-Kennwort geschützt' : ''}.`);
  status('Einstellungen übernommen. Mit „Speichern“ sicherst du sie zusammen mit der Zeichnung.');
  nachAenderung();
});

// Datei lehrkraft.js erzeugen
function lehrkraftDatei(pw) {
  return ['// Objekt-Zeichner – Lehrkraft-Kennwort',
    '// Diese Datei liegt im selben Ordner wie index.html (z. B. auf dem Schulserver).',
    '// Sie gilt für alle geschützten Zeichnungen und enthält nur einen Prüfwert (SHA-256), nicht das Kennwort.',
    '// Neues Kennwort: index.html → „Einstellungen“ → „Lehrkraft-Kennwort festlegen oder ändern“.',
    'window.OBJEKTZEICHNER_LEHRKRAFT = {',
    `  pruefwert: "${pruefwert(pw)}"`,
    '};', ''].join('\n');
}
document.getElementById('knopfDateiErzeugen').addEventListener('click', () => {
  const a = document.getElementById('neuKennwort1').value, b = document.getElementById('neuKennwort2').value;
  const fehler = document.getElementById('neuFehler');
  if (a.length < 6) { fehler.textContent = 'Das Kennwort muss mindestens 6 Zeichen lang sein.'; return; }
  if (a !== b) { fehler.textContent = 'Die beiden Eingaben stimmen nicht überein.'; return; }
  fehler.textContent = '';
  document.getElementById('dateiInhalt').value = lehrkraftDatei(a);
  document.getElementById('dateiErgebnis').hidden = false;
});
document.getElementById('knopfDateiKopieren').addEventListener('click', async () => {
  const t = document.getElementById('dateiInhalt');
  try { await navigator.clipboard.writeText(t.value); document.getElementById('neuFehler').textContent = 'Inhalt kopiert.'; }
  catch (_) { t.select(); document.getElementById('neuFehler').textContent = 'Kopieren nicht möglich – der Text ist markiert, kopiere ihn mit Strg+C.'; }
});
document.getElementById('knopfDateiLaden').addEventListener('click', () => herunterladen('lehrkraft.js', document.getElementById('dateiInhalt').value, 'text/javascript'));

document.getElementById('auftragKnopf').addEventListener('click', e => {
  const box = document.getElementById('auftragBox'), zu = !box.classList.contains('eingeklappt');
  box.classList.toggle('eingeklappt', zu);
  const t = zu ? 'Arbeitsauftrag anzeigen' : 'Arbeitsauftrag einklappen';
  e.currentTarget.setAttribute('aria-label', t); e.currentTarget.title = t;
  e.currentTarget.setAttribute('aria-expanded', String(!zu));
});

/* ══ Eingebaute Übungen (uebungen.js) ═══════════════════════════ */
const UEBUNGEN = Array.isArray(window.OBJEKTZEICHNER_UEBUNGEN) ? window.OBJEKTZEICHNER_UEBUNGEN : [];
const uebDialog = document.getElementById('uebDialog');
let uebVorher = null;
// Übungen mit Sperren werden automatisch mit dem Lehrkraft-Kennwort geschützt, sobald eine
// eingerichtete lehrkraft.js vorhanden ist (Schulserver). Ohne sie bleiben sie frei (Online-Fassung).
// Abschalten je Übung in uebungen.js mit  schutz: false
const mitSperre = e => e.erzeugen === false || e.mausAendern === false;
const wirdGeschuetzt = u => !!LEHRKRAFT && u.schutz !== false && mitSperre((u.zustand && u.zustand.einstellungen) || {});
function sperrText(e, geschuetzt) {
  const t = [];
  if (e.erzeugen === false) t.push('keine neuen Objekte');
  if (e.mausAendern === false) t.push('Ändern nur mit Punktnotation');
  if (geschuetzt) t.push('mit Lehrkraft-Kennwort geschützt');
  return t.length ? t.join(', ') : 'keine Sperren';
}
function oeffneUebungen() {
  uebVorher = document.activeElement;
  const liste = document.getElementById('uebListe');
  liste.innerHTML = UEBUNGEN.length ? UEBUNGEN.map((u, i) =>
    `<li><div class="ueb-text"><div class="ueb-titel">${esc(u.titel)}<span class="ueb-stufe">${esc(u.stufe || '')}</span></div>` +
    `<div class="neben">${esc(u.beschreibung || '')}</div><div class="klein ueb-sperre">${esc(sperrText((u.zustand && u.zustand.einstellungen) || {}, wirdGeschuetzt(u)))}</div></div>` +
    `<button class="knopf" type="button" data-uebung="${i}">Laden</button></li>`).join('')
    : '<li>Es wurden keine Übungen gefunden (Datei uebungen.js fehlt).</li>';
  uebDialog.hidden = false;
  const erster = liste.querySelector('button'); if (erster) erster.focus();
}
function schliesseUebungen() { uebDialog.hidden = true; if (uebVorher && uebVorher.focus) uebVorher.focus(); }
function ladeUebung(i) {
  const u = UEBUNGEN[i]; if (!u) return;
  merkeUndo();
  const einst = zustand.einstellungen;
  zustand = zustandPruefen(JSON.parse(JSON.stringify(u.zustand)));
  if (wirdGeschuetzt(u)) zustand.einstellungen.geschuetzt = true;
  // Rückgängig nach dem Laden soll die Einstellungen der Übung nicht übernehmen
  undoStapel[undoStapel.length - 1] = JSON.stringify(Object.assign(JSON.parse(undoStapel[undoStapel.length - 1]), { einstellungen: einst }));
  auswahl = []; zug = null; vorschau = null; aktion = null;
  setzeWerkzeug('auswahl');
  elProt.innerHTML = '';
  logHinweis(`Übung „${u.titel}“ geladen.`);
  schliesseUebungen();
  setzeAnalyse(true); waehleReiter('protokoll');
  nachAenderung();
  status('Klicke ein Objekt an: In der Objektkarte rechts siehst du seinen Namen und seine Attributwerte.');
}
document.getElementById('knopfUebungen').addEventListener('click', oeffneUebungen);
uebDialog.addEventListener('click', e => {
  if (e.target === uebDialog || e.target.closest('[data-dialog="abbrechen"]')) { schliesseUebungen(); return; }
  const b = e.target.closest('[data-uebung]'); if (b) ladeUebung(+b.dataset.uebung);
});

/* ══ Zurücksetzen auf den Grundzustand ══════════════════════════ */
const resetDialog = document.getElementById('resetDialog');
let resetVorher = null;
function oeffneReset() {
  resetVorher = document.activeElement;
  // Zurücksetzen ist immer ohne Kennwort möglich (auch bei geschützten Zeichnungen),
  // damit die Kinder trotz Speicherung im Browser selbstständig neu beginnen können.
  resetDialog.hidden = false;
  document.getElementById('resetBestaetigen').focus();
}
function schliesseReset() { resetDialog.hidden = true; if (resetVorher && resetVorher.focus) resetVorher.focus(); }
function zuruecksetzen() {
  zustand = neuerZustand();
  auswahl = []; zug = null; vorschau = null; aktion = null;
  undoStapel.length = 0; verlauf.length = 0; verlaufPos = 0;
  raster = false; document.getElementById('knopfRaster').checked = false;
  try { localStorage.removeItem(SPEICHER); } catch (_) { /* egal */ }
  elProt.innerHTML = '';
  eingabe.value = ''; elSig.innerHTML = '';
  klassenWahl = null;
  setzeWerkzeug('auswahl');
  setzeAnalyse(false); waehleReiter('protokoll');
  logHinweis('Neue Zeichnung: dokument1 : GRAFIKDOKUMENT');
  nachAenderung();
  status('Der Objekt-Zeichner wurde zurückgesetzt. Alle Schaltflächen sind wieder freigegeben.');
}
function resetBestaetigen() {
  resetDialog.hidden = true;
  zuruecksetzen();
}
document.getElementById('knopfReset').addEventListener('click', oeffneReset);
resetDialog.addEventListener('click', e => { if (e.target === resetDialog || e.target.closest('[data-dialog="abbrechen"]')) schliesseReset(); });
document.getElementById('resetBestaetigen').addEventListener('click', resetBestaetigen);

/* ══ Analysebereich ein-/ausblenden ═════════════════════════════ */
const knopfAnalyse = document.getElementById('knopfAnalyse');
function setzeAnalyse(an) {
  document.querySelector('.app').classList.toggle('ohne-analyse', !an);
  knopfAnalyse.setAttribute('aria-pressed', String(an));
  document.getElementById('analyseText').textContent = an ? 'Analyse ausblenden' : 'Analyse einblenden';
  requestAnimationFrame(zeichneAuswahl);
}
knopfAnalyse.addEventListener('click', () => setzeAnalyse(knopfAnalyse.getAttribute('aria-pressed') !== 'true'));
// Analyse ist beim Start immer ausgeblendet (siehe class="app ohne-analyse" im HTML)

/* ══ Ablauf ══════════════════════════════════════════════════════ */
function speichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(zustand)); } catch (_) { /* Speicher nicht verfügbar */ } }
function nachAuswahl() { zeichneAuswahl(); aktualisiereLeisten(); aktualisiereAnalyse(); if (reiter === 'baum') zeigeBaum(); }
function nachAenderung() { auswahl = auswahl.filter(n => finde(n)); zeichne(); aktualisiereLeisten(); aktualisiereAnalyse(); speichern(); }

try { const s = localStorage.getItem(SPEICHER); if (s) { const z = JSON.parse(s); if (z && z.dok && Array.isArray(z.objekte)) zustand = zustandPruefen(z); } } catch (_) { /* neu beginnen */ }
window.addEventListener('resize', zeichneAuswahl);
logHinweis(zustand.objekte.length ? 'Deine letzte Zeichnung wurde wiederhergestellt.' : 'Neue Zeichnung: dokument1 : GRAFIKDOKUMENT');
setzeWerkzeug('auswahl');
nachAenderung();

// für Tests
window.objektzeichner = { fuehreAus: t => { const ok = fuehreAus(t, 'eingabe'); nachAenderung(); return ok; }, analysiere, zustand: () => zustand };
})();
