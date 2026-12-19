/* The Panda Paw admin panel (admin.html).
   Loads the site from GitHub (settings in js/config.js, every page, the Arabic text, the file list), lets the owner
   edit content, SEO, images, pixels, payments and social links, checks the site's health with one-click fixes,
   files bug reports as GitHub issues, and publishes every change as ONE commit. GitHub Pages updates about a minute later.
   The GitHub key is kept only in this browser (localStorage) and is sent only to api.github.com. */
(function () {
  "use strict";
  var REPO = "mhamwi760-art/pixel-panda-website", BRANCH = "main", SITE = "https://thepandapaw.com/";
  var API = "https://api.github.com/repos/" + REPO;
  var START = "/* PP-SETTINGS-START */", END = "/* PP-SETTINGS-END */";
  var PAGES = [
    { path: "index.html", name: "Home", id: "home", url: "" },
    { path: "about.html", name: "About", id: "about", url: "about.html" },
    { path: "packages.html", name: "Packages", id: "packages", url: "packages.html" },
    { path: "branding.html", name: "Branding", id: "branding", url: "branding.html" },
    { path: "work.html", name: "Work", id: "work", url: "work.html" },
    { path: "contact.html", name: "Contact", id: "contact", url: "contact.html" },
    { path: "policies.html", name: "Terms & Conditions", id: "policies", url: "policies.html" }
  ];
  var STATS_FILE = "_admin/stats.json", EMAIL_FILE = "_admin/email.json";
  var DEFAULT_COLORS = { navy: "#101F3C", orange: "#FF681F", black: "#111111" };
  var COLOR_INFO = [
    ["navy", "Midnight navy (main)", "Dark backgrounds: page tops, bands, Tailored, contact page"],
    ["orange", "Vivid orange (accent)", "Buttons, small labels, highlighted words, shapes"],
    ["black", "Rich black", "Text, footer, dark mode background"]
  ];
  var SITE_PICS = [
    ["assets/share/og-image.png", "Link preview picture (WhatsApp, iMessage…)"],
    ["assets/studio/hero.jpg", "Home: big picture at the top"],
    ["assets/studio/about.jpg", "About: picture next to the title"],
    ["assets/studio/approach.jpg", "About: Our approach picture"],
    ["assets/studio/s4.jpg", "Home: Production card"],
    ["assets/studio/s2.jpg", "Home: Content card"],
    ["assets/studio/s3.jpg", "Home: Campaigns card"],
    ["assets/studio/s1.jpg", "Home: Branding card"]
  ];
  /* same rules as js/tracking.js */
  var PIXELS = [
    { k: "meta", name: "Meta Pixel (Facebook, Instagram)", re: /^\d{10,20}$/, ph: "15–16 digits", help: "https://business.facebook.com/events_manager2", where: "Events Manager → Data sources → your pixel → the ID under its name", events: "PageView, Lead, Contact" },
    { k: "ga4", name: "Google Analytics 4", re: /^G-[A-Z0-9]{4,15}$/i, ph: "G-XXXXXXXXXX", help: "https://analytics.google.com/", where: "Admin → Data streams → your website → Measurement ID", events: "page_view, generate_lead, contact" },
    { k: "gtm", name: "Google Tag Manager", re: /^GTM-[A-Z0-9]{4,12}$/i, ph: "GTM-XXXXXXX", help: "https://tagmanager.google.com/", where: "The container ID at the top of Tag Manager", events: "pp_lead, pp_contact" },
    { k: "tiktok", name: "TikTok Pixel", re: /^[A-Z0-9]{10,30}$/i, ph: "Pixel ID", help: "https://ads.tiktok.com/i18n/events_manager", where: "TikTok Events Manager → Web → your pixel ID", events: "Page view, SubmitForm, Contact" },
    { k: "snap", name: "Snapchat Pixel", re: /^[a-f0-9-]{20,40}$/i, ph: "xxxxxxxx-xxxx-…", help: "https://ads.snapchat.com/", where: "Snapchat Ads Manager → Events Manager → Pixel ID", events: "PAGE_VIEW, SIGN_UP" },
    { k: "linkedin", name: "LinkedIn Insight Tag", re: /^\d{4,12}$/, ph: "Partner ID (digits)", help: "https://www.linkedin.com/campaignmanager/", where: "Campaign Manager → Analyze → Insight Tag → Partner ID", events: "Page view" },
    { k: "pinterest", name: "Pinterest Tag", re: /^\d{8,20}$/, ph: "Tag ID (digits)", help: "https://ads.pinterest.com/", where: "Pinterest Ads → Conversions → Tag ID", events: "Page visit, lead" },
    { k: "x", name: "X (Twitter) Pixel", re: /^[a-z0-9]{4,12}$/i, ph: "Pixel ID", help: "https://ads.x.com/", where: "X Ads → Tools → Events manager → Pixel ID", events: "Page view" },
    { k: "clarity", name: "Microsoft Clarity (heatmaps)", re: /^[a-z0-9]{6,14}$/i, ph: "Project ID", help: "https://clarity.microsoft.com/", where: "Clarity → Settings → Overview → Project ID", events: "Recordings and heatmaps" }
  ];
  /* px = the website pixel that belongs to this platform; ins = the platform's own insights page; auto = filled daily by the GitHub Action */
  var SOCIAL = [
    { k: "instagram", name: "Instagram", ph: "https://www.instagram.com/thepandapaw.official/", px: "meta", ins: "https://business.facebook.com/latest/insights/overview/?business_id=1494572667077943", auto: true },
    { k: "facebook", name: "Facebook", ph: "https://www.facebook.com/…", px: "meta", ins: "https://business.facebook.com/latest/insights/overview/?business_id=1494572667077943", auto: true },
    { k: "tiktok", name: "TikTok", ph: "https://www.tiktok.com/@…", px: "tiktok", ins: "https://www.tiktok.com/tiktokstudio/analytics" },
    { k: "linkedin", name: "LinkedIn", ph: "https://www.linkedin.com/company/…", px: "linkedin", ins: "https://www.linkedin.com/company/145534317/admin/analytics/visitors/" },
    { k: "pinterest", name: "Pinterest", ph: "https://www.pinterest.com/…", px: "pinterest", ins: "https://analytics.pinterest.com/", auto: true },
    { k: "snapchat", name: "Snapchat", ph: "https://www.snapchat.com/add/…", px: "snap", ins: "https://profile.snapchat.com/" },
    { k: "x", name: "X (Twitter)", ph: "https://x.com/…", px: "x", ins: "https://analytics.x.com/" },
    { k: "youtube", name: "YouTube", ph: "https://www.youtube.com/@…", ins: "https://studio.youtube.com/channel/analytics" },
    { k: "whatsapp", name: "WhatsApp", ph: "https://wa.me/965…", ins: "https://business.facebook.com/latest/whatsapp_manager/" }
  ];
  function fmt(n) { return n == null || n === "" ? "–" : Number(n).toLocaleString("en"); }
  function pixelOn(k) { var x = PIXELS.filter(function (p) { return p.k === k; })[0], v = k ? (S.cfg.tracking[k] || "").trim() : ""; return !!(x && v && x.re.test(v)); }
  function spark(hist) {                                    // tiny follower trend line
    var pts = hist.slice(-30).map(function (x) { return +x.n || 0; }); if (pts.length < 2) return null;
    var mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts), w = 120, ht = 28, d = mx - mn || 1;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 " + w + " " + ht); svg.setAttribute("width", w); svg.setAttribute("height", ht); svg.setAttribute("aria-hidden", "true");
    var pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    pl.setAttribute("points", pts.map(function (v, i) { return (i * w / (pts.length - 1)).toFixed(1) + "," + (ht - 3 - (v - mn) / d * (ht - 6)).toFixed(1); }).join(" "));
    pl.setAttribute("fill", "none"); pl.setAttribute("stroke", "var(--accent, #FF681F)"); pl.setAttribute("stroke-width", "2"); pl.setAttribute("stroke-linejoin", "round");
    svg.appendChild(pl); return svg;
  }
  var PROVIDERS = [
    { k: "tap", name: "Tap Payments", url: "https://www.tap.company/", note: "KNET, cards, Apple Pay. Popular in Kuwait." },
    { k: "myfatoorah", name: "MyFatoorah", url: "https://www.myfatoorah.com/", note: "KNET, cards, Apple Pay, invoices by link." },
    { k: "upayments", name: "UPayments", url: "https://upayments.com/", note: "KNET, cards, Apple Pay, payment links." }
  ];
  var KEY_STORE = "pp-admin-token", PAY_STORE = "pp-admin-paylinks", SPEED_STORE = "pp-admin-speed";
  var token = "", S = null, view = "dashboard";

  /* ---------- small helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function h(tag, props, kids) {                       // element builder (text is always set safely)
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k === "value") e.value = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
    return e;
  }
  function card(title, hint, kids, extra) { return h("div", { class: "card" + (extra ? " " + extra : "") }, [title ? h("h2", { text: title }) : null, hint ? h("p", { class: "hint", text: hint }) : null].concat(kids || [])); }
  function pill(cls, text) { return h("span", { class: "pill " + cls, text: text }); }
  function btn(text, onclick, cls, attrs) { var p = { class: "btn " + (cls || ""), type: "button", text: text, onclick: onclick }; Object.keys(attrs || {}).forEach(function (k) { p[k] = attrs[k]; }); return h("button", p); }
  function field(label, input, count) { var id = "f" + Math.random().toString(36).slice(2, 8); input.id = id; return h("div", {}, [h("label", { class: "f", for: id }, [label, count || null]), input]); }
  function store(key, val) { try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null"); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; } }
  function ago(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 90) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago";
    if (s < 86400 * 7) return Math.round(s / 86400) + " days ago";
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function escAttr(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function decode(s) { var t = document.createElement("textarea"); t.innerHTML = s; return t.value; }
  function ring(score, size) {
    var r = size / 2 - 6, c = 2 * Math.PI * r, col = score >= 85 ? "var(--good)" : score >= 65 ? "var(--warn)" : "var(--bad)";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", size); svg.setAttribute("height", size); svg.setAttribute("viewBox", "0 0 " + size + " " + size); svg.setAttribute("class", "ring");
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Score " + score + " out of 100");
    svg.innerHTML = '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="7"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * score / 100) + " " + c + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>' +
      '<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-size="' + Math.round(size / 3.6) + '" font-weight="700" fill="currentColor">' + score + "</text>";
    return svg;
  }

  /* ---------- text <-> base64 (UTF-8 safe, for Arabic) ---------- */
  function b64ToText(b64) { var bin = atob(b64.replace(/\s/g, "")), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }
  function bytesToB64(bytes) { var s = ""; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function textToB64(t) { return bytesToB64(new TextEncoder().encode(t)); }

  /* ---------- theme ---------- */
  function themeLabels() { var dark = document.documentElement.getAttribute("data-theme") === "dark"; document.querySelectorAll("[data-theme-toggle]").forEach(function (b) { b.textContent = dark ? "Light mode" : "Dark mode"; b.setAttribute("aria-pressed", dark ? "true" : "false"); }); }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", t); try { localStorage.setItem("pp-admin-theme", t); } catch (e) {}
      themeLabels();
    });
  });
  themeLabels();

  /* ---------- GitHub API ---------- */
  function gh(path, method, body) {
    return fetch(/^https:/.test(path) ? path : API + path, {
      method: method || "GET",
      headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined, cache: "no-store"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.message || ("GitHub error " + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function getFile(path, ref) {
    return gh("/contents/" + path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(ref || BRANCH))
      .then(function (j) { return { text: b64ToText(j.content || ""), sha: j.sha }; });
  }
  function getFileOr(path, ref, fallback) { return getFile(path, ref).catch(function (e) { if (e.status === 404) return { text: fallback, sha: null, missing: true }; throw e; }); }
  function friendly(err) {
    if (err.status === 401) return "That key is not valid or has expired. Create a new one and log in again.";
    if (err.status === 403 || err.status === 404) return "This key can't change pixel-panda-website. Check it has the repository selected and Contents: Read and write.";
    if (err.message === "CONFLICT") return "Your website was changed somewhere else while the admin was open. Press Reload, then make your change again.";
    if (/Failed to fetch|NetworkError|Load failed/i.test(err.message)) return "No connection to GitHub. Check your internet and try again.";
    return "Something went wrong: " + err.message;
  }

  /* ---------- login ---------- */
  function setLoginStatus(msg, cls) { var s = $("loginStatus"); s.textContent = msg; s.className = "status " + (cls || ""); }
  function login(t, silent) {
    token = t;
    if (!silent) setLoginStatus("Checking your key…");
    return gh("").then(function (repo) {
      if (!repo.permissions || !repo.permissions.push) { var e = new Error("read-only"); e.status = 403; throw e; }
      try { localStorage.setItem(KEY_STORE, t); } catch (er) {}
      $("loginView").hidden = true; $("appView").hidden = false; $("saveBar").hidden = false;
      return load();
    }).catch(function (err) {
      token = ""; $("loginView").hidden = false; $("appView").hidden = true; $("saveBar").hidden = true;
      if (silent && err.status) { try { localStorage.removeItem(KEY_STORE); } catch (er) {} }
      setLoginStatus(friendly(err), "err");
    });
  }
  $("loginBtn").addEventListener("click", function () { var t = $("token").value.trim(); if (t) login(t); else setLoginStatus("Paste your GitHub key first.", "err"); });
  $("token").addEventListener("keydown", function (e) { if (e.key === "Enter") $("loginBtn").click(); });
  $("logout").addEventListener("click", function () {
    if (S && changes().length && !confirm("You have changes that are not published. Log out anyway?")) return;
    try { localStorage.removeItem(KEY_STORE); } catch (er) {}
    location.reload();
  });

  /* ---------- load everything ---------- */
  function load() {
    $("loading").hidden = false; $("views").hidden = true; $("loading").textContent = "Loading your website…";
    return gh("/git/ref/heads/" + BRANCH).then(function (ref) {
      var head = ref.object.sha;
      return Promise.all([
        getFile("js/config.js", head), getFile("js/i18n-ar.js", head),
        getFileOr("sitemap.xml", head, ""), getFileOr("robots.txt", head, ""), getFileOr(STATS_FILE, head, "{}"),
        gh("/git/trees/" + head + "?recursive=1"), gh("/commits?sha=" + BRANCH + "&per_page=20").catch(function () { return []; })
      ].concat(PAGES.map(function (p) { return getFile(p.path, head); })).concat([getFileOr(EMAIL_FILE, head, "{}")])).then(function (r) {
        var cfgFile = r[0], i = cfgFile.text.indexOf(START), j = cfgFile.text.indexOf(END);
        if (i < 0 || j < 0) throw new Error("js/config.js is missing the settings markers");
        var cfg = JSON.parse(cfgFile.text.slice(i + START.length, j));
        cfg.text = cfg.text || {}; cfg.colors = cfg.colors && cfg.colors.navy ? cfg.colors : clone(DEFAULT_COLORS);
        cfg.tracking = cfg.tracking || {}; cfg.social = cfg.social || {}; cfg.seo = cfg.seo || {}; cfg.payments = cfg.payments || {};
        if (!cfg.social.instagram && cfg.instagram && !/^\s*\[/.test(cfg.instagram)) cfg.social.instagram = "https://www.instagram.com/" + String(cfg.instagram).replace(/^@/, "") + "/";
        var w = {}; try { new Function("window", r[1].text)(w); } catch (e) { w.PP_AR = {}; }
        var tree = {}; (r[5].tree || []).forEach(function (n) { if (n.type === "blob") tree[n.path] = n.size; });
        var stats = {}; try { stats = JSON.parse(r[4].text || "{}"); } catch (e) {}
        var email = {}; try { email = JSON.parse(r[7 + PAGES.length].text || "{}"); } catch (e) {}
        var pages = {};
        PAGES.forEach(function (p, n) { pages[p.path] = { orig: r[7 + n].text, text: r[7 + n].text }; });
        S = {
          head: head, prefix: cfgFile.text.slice(0, i + START.length), suffix: cfgFile.text.slice(j),
          cfg: cfg, orig: clone(cfg), ar: w.PP_AR || {}, pages: pages, tree: tree, commits: r[6] || [],
          extra: {}, extraOrig: { "sitemap.xml": r[2].text, "robots.txt": r[3].text }, stats: stats, statsOrig: clone(stats),
          uploads: {}, previews: {}, issues: null, bugs: null,
          email: email, emailOrig: clone(email), emailUploads: {}, emailPreviews: {}
        };
        S.texts = collectTexts();
        runHealth();
        renderAll();
        $("loading").hidden = true; $("views").hidden = false;
        var last = S.commits[0];
        $("lastPub").textContent = last ? "Last change " + ago(last.commit.committer.date) : "";
        go(view);
      });
    }).catch(function (err) { $("loading").textContent = friendly(err); throw err; });
  }

  /* ---------- navigation ---------- */
  var TITLES = { dashboard: "Dashboard", pages: "Pages & content", seo: "SEO", media: "Media", health: "Health & issues", bugs: "Bug reports", history: "History & undo", tracking: "Pixels & tracking", payments: "Payments", social: "Social media", email: "Email marketing", settings: "Brand & settings" };
  function go(v) {
    view = v;
    document.querySelectorAll("[data-view]").forEach(function (b) { if (b.getAttribute("data-view") === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    document.querySelectorAll("[data-v]").forEach(function (s) { s.hidden = s.getAttribute("data-v") !== v; });
    $("viewTitle").textContent = TITLES[v]; $("crumb").textContent = v === "dashboard" ? new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Admin";
    $("side").classList.remove("open"); $("menuBtn").setAttribute("aria-expanded", "false");
    if (v === "dashboard") renderDashboard();
    if (v === "bugs" && S && !S.bugs) loadBugs();
    if (v === "health") renderHealth();
    if (v === "email" && emailUI) { emailUI.reset(); emailUI.render(); }
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("[data-view]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-view")); }); });
  $("menuBtn").addEventListener("click", function () { var o = $("side").classList.toggle("open"); $("menuBtn").setAttribute("aria-expanded", o ? "true" : "false"); });
  function panel(v) { var s = document.querySelector('[data-v="' + v + '"]'); s.innerHTML = ""; return s; }
  function renderAll() { renderDashboard(); renderPages(); renderSeo(); renderMedia(); renderHealth(); renderBugs(); renderHistory(); renderTracking(); renderPayments(); renderSocial(); if (emailUI) emailUI.render(); renderSettings(); refresh(); }
  var emailUI = window.PP_EMAIL_ADMIN && window.PP_EMAIL ? window.PP_EMAIL_ADMIN({
    h: h, card: card, btn: btn, pill: pill, field: field, panel: panel, ago: ago, resize: resize,
    S: function () { return S; }, refresh: refresh, note: function (t) { setMsg(t, "has"); }
  }) : null;
  function emailFiles() {      // pictures uploaded in the email editor that an email still uses
    var used = JSON.stringify(S.email || {});
    return Object.keys(S.emailUploads).filter(function (p) { return used.indexOf(p) >= 0; });
  }

  /* ---------- change tracking ---------- */
  var AREA = {
    packages: function (k) { return /^(pk_|br_|price_|addon_)/.test(k); },
    contact: function (k) { return /^(instagram|formEmail|web3formsKey)$/.test(k); },
    text: function (k) { return k === "text"; },
    images: function (k) { return /^portfolio/.test(k); },
    colours: function (k) { return k === "colors"; },
    pixels: function (k) { return k === "tracking"; },
    "social links": function (k) { return k === "social"; },
    seo: function (k) { return k === "seo"; },
    payments: function (k) { return k === "payments"; }
  };
  var AREA_VIEW = { packages: "pages", contact: "pages", text: "pages", images: "media", colours: "settings", pixels: "tracking", "social links": "social", seo: "seo", payments: "payments", "page code": "pages", "site files": "health", "social stats": "social", email: "email" };
  function pagesChanged() { return PAGES.filter(function (p) { return S.pages[p.path].text !== S.pages[p.path].orig; }); }
  function usedUploads() {
    var used = {};
    ["portfolio", "portfolio_branding"].forEach(function (k) { (S.cfg[k] || []).forEach(function (it) { if (it.image && S.uploads[it.image]) used[it.image] = 1; }); });
    Object.keys(S.uploads).forEach(function (p) { if (S.tree[p] != null) used[p] = 1; });   // replaced existing files (site pictures, compressed images)
    return Object.keys(used);
  }
  function changes() {
    var out = [], keys = {};
    Object.keys(S.cfg).concat(Object.keys(S.orig)).forEach(function (k) { keys[k] = 1; });
    Object.keys(AREA).forEach(function (a) { if (Object.keys(keys).some(function (k) { return AREA[a](k) && !same(S.cfg[k], S.orig[k]); })) out.push(a); });
    if (usedUploads().length && out.indexOf("images") < 0) out.push("images");
    if (pagesChanged().length) out.push("page code");
    if (Object.keys(S.extra).length) out.push("site files");
    if (!same(S.stats, S.statsOrig)) out.push("social stats");
    if (!same(S.email, S.emailOrig)) out.push("email");
    return out;
  }
  function refresh() {
    var c = changes(), msg = $("saveMsg");
    document.querySelectorAll(".nav [data-view]").forEach(function (b) {
      var on = c.some(function (a) { return AREA_VIEW[a] === b.getAttribute("data-view"); }), dot = b.querySelector(".dot");
      if (on && !dot) b.appendChild(h("span", { class: "dot", "aria-label": "unpublished changes" }));
      if (!on && dot) dot.remove();
    });
    $("save").disabled = !c.length; $("discard").disabled = !c.length;
    $("save").textContent = c.length ? "Save & publish (" + c.length + ")" : "Save & publish";
    if (c.length) { msg.textContent = "Not published yet: " + c.join(", ") + "."; msg.className = "msg has"; }
    else if (!msg.classList.contains("ok")) { msg.textContent = "No changes yet."; msg.className = "msg"; }
  }
  function mark(input, changed) { input.classList.toggle("changed", !!changed); }
  window.addEventListener("beforeunload", function (e) { if (S && changes().length) { e.preventDefault(); e.returnValue = ""; } });

  /* =====================================================================
     SEO analysis
     ===================================================================== */
  function meta(doc, sel) { var m = doc.querySelector(sel); return m ? (m.getAttribute("content") || "").trim() : ""; }
  function pageDoc(p) { return new DOMParser().parseFromString(S.pages[p.path].text, "text/html"); }
  function arTitle(p) { var o = S.cfg.text["title." + p.id]; return (o && o.ar) || S.ar["title." + p.id] || ""; }
  function seoInfo(p) {
    var doc = pageDoc(p), kw = ((S.cfg.seo[p.path] || {}).keyword || "").trim().toLowerCase();
    var title = (doc.querySelector("title") || {}).textContent || "", desc = meta(doc, 'meta[name="description"]');
    var h1s = [].map.call(doc.querySelectorAll("h1"), function (e) { var c = e.cloneNode(true); c.querySelectorAll("br").forEach(function (b) { b.replaceWith(" "); }); return c.textContent.replace(/\s+/g, " ").trim(); });
    var main = doc.querySelector("main") || doc.body, words = (main ? main.textContent : "").split(/\s+/).filter(function (w) { return /\w/.test(w); }).length;
    var firstP = ((main && main.querySelector("p")) || {}).textContent || "";
    var imgs = [].slice.call(doc.querySelectorAll("img")), noAlt = imgs.filter(function (i) { return !i.hasAttribute("alt"); });
    var canon = (doc.querySelector('link[rel="canonical"]') || { getAttribute: function () { return ""; } }).getAttribute("href") || "";
    var ld = [].slice.call(doc.querySelectorAll('script[type="application/ld+json"]')), ldOk = ld.length && ld.every(function (s) { try { JSON.parse(s.textContent); return true; } catch (e) { return false; } });
    var has = function (s) { return kw && s.toLowerCase().indexOf(kw) >= 0; };
    var checks = [
      { w: 14, ok: title.length >= 30 && title.length <= 60, text: "Search title is 30–60 characters (now " + title.length + ")" },
      { w: 14, ok: desc.length >= 70 && desc.length <= 160, text: desc ? "Search description is 70–160 characters (now " + desc.length + ")" : "Add a search description" },
      { w: 10, ok: h1s.length === 1, text: h1s.length === 1 ? "One main heading (H1)" : h1s.length ? "Only one main heading (H1), found " + h1s.length : "Add a main heading (H1)" },
      { w: 10, ok: has(title), text: kw ? "Main keyword in the search title" : "Set a main keyword for this page" },
      { w: 6, ok: has(desc), text: "Main keyword in the search description" },
      { w: 8, ok: has(h1s.join(" ")) || has(firstP), text: "Main keyword in the heading or first paragraph" },
      { w: 10, ok: canon === SITE + p.url, text: "Canonical address is set" },
      { w: 10, ok: !noAlt.length, text: noAlt.length ? noAlt.length + " image(s) without a description (alt)" : "Every image has a description (alt)", fix: noAlt.length ? "alt" : null },
      { w: 6, ok: !!(meta(doc, 'meta[property="og:title"]') && meta(doc, 'meta[property="og:image"]')), text: "Share preview (title and picture) is set" },
      { w: 4, ok: !!ldOk, text: ld.length ? (ldOk ? "Structured data is valid" : "Structured data has an error") : "No structured data (schema)" },
      { w: 4, ok: words >= 250, text: "Enough text on the page (" + words + " words, 250+ is better)" },
      { w: 4, ok: !!arTitle(p), text: "Arabic search title is set" }
    ];
    var score = checks.reduce(function (s, c) { return s + (c.ok ? c.w : 0); }, 0);
    return { title: title, desc: desc, h1: h1s[0] || "", kw: kw, checks: checks, score: Math.round(score), noAlt: noAlt.length, words: words };
  }
  function setHeadTag(html, kind, value) {
    var v = escAttr(value);
    if (kind === "title") {
      html = html.replace(/<title>[\s\S]*?<\/title>/i, "<title>" + v + "</title>");
      html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, "$1" + v + "$2").replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, "$1" + v + "$2");
    } else {
      if (/<meta\s+name="description"/i.test(html)) html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, "$1" + v + "$2");
      else html = html.replace(/(<\/title>)/i, '$1\n<meta name="description" content="' + v + '">');
      html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, "$1" + v + "$2").replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, "$1" + v + "$2");
    }
    return html;
  }
  function altFromSrc(src) { return decodeURIComponent((src || "").split("/").pop().replace(/\.[a-z0-9]+$/i, "")).replace(/[-_]+/g, " ").replace(/\b(\w)/, function (c) { return c.toUpperCase(); }).trim() || "Image"; }
  function fixAlt(p) {
    S.pages[p.path].text = S.pages[p.path].text.replace(/<img\b(?![^>]*\balt=)([^>]*?)(\/?)>/gi, function (m, attrs, sl) {
      var src = (/\bsrc="([^"]*)"/i.exec(attrs) || [])[1] || "";
      return "<img" + attrs + ' alt="' + escAttr(altFromSrc(src)) + '"' + sl + ">";
    });
  }

  /* =====================================================================
     Health check: finds issues, each with an optional one-click fix
     ===================================================================== */
  function resolve(from, ref) {
    if (!ref || /^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(ref) || /\{\{/.test(ref)) return null;
    var u = ref.split(/[?#]/)[0]; if (!u) return null;
    var base = from.indexOf("/") >= 0 ? from.replace(/[^/]+$/, "") : "";
    var path = u.charAt(0) === "/" ? u.slice(1) : base + u, out = [];
    path.split("/").forEach(function (s) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s); });
    path = out.join("/");
    if (path === "" || /\/$/.test(u)) path = (path ? path + "/" : "") + "index.html";
    return path;
  }
  function runHealth() {
    var list = [];
    function add(o) { list.push(o); }
    var cfgVersions = {}, sitemap = S.extra["sitemap.xml"] != null ? S.extra["sitemap.xml"] : S.extraOrig["sitemap.xml"];
    PAGES.forEach(function (p) {
      var info = seoInfo(p), t = S.pages[p.path].text;
      if (info.title.length > 60) add({ sev: "warn", title: p.name + ": search title is " + info.title.length + " characters (max 60)", detail: "Google cuts longer titles. Shorten it in SEO.", go: "seo", page: p.path });
      if (info.title.length < 30) add({ sev: "warn", title: p.name + ": search title is short (" + info.title.length + " characters)", detail: "Use 30–60 characters with your main keyword.", go: "seo", page: p.path });
      if (!info.desc) add({ sev: "bad", title: p.name + ": no search description", detail: "Google writes its own. Add one in SEO.", go: "seo", page: p.path });
      else if (info.desc.length > 160) add({ sev: "warn", title: p.name + ": search description is " + info.desc.length + " characters (max 160)", go: "seo", page: p.path });
      if (!info.h1) add({ sev: "bad", title: p.name + ": no main heading (H1)", go: "pages", page: p.path });
      if (info.noAlt) add({ sev: "bad", title: p.name + ": " + info.noAlt + " image(s) without a description (alt)", detail: "Descriptions are written from the file names. You can edit them in Page code.", safe: true, fixLabel: "Fix", fix: function () { fixAlt(p); } });
      if (!/js\/tracking\.js/.test(t)) add({ sev: "bad", title: p.name + ": pixels are not loaded on this page", safe: true, fixLabel: "Fix", fix: function () { S.pages[p.path].text = S.pages[p.path].text.replace(/(<script src="js\/main\.js[^"]*"><\/script>)/, '$1\n<script src="js/tracking.js?v=2"></script>'); } });
      if (!/name="p:domain_verify"/.test(t)) add({ sev: "warn", title: p.name + ": Pinterest website claim tag is missing", detail: "Keep the p:domain_verify tag in the page head.", go: "pages", page: p.path });
      var cv = (/js\/config\.js\?v=([\w.-]+)/.exec(t) || [])[1]; if (cv) cfgVersions[p.path] = cv;
      var doc = pageDoc(p), seen = {};
      doc.querySelectorAll("[href], [src]").forEach(function (e) {
        var ref = e.getAttribute("href") || e.getAttribute("src"), path = resolve(p.path, ref);
        if (!path || seen[path] || S.tree[path] != null || S.uploads[path]) return;
        seen[path] = 1;
        add({ sev: "bad", title: p.name + ": broken link or file \"" + ref + "\"", detail: "The file " + path + " is not on the website.", go: "pages", page: p.path });
      });
      if (sitemap && sitemap.indexOf("<loc>" + SITE + p.url + "</loc>") < 0 && p.id !== "policies") add({ sev: "warn", title: p.name + " is missing from the sitemap", detail: "Google finds pages faster when they're in the sitemap.", safe: true, fixLabel: "Add to sitemap", fix: function () { addToSitemap(p); } });
    });
    var vs = Object.keys(cfgVersions).map(function (k) { return cfgVersions[k]; });
    if (vs.length && vs.some(function (v) { return v !== vs[0]; })) add({ sev: "warn", title: "Pages load different versions of the settings file", detail: "Some visitors may see old settings.", safe: true, fixLabel: "Fix", fix: function () {
      var v = String(Math.floor(Date.now() / 1000)); PAGES.forEach(function (p) { S.pages[p.path].text = S.pages[p.path].text.replace(/js\/config\.js\?v=[\w.-]*/g, "js/config.js?v=" + v); }); } });
    ["portfolio", "portfolio_branding"].forEach(function (k) {
      var miss = (S.cfg[k] || []).filter(function (it) { return it.image && !(it.alt || "").trim(); });
      if (miss.length) add({ sev: "bad", title: miss.length + " portfolio picture(s) without a description", detail: "Uses each item's English label.", safe: true, fixLabel: "Fix", fix: function () { miss.forEach(function (it) { it.alt = (it.label && it.label.en) || "Portfolio work"; }); } });
      (S.cfg[k] || []).forEach(function (it) { if (it.image && S.tree[it.image] == null && !S.uploads[it.image]) add({ sev: "bad", title: "Portfolio picture is missing: " + it.image, go: "media" }); });
    });
    Object.keys(S.tree).forEach(function (path) {
      if (!/^assets\/.*\.(jpe?g|png|webp)$/i.test(path) || S.uploads[path]) return;
      var kb = Math.round(S.tree[path] / 1024);
      if (kb > 450 && !/\/logo\//.test(path)) add({ sev: "warn", title: path.split("/").pop() + " is " + (kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"), detail: "Large pictures slow the site on phones. Compressing keeps the same look.", safe: true, fixLabel: "Compress", fix: function () { return compress(path); } });
    });
    var robots = S.extra["robots.txt"] != null ? S.extra["robots.txt"] : S.extraOrig["robots.txt"];
    if (!robots) add({ sev: "bad", title: "robots.txt is missing", go: "health" });
    else if (!/sitemap:/i.test(robots)) add({ sev: "warn", title: "robots.txt doesn't point to the sitemap", safe: true, fixLabel: "Fix", fix: function () { S.extra["robots.txt"] = robots.replace(/\s*$/, "\n\nSitemap: " + SITE + "sitemap.xml\n"); } });
    if (!sitemap) add({ sev: "bad", title: "sitemap.xml is missing", safe: true, fixLabel: "Create", fix: function () { S.extra["sitemap.xml"] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n'; PAGES.forEach(addToSitemap); } });
    if (S.tree["google356ff81c3d490f20.html"] == null) add({ sev: "bad", title: "Google Search Console verification file is missing", detail: "Search Console will stop showing your data. Restore it from History." });
    if (!S.cfg.web3formsKey && !S.cfg.formEmail) add({ sev: "bad", title: "The contact form has nowhere to send requests", go: "pages" });
    var on = PIXELS.filter(function (x) { return (S.cfg.tracking[x.k] || "").trim(); });
    PIXELS.forEach(function (x) { var v = (S.cfg.tracking[x.k] || "").trim(); if (v && !x.re.test(v)) add({ sev: "bad", title: x.name + " ID looks wrong", detail: "It is switched off until the ID is fixed.", go: "tracking" }); });
    if (!on.length) add({ sev: "info", title: "No tracking pixels are added", go: "tracking" });
    if (!(S.cfg.tracking.ga4 || S.cfg.tracking.gtm)) add({ sev: "info", title: "Google Analytics isn't added yet, so visitor numbers aren't measured", go: "tracking" });
    Object.keys(S.cfg).forEach(function (k) { var v = S.cfg[k]; if (typeof v === "string" && /^\s*\[/.test(v)) add({ sev: "info", title: "Setting \"" + k + "\" is still a placeholder", go: "pages" }); });
    if (!S.cfg.payments.provider) add({ sev: "info", title: "Payment gateway is not set up", go: "payments" });
    var score = Math.max(0, 100 - list.reduce(function (s, i) { return s + (i.sev === "bad" ? 8 : i.sev === "warn" ? 3 : 0); }, 0));
    S.issues = { list: list, score: score, at: new Date() };
    return S.issues;
  }
  function addToSitemap(p) {
    var cur = S.extra["sitemap.xml"] != null ? S.extra["sitemap.xml"] : S.extraOrig["sitemap.xml"], loc = SITE + p.url;
    if (cur.indexOf("<loc>" + loc + "</loc>") >= 0) return;
    S.extra["sitemap.xml"] = cur.replace(/<\/urlset>/, "  <url><loc>" + loc + "</loc><lastmod>" + new Date().toISOString().slice(0, 10) + "</lastmod></url>\n</urlset>");
  }
  function compress(path) {
    var type = /\.png$/i.test(path) ? "image/png" : /\.webp$/i.test(path) ? "image/webp" : "image/jpeg";
    return fetch(rawUrl(path)).then(function (r) { return r.blob(); }).then(function (blob) { return resize(blob, 1800, type, .8); }).then(function (r) {
      var size = Math.round(r.b64.length * .75);
      if (size >= S.tree[path] * .95) throw new Error(path.split("/").pop() + " can't be made smaller without losing quality.");
      S.uploads[path] = r.b64; S.previews[path] = r.dataURL;
    });
  }
  function applyFix(issue) {
    return Promise.resolve().then(issue.fix).then(function () { runHealth(); renderAll(); }).catch(function (e) { alert(e.message); });
  }

  /* =====================================================================
     DASHBOARD
     ===================================================================== */
  function renderDashboard() {
    if (!S) return;
    var box = panel("dashboard"), iss = S.issues || runHealth(), seoAvg = Math.round(PAGES.reduce(function (s, p) { return s + seoInfo(p).score; }, 0) / PAGES.length);
    var bad = iss.list.filter(function (i) { return i.sev === "bad"; }).length, warn = iss.list.filter(function (i) { return i.sev === "warn"; }).length;
    var pixOn = PIXELS.filter(function (x) { var v = (S.cfg.tracking[x.k] || "").trim(); return v && x.re.test(v); });
    var speed = store(SPEED_STORE) || {}, sp = Object.keys(speed).map(function (k) { return speed[k]; }).filter(function (x) { return x && x.perf != null; });
    var spAvg = sp.length ? Math.round(sp.reduce(function (s, x) { return s + x.perf; }, 0) / sp.length) : null;
    box.appendChild(h("div", { style: "display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;margin:-8px 0 16px" }, [
      btn("Run health check", function () { runHealth(); renderAll(); go("health"); }, "sm"),
      btn("Edit pages", function () { go("pages"); }, "sm dark")
    ]));
    box.appendChild(h("div", { class: "grid g4", style: "margin-bottom:16px" }, [
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Website health" }), h("p", { class: "v" }, [String(iss.score), h("small", { text: "/100" })]), h("p", { class: "small " + (bad ? "bad" : "good"), text: bad + " to fix · " + warn + " warnings" })]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Average SEO score" }), h("p", { class: "v" }, [String(seoAvg), h("small", { text: "/100" })]), h("p", { class: "small", text: "Across " + PAGES.length + " pages" })]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Speed on phones" }), h("p", { class: "v" }, spAvg == null ? ["–"] : [String(spAvg), h("small", { text: "/100" })]), h("p", { class: "small", text: spAvg == null ? "Run a speed test in Health" : "Google PageSpeed, " + sp.length + " page(s)" })]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Pixels on" }), h("p", { class: "v" }, [String(pixOn.length), h("small", { text: "/" + PIXELS.length })]), h("p", { class: "small", text: pixOn.map(function (x) { return x.name.split(" (")[0]; }).join(", ") || "None yet" })])
    ]));
    var att = iss.list.filter(function (i) { return i.sev !== "info"; }).slice(0, 5);
    box.appendChild(h("div", { class: "cols", style: "margin-bottom:0" }, [
      h("div", { class: "card", style: "flex:2 1 420px" }, [
        h("h2", { text: "Visitors" }),
        S.cfg.tracking.ga4 || S.cfg.tracking.gtm
          ? h("div", {}, [h("p", { class: "hint", text: "Google Analytics is collecting visits. Open it to see visitors, where they come from and which pages they read." }), h("a", { class: "btn dark", href: "https://analytics.google.com/", target: "_blank", rel: "noopener", text: "Open Google Analytics ↗" })])
          : h("div", { class: "empty" }, [h("p", { style: "margin-bottom:10px", text: "Add your Google Analytics ID to start counting visitors." }), btn("Add Google Analytics", function () { go("tracking"); }, "sm")]),
        h("p", { class: "small", style: "margin-top:12px" }, ["Leads from the website go to your email (contact form) and to Meta as \"Lead\" events. ", h("a", { href: "https://business.facebook.com/events_manager2", target: "_blank", rel: "noopener", text: "Open Events Manager ↗" })])
      ]),
      h("div", { class: "card", style: "flex:1 1 300px" }, [h("h2", { text: "Needs your attention", style: "margin-bottom:10px" })].concat(att.length ? att.map(function (i) {
        return h("div", { class: "row" }, [h("span", { class: i.sev === "bad" ? "bad" : "warn", text: "●", "aria-hidden": "true" }), h("div", { class: "grow" }, [h("p", { text: i.title }),
          i.fix ? btn(i.fixLabel || "Fix", function () { applyFix(i); }, "link sm") : i.go ? btn("Open", function () { go(i.go); }, "link sm") : null])]);
      }) : [h("p", { class: "good", text: "Nothing urgent. Well done." })]))
    ]));
    var socialCards = SOCIAL.map(function (s) {
      var url = (S.cfg.social[s.k] || "").trim(), hist = (S.stats[s.k] || []), last = hist[hist.length - 1], prev = hist[hist.length - 2];
      if (!url) return h("div", { class: "social off" }, [h("b", { text: s.name }), h("span", { class: "small", text: "Not added" }), btn("Add", function () { go("social"); }, "link sm")]);
      var diff = last && prev ? last.n - prev.n : null;
      return h("div", { class: "social" }, [h("a", { href: url, target: "_blank", rel: "noopener", style: "font-weight:700;text-decoration:none" }, [s.name + " ↗"]),
        h("span", { class: "v", text: last ? fmt(last.n) : "–" }),
        h("span", { class: "small " + (diff > 0 ? "good" : ""), text: last ? (diff != null ? (diff >= 0 ? "+" : "") + diff + " since " + prev.d : "followers · " + last.d) : "Add follower count" }),
        last && (last.v != null || last.e != null) ? h("span", { class: "small", text: fmt(last.v) + " views · " + fmt(last.e) + " interactions" }) : null,
        s.px ? h("span", { class: "small " + (pixelOn(s.px) ? "good" : ""), text: (pixelOn(s.px) ? "● " : "○ ") + "Pixel " + (pixelOn(s.px) ? "on" : "off") }) : null]);
    });
    box.appendChild(card("Social media", null, [h("div", { class: "grid g6", style: "grid-template-columns:repeat(auto-fill,minmax(150px,1fr))" }, socialCards)]));
    box.appendChild(h("div", { class: "grid g3" }, [
      card("Tracking", null, PIXELS.slice(0, 4).map(function (x) { var v = (S.cfg.tracking[x.k] || "").trim(), ok = v && x.re.test(v); return h("p", { style: "margin:6px 0;font-size:14px" }, [h("span", { class: ok ? "good" : "small", text: ok ? "● " : "○ " }), x.name.split(" (")[0] + (ok ? " · " + v : "")]); })
        .concat([h("p", { style: "margin:6px 0;font-size:14px" }, [h("span", { class: S.tree["google356ff81c3d490f20.html"] != null ? "good" : "bad", text: "● " }), "Google Search Console"])])),
      card("Pages", null, [h("p", { style: "margin-bottom:6px", text: PAGES.length + " pages live" + (S.tree["blog/index.html"] != null ? " · blog" : "") }),
        h("p", { style: "margin-bottom:10px", class: changes().length ? "warn" : "small", text: changes().length ? changes().length + " area(s) not published yet" : "Everything is published" }), btn("Open pages", function () { go("pages"); }, "sm")]),
      card("Recent changes", null, S.commits.slice(0, 4).map(function (c) { return h("p", { style: "margin:0 0 8px;font-size:14px" }, [c.commit.message.split("\n")[0].slice(0, 60), h("br"), h("span", { class: "small", text: ago(c.commit.committer.date) })]); }))
    ]));
  }

  /* =====================================================================
     PAGES & CONTENT
     ===================================================================== */
  var pagesTab = "text", codePage = "index.html";
  function renderPages() {
    var box = panel("pages");
    var tabs = h("div", { class: "tabs", role: "tablist" }, [["text", "Text on pages"], ["packages", "Packages"], ["contact", "Contact details"], ["code", "Page code"]].map(function (t) {
      return h("button", { type: "button", role: "tab", "aria-selected": pagesTab === t[0] ? "true" : "false", text: t[1], onclick: function () { pagesTab = t[0]; renderPages(); } });
    }));
    box.appendChild(tabs);
    if (pagesTab === "text") box.appendChild(textEditor());
    if (pagesTab === "packages") packagesEditor(box);
    if (pagesTab === "contact") box.appendChild(contactEditor());
    if (pagesTab === "code") box.appendChild(codeEditor());
  }
  /* text */
  function collectTexts() {
    var map = {}, order = [];
    PAGES.forEach(function (p) {
      var doc = new DOMParser().parseFromString(S.pages[p.path].orig, "text/html");
      doc.querySelectorAll("[data-i18n]").forEach(function (e) {
        var key = e.getAttribute("data-i18n"), en = e.innerHTML.trim();
        if (!en) return;
        var shared = e.closest("header, footer");
        if (!map[key]) {
          var sec = e.closest("section"), hd = sec && sec.querySelector("h1, h2");
          map[key] = { key: key, en: en, pages: [], where: shared ? (e.closest("footer") ? "Footer" : "Menu") : (hd ? hd.textContent.replace(/\s+/g, " ").trim() : (sec && sec.id) || "Page") };
          order.push(map[key]);
        }
        var label = shared ? "Menu & footer" : p.name;
        if (map[key].pages.indexOf(label) < 0) map[key].pages.push(label);
      });
    });
    return order;
  }
  var txShown = 60, txQuery = "", txPage = "";
  function txValue(item, lang) { var o = S.cfg.text[item.key]; return o && o[lang] != null ? o[lang] : (lang === "en" ? item.en : (S.ar[item.key] || "")); }
  function txOrig(item, lang) { return lang === "en" ? item.en : (S.ar[item.key] || ""); }
  function setTx(key, lang, v, orig) {
    var o = S.cfg.text[key] || {};
    if (v.trim() === (orig || "").trim()) delete o[lang]; else o[lang] = v;
    if (Object.keys(o).length) S.cfg.text[key] = o; else delete S.cfg.text[key];
  }
  function rowsFor(t) { return Math.min(9, Math.max(1, Math.ceil(t.length / 58))); }
  function textEditor() {
    var wrap = card("Text on the website", "Every sentence on the site in English and Arabic. Changed lines are highlighted. Words between <em> and </em> show in orange, so keep those tags around the words you want highlighted.");
    var q = h("input", { type: "search", placeholder: "Search text, e.g. free designs", value: txQuery, "aria-label": "Search text", style: "flex:1 1 240px" });
    var sel = h("select", { "aria-label": "Page", style: "flex:0 1 220px;width:auto" }, [h("option", { value: "", text: "All pages" })].concat(PAGES.map(function (p) { return h("option", { value: p.name, text: p.name }); }), [h("option", { value: "Menu & footer", text: "Menu & footer" }), h("option", { value: "changed", text: "Only changed lines" })]));
    sel.value = txPage;
    var list = h("div"), more = btn("Show more", function () { txShown += 60; draw(); }, "sm");
    wrap.appendChild(h("div", { style: "display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px" }, [q, sel]));
    wrap.appendChild(list); wrap.appendChild(h("div", { style: "text-align:center;margin-top:10px" }, [more]));
    var timer = 0;
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { txQuery = q.value; txShown = 60; draw(); }, 200); });
    sel.addEventListener("change", function () { txPage = sel.value; txShown = 60; draw(); });
    function draw() {
      var ql = txQuery.trim().toLowerCase();
      var hits = S.texts.filter(function (it) {
        if (txPage === "changed") { if (!S.cfg.text[it.key]) return false; }
        else if (txPage && it.pages.indexOf(txPage) < 0) return false;
        return !ql || (txValue(it, "en") + " " + txValue(it, "ar") + " " + it.key).toLowerCase().indexOf(ql) >= 0;
      });
      list.innerHTML = "";
      if (!hits.length) list.appendChild(h("p", { class: "empty", text: "No text matches your search." }));
      hits.slice(0, txShown).forEach(function (it) {
        var c = h("div", { class: "tx" + (S.cfg.text[it.key] ? " is-changed" : "") });
        var en = h("textarea", { rows: String(rowsFor(txValue(it, "en"))), "aria-label": "English" }), ar = h("textarea", { rows: String(rowsFor(txValue(it, "ar"))), dir: "rtl", lang: "ar", "aria-label": "Arabic" });
        en.value = txValue(it, "en"); ar.value = txValue(it, "ar");
        var reset = btn("Undo change", function () { delete S.cfg.text[it.key]; en.value = txValue(it, "en"); ar.value = txValue(it, "ar"); upd(); }, "sm", { hidden: !S.cfg.text[it.key] });
        function upd() { c.classList.toggle("is-changed", !!S.cfg.text[it.key]); reset.hidden = !S.cfg.text[it.key]; refresh(); }
        en.addEventListener("input", function () { setTx(it.key, "en", en.value, txOrig(it, "en")); upd(); });
        ar.addEventListener("input", function () { setTx(it.key, "ar", ar.value, txOrig(it, "ar")); upd(); });
        c.appendChild(h("div", { class: "tx-head" }, [h("span", {}, [h("b", { text: it.pages.join(", ") }), " · " + it.where]), reset]));
        c.appendChild(h("div", { class: "pair" }, [h("div", {}, [h("label", { class: "f", text: "English" }), en]), h("div", {}, [h("label", { class: "f", text: "العربية" }), ar])]));
        list.appendChild(c);
      });
      more.hidden = hits.length <= txShown; more.textContent = "Show more (" + (hits.length - txShown) + " left)";
    }
    draw();
    return wrap;
  }
  /* packages */
  function numField(label, get, set, orig) {
    var inp = h("input", { type: "number", min: "0", step: "1", inputmode: "numeric", value: String(get()) });
    inp.addEventListener("input", function () { var v = inp.value === "" ? 0 : Math.max(0, Math.round(+inp.value) || 0); set(v); mark(inp, v !== orig()); refresh(); });
    mark(inp, get() !== orig());
    return field(label, inp);
  }
  function pkNum(pk, k, label) {
    S.cfg[pk] = S.cfg[pk] || {};
    return numField(label, function () { return +S.cfg[pk][k] || 0; }, function (v) { S.cfg[pk][k] = v; }, function () { return +((S.orig[pk] || {})[k]) || 0; });
  }
  function packagesEditor(box) {
    box.appendChild(card("Social media packages", "Numbers on each package card. Put 0 for \"not included\" (shows —). Prices are not shown on the website: every package has a \"Request a quote\" button.",
      [["pk_cub", "Think", "#FF681F"], ["pk_grove", "Create", "#101F3C"], ["pk_empire", "Impact", "#111111"]].map(function (p) {
        return h("div", { class: "pk" }, [h("h3", {}, [h("i", { style: "background:" + p[2] + ";outline:1px solid var(--line)" }), p[1]]),
          h("div", { class: "grid g6" }, [pkNum(p[0], "posts", "Post designs"), pkNum(p[0], "stories", "Story designs"), pkNum(p[0], "highlights", "Highlights"), pkNum(p[0], "reels", "Reels"), pkNum(p[0], "ads", "Ad designs"), pkNum(p[0], "photos", "Photos")])]);
      })));
    box.appendChild(card("Branding packages", "How many logo concepts each branding package includes.",
      [["br_paw", "Essence", "#FF681F"], ["br_signature", "Icon", "#101F3C"]].map(function (p) {
        return h("div", { class: "pk" }, [h("h3", {}, [h("i", { style: "background:" + p[2] }), p[1]]), h("div", { class: "grid g3" }, [pkNum(p[0], "logos", "Logo concepts")])]);
      })));
  }
  function bindText(inp, get, set, orig, clean) {
    inp.value = get();
    inp.addEventListener("input", function () { var v = clean ? clean(inp.value) : inp.value; set(v); mark(inp, v !== orig()); refresh(); });
    mark(inp, get() !== orig());
    return inp;
  }
  function cfgInput(key, type, clean, emptyAs) {
    return bindText(h("input", { type: type || "text", spellcheck: "false" }),
      function () { var v = S.cfg[key] || ""; return emptyAs && v === emptyAs ? "" : v; },
      function (v) { S.cfg[key] = v === "" && emptyAs ? emptyAs : v; },
      function () { var v = S.orig[key] || ""; return emptyAs && v === emptyAs ? "" : v; }, clean);
  }
  function contactEditor() {
    var trim = function (v) { return v.trim(); };
    return card("Contact details", "Used for the Instagram buttons, the floating Instagram bubble and the Contact page. Requests are emailed through Web3Forms; visitors never see your address.", [h("div", { class: "grid g2" }, [
      field("Instagram handle", cfgInput("instagram", "text", null, "[@instagram handle]")),
      field("Web3Forms key (sends the contact form to your email)", cfgInput("web3formsKey", "text", trim)),
      field("Backup email for the form (optional, never shown)", cfgInput("formEmail", "email", trim))
    ])]);
  }
  /* page code */
  function codeEditor() {
    var p = PAGES.filter(function (x) { return x.path === codePage; })[0];
    var wrap = card("Page code", "For experts. Changes are checked before they can be published, and every publish can be undone in History & undo.");
    var sel = h("select", { "aria-label": "Page", style: "width:auto;min-width:200px" }, PAGES.map(function (x) { return h("option", { value: x.path, text: x.name + " · " + x.path }); }));
    sel.value = codePage; sel.addEventListener("change", function () { codePage = sel.value; renderPages(); });
    var ta = h("textarea", { class: "code", rows: "26", spellcheck: "false", "aria-label": "HTML code of " + p.name, wrap: "off" }); ta.value = S.pages[p.path].text;
    var out = h("ul", { class: "checks", style: "margin-top:12px" });
    function check(text) {
      var doc = new DOMParser().parseFromString(text, "text/html"), res = [];
      function need(ok, msg) { res.push({ ok: ok, msg: msg }); }
      need(!!doc.querySelector("title"), "Has a <title>");
      need(!!doc.querySelector('meta[name="viewport"]'), "Has the phone (viewport) setting");
      need((doc.body && doc.body.getAttribute("data-page")) === p.id, 'Keeps <body data-page="' + p.id + '">');
      ["js/config.js", "js/i18n-ar.js", "js/main.js", "js/tracking.js"].forEach(function (s) { need(!!doc.querySelector('script[src^="' + s + '"]'), "Loads " + s); });
      need(/name="p:domain_verify"/.test(text), "Keeps the Pinterest claim tag");
      need((text.match(/<div\b/g) || []).length === (text.match(/<\/div>/g) || []).length, "Every <div> is closed");
      need((text.match(/<section\b/g) || []).length === (text.match(/<\/section>/g) || []).length, "Every <section> is closed");
      return res;
    }
    function show() { out.innerHTML = ""; check(ta.value).forEach(function (r) { out.appendChild(h("li", {}, [h("b", { class: r.ok ? "good" : "bad", text: r.ok ? "✓" : "✕" }), r.msg])); }); }
    var changed = S.pages[p.path].text !== S.pages[p.path].orig;
    var apply = btn("Use this code", function () {
      var bad = check(ta.value).filter(function (r) { return !r.ok; });
      if (bad.length && !confirm(bad.length + " check(s) failed. The page may break. Use it anyway?")) return;
      S.pages[p.path].text = ta.value; runHealth(); renderAll(); refresh();
    }, "dark");
    wrap.appendChild(h("div", { style: "display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px" }, [sel, changed ? pill("warn", "Changed, not published") : null,
      h("a", { class: "btn sm", href: SITE + p.url, target: "_blank", rel: "noopener", text: "Open live page ↗" })]));
    wrap.appendChild(ta);
    wrap.appendChild(h("div", { style: "display:flex;gap:10px;flex-wrap:wrap;margin-top:12px" }, [btn("Check code", show), apply,
      changed ? btn("Undo my code changes", function () { S.pages[p.path].text = S.pages[p.path].orig; runHealth(); renderAll(); }) : null]));
    wrap.appendChild(out);
    return wrap;
  }

  /* =====================================================================
     SEO
     ===================================================================== */
  var seoPage = "index.html";
  function renderSeo() {
    var box = panel("seo"), p = PAGES.filter(function (x) { return x.path === seoPage; })[0], info = seoInfo(p);
    var list = h("div", { class: "list-pages" }, PAGES.map(function (x) {
      var sc = seoInfo(x).score;
      return h("button", { type: "button", "aria-current": x.path === seoPage ? "true" : "false", onclick: function () { seoPage = x.path; renderSeo(); } }, [x.name, h("b", { class: sc >= 85 ? "good" : sc >= 65 ? "warn" : "bad", text: String(sc) })]);
    }));
    var doc = pageDoc(p), titleIn = h("input", { type: "text" }), descIn = h("textarea", { rows: "3" }), kwIn = h("input", { type: "text", placeholder: "e.g. social media company Kuwait" }), arIn = h("input", { type: "text", dir: "rtl", lang: "ar" });
    var tN = h("span", { class: "n" }), dN = h("span", { class: "n" });
    titleIn.value = decode(info.title); descIn.value = decode(info.desc); kwIn.value = (S.cfg.seo[p.path] || {}).keyword || ""; arIn.value = arTitle(p);
    var serpT = h("p", { class: "t" }), serpD = h("p", { class: "d" });
    function counts() {
      tN.textContent = titleIn.value.length + "/60"; tN.className = "n" + (titleIn.value.length > 60 ? " bad" : "");
      dN.textContent = descIn.value.length + "/160"; dN.className = "n" + (descIn.value.length > 160 ? " bad" : "");
      serpT.textContent = titleIn.value.length > 62 ? titleIn.value.slice(0, 60) + "…" : titleIn.value;
      serpD.textContent = descIn.value.length > 160 ? descIn.value.slice(0, 157) + "…" : descIn.value;
    }
    var timer = 0;
    function later() { clearTimeout(timer); timer = setTimeout(function () { runHealth(); renderSeoSide(); refresh(); }, 350); }
    titleIn.addEventListener("input", function () { S.pages[p.path].text = setHeadTag(S.pages[p.path].text, "title", titleIn.value.trim()); counts(); later(); });
    descIn.addEventListener("input", function () { S.pages[p.path].text = setHeadTag(S.pages[p.path].text, "description", descIn.value.trim()); counts(); later(); });
    kwIn.addEventListener("input", function () { var v = kwIn.value.trim(); if (v) S.cfg.seo[p.path] = { keyword: v }; else delete S.cfg.seo[p.path]; later(); });
    arIn.addEventListener("input", function () { setTx("title." + p.id, "ar", arIn.value, S.ar["title." + p.id] || ""); later(); });
    counts();
    var side = h("div", { class: "card", style: "flex:1 1 300px;max-width:420px" });
    function renderSeoSide() {
      var inf = seoInfo(p); side.innerHTML = "";
      side.appendChild(h("div", { style: "display:flex;gap:14px;align-items:center;margin-bottom:14px" }, [ring(inf.score, 84), h("div", {}, [h("h2", { style: "font-size:17px", text: "SEO score" }),
        h("p", { class: "small", text: inf.score >= 85 ? "Good." : inf.score >= 65 ? "Fair. Fix the red items to improve it." : "Needs work. Start with the red items." })])]));
      side.appendChild(h("ul", { class: "checks" }, inf.checks.map(function (c) {
        return h("li", {}, [h("b", { class: c.ok ? "good" : "bad", text: c.ok ? "✓" : "✕" }), h("span", {}, [c.text, !c.ok && c.fix === "alt" ? h("span", {}, [" ", btn("Fix", function () { fixAlt(p); runHealth(); renderAll(); }, "link sm")]) : null])]);
      })));
      list.querySelectorAll("button").forEach(function (b, n) { var sc = seoInfo(PAGES[n]).score, x = b.querySelector("b"); x.textContent = String(sc); x.className = sc >= 85 ? "good" : sc >= 65 ? "warn" : "bad"; });
    }
    renderSeoSide();
    box.appendChild(h("div", { class: "cols" }, [
      h("div", { class: "card", style: "flex:0 1 230px;padding:10px" }, [h("p", { class: "k", style: "padding:8px", text: "Pages" }), list]),
      h("div", { class: "card", style: "flex:999 1 420px;display:flex;flex-direction:column;gap:14px" }, [
        h("h2", { style: "font-size:17px", text: p.name + " · how it shows on Google" }),
        h("div", { class: "serp" }, [serpT, h("p", { class: "u", text: SITE.replace(/\/$/, "") + (p.url ? " › " + p.url : "") }), serpD]),
        field("Search title (English)", titleIn, tN),
        field("Search description (English)", descIn, dN),
        field("Main keyword (what people type in Google)", kwIn),
        field("Search title (Arabic)", arIn),
        h("p", { class: "small", text: "The title and description also update the share preview on WhatsApp, Facebook and X. Main heading: " + (info.h1 || "none") + "." }),
        h("div", {}, [h("a", { class: "btn sm", href: "https://search.google.com/search-console?resource_id=" + encodeURIComponent(SITE), target: "_blank", rel: "noopener", text: "Search Console ↗" }), " ",
          h("a", { class: "btn sm", href: "https://search.google.com/test/rich-results?url=" + encodeURIComponent(SITE + p.url), target: "_blank", rel: "noopener", text: "Test structured data ↗" })])
      ]),
      side
    ]));
  }

  /* =====================================================================
     MEDIA
     ===================================================================== */
  function rawUrl(path) { return "https://raw.githubusercontent.com/" + REPO + "/" + S.head + "/" + path; }
  function resize(file, maxSide, type, q) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        var g = c.getContext("2d"); if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
        g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        var data = c.toDataURL(type, q || .86); ok({ dataURL: data, b64: data.split(",")[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); bad(new Error("That file is not a picture this browser can read. Try a JPG or PNG.")); };
      img.src = url;
    });
  }
  function pick(accept) { return new Promise(function (ok) { var inp = h("input", { type: "file", accept: accept || "image/*" }); inp.addEventListener("change", function () { ok(inp.files && inp.files[0]); }); inp.click(); }); }
  function thumb(path, contain) {
    var src = path ? (S.previews[path] || rawUrl(path)) : "";
    var t = h("div", { class: "thumb" + (src ? " has" : "") + (contain ? " contain" : "") }, src ? [] : ["No picture yet"]);
    if (src) t.style.backgroundImage = "url(\"" + src.replace(/"/g, "%22") + "\")";
    return t;
  }
  function slug(s) { return (s || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "item"; }
  function renderFolio(key, box) {
    box.innerHTML = "";
    var items = S.cfg[key] = S.cfg[key] || [];
    items.forEach(function (it, n) {
      it.label = it.label || { en: "", ar: "" };
      var origIt = (S.orig[key] || [])[n];
      var en = h("input", { type: "text", value: it.label.en || "" }), ar = h("input", { type: "text", value: it.label.ar || "", dir: "rtl" }), alt = h("input", { type: "text", value: it.alt || "" });
      en.addEventListener("input", function () { var follow = !it.alt || it.alt === it.label.en; it.label.en = en.value; if (follow) { it.alt = en.value; alt.value = en.value; } refresh(); });
      ar.addEventListener("input", function () { it.label.ar = ar.value; refresh(); });
      alt.addEventListener("input", function () { it.alt = alt.value; refresh(); });
      function move(d) { var j = n + d; if (j < 0 || j >= items.length) return; items.splice(j, 0, items.splice(n, 1)[0]); renderFolio(key, box); refresh(); }
      box.appendChild(h("div", { class: "im" + (same(it, origIt) ? "" : " is-changed") }, [
        thumb(it.image),
        h("div", { class: "grid g3" }, [field("Label (English)", en), field("Label (Arabic)", ar), field("Description for Google (alt)", alt)]),
        h("div", { class: "acts" }, [
          h("div", { class: "r" }, [
            btn(it.image ? "Replace picture" : "Upload picture", function () {
              pick().then(function (file) {
                if (!file) return;
                return resize(file, 1600, "image/jpeg").then(function (r) {
                  var path = "assets/portfolio/" + Date.now().toString(36) + "-" + slug(it.label.en) + ".jpg";
                  S.uploads[path] = r.b64; S.previews[path] = r.dataURL; it.image = path; it.alt = it.alt || it.label.en || "";
                  renderFolio(key, box); refresh();
                });
              }).catch(function (e) { alert(e.message); });
            }, "dark sm"),
            it.image ? btn("Remove picture", function () { it.image = ""; renderFolio(key, box); refresh(); }, "sm") : null
          ]),
          h("div", { class: "r" }, [
            btn("↑", function () { move(-1); }, "sm", { "aria-label": "Move up", disabled: n === 0 }),
            btn("↓", function () { move(1); }, "sm", { "aria-label": "Move down", disabled: n === items.length - 1 }),
            btn("Delete", function () { if (confirm("Delete this gallery item?")) { items.splice(n, 1); renderFolio(key, box); refresh(); } }, "sm")
          ])
        ])
      ]));
    });
    if (!items.length) box.appendChild(h("p", { class: "empty", text: "The gallery is empty. Add an item below." }));
  }
  function renderMedia() {
    var box = panel("media");
    [["portfolio", "Portfolio: social media", "Shown on the Work page (the first 3 also on Home). Photos are resized for the web automatically. Use ↑ ↓ to change the order."],
     ["portfolio_branding", "Portfolio: branding", "Shown on Branding and on the Work page under the \"Branding\" filter."]].forEach(function (g) {
      var list = h("div", { class: "imgs" });
      box.appendChild(card(g[1], g[2], [list, btn("+ Add a gallery item", function () { S.cfg[g[0]].push({ image: "", alt: "", label: { en: "New item", ar: "عنصر جديد" } }); renderFolio(g[0], list); refresh(); }, "sm", { style: "margin-top:10px" })]));
      renderFolio(g[0], list);
    });
    var pics = h("div", { class: "imgs" });
    SITE_PICS.forEach(function (p) {
      var staged = !!S.uploads[p[0]], kb = S.tree[p[0]] != null ? Math.round(S.tree[p[0]] / 1024) : null;
      pics.appendChild(h("div", { class: "im" + (staged ? " is-changed" : "") }, [
        thumb(p[0], true),
        h("div", {}, [h("b", { text: p[1] }), h("p", { class: "small", text: staged ? "New picture ready to publish." : p[0] + (kb != null ? " · " + kb + " KB" : "") })]),
        h("div", { class: "acts" }, [h("div", { class: "r" }, [
          btn("Replace", function () {
            pick().then(function (file) {
              if (!file) return;
              return resize(file, p[0].indexOf("og-image") >= 0 ? 1200 : 1600, /\.webp$/.test(p[0]) ? "image/webp" : /\.jpe?g$/.test(p[0]) ? "image/jpeg" : "image/png").then(function (r) { S.uploads[p[0]] = r.b64; S.previews[p[0]] = r.dataURL; runHealth(); renderMedia(); refresh(); });
            }).catch(function (e) { alert(e.message); });
          }, "dark sm"),
          staged ? btn("Undo", function () { delete S.uploads[p[0]]; delete S.previews[p[0]]; runHealth(); renderMedia(); refresh(); }, "sm") : null
        ])])
      ]));
    });
    box.appendChild(card("Pictures on the pages", "The link preview picture should be 1200 × 630. The logo can't be changed here, to protect the brand files.", [pics]));
    var all = Object.keys(S.tree).filter(function (p) { return /^assets\/.*\.(jpe?g|png|webp|svg|gif)$/i.test(p); }).sort(function (a, b) { return S.tree[b] - S.tree[a]; });
    box.appendChild(card("All pictures (" + all.length + ")", "Biggest first. Pictures over 450 KB slow the site on phones; Health & issues can compress them.", [h("div", {}, all.map(function (p) {
      var kb = Math.round(S.tree[p] / 1024);
      return h("div", { class: "row" }, [h("span", { class: "grow", style: "word-break:break-all;font-size:13.5px", text: p }), pill(kb > 450 && !/\/logo\//.test(p) ? "warn" : "info", kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"), S.uploads[p] ? pill("good", "Compressed, not published") : null]);
    }))]));
  }

  /* =====================================================================
     HEALTH & ISSUES
     ===================================================================== */
  function renderHealth() {
    if (!S) return;
    var box = panel("health"), iss = S.issues || runHealth(), speed = store(SPEED_STORE) || {};
    var safe = iss.list.filter(function (i) { return i.fix && i.safe; });
    box.appendChild(h("div", { style: "display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin:-8px 0 16px" }, [
      h("p", { class: "small", text: "Checked " + iss.at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + ". Fixes are added to your unpublished changes, so you can check them before publishing. Every publish can be undone." }),
      h("div", { class: "tools" }, [btn("Check again", function () { runHealth(); renderAll(); }, "sm"),
        safe.length ? btn("Fix all safe issues (" + safe.length + ")", function () {
          safe.reduce(function (pr, i) { return pr.then(function () { return Promise.resolve().then(i.fix).catch(function (e) { console.warn(e); }); }); }, Promise.resolve())
            .then(function () { runHealth(); renderAll(); });
        }, "primary sm") : null])
    ]));
    var bad = iss.list.filter(function (i) { return i.sev === "bad"; }), warn = iss.list.filter(function (i) { return i.sev === "warn"; });
    var spList = PAGES.map(function (p) { return speed[p.path]; }).filter(Boolean);
    function avg(k) { var xs = spList.map(function (x) { return x[k]; }).filter(function (x) { return x != null; }); return xs.length ? Math.round(xs.reduce(function (a, b) { return a + b; }, 0) / xs.length) : "–"; }
    box.appendChild(h("div", { class: "grid g4", style: "margin-bottom:16px" }, [
      h("div", { class: "card stat", style: "display:flex;gap:14px;align-items:center" }, [ring(iss.score, 72), h("div", {}, [h("p", { class: "k", text: "Overall health" }), h("p", { class: "small", text: bad.length + " to fix · " + warn.length + " warnings" })])]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Speed (phone)" }), h("p", { class: "v", text: String(avg("perf")) }), h("p", { class: "small", text: "Google PageSpeed" })]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Accessibility" }), h("p", { class: "v", text: String(avg("a11y")) }), h("p", { class: "small", text: "Google PageSpeed" })]),
      h("div", { class: "card stat" }, [h("p", { class: "k", text: "Broken links" }), h("p", { class: "v", text: String(iss.list.filter(function (i) { return /broken link/.test(i.title); }).length) }), h("p", { class: "small", text: "Inside your pages" })])
    ]));
    var rows = iss.list.slice().sort(function (a, b) { var o = { bad: 0, warn: 1, info: 2 }; return o[a.sev] - o[b.sev]; }).map(function (i) {
      var label = i.sev === "bad" ? pill("bad", "Fix now") : i.sev === "warn" ? pill("warn", "Warning") : pill("info", "Tip");
      return h("div", { class: "row" }, [label, h("div", { class: "grow" }, [h("p", { text: i.title }), i.detail ? h("p", { class: "small", text: i.detail }) : null]),
        i.fix ? btn(i.fixLabel || "Fix", function (e) { e.target.disabled = true; e.target.textContent = "Fixing…"; applyFix(i); }, "dark sm") : i.go ? btn("Open", function () { if (i.page) { seoPage = i.page; codePage = i.page; } if (i.go === "pages" && i.page) pagesTab = "code"; renderAll(); go(i.go); }, "sm") : null]);
    });
    box.appendChild(card("Issues found (" + iss.list.length + ")", null, rows.length ? rows : [h("p", { class: "good", text: "No issues found." })]));
    var spRows = PAGES.map(function (p) {
      var r = speed[p.path], b = btn(r ? "Test again" : "Test speed", function () {
        b.disabled = true; b.textContent = "Testing… (about 30 s)";
        var u = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&url=" + encodeURIComponent(SITE + p.url) + ["performance", "accessibility", "best-practices", "seo"].map(function (c) { return "&category=" + c; }).join("");
        fetch(u).then(function (x) { return x.json(); }).then(function (j) {
          var c = j.lighthouseResult && j.lighthouseResult.categories; if (!c) throw new Error((j.error && j.error.message) || "No result");
          var a = j.lighthouseResult.audits || {}, all = store(SPEED_STORE) || {};
          all[p.path] = { perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100), lcp: a["largest-contentful-paint"] && a["largest-contentful-paint"].displayValue, at: new Date().toISOString() };
          store(SPEED_STORE, all); renderHealth(); renderDashboard();
        }).catch(function (e) { b.disabled = false; b.textContent = "Try again"; alert("Speed test failed: " + e.message + ". Google limits how often it can be used; wait a minute and try again."); });
      }, "sm");
      return h("div", { class: "row" }, [h("b", { class: "grow", text: p.name }),
        r ? h("span", { class: "small", text: "Speed " + r.perf + " · Accessibility " + r.a11y + " · Best practices " + r.bp + " · SEO " + r.seo + (r.lcp ? " · Main content in " + r.lcp : "") + " · " + ago(r.at) }) : h("span", { class: "small", text: "Not tested yet" }), b]);
    });
    box.appendChild(card("Speed and quality (Google PageSpeed, phone)", "Tests the live website the way Google does. One page at a time; each test takes about 30 seconds.", spRows));
  }

  /* =====================================================================
     BUG REPORTS (GitHub issues with the label "bug-report")
     ===================================================================== */
  function loadBugs() {
    S.bugs = { loading: true }; renderBugs();
    gh("/issues?labels=bug-report&state=all&per_page=30").then(function (list) { S.bugs = { list: list }; renderBugs(); })
      .catch(function (e) { S.bugs = { error: e }; renderBugs(); });
  }
  function bugError(e) {
    if (e.status === 403 || e.status === 404) return "Your GitHub key can't read or write issues yet. On GitHub, edit the key and set Issues: Read and write, then reload this page.";
    return friendly(e);
  }
  function renderBugs() {
    if (!S) return;
    var box = panel("bugs");
    var where = h("select", {}, PAGES.map(function (p) { return h("option", { text: p.name }); }).concat([h("option", { text: "Admin panel" }), h("option", { text: "Whole website" })]));
    var how = h("select", {}, ["Something is broken", "Looks wrong", "Small problem", "Idea"].map(function (t) { return h("option", { text: t }); }));
    var title = h("input", { type: "text", placeholder: "e.g. The Arabic button doesn't work on iPhone" }), body = h("textarea", { rows: "4", placeholder: "What happened, on which phone or computer, and what you expected." });
    var shot = h("input", { type: "url", placeholder: "Optional: link to a screenshot (Google Drive, WhatsApp web…)" });
    var st = h("p", { class: "status", role: "status" });
    var send = btn("Send report", function () {
      if (!title.value.trim()) { st.textContent = "Write a short title first."; st.className = "status bad"; return; }
      send.disabled = true; st.textContent = "Sending…"; st.className = "status";
      gh("/issues", "POST", { title: title.value.trim(), labels: ["bug-report"], body: "**Where:** " + where.value + "\n**Type:** " + how.value + "\n**Device:** " + navigator.userAgent + "\n\n" + (body.value.trim() || "(no details)") + (shot.value.trim() ? "\n\nScreenshot: " + shot.value.trim() : "") + "\n\n_Sent from the admin panel._" })
        .then(function () { title.value = ""; body.value = ""; shot.value = ""; st.textContent = "Sent. It's in the list below."; st.className = "status good"; loadBugs(); })
        .catch(function (e) { st.textContent = bugError(e); st.className = "status bad"; })
        .then(function () { send.disabled = false; });
    }, "primary");
    var list;
    if (!S.bugs || S.bugs.loading) list = [h("p", { class: "small", text: "Loading…" })];
    else if (S.bugs.error) list = [h("p", { class: "bad", text: bugError(S.bugs.error) })];
    else if (!S.bugs.list.length) list = [h("p", { class: "empty", text: "No bug reports yet." })];
    else list = S.bugs.list.map(function (b) {
      var open = b.state === "open";
      return h("div", { class: "row" }, [h("span", { class: open ? "warn" : "good", text: "●", "aria-hidden": "true" }), h("div", { class: "grow" }, [h("a", { href: b.html_url, target: "_blank", rel: "noopener", text: b.title }), h("p", { class: "small", text: "#" + b.number + " · " + ago(b.created_at) + (b.comments ? " · " + b.comments + " comment(s)" : "") })]),
        pill(open ? "warn" : "good", open ? "Open" : "Fixed"),
        btn(open ? "Mark fixed" : "Reopen", function () { gh("/issues/" + b.number, "PATCH", { state: open ? "closed" : "open" }).then(loadBugs).catch(function (e) { alert(bugError(e)); }); }, "sm")]);
    });
    box.appendChild(h("div", { class: "cols" }, [
      card("Report a bug", "Your report goes to the website's GitHub as an issue, so the developer sees it. The website's code is public on GitHub, so don't include passwords or private client details.", [
        h("div", { class: "grid g2", style: "margin-bottom:12px" }, [field("Where", where), field("Type", how)]),
        h("div", { style: "display:flex;flex-direction:column;gap:12px" }, [field("Short title", title), field("Details", body), field("Screenshot link", shot)]),
        h("div", { style: "margin-top:12px" }, [send]), st], "grow-card"),
      card("Bug reports", null, [h("div", { style: "display:flex;justify-content:flex-end;margin-top:-30px;margin-bottom:6px" }, [btn("Refresh", loadBugs, "sm")])].concat(list))
    ]));
    box.querySelectorAll(".cols > .card").forEach(function (c) { c.style.flex = "1 1 380px"; });
  }

  /* =====================================================================
     HISTORY & UNDO
     ===================================================================== */
  function renderHistory() {
    var box = panel("history");
    var rows = S.commits.map(function (c, n) {
      return h("div", { class: "row" }, [h("div", { class: "grow" }, [h("p", { text: c.commit.message.split("\n")[0] }), h("p", { class: "small", text: ago(c.commit.committer.date) + " · " + (c.author ? c.author.login : c.commit.author.name) })]),
        n === 0 ? pill("good", "Live now") : btn("Restore this version", function () { restore(c); }, "sm"),
        h("a", { class: "btn sm", href: c.html_url, target: "_blank", rel: "noopener", text: "Details ↗" })]);
    });
    box.appendChild(card("Website versions", "Every publish is saved as a version. Restoring puts the whole website back the way it was at that moment, as a new version, so you can always undo it again.", rows.length ? rows : [h("p", { class: "small", text: "No history found." })]));
  }
  function restore(c) {
    if (changes().length) { alert("Publish or discard your current changes first."); return; }
    if (!confirm("Put the whole website back to this version from " + ago(c.commit.committer.date) + "?\n\n\"" + c.commit.message.split("\n")[0] + "\"\n\nYou can undo this later from the same list.")) return;
    setMsg("Restoring… please keep this page open.");
    gh("/git/ref/heads/" + BRANCH).then(function (ref) {
      return gh("/git/commits/" + c.sha).then(function (old) {
        return gh("/git/commits", "POST", { message: "Admin: restore the version from " + new Date(c.commit.committer.date).toLocaleString("en-GB") + " (" + c.sha.slice(0, 7) + ")", tree: old.tree.sha, parents: [ref.object.sha] });
      });
    }).then(function (nc) { return gh("/git/refs/heads/" + BRANCH, "PATCH", { sha: nc.sha }); })
      .then(function () { setMsg("Restored. Your website updates in about 1 minute.", "ok"); return load(); })
      .catch(function (e) { setMsg(friendly(e), "err"); });
  }

  /* =====================================================================
     PIXELS & TRACKING
     ===================================================================== */
  function renderTracking() {
    var box = panel("tracking");
    var rows = PIXELS.map(function (x) {
      var inp = h("input", { type: "text", placeholder: x.ph, spellcheck: "false", "aria-label": x.name + " ID", style: "flex:1 1 220px;max-width:320px" });
      var st = h("span");
      function status() { var v = inp.value.trim(); st.innerHTML = ""; st.appendChild(!v ? pill("info", "Off") : x.re.test(v) ? pill("good", (S.orig.tracking || {})[x.k] === v ? "On" : "On after publish") : pill("bad", "ID looks wrong")); }
      bindText(inp, function () { return S.cfg.tracking[x.k] || ""; }, function (v) { if (v) S.cfg.tracking[x.k] = v; else delete S.cfg.tracking[x.k]; status(); runHealth(); }, function () { return (S.orig.tracking || {})[x.k] || ""; }, function (v) { return v.trim(); });
      status();
      return h("div", { class: "row" }, [h("div", { style: "flex:1 1 230px" }, [h("b", { text: x.name }), h("p", { class: "small" }, [x.where + " · ", h("a", { href: x.help, target: "_blank", rel: "noopener", text: "Open ↗" })])]), inp, st,
        h("span", { class: "small", style: "flex:1 1 180px", text: "Events: " + x.events })]);
    });
    box.appendChild(card("Pixels and tracking", "Paste an ID and publish. The pixel is added to every page of the website automatically; no code needed. Empty = off.", rows));
    box.appendChild(card("What is measured", null, [h("ul", { class: "checks" }, [
      h("li", {}, [h("b", { text: "1" }), "Every page view."]),
      h("li", {}, [h("b", { text: "2" }), "Lead: when someone sends the contact form."]),
      h("li", {}, [h("b", { text: "3" }), "Contact: when someone taps Instagram DM, WhatsApp, phone or email."]),
      h("li", {}, [h("b", { text: "4" }), "The Terms page tells visitors the site uses pixels, as Meta, Google and TikTok require."])
    ]), h("p", { class: "small", style: "margin-top:12px" }, ["To check Meta is receiving events, open ", h("a", { href: "https://business.facebook.com/events_manager2", target: "_blank", rel: "noopener", text: "Events Manager ↗" }), " → your pixel → Test events, then open your website."])]));
    var verify = [["Google Search Console", S.tree["google356ff81c3d490f20.html"] != null, "https://search.google.com/search-console"], ["Pinterest website claim", /p:domain_verify/.test(S.pages["index.html"].text), "https://www.pinterest.com/settings/claim"], ["Bing Webmaster Tools", false, "https://www.bing.com/webmasters"]];
    box.appendChild(card("Search engines and site verification", null, verify.map(function (v) {
      return h("div", { class: "row" }, [h("b", { class: "grow", text: v[0] }), v[1] ? pill("good", "Verified") : pill("info", "Not set up"), h("a", { class: "btn sm", href: v[2], target: "_blank", rel: "noopener", text: "Open ↗" })]);
    })));
  }

  /* =====================================================================
     PAYMENTS
     ===================================================================== */
  function renderPayments() {
    var box = panel("payments"), pay = S.cfg.payments, links = store(PAY_STORE) || [];
    function setPay(k, v) { if (v) pay[k] = v; else delete pay[k]; refresh(); renderPayments(); }
    box.appendChild(card("Payment gateway", "Choose the company that will take payments in Kuwait. Open an account with them first (they need your commercial licence); this choice is saved with your website settings.", [
      h("div", { class: "grid g3" }, PROVIDERS.map(function (p) {
        return h("button", { type: "button", class: "provider", "aria-pressed": pay.provider === p.k ? "true" : "false", onclick: function () { setPay("provider", pay.provider === p.k ? "" : p.k); } },
          [h("b", { text: p.name }), h("span", { class: "small", text: p.note }), pay.provider === p.k ? pill("good", "Chosen") : null]);
      })),
      pay.provider ? h("div", { style: "margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center" }, [
        h("a", { class: "btn sm", href: PROVIDERS.filter(function (p) { return p.k === pay.provider; })[0].url, target: "_blank", rel: "noopener", text: "Open " + PROVIDERS.filter(function (p) { return p.k === pay.provider; })[0].name + " ↗" }),
        h("label", { class: "small", style: "display:flex;gap:8px;align-items:center" }, [h("input", { type: "checkbox", checked: pay.live ? true : false, onchange: function (e) { setPay("live", e.target.checked ? true : ""); } }), "My account is approved (live, not test mode)"])
      ]) : null
    ]));
    var client = h("input", { type: "text", placeholder: "Client or brand name" }), amount = h("input", { type: "text", placeholder: "e.g. 240 KWD" }), url = h("input", { type: "url", placeholder: "Paste the payment link from your gateway" });
    var rows = links.map(function (l, n) {
      var msg = "Hello " + l.client + ", here is your secure payment link for " + l.amount + " from The Panda Paw: " + l.url;
      return h("div", { class: "row" }, [h("div", { class: "grow" }, [h("b", { text: l.client + " · " + l.amount }), h("p", { class: "small", style: "word-break:break-all", text: l.url + " · " + ago(l.at) })]),
        btn("Copy message", function (e) { navigator.clipboard && navigator.clipboard.writeText(msg); e.target.textContent = "Copied"; }, "sm"),
        h("a", { class: "btn sm", href: "https://wa.me/?text=" + encodeURIComponent(msg), target: "_blank", rel: "noopener", text: "Send on WhatsApp ↗" }),
        btn("Remove", function () { links.splice(n, 1); store(PAY_STORE, links); renderPayments(); }, "sm")]);
    });
    box.appendChild(card("Payment links for quotes", "Create a payment link in your gateway's dashboard (KNET, cards, Apple Pay), paste it here, and send it to the client. These are kept only in this browser, never on the public website.", [
      h("div", { class: "grid g3", style: "margin-bottom:12px" }, [field("Client", client), field("Amount", amount), field("Payment link", url)]),
      btn("Save link", function () {
        if (!client.value.trim() || !/^https:\/\//.test(url.value.trim())) { alert("Add the client name and a payment link that starts with https://"); return; }
        links.unshift({ client: client.value.trim(), amount: amount.value.trim() || "-", url: url.value.trim(), at: new Date().toISOString() }); store(PAY_STORE, links); renderPayments();
      }, "primary")
    ].concat(rows.length ? [h("div", { style: "margin-top:12px" }, rows)] : [])));
    box.appendChild(card("Next step: online checkout on the website", null, [h("p", { class: "small", text: "A \"Pay now\" button that creates payments automatically needs a small secure server to hold the gateway's secret key, because the website itself is public. Once your gateway account is approved, the developer can add it; the keys will never be stored in the website or this panel." })]));
  }

  /* =====================================================================
     SOCIAL MEDIA
     ===================================================================== */
  function renderSocial() {
    var box = panel("social"), today = new Date().toISOString().slice(0, 10);
    var lastOf = function (k) { var a = S.stats[k] || []; return a[a.length - 1]; };
    var withData = SOCIAL.filter(function (x) { return lastOf(x.k); });
    var sum = function (f) { return withData.reduce(function (t, x) { return t + (+lastOf(x.k)[f] || 0); }, 0); };
    var best = withData.slice().sort(function (a, b) { return (+lastOf(b.k).v || 0) - (+lastOf(a.k).v || 0); })[0];
    var pixOn = PIXELS.filter(function (x) { return pixelOn(x.k); }).map(function (x) { return x.name.split(" (")[0]; });
    var auto = (S.stats._auto || {});
    box.appendChild(h("div", { class: "grid g4", style: "margin-bottom:16px" }, [
      card(null, null, [h("p", { class: "k", text: "Followers" }), h("p", { class: "v", text: fmt(sum("n")) }), h("p", { class: "small", text: withData.length + " platforms counted" })], "stat"),
      card(null, null, [h("p", { class: "k", text: "Views · 28 days" }), h("p", { class: "v", text: fmt(sum("v")) }), h("p", { class: "small", text: best && lastOf(best.k).v ? "Best: " + best.name : "No views yet" })], "stat"),
      card(null, null, [h("p", { class: "k", text: "Interactions · 28 days" }), h("p", { class: "v", text: fmt(sum("e")) }), h("p", { class: "small", text: "Likes, comments, shares, saves" })], "stat"),
      card(null, null, [h("p", { class: "k", text: "Website pixels" }), h("p", { class: "v", text: String(pixOn.length) }), h("p", { class: "small", text: pixOn.length ? pixOn.join(", ") : "None yet" })], "stat")
    ]));

    var rows = SOCIAL.map(function (s) {
      var inp = h("input", { type: "url", placeholder: s.ph, spellcheck: "false", "aria-label": s.name + " link" });
      bindText(inp, function () { return S.cfg.social[s.k] || ""; }, function (v) { if (v) S.cfg.social[s.k] = v; else delete S.cfg.social[s.k]; }, function () { return (S.orig.social || {})[s.k] || ""; }, function (v) { return v.trim(); });
      var hist = S.stats[s.k] || [], last = hist[hist.length - 1], prev = hist[hist.length - 2];
      function num(f, ph, label) {
        var n = h("input", { type: "number", min: "0", placeholder: last && last[f] != null ? String(last[f]) : ph, "aria-label": s.name + " " + label, style: "width:124px" });
        n.addEventListener("change", function () {
          var v = Math.round(+n.value); if (!(v >= 0) || n.value === "") return;
          var arr = (S.stats[s.k] = S.stats[s.k] || []), t = arr.filter(function (x) { return x.d === today; })[0];
          if (!t) { t = { d: today, n: last ? last.n : 0 }; arr.push(t); if (arr.length > 90) arr.shift(); }
          t[f] = v; delete t.src; refresh(); renderDashboard(); renderSocial();
        });
        return n;
      }
      var diff = last && prev ? last.n - prev.n : null;
      return h("div", { class: "row", style: "align-items:flex-start" }, [
        h("div", { style: "flex:0 0 130px" }, [h("b", { text: s.name }),
          s.px ? h("p", { class: "small " + (pixelOn(s.px) ? "good" : "") }, [(pixelOn(s.px) ? "● Pixel on" : "○ Pixel off")]) : null,
          s.auto ? h("p", { class: "small", text: auto[s.k] ? "Auto · " + auto[s.k] : "Manual" }) : null]),
        h("div", { style: "flex:1 1 240px" }, [inp, h("p", { class: "small", style: "margin-top:6px" }, [h("a", { href: s.ins, target: "_blank", rel: "noopener", text: "Open " + s.name + " insights ↗" })])]),
        h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, [num("n", "Followers", "followers"), num("v", "Views", "views, last 28 days"), num("e", "Interactions", "interactions, last 28 days")]),
        h("div", { style: "flex:0 0 150px" }, [h("span", { class: "v", style: "font-size:20px;font-weight:700", text: last ? fmt(last.n) : "–" }),
          h("p", { class: "small " + (diff > 0 ? "good" : ""), text: last ? (diff != null ? (diff >= 0 ? "+" : "") + diff + " since " + prev.d : "on " + last.d) : "No numbers yet" }), spark(hist)])
      ]);
    });
    box.appendChild(card("Insights by platform", "Followers, plus views and interactions for the last 28 days. Type today's numbers from each platform's insights page, or let them fill in automatically (below).", rows));

    var ready = [["Instagram + Facebook", !!auto.instagram || !!auto.facebook, "Meta page token"], ["Pinterest", !!auto.pinterest, "Pinterest token"]];
    box.appendChild(card("Automatic numbers", null, [
      h("p", { class: "small", style: "margin-bottom:10px", text: "Every morning a private GitHub job reads your numbers and saves them here. The access keys stay as GitHub secrets, never on the website." }),
      h("div", {}, ready.map(function (r) { return h("div", { class: "row" }, [h("b", { class: "grow", text: r[0] }), r[1] ? pill("good", "Auto") : pill("info", "Needs " + r[2])]); })),
      h("p", { class: "small", style: "margin-top:10px", text: "TikTok, Snapchat, LinkedIn and X only share numbers with approved apps, so type those in by hand." })
    ]));
  }

  /* =====================================================================
     BRAND & SETTINGS
     ===================================================================== */
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join("").toUpperCase(); }
  function themeCss(c) {
    var head = "/* Brand colours chosen in the dashboard (admin.html → Colours).\n   The dashboard rewrites this file; it is empty while the original colours are used. */\n";
    if (same(c, DEFAULT_COLORS)) return head;
    return head +
      ":root {\n  --navy: " + c.navy + "; --navy-2: " + mix(c.navy, "#FFFFFF", .07) + "; --orange: " + c.orange + "; --black: " + c.black + ";\n" +
      "}\n:root:not([data-theme=\"dark\"]) {\n  --text: " + c.black + "; --mark: " + c.navy + ";\n}\n" +
      "[data-theme=\"dark\"] {\n  --bg: " + c.black + "; --soft: " + mix(c.black, "#FFFFFF", .04) + "; --surface: " + mix(c.black, "#FFFFFF", .06) + ";\n}\n";
  }
  function renderSettings() {
    var box = panel("settings"), rows = h("div");
    var pv = h("div", { style: "margin-top:12px;border-radius:10px;overflow:hidden;border:1px solid var(--line)" });
    function preview() {
      var c = S.cfg.colors; pv.innerHTML = "";
      pv.appendChild(h("div", { style: "padding:12px 14px;display:flex;justify-content:space-between;align-items:center;color:#fff;font-weight:700;background:" + c.navy }, ["THE PANDA PAW", h("span", { style: "padding:7px 14px;border-radius:99px;color:" + c.black + ";background:" + c.orange, text: "Contact us" })]));
      pv.appendChild(h("div", { style: "padding:14px;background:#fff;color:" + c.black + ";font-weight:700" }, ["Monthly packages ", h("span", { style: "color:" + c.orange, text: "made simple." })]));
    }
    COLOR_INFO.forEach(function (ci) {
      var k = ci[0], pickr = h("input", { type: "color", value: S.cfg.colors[k], "aria-label": ci[1] }), hex = h("input", { type: "text", value: S.cfg.colors[k], spellcheck: "false", "aria-label": ci[1] + " code" });
      function set(v) { S.cfg.colors[k] = v.toUpperCase(); pickr.value = v; hex.value = v.toUpperCase(); mark(hex, S.cfg.colors[k] !== S.orig.colors[k]); preview(); refresh(); }
      pickr.addEventListener("input", function () { set(pickr.value); });
      hex.addEventListener("input", function () { if (/^#[0-9a-f]{6}$/i.test(hex.value.trim())) set(hex.value.trim()); });
      mark(hex, S.cfg.colors[k] !== S.orig.colors[k]);
      rows.appendChild(h("div", { class: "colrow" }, [pickr, h("div", {}, [h("b", { text: ci[1] }), h("p", { class: "small", text: ci[2] })]), hex]));
    });
    preview();
    box.appendChild(card("Brand colours", "The three colours from brand guidelines 2.0. Changing them updates the whole website, in light and dark mode.", [rows, pv,
      btn("Reset to brand colours", function () { S.cfg.colors = clone(DEFAULT_COLORS); renderSettings(); refresh(); }, "sm", { style: "margin-top:12px" })]));
    box.appendChild(card("This admin panel", null, [
      h("div", { class: "row" }, [h("span", { class: "grow", text: "Appearance" }), h("button", { class: "btn sm", type: "button", "data-theme-toggle": "", text: "Dark mode", onclick: function () { document.querySelector("[data-theme-toggle]").click(); renderSettings(); } })]),
      h("div", { class: "row" }, [h("span", { class: "grow", text: "GitHub key: saved on this device only" }), h("a", { class: "btn sm", href: "https://github.com/settings/personal-access-tokens", target: "_blank", rel: "noopener", text: "Manage keys ↗" })]),
      h("div", { class: "row" }, [h("span", { class: "grow", text: "Website files" }), h("a", { class: "btn sm", href: "https://github.com/" + REPO, target: "_blank", rel: "noopener", text: "Open on GitHub ↗" })])
    ]));
    themeLabels();
  }

  /* ---------- discard ---------- */
  $("discard").addEventListener("click", function () {
    if (!confirm("Throw away all changes that are not published?")) return;
    S.cfg = clone(S.orig); S.uploads = {}; S.previews = {}; S.extra = {}; S.stats = clone(S.statsOrig); S.email = clone(S.emailOrig); S.emailUploads = {}; S.emailPreviews = {};
    PAGES.forEach(function (p) { S.pages[p.path].text = S.pages[p.path].orig; });
    runHealth(); renderAll(); go(view);
  });

  /* ---------- save & publish: one commit with every changed file ---------- */
  function setMsg(t, cls) { var m = $("saveMsg"); m.textContent = t; m.className = "msg " + (cls || ""); }
  $("save").addEventListener("click", function () {
    var areas = changes(); if (!areas.length) return;
    $("save").disabled = true; $("discard").disabled = true;
    setMsg("Publishing… please keep this page open.");
    var stamp = Math.floor(Date.now() / 1000), files = [], head;
    var cfgChanged = !same(S.cfg, S.orig), colorsChanged = !same(S.cfg.colors, S.orig.colors);
    gh("/git/ref/heads/" + BRANCH).then(function (ref) {
      head = ref.object.sha;
      if (head !== S.head) throw new Error("CONFLICT");
      if (cfgChanged) files.push({ path: "js/config.js", b64: textToB64(S.prefix + "\n" + JSON.stringify(S.cfg, null, 2) + "\n" + S.suffix) });
      if (colorsChanged) files.push({ path: "css/theme.css", b64: textToB64(themeCss(S.cfg.colors)) });
      usedUploads().forEach(function (p) { files.push({ path: p, b64: S.uploads[p] }); });
      Object.keys(S.extra).forEach(function (p) { files.push({ path: p, b64: textToB64(S.extra[p]) }); });
      if (!same(S.stats, S.statsOrig)) files.push({ path: STATS_FILE, b64: textToB64(JSON.stringify(S.stats, null, 1) + "\n") });
      if (!same(S.email, S.emailOrig)) files.push({ path: EMAIL_FILE, b64: textToB64(JSON.stringify(S.email, null, 1) + "\n") });
      emailFiles().forEach(function (p) { files.push({ path: p, b64: S.emailUploads[p] }); });
      PAGES.forEach(function (p) {
        var t = S.pages[p.path].text;
        if (cfgChanged && window.PP_PRERENDER) t = window.PP_PRERENDER(t, S.cfg);   // numbers, portfolio and structured data written into the HTML for search engines
        if (cfgChanged) t = t.replace(/js\/config\.js\?v=[\w.-]*/g, "js/config.js?v=" + stamp);
        if (colorsChanged) t = t.replace(/css\/theme\.css\?v=[\w.-]*/g, "css/theme.css?v=" + stamp);
        if (t !== S.pages[p.path].orig) { files.push({ path: p.path, b64: textToB64(t) }); S.pages[p.path].text = t; }
      });
      return Promise.all(files.map(function (f) { return gh("/git/blobs", "POST", { content: f.b64, encoding: "base64" }).then(function (b) { f.sha = b.sha; }); }));
    }).then(function () {
      return gh("/git/commits/" + head);
    }).then(function (c) {
      return gh("/git/trees", "POST", { base_tree: c.tree.sha, tree: files.map(function (f) { return { path: f.path, mode: "100644", type: "blob", sha: f.sha }; }) });
    }).then(function (tree) {
      return gh("/git/commits", "POST", { message: "Admin: " + areas.join(", "), tree: tree.sha, parents: [head] });
    }).then(function (commit) {
      return gh("/git/refs/heads/" + BRANCH, "PATCH", { sha: commit.sha });
    }).then(function () {
      setMsg("Published! Your website updates in about 1 minute.", "ok");
      return load();
    }).catch(function (err) {
      setMsg(friendly(err), "err");
      if (err.message === "CONFLICT") { $("saveMsg").appendChild(document.createTextNode(" ")); $("saveMsg").appendChild(btn("Reload", function () { S = null; location.reload(); }, "sm")); }
      $("save").disabled = false; $("discard").disabled = false;
    });
  });

  /* ---------- start ---------- */
  var saved = ""; try { saved = localStorage.getItem(KEY_STORE) || ""; } catch (e) {}
  if (saved) login(saved, true);
})();
