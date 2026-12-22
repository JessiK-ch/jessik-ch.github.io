// Sprache halten (Entscheid 22.12.2026): wer mittendrin auf Englisch wechselt und dann zurückgeht, bekäme aus dem
// Verlauf oder dem Seitenspeicher des Browsers die deutsche Fassung. Hier merkt sich der Tab die zuletzt gewählte
// Sprache; nur beim Zurück- und Vorwärtsgehen führt eine Seite in der anderen Sprache auf ihr Gegenstück.
// Ein angeklickter Link und «DE / EN» gelten immer. Steht im Kopf, damit nichts in der falschen Sprache aufblitzt.
(() => {
  const KEY = 'jessik:sprache';
  const here = location.pathname === '/en' || location.pathname.startsWith('/en/') ? 'en' : 'de';
  const swap = () => {
    try {
      const want = sessionStorage.getItem(KEY);
      if (!want || want === here) return;
      const alt = document.querySelector(`link[rel="alternate"][hreflang="${want}"]`);
      if (alt) location.replace(new URL(alt.href).pathname + location.search + location.hash);
    } catch {
      // ohne Speicher: Seite bleibt, wie sie ist
    }
  };
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'back_forward') swap();
  else
    try {
      sessionStorage.setItem(KEY, here);
    } catch {
      // ohne Speicher
    }
  addEventListener('pageshow', (e) => {
    if (e.persisted) swap();
  });
})();
