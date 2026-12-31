// Kontaktseite öffnet die Tour in der Kontakt-Ecke (Entscheid 21.12.2026). Läuft im Kopf der Seite, bevor
// sie gezeichnet wird, damit nichts aufblitzt. Die normale Seite bleibt: ohne JavaScript, bei «Weniger
// Bewegung», wenn jemand die Liste gewählt hat, ohne 3D im Browser, mit «?seite» oder einem Sprungziel (#…).
(() => {
  try {
    const u = new URL(location.href);
    if (u.searchParams.has('seite') || u.hash) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (localStorage.getItem('jessik:view:gallery') === 'list') return;
    const c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) return;
    const home = document.documentElement.lang.startsWith('en') ? '/en/' : '/';
    location.replace(`${home}?ansicht=tour&ort=empfang`);
  } catch {
    // dann eben die normale Seite
  }
})();
