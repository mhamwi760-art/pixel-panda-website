/* The Panda Paw — tracking pixels.
   The IDs come from js/config.js ("tracking"), set in the dashboard: admin.html → Pixels & tracking.
   An empty ID means that pixel is off. Events:
     page view   every page
     lead        the contact form was sent (main.js fires "pp:lead")
     contact     a tap on the Instagram DM, WhatsApp, phone or email link */
(function () {
  "use strict";
  var T = (window.PP_CONFIG && window.PP_CONFIG.tracking) || {};
  var ok = function (v, re) { return typeof v === "string" && re.test(v.trim()) ? v.trim() : ""; };
  var id = {
    meta: ok(T.meta, /^\d{10,20}$/),
    ga4: ok(T.ga4, /^G-[A-Z0-9]{4,15}$/i),
    gtm: ok(T.gtm, /^GTM-[A-Z0-9]{4,12}$/i),
    tiktok: ok(T.tiktok, /^[A-Z0-9]{10,30}$/i),
    snap: ok(T.snap, /^[a-f0-9-]{20,40}$/i),
    linkedin: ok(T.linkedin, /^\d{4,12}$/),
    pinterest: ok(T.pinterest, /^\d{8,20}$/),
    x: ok(T.x, /^[a-z0-9]{4,12}$/i),
    clarity: ok(T.clarity, /^[a-z0-9]{6,14}$/i)
  };
  function load(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  var send = [];   // functions(event, detail)

  if (id.meta) {
    !function (f, b, e, v, n) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; load(v); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", id.meta); fbq("track", "PageView");
    send.push(function (ev, d) { fbq("track", ev === "lead" ? "Lead" : "Contact", { content_name: d }); });
  }
  if (id.ga4) {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    load("https://www.googletagmanager.com/gtag/js?id=" + id.ga4); gtag("js", new Date()); gtag("config", id.ga4);
    send.push(function (ev, d) { gtag("event", ev === "lead" ? "generate_lead" : "contact", { method: d }); });
  }
  if (id.gtm) {
    window.dataLayer = window.dataLayer || []; dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    load("https://www.googletagmanager.com/gtm.js?id=" + id.gtm);
    send.push(function (ev, d) { dataLayer.push({ event: "pp_" + ev, pp_detail: d }); });
  }
  if (id.tiktok) {
    !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
      ttq.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat([].slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.load = function (e) { load("https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=" + e + "&lib=" + t); };
    }(window, document, "ttq");
    ttq.load(id.tiktok); ttq.page();
    send.push(function (ev, d) { ttq.track(ev === "lead" ? "SubmitForm" : "Contact", { description: d }); });
  }
  if (id.snap) {
    !function (e) { if (e.snaptr) return; var a = e.snaptr = function () { a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments); }; a.queue = []; load("https://sc-static.net/scevent.min.js"); }(window);
    snaptr("init", id.snap); snaptr("track", "PAGE_VIEW");
    send.push(function (ev) { snaptr("track", ev === "lead" ? "SIGN_UP" : "CUSTOM_EVENT_1"); });
  }
  if (id.linkedin) {
    window._linkedin_partner_id = id.linkedin; window._linkedin_data_partner_ids = [id.linkedin];
    window.lintrk = window.lintrk || function (a, b) { window.lintrk.q.push([a, b]); }; window.lintrk.q = window.lintrk.q || [];
    load("https://snap.licdn.com/li.lms-analytics/insight.min.js");
  }
  if (id.pinterest) {
    !function (e) { if (e.pintrk) return; e.pintrk = function () { e.pintrk.queue.push(Array.prototype.slice.call(arguments)); }; var n = e.pintrk; n.queue = []; n.version = "3.0"; load("https://s.pinimg.com/ct/core.js"); }(window);
    pintrk("load", id.pinterest); pintrk("page");
    send.push(function (ev) { pintrk("track", ev === "lead" ? "lead" : "custom"); });
  }
  if (id.x) {
    !function (e) { if (e.twq) return; var s = e.twq = function () { s.exe ? s.exe.apply(s, arguments) : s.queue.push(arguments); }; s.version = "1.1"; s.queue = []; load("https://static.ads-twitter.com/uwt.js"); }(window);
    twq("config", id.x);
  }
  if (id.clarity) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    load("https://www.clarity.ms/tag/" + id.clarity);
  }
  if (!send.length) return;
  function fire(ev, d) { send.forEach(function (f) { try { f(ev, d); } catch (e) {} }); }

  document.addEventListener("pp:lead", function (e) { fire("lead", (e.detail && e.detail.interest) || "Website request"); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href") || "", how = "";
    if (/^https:\/\/ig\.me\//.test(h)) how = "Instagram DM";
    else if (/wa\.me\/|whatsapp\.com/.test(h)) how = "WhatsApp";
    else if (/^tel:/.test(h)) how = "Phone";
    else if (/^mailto:/.test(h)) how = "Email";
    if (how) fire("contact", how);
  }, true);
})();
