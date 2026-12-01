// Objekt-Zeichner – Lehrkraft-Kennwort
// ------------------------------------------------------------------
// Diese Datei liegt im selben Ordner wie index.html (z. B. auf dem Schulserver).
// Sie gilt für ALLE Zeichnungen, die mit „Einstellungen mit dem Lehrkraft-Kennwort
// schützen“ gespeichert wurden. In den Zeichnungen selbst steht kein Kennwort.
//
// Hier steht nur ein Prüfwert (SHA-256), nicht das Kennwort selbst.
// Kennwort festlegen oder ändern:
//   1. index.html öffnen → „Einstellungen“ → „Lehrkraft-Kennwort festlegen oder ändern“
//   2. neues Kennwort eingeben → „Datei erzeugen“ → herunterladen
//   3. diese Datei durch die neue ersetzen und die Seite neu laden
//
// Solange der Prüfwert leer ist, ist kein Kennwortschutz eingerichtet.
window.OBJEKTZEICHNER_LEHRKRAFT = {
  pruefwert: ""
};
