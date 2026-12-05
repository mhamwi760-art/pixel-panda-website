/* The Panda Paw — Meta (Facebook/Instagram) Pixel.
   Put the Pixel ID from Events Manager below. Leave it empty to switch the pixel off.
   Events sent:
     PageView  every page
     Lead      the contact form was sent successfully
     Contact   a visitor taps the Instagram DM, WhatsApp, phone or email link */
(function () {
  "use strict";
  var PIXEL_ID = "2376941559512390";   // "The Panda Paw Pixel"
  if (!/^\d{10,20}$/.test(PIXEL_ID)) return;

  /* Meta's standard base code */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  /* contact form sent (main.js fires "pp:lead") */
  document.addEventListener("pp:lead", function (e) {
    fbq("track", "Lead", { content_name: (e.detail && e.detail.interest) || "Website request" });
  });

  /* Instagram DM, WhatsApp, phone and email taps */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "", how = "";
    if (/^https:\/\/ig\.me\//.test(h)) how = "Instagram DM";
    else if (/wa\.me\/|whatsapp\.com/.test(h)) how = "WhatsApp";
    else if (/^tel:/.test(h)) how = "Phone";
    else if (/^mailto:/.test(h)) how = "Email";
    if (how) fbq("track", "Contact", { content_name: how });
  }, true);
})();
