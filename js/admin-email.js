/* The Panda Paw admin — Email marketing (admin.html → Email marketing).
   Campaigns and their designs are saved in _admin/email.json with the admin's normal "Save & publish".
   A private GitHub job (.github/workflows/email.yml) then builds the emails with js/email-render.js
   and sends them through Brevo. The Brevo key is a GitHub secret and never reaches the browser. */
window.PP_EMAIL_ADMIN = function (A) {
  "use strict";
  var E = window.PP_EMAIL, h = A.h, card = A.card, btn = A.btn, pill = A.pill, field = A.field;
  var ui = { view: "list", tab: "campaigns", id: null, sel: 0, lang: "en", dev: "desk", tpl: "all" };
  var AUD = [
    { k: "all", name: "All subscribers", note: "Everyone who opted in on the website" },
    { k: "clients", name: "Clients", note: "People you have worked with" },
    { k: "quotes", name: "Quote requests", note: "Asked for a quote in the last 6 months" },
    { k: "cold", name: "Business prospects (cold)", note: "Only for cold emails: max 2 emails each, stops on reply or opt-out" }
  ];
  var STATUS = { draft: ["info", "Draft"], scheduled: ["warn", "Scheduled"], test: ["warn", "Test on its way"], sending: ["warn", "Sending"], sent: ["good", "Sent"], failed: ["bad", "Failed"], sync: ["warn", "Saving to Brevo"], on: ["good", "In Brevo"] };
  var GROUPS = ["all", "Sell", "Inform", "Automatic", "New clients"];

  function D() { var S = A.S(); S.email = S.email || {}; S.email.settings = S.email.settings || {}; S.email.campaigns = S.email.campaigns || []; return S.email; }
  function cur() { return D().campaigns.filter(function (c) { return c.id === ui.id; })[0]; }
  function changed() { A.refresh(); }
  function now() { return new Date().toISOString(); }
  function fmtDate(iso) { if (!iso) return ""; var d = new Date(iso); return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  function langs(c) { return c.lang === "en" ? ["en"] : c.lang === "ar" ? ["ar"] : ["en", "ar"]; }
  function rate(n, d) { return d ? Math.round(n / d * 1000) / 10 + "%" : "–"; }
  function go(v) { ui.view = v; render(); window.scrollTo(0, 0); }
  function stat(k, v, note) { return card(null, null, [h("p", { class: "k", text: k }), h("p", { class: "v", text: v }), h("p", { class: "small", text: note })], "stat"); }

  /* ---------------- list ---------------- */
  function viewList(box) {
    var d = D(), br = d.brevo || {}, list = d.campaigns, sent = list.filter(function (c) { return c.status === "sent" && c.stats && c.stats.delivered; }).slice(-5);
    var sum = function (f) { return sent.reduce(function (t, c) { return t + (+c.stats[f] || 0); }, 0); };
    var autos = list.filter(function (c) { return c.kind === "automation"; });
    box.appendChild(h("div", { class: "tools", style: "justify-content:flex-end;margin:-8px 0 16px" }, [btn("Settings", function () { go("settings"); }), btn("New email", function () { go("templates"); }, "primary")]));
    box.appendChild(h("div", { class: "grid g4", style: "margin-bottom:16px" }, [
      stat("Subscribers", br.subscribers != null ? Number(br.subscribers).toLocaleString("en") : "–", br.subscribers != null ? "In your Brevo lists" : "Shows after Brevo is connected"),
      stat("Avg. open rate", rate(sum("opens"), sum("delivered")), sent.length ? "Last " + sent.length + " campaigns" : "No campaigns sent yet"),
      stat("Avg. click rate", rate(sum("clicks"), sum("delivered")), sent.length ? "Last " + sent.length + " campaigns" : "No campaigns sent yet"),
      stat("Automatic emails", autos.filter(function (c) { return c.status === "on"; }).length + "/" + autos.length, "Saved to Brevo")
    ]));
    var tabs = h("div", { class: "tabs", role: "tablist" }, [["campaigns", "Campaigns"], ["automations", "Automatic emails"]].map(function (t) {
      return h("button", { type: "button", role: "tab", "aria-selected": String(ui.tab === t[0]), text: t[1], onclick: function () { ui.tab = t[0]; render(); } });
    }));
    var rows = list.filter(function (c) { return (c.kind === "automation") === (ui.tab === "automations"); }).slice().reverse();
    var table = rows.length ? h("div", { style: "overflow-x:auto" }, [h("table", { style: "width:100%;min-width:720px;border-collapse:collapse;font-size:14px" }, [
      h("thead", {}, [h("tr", { class: "k", style: "text-align:start" }, ["Name", "Template", "Status", ui.tab === "automations" ? "Trigger" : "Audience", "Opens", "Clicks", ""].map(function (t) { return h("th", { scope: "col", style: "padding:10px 8px;text-align:start", text: t }); }))]),
      h("tbody", {}, rows.map(function (c) {
        var st = STATUS[c.status] || STATUS.draft, s = c.stats || {}, tpl = E.TEMPLATES.filter(function (t) { return t.id === c.template; })[0];
        var aud = (AUD.filter(function (a) { return a.k === c.audience; })[0] || {}).name || "";
        return h("tr", { style: "border-top:1px solid var(--line)" }, [
          h("td", { style: "padding:12px 8px" }, [h("b", { text: c.name || "Untitled" }), h("div", { class: "small", text: langs(c).join(" + ").toUpperCase() + " · " + (c.status === "scheduled" ? "sends " + fmtDate(c.when) : c.status === "sent" ? "sent " + fmtDate(c.sentAt) : "edited " + A.ago(c.updated || c.created)) })]),
          h("td", { style: "padding:12px 8px", text: tpl ? tpl.name : "Blank" }),
          h("td", { style: "padding:12px 8px" }, [pill(st[0], st[1]), c.error ? h("div", { class: "small bad", text: c.error }) : null]),
          h("td", { style: "padding:12px 8px", text: c.kind === "automation" ? (tpl && tpl.trigger) || "" : aud }),
          h("td", { style: "padding:12px 8px", text: s.delivered ? rate(s.opens, s.delivered) : "–" }),
          h("td", { style: "padding:12px 8px", text: s.delivered ? rate(s.clicks, s.delivered) : "–" }),
          h("td", { style: "padding:12px 8px;text-align:end;white-space:nowrap" }, [
            btn(c.status === "sent" ? "View" : "Edit", function () { ui.id = c.id; ui.sel = 0; go("edit"); }, "sm"), " ",
            btn("Copy", function () { var n = E.clone(c); n.id = "c" + Date.now().toString(36); n.name = (c.name || "") + " (copy)"; n.status = "draft"; delete n.brevo; delete n.stats; delete n.sentAt; delete n.error; n.created = n.updated = now(); D().campaigns.push(n); changed(); render(); }, "sm"), " ",
            c.status === "sent" ? null : btn("Delete", function () { if (!confirm("Delete \u201c" + (c.name || "Untitled") + "\u201d?")) return; D().campaigns.splice(D().campaigns.indexOf(c), 1); changed(); render(); }, "sm")
          ])
        ]);
      }))
    ])]) : h("div", { class: "empty" }, [ui.tab === "automations" ? "No automatic emails yet. Pick Welcome, Abandoned cart, Quote follow-up, Thank you or We miss you." : "No campaigns yet.", " ", btn("New email", function () { go("templates"); }, "link")]);
    box.appendChild(card(null, null, [tabs, table]));
    box.appendChild(h("div", { class: "grid g2" }, [
      card("Sending service", null, [h("div", { class: "row" }, [h("p", { class: "grow small", text: br.connected ? "Brevo is connected (" + (br.account || "account") + "). Last check " + A.ago(br.checked) + "." : "Emails go out through Brevo. Add your Brevo key once as a GitHub secret to switch sending on." }), br.connected ? pill("good", "Connected") : btn("How to connect", function () { go("settings"); }, "sm")])]),
      card("Sender", null, [h("div", { class: "row" }, [h("p", { class: "grow small", text: d.settings.senderEmail ? (d.settings.senderName || "The Panda Paw") + " · " + d.settings.senderEmail : "No sender email set yet." }), btn("Change", function () { go("settings"); }, "sm")])])
    ]));
  }

  /* ---------------- templates ---------------- */
  function thumb(t) {
    var navy = (t.blocks.filter(function (b) { return b.t === "hero"; })[0] || {}).style !== "light" && t.blocks.some(function (b) { return b.t === "hero"; });
    return h("div", { "aria-hidden": "true", style: "height:130px;position:relative;overflow:hidden;background:" + (navy ? "#101F3C" : "#EEF1F7") }, [
      h("div", { style: "position:absolute;width:170px;height:170px;border-radius:50%;border:1.5px solid " + (navy ? "rgba(255,104,31,.6)" : "rgba(16,31,60,.25)") + ";right:-50px;top:-60px" }),
      h("div", { style: "position:absolute;left:20px;top:26px;width:46%;height:9px;border-radius:3px;background:" + (navy ? "#fff" : "#101F3C") }),
      h("div", { style: "position:absolute;left:20px;top:44px;width:60%;height:6px;border-radius:3px;opacity:.45;background:" + (navy ? "#fff" : "#101F3C") }),
      h("div", { style: "position:absolute;left:20px;bottom:20px;width:70px;height:20px;border-radius:5px;background:#FF681F" })
    ]);
  }
  function startFrom(t) {
    var c = { id: "c" + Date.now().toString(36), name: t ? t.name + " · " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "New email", template: t ? t.id : "", kind: t ? t.kind : "campaign",
      lang: "both", audience: t && t.cold ? "cold" : t && t.kind === "automation" ? "all" : "all", subject: t ? E.clone(t.subject) : { en: "", ar: "" }, preheader: t ? E.clone(t.preheader) : { en: "", ar: "" },
      blocks: t ? E.clone(t.blocks) : [E.BLOCKS.header.make(), E.BLOCKS.heading.make(), E.BLOCKS.text.make(), E.BLOCKS.button.make(), E.BLOCKS.footer.make()],
      status: "draft", created: now(), updated: now() };
    D().campaigns.push(c); ui.id = c.id; ui.sel = 0; changed(); go("edit");
  }
  function viewTemplates(box) {
    box.appendChild(h("div", { class: "tools", style: "justify-content:space-between;margin-bottom:16px" }, [btn("\u2190 Email marketing", function () { go("list"); }, "sm"),
      h("div", { class: "tabs", style: "margin:0" }, GROUPS.map(function (g) { return h("button", { type: "button", "aria-selected": String(ui.tpl === g), text: g === "all" ? "All " + E.TEMPLATES.length : g, onclick: function () { ui.tpl = g; render(); } }); }))]));
    var tpls = E.TEMPLATES.filter(function (t) { return ui.tpl === "all" || t.group === ui.tpl; });
    box.appendChild(h("div", { class: "grid g4" }, tpls.map(function (t) {
      return h("button", { type: "button", class: "card", style: "padding:0;overflow:hidden;text-align:start;cursor:pointer;margin:0;display:flex;flex-direction:column", onclick: function () { startFrom(t); } }, [thumb(t),
        h("div", { style: "padding:12px 14px 14px" }, [h("div", { style: "display:flex;justify-content:space-between;gap:8px" }, [h("b", { text: t.name }), h("span", { class: "small", style: "font-weight:700", text: t.group })]), h("p", { class: "small", text: t.use })])]);
    }).concat([h("button", { type: "button", class: "card", style: "margin:0;border-style:dashed;cursor:pointer;min-height:200px", onclick: function () { startFrom(null); } }, [h("b", { text: "+ Blank email" }), h("p", { class: "small", text: "Start from nothing" })])])));
    box.appendChild(h("p", { class: "small", style: "margin-top:14px", text: "Every template has English and Arabic, and follows the house rules: 600 px, one column, 16 px text, 48 px buttons." }));
  }

  /* ---------------- editor ---------------- */
  function pair(label, obj, key, multi, onchg) {
    obj[key] = obj[key] && typeof obj[key] === "object" ? obj[key] : { en: obj[key] || "", ar: "" };
    function inp(l) {
      var i = h(multi ? "textarea" : "input", multi ? { rows: "3", dir: l === "ar" ? "rtl" : "ltr", lang: l } : { type: "text", dir: l === "ar" ? "rtl" : "ltr", lang: l });
      i.value = obj[key][l] || ""; i.addEventListener("input", function () { obj[key][l] = i.value; onchg(); }); return i;
    }
    return h("div", { class: "grid", style: "gap:8px;margin-bottom:12px" }, [field(label + " · English", inp("en")), field(label + " · العربية", inp("ar"))]);
  }
  function blockForm(c, b, onchg) {
    var out = [];
    if (b.t === "header") out.push(h("label", { class: "f" }, [h("input", { type: "checkbox", checked: !!b.plain, onchange: function (e) { b.plain = e.target.checked; onchg(); } }), " White bar (plain, for cold emails)"]));
    if (b.t === "hero") {
      var st = h("select", {}, [h("option", { value: "navy", text: "Navy" }), h("option", { value: "light", text: "Light" })]); st.value = b.style || "navy";
      st.addEventListener("change", function () { b.style = st.value; onchg(); });
      var hr = h("input", { type: "range", min: "250", max: "350", step: "10", value: String(b.h || 300), style: "accent-color:var(--orange)" }), hv = h("span", { class: "small", text: (b.h || 300) + " px" });
      hr.addEventListener("input", function () { b.h = +hr.value; hv.textContent = b.h + " px"; onchg(); });
      out.push(field("Colour", st), field("Height · 250–350 px", hr), hv);
      out.push(pair("Small line", b, "kicker", false, onchg), pair("Heading", b, "title", true, onchg));
      out.push(picture(b, "Use a photo instead (600 × " + (b.h || 300) + ")", onchg));
    }
    if (b.t === "heading") out.push(pair("Heading", b, "text", true, onchg));
    if (b.t === "text") out.push(pair("Text", b, "text", true, onchg));
    if (b.t === "button") { out.push(pair("Button text", b, "label", false, onchg)); var u = h("input", { type: "url", value: b.url || "" }); u.addEventListener("input", function () { b.url = u.value.trim(); onchg(); }); out.push(field("Link", u)); }
    if (b.t === "image") { out.push(picture(b, "Picture · 600 px wide", onchg)); out.push(pair("Picture description", b, "alt", false, onchg)); }
    if (b.t === "card") out.push(pair("Small line", b, "kicker", false, onchg), pair("Title", b, "title", false, onchg), pair("Text", b, "text", false, onchg));
    if (b.t === "list") {
      (b.items || []).forEach(function (it, i) {
        out.push(h("div", { class: "pk" }, [h("h3", {}, ["Point " + (i + 1), " ", btn("Remove", function () { b.items.splice(i, 1); onchg(); renderEdit(); }, "sm")]), pair("Title", it, "h", false, onchg), pair("Text", it, "p", false, onchg)]));
      });
      out.push(btn("+ Add a point", function () { b.items.push({ h: { en: "", ar: "" }, p: { en: "", ar: "" } }); onchg(); renderEdit(); }, "sm"));
    }
    if (b.t === "quote") out.push(pair("Quote", b, "text", true, onchg), pair("Who said it", b, "who", false, onchg));
    if (b.t === "signature") out.push(pair("Line 1", b, "l1", false, onchg), pair("Line 2", b, "l2", false, onchg));
    if (b.t === "footer") out.push(pair("Footer text", b, "text", true, onchg), h("p", { class: "small", text: "The unsubscribe link is added after this text automatically." }));
    if (b.t === "social") out.push(h("p", { class: "small", text: "Uses the links in Social media. Only filled ones show." }));
    if (b.t === "divider") out.push(h("p", { class: "small", text: "A thin line between sections." }));
    return out;
  }
  function picture(b, label, onchg) {
    var f = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", class: "sr" });
    f.addEventListener("change", function () {
      var file = f.files && f.files[0]; if (!file) return;
      A.resize(file, 1200, "image/jpeg", .85).then(function (r) {
        var path = "assets/email/up-" + Date.now().toString(36) + ".jpg";
        A.S().emailUploads[path] = r.b64; A.S().emailPreviews[path] = r.dataURL; b.src = path; onchg(); renderEdit();
      });
    });
    return h("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px" }, [h("label", { class: "btn sm", style: "cursor:pointer" }, [b.src ? "Replace photo" : label, f]), b.src ? btn("Remove photo", function () { delete b.src; onchg(); renderEdit(); }, "sm") : null]);
  }

  var frame = null, editBox = null;
  function preview(c) {
    if (!frame) return;
    var S = A.S(), html = E.render(c, ui.lang, { preview: true, base: "", map: S.emailPreviews, social: S.cfg.social });
    frame.srcdoc = html; frame.style.width = ui.dev === "phone" ? "375px" : "640px";
  }
  function viewEdit(box) {
    var c = cur(); if (!c) return go("list");
    editBox = box;
    var locked = c.status === "sent" || c.status === "sending";
    function onchg() { c.updated = now(); if (c.status === "failed") { c.status = "draft"; delete c.error; } changed(); preview(c); }
    box.appendChild(h("div", { class: "tools", style: "justify-content:space-between;margin-bottom:16px" }, [
      btn("\u2190 Email marketing", function () { go("list"); }, "sm"),
      h("div", { class: "tools" }, [btn("Send a test", function () { go("review"); ui.focusTest = true; }, "sm"), btn(c.kind === "automation" ? "Next: save to Brevo" : "Next: review and send", function () { go("review"); }, "primary")])
    ]));
    if (locked) box.appendChild(h("p", { class: "pill info", style: "margin-bottom:12px", text: "This email was sent. Copy it from the list to send it again." }));
    var nm = h("input", { type: "text", value: c.name || "" }); nm.addEventListener("input", function () { c.name = nm.value; changed(); });
    // left: blocks in the email
    var blocksList = h("div", { class: "list-pages" }, c.blocks.map(function (b, i) {
      var nmB = (E.BLOCKS[b.t] || {}).name || b.t, label = E.tx(b.title || b.text || b.label || b.l1, "en");
      return h("div", { style: "display:flex;gap:4px;align-items:center" }, [
        h("button", { type: "button", "aria-current": String(ui.sel === i), style: "flex:1;min-width:0", onclick: function () { ui.sel = i; renderEdit(); } }, [h("span", { style: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap" }, [h("b", { text: nmB }), label ? h("span", { class: "small", text: " · " + label.slice(0, 22) }) : null])]),
        btn("\u2191", function () { if (i) { c.blocks.splice(i - 1, 0, c.blocks.splice(i, 1)[0]); ui.sel = i - 1; onchg(); renderEdit(); } }, "sm", { "aria-label": "Move " + nmB + " up", disabled: !i || locked }),
        btn("\u2193", function () { if (i < c.blocks.length - 1) { c.blocks.splice(i + 1, 0, c.blocks.splice(i, 1)[0]); ui.sel = i + 1; onchg(); renderEdit(); } }, "sm", { "aria-label": "Move " + nmB + " down", disabled: i === c.blocks.length - 1 || locked }),
        btn("\u2715", function () { c.blocks.splice(i, 1); ui.sel = Math.max(0, i - 1); onchg(); renderEdit(); }, "sm", { "aria-label": "Remove " + nmB, disabled: locked })
      ]);
    }));
    var addSel = h("select", { "aria-label": "Block to add" }, Object.keys(E.BLOCKS).map(function (k) { return h("option", { value: k, text: E.BLOCKS[k].name }); }));
    addSel.value = "text";
    var left = card("In this email", null, [blocksList, h("div", { style: "display:flex;gap:8px;margin-top:12px" }, [addSel, btn("Add", function () { var at = Math.min(ui.sel + 1, c.blocks.length); c.blocks.splice(at, 0, E.BLOCKS[addSel.value].make()); ui.sel = at; onchg(); renderEdit(); }, "sm", { disabled: locked })]),
      h("p", { class: "small", style: "margin-top:8px", text: "New blocks go under the selected one." })]);
    // middle: preview
    frame = h("iframe", { title: "Email preview", sandbox: "", style: "border:0;background:#EEF1F5;height:900px;max-width:100%;display:block;margin:0 auto;border-radius:8px" });
    var seg = function (items, key) { return h("div", { class: "tabs", style: "margin:0" }, items.map(function (x) { return h("button", { type: "button", "aria-selected": String(ui[key] === x[0]), text: x[1], onclick: function () { ui[key] = x[0]; renderEdit(); } }); })); };
    var mid = h("div", { style: "flex:1 1 620px;min-width:0" }, [h("div", { class: "tools", style: "justify-content:center;margin-bottom:12px" }, [seg([["en", "English"], ["ar", "العربية"]], "lang"), seg([["desk", "Desktop 600"], ["phone", "Phone 375"]], "dev")]), frame]);
    // right: email + selected block
    var b = c.blocks[ui.sel];
    var langSel = h("select", {}, [h("option", { value: "both", text: "English + Arabic" }), h("option", { value: "en", text: "English only" }), h("option", { value: "ar", text: "Arabic only" })]); langSel.value = c.lang || "both";
    langSel.addEventListener("change", function () { c.lang = langSel.value; onchg(); });
    var right = h("div", { style: "flex:0 1 380px;min-width:300px" }, [left,
      card("Email", null, [field("Name (only you see it)", nm), field("Languages", langSel), h("div", { style: "height:12px" }), pair("Subject line", c, "subject", false, onchg), pair("Preview text", c, "preheader", false, onchg)]),
      b ? card("Selected: " + ((E.BLOCKS[b.t] || {}).name || b.t), null, blockForm(c, b, onchg)) : null
    ]);
    var wrap = h("div", { class: "cols", style: "align-items:flex-start" }, [mid, right]);
    if (locked) wrap.querySelectorAll("input,textarea,select").forEach(function (x) { x.disabled = true; });
    box.appendChild(wrap);
    preview(c);
  }
  function renderEdit() { if (!editBox) return; editBox.innerHTML = ""; viewEdit(editBox); }

  /* ---------------- review & send ---------------- */
  function viewReview(box) {
    var c = cur(); if (!c) return go("list");
    var d = D(), auto = c.kind === "automation", res = E.checks(c, langs(c)), bad = res.filter(function (x) { return !x.ok; });
    box.appendChild(h("div", { class: "tools", style: "justify-content:space-between;margin-bottom:16px" }, [btn("\u2190 Design", function () { go("edit"); }, "sm"), h("span", { class: "small", text: c.name })]));
    var leftKids = [];
    if (!auto) {
      leftKids.push(card("Who gets it", null, AUD.filter(function (a) { return c.audience === "cold" || a.k !== "cold" || (E.TEMPLATES.filter(function (t) { return t.id === c.template; })[0] || {}).cold; }).map(function (a) {
        var r = h("input", { type: "radio", name: "aud", value: a.k, checked: c.audience === a.k, style: "width:18px;height:18px;accent-color:var(--orange)" });
        r.addEventListener("change", function () { c.audience = a.k; c.updated = now(); changed(); });
        return h("label", { class: "row", style: "cursor:pointer" }, [r, h("span", { class: "grow" }, [h("b", { text: a.name }), h("span", { class: "small", style: "display:block", text: a.note })])]);
      }).concat([h("p", { class: "small", style: "margin-top:8px", text: langs(c).length > 1 ? "Arabic subscribers get the Arabic version, everyone else gets English." : "" })])));
      var whenNow = !c.when, dt = h("input", { type: "datetime-local", style: "max-width:260px" });
      if (c.when) { var w = new Date(c.when); dt.value = new Date(w.getTime() - w.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
      dt.addEventListener("change", function () { c.when = dt.value ? new Date(dt.value).toISOString() : ""; changed(); render(); });
      leftKids.push(card("When", null, [h("div", { class: "tabs" }, [
        h("button", { type: "button", "aria-selected": String(whenNow), text: "As soon as I publish", onclick: function () { c.when = ""; changed(); render(); } }),
        h("button", { type: "button", "aria-selected": String(!whenNow), text: "Schedule", onclick: function () { var t = new Date(Date.now() + 864e5); t.setMinutes(0, 0, 0); t.setHours(10); c.when = t.toISOString(); changed(); render(); } })
      ]), whenNow ? h("p", { class: "small", text: "It goes out within a few minutes of Save & publish." }) : field("Date and time (your computer's time)", dt)]));
    } else {
      var tpl = E.TEMPLATES.filter(function (t) { return t.id === c.template; })[0] || {};
      leftKids.push(card("How it works", null, [h("ul", { class: "checks" }, [
        h("li", {}, [h("b", { text: "1" }), "Publish here: the email is saved in Brevo as a template, in English and Arabic."]),
        h("li", {}, [h("b", { text: "2" }), "In Brevo \u2192 Automations, start it " + (tpl.trigger ? "\u201c" + tpl.trigger.toLowerCase() + "\u201d" : "from the right trigger") + " and choose this template."]),
        h("li", {}, [h("b", { text: "3" }), "Edit it here any time: publishing again updates the same Brevo template."])
      ])]));
    }
    leftKids.push(card("Checks before sending", null, [h("ul", { class: "checks" }, res.map(function (x) { return h("li", {}, [h("b", { class: x.ok ? "good" : "warn", text: x.ok ? "\u2713" : "!" }), h("span", {}, [h("b", { text: x.title + " " }), h("span", { class: "small", text: x.note })])]); }))]));
    var inbox = card("In the inbox", null, langs(c).map(function (l) {
      return h("div", { dir: l === "ar" ? "rtl" : "ltr", class: l === "ar" ? "ar" : "", style: "background:#fff;color:#111;border-radius:10px;padding:12px 14px;margin-bottom:8px" }, [h("b", { style: "font-size:14px", text: d.settings.senderName || "The Panda Paw" }), h("div", { style: "font-weight:600;font-size:14px", text: E.tx(c.subject, l) || "(no subject)" }), h("div", { style: "font-size:13px;color:#4E586C", text: E.tx(c.preheader, l) })]);
    }));
    var testIn = h("input", { type: "email", placeholder: "you@example.com", value: c.testTo || d.settings.testEmail || "" });
    var noSender = !d.settings.senderEmail;
    var act = auto ? btn(c.status === "on" ? "Update in Brevo" : "Save to Brevo", function () { c.status = "sync"; c.updated = now(); changed(); go("list"); A.note("Press Save & publish: the template goes to Brevo a few minutes later."); }, "primary", { disabled: noSender })
      : btn(c.when ? "Schedule campaign" : "Send campaign", function () {
        if (bad.length && !confirm(bad.length + " check(s) are not green. Send anyway?")) return;
        if (c.audience === "cold" && !confirm("Cold emails: only send to businesses, keep it to 2 emails each and stop when they reply or opt out. Continue?")) return;
        c.status = "scheduled"; c.updated = now(); changed(); go("list"); A.note("Press Save & publish to " + (c.when ? "schedule it." : "send it."));
      }, "primary", { disabled: noSender || c.status === "sent" });
    var right = h("div", { style: "flex:1 1 320px;max-width:400px;min-width:0" }, [inbox,
      card("Summary", null, [["Template", (E.TEMPLATES.filter(function (t) { return t.id === c.template; })[0] || { name: "Blank" }).name], ["Languages", langs(c).join(" + ").toUpperCase()], [auto ? "Type" : "Recipients", auto ? "Automatic email" : (AUD.filter(function (a) { return a.k === c.audience; })[0] || {}).name], [auto ? "Status" : "Sends", auto ? (STATUS[c.status] || STATUS.draft)[1] : c.when ? fmtDate(c.when) : "After publishing"]].map(function (r) { return h("div", { style: "display:flex;justify-content:space-between;gap:10px;padding:4px 0" }, [h("span", { text: r[0] }), h("b", { text: r[1] })]); })),
      noSender ? h("p", { class: "pill warn", style: "margin-bottom:10px", text: "Add a sender email in Settings first." }) : null,
      h("div", { style: "display:flex;flex-direction:column;gap:10px" }, [act,
        h("div", { class: "card", style: "margin:0" }, [field("Send a test to", testIn), h("div", { style: "height:8px" }), btn("Send test", function () { var v = testIn.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { testIn.focus(); return; } c.testTo = v; c.status = "test"; changed(); A.note("Press Save & publish: the test arrives in a few minutes."); go("list"); }, "", { disabled: noSender })])])
    ]);
    box.appendChild(h("div", { class: "cols" }, [h("div", { style: "flex:999 1 520px;min-width:0" }, leftKids), right]));
    if (ui.focusTest) { ui.focusTest = false; setTimeout(function () { testIn.focus(); }, 50); }
  }

  /* ---------------- settings ---------------- */
  function viewSettings(box) {
    var d = D(), s = d.settings, br = d.brevo || {};
    box.appendChild(h("div", { class: "tools", style: "margin-bottom:16px" }, [btn("\u2190 Email marketing", function () { go("list"); }, "sm")]));
    function inp(k, type, ph) { var i = h("input", { type: type || "text", placeholder: ph || "", value: s[k] || "" }); i.addEventListener("input", function () { s[k] = i.value.trim(); changed(); }); return i; }
    box.appendChild(card("Sender", "Shown in the inbox. The sender email must be verified in Brevo \u2192 Senders.", [h("div", { class: "grid g2" }, [
      field("Sender name", inp("senderName", "text", "The Panda Paw")), field("Sender email", inp("senderEmail", "email", "hello@thepandapaw.com")),
      field("Replies go to", inp("replyTo", "email", "thepandapaw0@outlook.com")), field("Your email for tests", inp("testEmail", "email", "you@example.com"))])]));
    var lists = d.lists || {};
    box.appendChild(card("Brevo", null, [
      h("div", { class: "row" }, [h("b", { class: "grow", text: "Connection" }), br.connected ? pill("good", "Connected \u00b7 " + (br.account || "")) : pill("info", "Not connected")]),
      br.error ? h("p", { class: "small bad", text: br.error }) : null,
      h("ol", { class: "small", style: "margin:10px 0 0;padding-inline-start:18px;line-height:1.8" }, [
        h("li", {}, ["Create a free account at ", h("a", { href: "https://www.brevo.com/", target: "_blank", rel: "noopener", text: "brevo.com \u2197" }), " and verify your sender email."]),
        h("li", {}, ["In Brevo \u2192 SMTP & API \u2192 API keys, create a key."]),
        h("li", {}, ["In GitHub \u2192 pixel-panda-website \u2192 Settings \u2192 Secrets \u2192 Actions, add it as ", h("b", { text: "BREVO_API_KEY" }), ". ", h("a", { href: "https://github.com/mhamwi760-art/pixel-panda-website/settings/secrets/actions/new", target: "_blank", rel: "noopener", text: "Open \u2197" })]),
        h("li", {}, ["Publish anything here. The first run creates your 8 lists (4 audiences \u00d7 English/Arabic) in Brevo."])
      ]),
      Object.keys(lists).length ? h("div", { style: "margin-top:12px" }, AUD.map(function (a) { var l = lists[a.k] || {}; return h("div", { class: "row" }, [h("b", { class: "grow", text: a.name }), h("span", { class: "small", text: "EN list #" + (l.en || "\u2013") + " \u00b7 AR list #" + (l.ar || "\u2013") })]); })) : null
    ]));
    box.appendChild(card("Rules every email follows", null, [h("p", { class: "small", text: "600 px wide \u00b7 one column \u00b7 hero 600 \u00d7 250\u2013350 \u00b7 logo 150 px \u00b7 body 16 px \u00b7 headings 24\u201332 px \u00b7 buttons 48 px \u00b7 phone-ready \u00b7 unsubscribe link in English and Arabic." })]));
  }

  function render() {
    var box = A.panel("email"); frame = null; editBox = null;
    ({ list: viewList, templates: viewTemplates, edit: viewEdit, review: viewReview, settings: viewSettings })[ui.view](box);
  }
  return { render: render, reset: function () { ui.view = "list"; } };
};
