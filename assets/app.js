(function () {
  "use strict";

  const inhalt = document.getElementById("inhalt");
  const suche = document.getElementById("suche");
  const alphabetNav = document.getElementById("alphabet");
  const anzahl = document.getElementById("anzahl");

  let begriffe = [];   // Hauptbegriffe
  let index = [];      // Hauptbegriffe + Unterbegriffe, flach für die Suche
  const nachSlug = new Map();

  const slug = (s) => s.toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const buchstabe = (s) => {
    const b = norm(s).charAt(0).toUpperCase();
    return /[A-Z]/.test(b) ? b : "#";
  };

  const vergleich = (a, b) => a.begriff.localeCompare(b.begriff, "de", { sensitivity: "base" });

  function laden() {
    fetch("begriffe.yaml", { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((text) => {
        const daten = jsyaml.load(text) || [];
        begriffe = daten.filter((e) => e && e.begriff).map((e) => ({
          begriff: String(e.begriff).trim(),
          erklaerung: String(e.erklaerung || "").trim(),
          siehe_auch: e.siehe_auch || [],
          unterbegriffe: (e.unterbegriffe || []).filter((u) => u && u.begriff).map((u) => ({
            begriff: String(u.begriff).trim(),
            erklaerung: String(u.erklaerung || "").trim(),
          })),  // Unterbegriffe bleiben in der Reihenfolge aus der Datei
        })).sort(vergleich);

        begriffe.forEach((e) => {
          e.slug = slug(e.begriff);
          nachSlug.set(e.slug, e);
          index.push({ begriff: e.begriff, erklaerung: e.erklaerung, slug: e.slug });
          e.unterbegriffe.forEach((u) => {
            u.slug = slug(u.begriff);
            index.push({ begriff: u.begriff, erklaerung: u.erklaerung, slug: e.slug, anker: u.slug, ober: e.begriff });
          });
        });
        index.sort(vergleich);

        const n = index.length - begriffe.length;
        anzahl.textContent = `${begriffe.length} Begriffe` + (n ? ` · ${n} Unterbegriffe` : "");
        route();
      })
      .catch((err) => {
        inhalt.innerHTML = `<p class="leer">Die Begriffe konnten nicht geladen werden (${esc(err.message)}).</p>`;
      });
  }

  function alphabetZeichnen(vorhanden) {
    const buchstaben = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    alphabetNav.innerHTML = buchstaben.map((b) =>
      vorhanden.has(b) ? `<a href="#/" data-b="${b}">${b}</a>` : `<span>${b}</span>`).join("");
  }

  alphabetNav.addEventListener("click", (ev) => {
    const a = ev.target.closest("a[data-b]");
    if (!a) return;
    ev.preventDefault();
    if (suche.value) { suche.value = ""; }
    if (location.hash !== "#/" && location.hash !== "") { location.hash = "#/"; }
    else zeigeListe();
    requestAnimationFrame(() => {
      const ziel = document.getElementById("buchstabe-" + a.dataset.b);
      if (ziel) ziel.scrollIntoView({ behavior: "smooth" });
    });
  });

  function hervorheben(text, q) {
    if (!q) return esc(text);
    const t = norm(text), i = t.indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }

  function link(e) { return "#/" + e.slug + (e.anker ? "/" + e.anker : ""); }

  function zeigeListe() {
    const q = norm(suche.value.trim());
    let treffer;
    if (q) {
      // Treffer im Namen zuerst, danach Treffer in der Erklärung
      const imNamen = index.filter((e) => norm(e.begriff).includes(q));
      const imText = index.filter((e) => !norm(e.begriff).includes(q) && norm(e.erklaerung).includes(q));
      treffer = imNamen.concat(imText);
    } else {
      treffer = begriffe;
    }

    alphabetZeichnen(new Set(begriffe.map((e) => buchstabe(e.begriff))));

    if (!treffer.length) {
      inhalt.innerHTML = `<p class="leer">Kein Begriff gefunden für „${esc(suche.value)}“.</p>`;
      return;
    }

    const eintrag = (e) => `<li><a href="${link(e)}">
        <span class="name">${hervorheben(e.begriff, q)}</span>${e.ober ? `<span class="tag">in ${esc(e.ober)}</span>` : ""}
        <span class="kurz">${esc(e.erklaerung)}</span></a></li>`;

    if (q) {
      inhalt.innerHTML = `<ul class="liste">${treffer.map(eintrag).join("")}</ul>`;
      return;
    }

    const gruppen = new Map();
    treffer.forEach((e) => {
      const b = buchstabe(e.begriff);
      if (!gruppen.has(b)) gruppen.set(b, []);
      gruppen.get(b).push(e);
    });
    inhalt.innerHTML = [...gruppen].map(([b, liste]) =>
      `<section class="gruppe"><h2 id="buchstabe-${b}">${b}</h2><ul class="liste">${liste.map(eintrag).join("")}</ul></section>`
    ).join("");
  }

  function zeigeBegriff(e, anker) {
    alphabetZeichnen(new Set(begriffe.map((x) => buchstabe(x.begriff))));
    document.title = e.begriff + " – Glossar";
    const siehe = e.siehe_auch.map((name) => {
      const ziel = nachSlug.get(slug(String(name)));
      return ziel ? `<a href="#/${ziel.slug}">${esc(ziel.begriff)}</a>` : "";
    }).filter(Boolean);

    inhalt.innerHTML = `
      <a class="zurueck" href="#/">← Alle Begriffe</a>
      <article class="eintrag">
        <h1>${esc(e.begriff)}</h1>
        <div class="text">${absaetze(e.erklaerung)}</div>
        ${e.unterbegriffe.length ? `<h3>Unterbegriffe</h3><div class="unter">${e.unterbegriffe.map((u) =>
          `<section class="karte" id="u-${u.slug}"><h4>${esc(u.begriff)}</h4>${absaetze(u.erklaerung)}</section>`).join("")}</div>` : ""}
        ${siehe.length ? `<h3>Siehe auch</h3><div class="chips">${siehe.join("")}</div>` : ""}
      </article>`;

    if (anker) {
      const karte = document.getElementById("u-" + anker);
      if (karte) {
        karte.classList.add("markiert");
        requestAnimationFrame(() => karte.scrollIntoView({ behavior: "smooth", block: "center" }));
        return;
      }
    }
    window.scrollTo(0, 0);
  }

  function absaetze(text) {
    return text.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join("");
  }

  function route() {
    const teile = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    const e = teile[0] && nachSlug.get(teile[0]);
    if (e) {
      zeigeBegriff(e, teile[1]);
    } else {
      document.title = "Glossar";
      zeigeListe();
    }
  }

  suche.addEventListener("input", () => {
    if (location.hash && location.hash !== "#/") {
      history.replaceState(null, "", "#/");
    }
    document.title = "Glossar";
    zeigeListe();
  });

  window.addEventListener("hashchange", route);
  laden();
})();
