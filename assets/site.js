/* Renders the website from content/config.js and the .bib files in bib/.
   You should not need to edit this file to update content. */
(function () {
  "use strict";
  const SITE = window.SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Text from config.js: *word* becomes italic and [text](https://...) becomes a link that opens in a new tab.
  const rich = (t) => esc(t || "")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  const BIB_FILES = {
    pubs: ["bib/bib.articles.bib", "bib/bib.proceedings.bib", "bib/bib.theses.bib", "bib/bib.software.bib"],
    talks: ["bib/bib.talks.bib", "bib/bib.seminars.bib"]
  };
  const ME = /Orcinha/;           // how my name appears in author lists
  const MY_NAME = "M. Orcinha";   // how the site writes it, whatever the .bib entry says
  const KEYWORD = "ORCINHA";      // only entries with this keyword are shown

  /* ------------------------------------------------------------------ */
  /* BibTeX parsing                                                       */
  /* ------------------------------------------------------------------ */
  function parseBib(text) {
    text = text.split("\n").filter((l) => !/^\s*%/.test(l)).join("\n");
    const out = [];
    let i = 0;
    while ((i = text.indexOf("@", i)) !== -1) {
      const m = /^@(\w+)\s*\{\s*([^,\s]+)\s*,/.exec(text.slice(i));
      if (!m) { i++; continue; }
      const entry = { type: m[1].toLowerCase(), key: m[2] };
      let p = i + m[0].length, depth = 1;
      // read fields until the entry's closing brace
      while (p < text.length && depth > 0) {
        const fm = /^\s*(\w+)\s*=\s*/.exec(text.slice(p));
        if (!fm) {
          if (text[p] === "}") { depth = 0; p++; break; }
          p++; continue;
        }
        p += fm[0].length;
        let val = "";
        if (text[p] === "{") {
          let d = 0, s = p;
          for (; p < text.length; p++) {
            if (text[p] === "{" && text[p - 1] !== "\\") d++;
            else if (text[p] === "}" && text[p - 1] !== "\\") { d--; if (d === 0) { p++; break; } }
          }
          val = text.slice(s + 1, p - 1);
        } else if (text[p] === '"') {
          const e = text.indexOf('"', p + 1); val = text.slice(p + 1, e); p = e + 1;
        } else {
          const vm = /^[^,}\s]+/.exec(text.slice(p)); val = vm ? vm[0] : ""; p += val.length;
        }
        const name = fm[1].toLowerCase();
        entry[name === "type" ? "type_field" : name] = val.replace(/\s+/g, " ").trim();
        const rest = /^\s*,?/.exec(text.slice(p)); p += rest[0].length;
      }
      out.push(entry);
      i = p;
    }
    return out;
  }

  const ACC = { '"': { a: "ä", o: "ö", u: "ü", e: "ë", i: "ï", A: "Ä", O: "Ö", U: "Ü" },
    "'": { a: "á", e: "é", i: "í", o: "ó", u: "ú", c: "ć", E: "É" },
    "`": { a: "à", e: "è", i: "ì", o: "ò", u: "ù" },
    "~": { a: "ã", o: "õ", n: "ñ", A: "Ã", O: "Õ" },
    "^": { a: "â", e: "ê", i: "î", o: "ô", u: "û" },
    c: { c: "ç", C: "Ç" } };
  const GREEK = { phi: "φ", Phi: "Φ", alpha: "α", beta: "β", gamma: "γ", mu: "μ", pi: "π", sim: "~", times: "×", pm: "±", bar: "" };
  function tex(s) {
    if (!s) return "";
    s = s.replace(/\\enquote\{([^}]*)\}/g, "“$1”")
      .replace(/\\textendash\b\s?|--/g, "–").replace(/\\textemdash\b\s?|---/g, "—")
      .replace(/\\&/g, "&").replace(/\\%/g, "%").replace(/\\_/g, "_")
      .replace(/\{?\\(["'`~^])\{?\\?(\w)\}?\}?/g, (m, a, l) => (ACC[a] && ACC[a][l]) || l)
      .replace(/\{?\\c\{?(\w)\}?\}?/g, (m, l) => ACC.c[l] || l)
      .replace(/\$([^$]*)\$/g, (m, x) => x.replace(/\^\{?\+\}?/g, "⁺").replace(/\^\{?-\}?/g, "⁻")
        .replace(/\\(\w+)/g, (q, w) => (w in GREEK ? GREEK[w] : w)).replace(/[{}^_]/g, ""))
      .replace(/\\(\w+)/g, "$1").replace(/[{}]/g, "");
    return s.trim();
  }
  function authors(a) {
    if (!a) return [];
    return a.split(/\s+and\s+/).map((p) => {
      p = tex(p);
      if (p === "others") return "et al.";
      if (p.includes(",")) {
        const [fam, giv] = p.split(",").map((x) => x.trim());
        const ini = giv.split(/\s+/).filter(Boolean).map((w) => w.split("-").map((x) => x[0] + ".").join("-")).join(" ");
        return (ini + " " + fam).trim();
      }
      return p;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Turning bib entries into publications and talks                      */
  /* ------------------------------------------------------------------ */
  const KIND = { article: "Journal", proceedings: "Proceedings", software: "Software & data", thesis: "Thesis" };
  const topicKeys = Object.keys(SITE.topics);
  const kwRegex = {};
  topicKeys.forEach((k) => {
    kwRegex[k] = (SITE.topics[k].keywords || []).map((w) => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  });

  function topicsFor(p) {
    const t = [];
    topicKeys.forEach((k) => {
      const cfg = SITE.topics[k];
      if ((cfg.exclude || []).includes(p.key)) return;
      if ((cfg.include || []).includes(p.key) || kwRegex[k].some((r) => r.test(p.title)) || (k === "ams" && p.collab) || (cfg.alsoFrom || []).some((o) => t.includes(o))) t.push(k);
    });
    return t;
  }

  function toPub(e) {
    const kind = e.type === "article" ? "article"
      : (e.type === "inproceedings" || e.type === "inbook") ? "proceedings"
      : e.type === "thesis" || e.type === "phdthesis" || e.type === "mastersthesis" ? "thesis"
      : (e.type === "software" || e.type === "dataset") ? "software" : null;
    if (!kind) return null;
    const au = authors(e.author);
    if (kind === "proceedings" && !au.some((a) => ME.test(a))) return null;   // only proceedings I co-authored
    const collab = !!e.collaboration;
    let venue = "";
    if (kind === "article") venue = `<i>${esc(tex(e.journaltitle || e.journal))}</i>${e.volume ? " " + esc(e.volume) : ""}${e.pages ? ", " + esc(tex(e.pages)) : ""}`;
    if (kind === "proceedings") venue = `<i>${esc(tex(e.booktitle))}</i>${e.series ? ", " + esc(tex(e.series)) : ""}${e.volume ? " " + esc(e.volume) : ""}${e.pages ? ", " + esc(tex(e.pages)) : ""}`;
    if (kind === "thesis") venue = `<i>${esc(thesisLabel(e))}</i>, ${esc(tex(e.institution || e.school))}`;
    if (kind === "software") venue = `<i>${esc(tex(e.type_field || ""))}</i>${e.publisher ? ", " + esc(tex(e.publisher)) : ""}${e.version ? ", version " + esc(e.version) : ""}`;
    // a student's thesis that I supervised: name the supervisors and keep it out of "My papers"
    const supervised = kind === "thesis" && !au.some((a) => ME.test(a));
    if (supervised && e.supervisor) {
      const sup = authors(e.supervisor);
      venue += `. Supervisor${sup.length > 1 ? "s" : ""}: ` + sup.map((x) => (ME.test(x) ? "<b>" + MY_NAME + "</b>" : esc(x))).join(", ");
    }
    const p = {
      key: e.key, kind, collab, supervised, authors: au,
      title: tex(e.title), date: e.date || e.year || "", year: (e.date || e.year || "").slice(0, 4),
      venue, doi: e.doi || "", arxiv: e.eprint && /arxiv/i.test(e.eprinttype || "arxiv") ? e.eprint : "",
      url: e.url || "", inpress: e.pubstate === "inpress"
    };
    p.topics = topicsFor(p);
    return p;
  }
  function thesisLabel(e) {
    const t = (e.thesistype || e.type_field || "").toLowerCase();
    if (/phd/.test(t)) return "PhD thesis";
    if (/ma|msc|master/.test(t)) return "MSc thesis";
    if (/bachelor/.test(t)) return "BSc thesis";
    return "Thesis";
  }

  function toTalk(e) {
    const au = authors(e.author);
    if (au.length && !ME.test(au[0])) return null;   // only talks I presented
    return {
      date: e.date || "", title: tex(e.title), type: e.type_field || "",
      event: tex(e.eventtitle || e.institution || e.organization || ""), place: tex(e.location || e.venue || ""),
      url: e.url || ""
    };
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                            */
  /* ------------------------------------------------------------------ */
  const PAGE = document.body.dataset.page || "home";
  let PUBS = [], TALKS = [];
  const state = { kind: "all", topic: "all", who: "all", talkType: "all" };

  function authorLine(p, max = 10) {
    if (p.collab) return "<b>AMS Collaboration</b>";
    let a = p.authors.filter((x) => x !== "et al."), cut = p.authors.includes("et al.");
    if (a.length > max) { const i = a.findIndex((x) => ME.test(x)); a = a.slice(0, Math.max(max - 1, i + 1)); cut = true; }
    return a.map((x) => (ME.test(x) ? "<b>" + MY_NAME + "</b>" : esc(x))).join(", ") + (cut ? ", et al." : "");
  }
  const mainLink = (p) => (p.doi ? "https://doi.org/" + p.doi : p.arxiv ? "https://arxiv.org/abs/" + p.arxiv : p.url || "");
  function linkButtons(p) {
    const l = [];
    if (p.doi) l.push(["https://doi.org/" + p.doi, "DOI"]);
    if (p.arxiv) l.push(["https://arxiv.org/abs/" + p.arxiv, "arXiv"]);
    if (p.url && /\.pdf$/i.test(p.url)) l.push([p.url, "PDF"]);
    else if (p.url && !p.doi) l.push([p.url, "Link"]);
    return l.map(([u, t]) => `<a href="${esc(u)}" aria-label="${esc(t + ": " + p.title)}">${t}</a>`).join("");
  }
  const entries = (n) => `${n} ${n === 1 ? "entry" : "entries"}`;

  /* Header bar and footer, shared by every page. */
  function renderChrome() {
    const nav = [["publications", "Publications", "publications.html"], ["talks", "Talks", "talks.html"], ["about", "About", "about.html"]];
    if (SITE.cv) nav.push(["cv", "CV", SITE.cv]);
    const brand = `<a class="brand" href="index.html"><img src="images/logo/mark_blocks_tight.svg" alt=""><span>${esc(SITE.name)}</span></a>`;
    const menu = `<nav aria-label="Pages">${nav.map(([k, l, h]) => `<a href="${esc(h)}"${k === PAGE ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`;
    $("site-bar").innerHTML = PAGE === "home" ? brand + menu : `<div class="block dark brand-block">${brand}</div><div class="block g1 nav-block">${menu}</div>`;
    const mail = (Array.isArray(SITE.email) ? SITE.email : [SITE.email]).filter(Boolean).join("\u0040");
    const links = SITE.links.filter((l) => l.url).map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join("");
    const d = new Date(document.lastModified);
    const updated = isNaN(d) ? "" : "<br>Updated " + d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    $("site-footer").innerHTML = `<p class="side"><b>${esc(SITE.name)}</b><br>Perugia, Italy${updated}</p>
      <p class="mail">${mail.includes("@") ? `<a href="mailto:${esc(mail)}">${esc(mail)}</a>` : ""}</p>
      <nav class="links" aria-label="Profiles">${links}</nav>`;
  }

  /* Text from content/config.js. */
  function fill() {
    const about = SITE.about || {};
    const aff = SITE.affiliations.map(esc).join("<br>");
    if ($("headline")) $("headline").innerHTML = rich(SITE.headline || SITE.name).replace(/\n/g, " <br>");
    if ($("lead")) $("lead").innerHTML = rich(SITE.lead);
    if ($("affiliations")) $("affiliations").innerHTML = aff;
    if ($("role")) $("role").textContent = SITE.role || "";
    if ($("face")) { if (about.photo) $("face").src = about.photo; else $("face").hidden = true; }
    if ($("about-text")) $("about-text").innerHTML = (about.paragraphs || []).map((p) => `<p>${rich(p)}</p>`).join("");
    if ($("about-photo")) { if (about.photo) $("about-photo").src = about.photo; else $("about-photo").hidden = true; }
  }

  /* Home page: one block per research topic, and the newest paper in the yellow block. */
  const TOPIC_COLOURS = ["g1", "dark", "sand", "g2"];
  function renderTopics() {
    $("research").innerHTML = topicKeys.map((k, i) => {
      const t = SITE.topics[k], n = PUBS.filter((p) => p.topics.includes(k)).length;
      const colour = TOPIC_COLOURS[i % TOPIC_COLOURS.length], fig = (colour === "dark" && t.figureOnDark) || t.figure;
      return `<article class="block topic ${colour}"><h3>${esc(t.tab)}</h3><div>
        ${fig ? `<figure><a class="zoom" href="${esc(fig)}" title="Click to enlarge" data-caption="${esc(t.caption || "")}"><img src="${esc(fig)}" alt="${esc(t.caption || t.title)}"></a></figure>` : ""}
        <div>${(t.text || "").split("\n").map((x) => `<p>${rich(x)}</p>`).join("")}${n ? `<p><a class="strong" href="publications.html#${k}">Related publications</a></p>` : ""}</div></div></article>`;
    }).join("");
  }
  const myPapers = () => PUBS.filter((p) => !p.collab && !p.supervised && p.kind !== "software");
  function renderLatest() {
    const p = myPapers()[0];
    if (!p) return;
    if (mainLink(p)) $("latest").href = mainLink(p);
    $("latest").innerHTML = `<span>Latest paper</span><span><b>${esc(p.title)}</b>${p.venue}${p.inpress ? ", in press" : ""}</span>`;
  }

  /* Lists, grouped by year. */
  function yearList(items, year, row) {
    const by = {};
    items.forEach((p) => (by[year(p)] = by[year(p)] || []).push(p));
    return Object.keys(by).sort().reverse().map((y) => `<section class="grid year" id="y${esc(y)}"><h2 class="side">${esc(y)}</h2><ul class="wide">${by[y].map(row).join("")}</ul></section>`).join("");
  }
  function pubItem(p) {
    const title = mainLink(p) ? `<a href="${esc(mainLink(p))}">${esc(p.title)}</a>` : esc(p.title);
    const tags = PAGE === "publications" ? p.topics.map((t) => `<button data-key="topic" data-v="${t}">${esc(SITE.topics[t].tab)}</button>`).join("") : "";
    return `<li><div><h3>${title}</h3><p class="authors">${authorLine(p)}</p>${tags ? `<p class="extra">${tags}</p>` : ""}</div>
      <div><p>${p.venue}${p.inpress ? ", in press" : ""}</p><p class="extra">${linkButtons(p)}</p></div></li>`;
  }
  function renderRecent() {
    const list = myPapers().slice(0, SITE.recentShown || 4);
    $("recent").innerHTML = yearList(list, (p) => p.year, pubItem);
  }

  // Bars with the number of entries per year. A click scrolls to that year.
  function renderBars(items, year) {
    const n = {};
    items.forEach((p) => { n[year(p)] = (n[year(p)] || 0) + 1; });
    const years = Object.keys(n).map(Number).filter(Boolean), first = Math.min(...years), last = Math.max(...years), top = Math.max(...Object.values(n));
    $("bars").hidden = !years.length;
    if (!years.length) return;
    let out = "";
    for (let y = first; y <= last; y++) {
      const bar = `<i style="--v:${(n[y] || 0) / top}"></i>${String(y).slice(2)}`;
      out += n[y] ? `<a data-year="${y}" href="#y${y}" title="${y}: ${entries(n[y])}" aria-label="${y}: ${entries(n[y])}">${bar}</a>` : `<span aria-hidden="true">${bar}</span>`;
    }
    $("bars").style.setProperty("--n", last - first + 1);
    $("bars").innerHTML = out;
  }

  function chips(el, key, list) {
    el.innerHTML = list.map(([v, l]) => `<button class="chip" data-key="${key}" data-v="${v}" aria-pressed="${state[key] === v}">${esc(l)}</button>`).join("");
  }
  function renderPubs() {
    chips($("f-topic"), "topic", [["all", "All topics"]].concat(topicKeys.map((k) => [k, SITE.topics[k].tab])));
    chips($("f-who"), "who", [["all", "All authors"], ["own", "My papers"], ["ams", "AMS Collaboration"]]);
    chips($("f-kind"), "kind", [["all", "All types"]].concat(Object.keys(KIND).filter((k) => PUBS.some((p) => p.kind === k)).map((k) => [k, KIND[k]])));
    const list = PUBS.filter((p) => (state.who === "all" || (state.who === "ams" ? p.collab : !p.collab && !p.supervised)) && (state.kind === "all" || p.kind === state.kind) && (state.topic === "all" || p.topics.includes(state.topic)));
    $("count").textContent = entries(list.length);
    renderBars(list, (p) => p.year);
    $("publist").innerHTML = yearList(list, (p) => p.year, pubItem);
  }

  const TALK_TYPES = { contributed: ["Talk", "Talks"], invited: ["Invited seminar", "Invited seminars"], poster: ["Poster", "Posters"], collaboration: ["Collaboration meeting", "Collaboration meetings"] };
  function renderTalks() {
    chips($("f-talk"), "talkType", [["all", "All"]].concat(Object.keys(TALK_TYPES).filter((k) => TALKS.some((t) => t.type === k)).map((k) => [k, TALK_TYPES[k][1]])));
    const list = TALKS.filter((t) => state.talkType === "all" || t.type === state.talkType);
    $("count").textContent = entries(list.length);
    renderBars(list, (t) => t.date.slice(0, 4));
    $("talklist").innerHTML = yearList(list, (t) => t.date.slice(0, 4), (t) => `<li><div><h3>${t.url ? `<a href="${esc(t.url)}">${esc(t.title)}</a>` : esc(t.title)}</h3>
      <p class="authors">${esc(t.event)}${t.place ? ", " + esc(t.place) : ""}</p></div><div><p>${esc((TALK_TYPES[t.type] || [t.type])[0])}</p><p>${esc(fmtDate(t.date))}</p></div></li>`);
  }
  function fmtDate(d) {
    const x = new Date(d.slice(0, 10) + (d.length <= 7 ? "-01" : ""));
    return isNaN(x) ? d : x.toLocaleDateString("en-GB", d.length > 7 ? { day: "numeric", month: "short", year: "numeric" } : { month: "short", year: "numeric" });
  }

  /* ------------------------------------------------------------------ */
  /* Clicks and keys                                                      */
  /* ------------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const y = e.target.closest("a[data-year]");   // scroll without changing the address, which holds the topic filter
    if (y) { e.preventDefault(); $("y" + y.dataset.year).scrollIntoView(); return; }
    const b = e.target.closest("button[data-key]");
    if (!b) return;
    const { key, v } = b.dataset;
    state[key] = v;
    if (key === "talkType") renderTalks(); else renderPubs();
    // The list was redrawn: keep the keyboard focus on the filter that was used.
    const again = document.querySelector(`.chip[data-key="${key}"][data-v="${v}"]`);
    if (again) again.focus({ preventScroll: b.classList.contains("chip") });
  });

  /* ------------------------------------------------------------------ */
  /* Start                                                                */
  /* ------------------------------------------------------------------ */
  function load(files) {
    return Promise.all(files.map((f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.text(); })))
      .then((texts) => texts.flatMap((t) => parseBib(t)));
  }

  // A link like publications.html#variability opens the list filtered to that topic.
  function topicFromHash() {
    const h = location.hash.slice(1);
    if (topicKeys.includes(h)) { state.topic = h; state.kind = "all"; state.who = "all"; }
  }

  // Visitor counting (Cloudflare Web Analytics). Only runs when SITE.analyticsToken is set in
  // content/config.js, and never on a local preview, so your own testing isn't counted.
  function analytics() {
    const token = (SITE.analyticsToken || "").trim();
    if (!/^[a-z0-9]{16,}$/i.test(token) || location.protocol === "file:" || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.dataset.cfBeacon = JSON.stringify({ token });
    document.body.appendChild(s);
  }

  // Click a research figure to see it enlarged; click anywhere or press Esc to close.
  function lightbox() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a.zoom");
      if (!a || !window.HTMLDialogElement) return;
      e.preventDefault();
      const img = a.querySelector("img");
      const d = document.createElement("dialog");
      d.className = "lightbox" + (a.closest(".dark") ? " on-dark" : "");
      d.innerHTML = `<img src="${esc(a.getAttribute("href"))}" alt="${esc(img ? img.alt : "")}"><p class="cap">${esc(a.dataset.caption || "Click anywhere or press Esc to close")}</p>`;
      d.addEventListener("click", () => d.close());
      d.addEventListener("close", () => d.remove());
      document.body.appendChild(d);
      d.showModal();
    });
  }

  renderChrome();
  fill();
  lightbox();
  analytics();
  if ($("research")) renderTopics();

  const needPubs = $("publist") || $("recent"), needTalks = $("talklist");
  Promise.all([needPubs ? load(BIB_FILES.pubs) : [], needTalks ? load(BIB_FILES.talks) : []]).then(([pubs, talks]) => {
    const mine = (e) => (e.keywords || "").split(/[,;]\s*/).map((s) => s.trim()).includes(KEYWORD);
    PUBS = pubs.filter(mine).map(toPub).filter(Boolean).sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
    TALKS = talks.filter(mine).map(toTalk).filter(Boolean).sort((a, b) => (b.date > a.date ? 1 : -1));
    if ($("research")) renderTopics();
    if ($("recent")) { renderLatest(); renderRecent(); }
    if ($("publist")) { topicFromHash(); renderPubs(); addEventListener("hashchange", () => { topicFromHash(); renderPubs(); }); }
    if ($("talklist")) renderTalks();
  }).catch((err) => {
    const msg = "Could not load the .bib files. If you opened this page straight from your computer, start a local server instead (see README.md).";
    ["count", "recent"].forEach((id) => { if ($(id)) $(id).textContent = msg; });
    console.error(err);
  });
})();
