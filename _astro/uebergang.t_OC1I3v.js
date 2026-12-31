// Gleitende Übergänge zwischen den Seiten (Werk aus der Galerie, Flyer und Fallblatt-Tafel der Event-Ecke).
// Dieses Skript steht im Kopf jeder Seite und läuft sofort, damit es vor dem ersten Zeichnen bereit ist.
// Es setzt auf <html> eine Klasse, nur wenn der Seitenwechsel zum Übergang passt; die Namen der
// gleitenden Elemente gelten nur mit dieser Klasse (src/styles/global.css). So gleitet nichts,
// wenn man z. B. von den Events zum Kontakt wechselt.
(function () {
  if (!("onpagereveal" in window)) return;
  var root = document.documentElement;
  var lang = function (p) {
    return p === "/en" || p.indexOf("/en/") === 0 ? "en" : "de";
  };
  var isGallery = function (p) {
    return p === "/" || p === "/en/" || p === "/en";
  };
  var isWork = function (p) {
    return /^\/(werke|en\/works)\/[^/]+\/$/.test(p);
  };
  var isEvents = function (p) {
    return p === "/events/" || p === "/en/events/";
  };
  var pathOf = function (u) {
    try {
      return new URL(u, location.href).pathname;
    } catch (e) {
      return "";
    }
  };
  var here = location.pathname;
  // aus dem Seitenspeicher des Browsers wiederhergestellt (dann ist die Seite noch wie beim Weggehen)
  var restored = false;
  addEventListener("pageshow", function (e) {
    restored = e.persisted;
  });
  var clearAfter = function (vt, fn) {
    vt.finished.then(fn, fn);
  };

  // Letzter angeklickter Link: Ersatz, wo der Browser das Ziel nicht verrät
  var lastHref = "";
  addEventListener(
    "click",
    function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      lastHref = a ? a.href : "";
    },
    true,
  );

  // Weggehen: auf der Werkseite gleitet das Bild nur zurück in die Galerie
  addEventListener("pageswap", function (e) {
    root.classList.remove("vt-werk", "vt-flyer", "vt-tafel", "vt-tafel-zurueck");
    if (!e.viewTransition) return;
    var to = pathOf(
      (e.activation && e.activation.entry && e.activation.entry.url) ||
        lastHref,
    );
    if (isWork(here) && isGallery(to) && lang(to) === lang(here))
      root.classList.add("vt-werk");
    // Eventseite zurück zur Galerie: Flyer und Fallblatt-Tafel gleiten zurück an die Wand, aber nur, wenn man
    // über die Event-Ecke gekommen ist (dann ist ihr Platz gespeichert) und nur, was zu sehen ist. Ist keines
    // zu sehen, gleitet nichts, und der gespeicherte Platz wird nicht gebraucht.
    if (isEvents(here) && isGallery(to)) {
      var inView = function (sel) {
        var el = document.querySelector(sel);
        var r = el && el.getBoundingClientRect();
        return !!r && r.bottom > 0 && r.top < innerHeight && r.width > 0;
      };
      var back = lang(to) === lang(here) && pinboardStored();
      var flyer = back && inView(".flyer__pic--board");
      var panel = back && inView(".departures__board--next");
      if (flyer) root.classList.add("vt-flyer");
      if (panel) root.classList.add("vt-tafel");
      if (!flyer && !panel)
        try {
          if (pinboardStored()) sessionStorage.removeItem("jessik:zurueck");
        } catch (err) {}
    }
  });

  // Über die Event-Ecke gekommen? within: vor höchstens so vielen ms
  function pinboardStored(within) {
    try {
      var d = JSON.parse(sessionStorage.getItem("jessik:zurueck") || "null");
      if (!d || d.from !== "pinnwand") return false;
      return !within || (!!d.flap && Date.now() - d.t < within);
    } catch (e) {
      return false;
    }
  }

  // Ankommen
  addEventListener("pagereveal", function (e) {
    root.classList.remove("vt-werk", "vt-flyer", "vt-tafel", "vt-tafel-zurueck");
    var vt = e.viewTransition;
    if (!vt) return;
    var act = window.navigation && navigation.activation;
    var known = !!(act && act.from && act.from.url);
    var from = pathOf(known ? act.from.url : document.referrer);
    if (isWork(here) && isGallery(from)) root.classList.add("vt-werk");
    if (isEvents(here) && isGallery(from)) {
      root.classList.add("vt-flyer");
      // nur aus der Event-Ecke, nicht über das Menü: dort gibt es keine Tafel, die gleiten könnte
      if (pinboardStored(20000)) root.classList.add("vt-tafel");
    }
    if (isGallery(here)) root.classList.add("vt-tafel-zurueck");
    // Zurück in die Galerie: der Browser verrät die vorige Seite nicht immer, darum zählt dann der Speicher
    if (isGallery(here) && (isWork(from) || isEvents(from) || !known))
      comeBack(known ? from : "");
    clearAfter(vt, function () {
      root.classList.remove("vt-werk", "vt-flyer", "vt-tafel", "vt-tafel-zurueck");
    });
  });

  // Zurück von einer Werkseite in die neu geladene Galerie: Ziel ist das Bild an der Wand bzw. das
  // Vorschaubild in der Liste. Den Platz hat die Galerie beim Öffnen gespeichert (src/lib/tour/gallery.ts,
  // openWork; src/components/WorkList.astro). Aus dem Seitenspeicher des Browsers kümmert sich die
  // Galerie selbst darum (dann ist hier nichts gespeichert).
  function comeBack(from) {
    // Aus dem Seitenspeicher: die Galerie hat ihre Abbilder noch und kümmert sich selbst darum, auch um
    // den gespeicherten Platz (src/lib/tour/gallery.ts). Zweimal derselbe Name liesse den ganzen
    // Übergang ausfallen.
    if (document.querySelector(".werk-zurueck-da")) return;
    var raw;
    try {
      raw = sessionStorage.getItem("jessik:zurueck");
      sessionStorage.removeItem("jessik:zurueck");
    } catch (e) {
      return;
    }
    if (
      !raw ||
      restored ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    var d;
    try {
      d = JSON.parse(raw);
    } catch (e) {
      return;
    }
    if (!d || Date.now() - d.t > 30 * 60 * 1000) return;
    if (d.from === "pinnwand") return flyerBack(d, from);
    if (!d.slug) return;
    if (from && from.split("/").filter(Boolean).pop() !== d.slug) return;
    root.classList.add("vt-werk");
    if (d.from === "liste") {
      var st = document.createElement("style");
      var sel = 'a.item[href$="/' + d.slug + '/"] .thumb';
      st.textContent =
        sel +
        " { view-transition-name: werk-rahmen; } " +
        sel +
        " img { view-transition-name: werk-bild; }";
      document.head.appendChild(st);
      return;
    }
    // Tour: Abbilder von Rahmen und Bild an der Wand, genau dort, wo sie beim Weggehen hingen. Die Tour
    // blendet sie aus, sobald der Raum dahinter wieder gezeichnet ist (src/components/tour/Tour.astro).
    if (!d.frame || !d.pic || d.vw !== innerWidth || d.vh !== innerHeight)
      return;
    if (new URLSearchParams(location.search).get("werk") !== d.slug) return;
    var make = function (part, name) {
      var img = document.createElement("img");
      img.className = "werk-zurueck";
      img.alt = "";
      img.src = part.shot;
      img.style.cssText =
        "position:fixed;pointer-events:none;z-index:5;transition:opacity .45s ease;view-transition-name:" +
        name +
        ";" +
        "left:" +
        part.box.x +
        "px;top:" +
        part.box.y +
        "px;width:" +
        part.box.w +
        "px;height:" +
        part.box.h +
        "px";
      (document.body || root).appendChild(img);
      return img;
    };
    var imgs = [make(d.frame, "werk-rahmen"), make(d.pic, "werk-bild")];
    // Darunter der ganze Raum, wie er beim Weggehen aussah, bis die Galerie wieder steht
    if (d.room) {
      var room = make(d.room, "none");
      room.style.zIndex = "4";
      imgs.push(room);
    }
    fallback(imgs);
  }

  // Zurück von der Eventseite: Flyer und Fallblatt-Tafel gleiten an ihren Platz an der Wand. Darunter der
  // Raum, wie er beim Weggehen aussah (ohne die beiden), bis die Galerie wieder steht.
  function flyerBack(d, from) {
    if (from && !isEvents(from)) return;
    if (!(d.flyer || d.flap) || !d.room || d.vw !== innerWidth || d.vh !== innerHeight)
      return;
    var q = new URLSearchParams(location.search);
    if (q.get("ort") !== "pinnwand") return;
    // In der Liste gibt es keine Pinnwand (src/components/ViewToggle.astro)
    var view = q.get("ansicht");
    try {
      if (!view) view = localStorage.getItem("jessik:view:gallery");
    } catch (e) {}
    if (view === "liste" || view === "list") return;
    var make = function (part, name, z) {
      var img = document.createElement("img");
      img.className = "werk-zurueck";
      img.dataset.teil = name;
      img.alt = "";
      img.src = part.shot;
      var b = part.box;
      img.style.cssText =
        "position:fixed;pointer-events:none;object-fit:fill;transition:opacity .45s ease;z-index:" +
        z +
        ";view-transition-name:" +
        name +
        ";left:" +
        b.x +
        "px;top:" +
        b.y +
        "px;width:" +
        b.w +
        "px;height:" +
        b.h +
        "px;transform:rotate(" +
        (b.angle || 0) +
        "rad)";
      (document.body || root).appendChild(img);
      return img;
    };
    var imgs = [make(d.room, "none", 4)];
    if (d.flyer) imgs.push(make(d.flyer, "flyer-vorne", 5));
    if (d.flap) imgs.push(make(d.flap, "tafel", 5));
    fallback(imgs);
  }

  // Sicherheitsnetz, falls die Tour nicht startet
  function fallback(imgs) {
    setTimeout(function () {
      imgs.forEach(function (img) {
        img.style.opacity = "0";
        setTimeout(function () {
          img.remove();
        }, 500);
      });
    }, 8000);
  }
})();
