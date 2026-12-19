// Email marketing job for the admin panel (admin.html → Email marketing).
// Runs in GitHub Actions (.github/workflows/email.yml) after every admin publish and every 30 minutes.
// Reads _admin/email.json, builds each email with js/email-render.js (the same code the admin previews with)
// and talks to Brevo with the BREVO_API_KEY secret, which never reaches the website.
//   draft      nothing happens
//   test       a test copy goes to testTo, then back to draft
//   scheduled  sent when its time has come (when empty = now), then sent
//   sync       automatic emails: saved/updated as Brevo templates, then on
//   sent       open and click numbers are refreshed for 30 days
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../../js/email-render.js");
const FILE = "_admin/email.json";
const API = "https://api.brevo.com/v3";
const SITE = "https://thepandapaw.com/";
const KEY = (process.env.BREVO_API_KEY || "").trim();
const AUD = { all: "All subscribers", clients: "Clients", quotes: "Quote requests", cold: "Business prospects" };

const raw = readFileSync(FILE, "utf8");
const d = JSON.parse(raw);
d.settings = d.settings || {}; d.lists = d.lists || {}; d.brevo = d.brevo || {}; d.campaigns = d.campaigns || [];
const cfgText = readFileSync("js/config.js", "utf8");
let social = {};
try { social = JSON.parse(cfgText.slice(cfgText.indexOf("/* PP-SETTINGS-START */") + 23, cfgText.indexOf("/* PP-SETTINGS-END */"))).social || {}; } catch {}

async function api(path, method = "GET", body) {
  const r = await fetch(API + path, { method, headers: { "api-key": KEY, accept: "application/json", "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = {}; try { j = t ? JSON.parse(t) : {}; } catch {}
  if (!r.ok) throw new Error((j.message || "Brevo error " + r.status).slice(0, 200));
  return j;
}
const langsOf = (c) => (c.lang === "en" ? ["en"] : c.lang === "ar" ? ["ar"] : ["en", "ar"]);
const sender = () => ({ name: d.settings.senderName || "The Panda Paw", email: d.settings.senderEmail });
const html = (c, l) => E.render(c, l, { base: SITE, social });

async function imagesLive(c) {          // freshly uploaded pictures need GitHub Pages to finish (about a minute)
  const srcs = [...new Set((c.blocks || []).map((b) => b.src).filter(Boolean))].map((s) => (/^https?:/.test(s) ? s : SITE + s));
  for (const u of srcs) {
    for (let i = 0; i < 12; i++) { const r = await fetch(u, { method: "HEAD" }).catch(() => null); if (r && r.ok) break; await new Promise((ok) => setTimeout(ok, 15000)); }
  }
}

async function ensureLists() {
  const folders = (await api("/contacts/folders?limit=50&offset=0")).folders || [];
  let folder = folders.find((f) => f.name === "The Panda Paw");
  if (!folder) folder = await api("/contacts/folders", "POST", { name: "The Panda Paw" });
  const all = [];
  for (let off = 0; off < 1000; off += 50) { const p = (await api(`/contacts/lists?limit=50&offset=${off}`)).lists || []; all.push(...p); if (p.length < 50) break; }
  let subs = 0;
  for (const k of Object.keys(AUD)) {
    d.lists[k] = d.lists[k] || {};
    for (const l of ["en", "ar"]) {
      const name = `TPP · ${AUD[k]} · ${l.toUpperCase()}`;
      let found = all.find((x) => x.id === d.lists[k][l]) || all.find((x) => x.name === name);
      if (!found) found = await api("/contacts/lists", "POST", { name, folderId: folder.id });
      d.lists[k][l] = found.id;
      if (k === "all") subs += +(found.uniqueSubscribers ?? found.totalSubscribers ?? 0);
    }
  }
  d.brevo.subscribers = subs;
}

async function makeCampaign(c, l, name, listIds) {
  const body = { name, subject: E.tx(c.subject, l), previewText: E.tx(c.preheader, l), sender: sender(), htmlContent: html(c, l), recipients: { listIds }, tag: "admin" };
  if (d.settings.replyTo) body.replyTo = d.settings.replyTo;
  return (await api("/emailCampaigns", "POST", body)).id;
}

async function handle(c) {
  const ls = langsOf(c);
  if (c.status === "test") {
    await imagesLive(c);
    for (const l of ls) {
      const id = await makeCampaign(c, l, `[TEST] ${c.name} (${l.toUpperCase()})`, [d.lists.all[l]]);
      try { await api(`/emailCampaigns/${id}/sendTest`, "POST", { emailTo: [c.testTo] }); }
      finally { await api(`/emailCampaigns/${id}`, "DELETE").catch(() => {}); }
    }
    c.status = "draft"; c.testedAt = new Date().toISOString(); delete c.error;
  } else if (c.status === "scheduled") {
    if (c.when && new Date(c.when).getTime() > Date.now() + 60000) return;   // not yet
    await imagesLive(c);
    const aud = d.lists[c.audience] || d.lists.all;
    c.brevo = c.brevo || {};
    for (const l of ls) {
      // one language only: it goes to both language lists
      const listIds = ls.length === 1 ? [aud.en, aud.ar] : [aud[l]];
      if (!c.brevo[l]) c.brevo[l] = await makeCampaign(c, l, `${c.name} (${l.toUpperCase()})`, listIds);
      await api(`/emailCampaigns/${c.brevo[l]}/sendNow`, "POST");
    }
    c.status = "sent"; c.sentAt = new Date().toISOString(); delete c.error;
  } else if (c.status === "sync") {
    await imagesLive(c);
    c.brevo = c.brevo || {};
    for (const l of ls) {
      const body = { templateName: `TPP · ${c.name} · ${l.toUpperCase()}`, subject: E.tx(c.subject, l), htmlContent: html(c, l), sender: sender(), isActive: true };
      if (d.settings.replyTo) body.replyTo = d.settings.replyTo;
      const key = "tpl_" + l;
      if (c.brevo[key]) await api(`/smtp/templates/${c.brevo[key]}`, "PUT", body);
      else c.brevo[key] = (await api("/smtp/templates", "POST", body)).id;
    }
    c.status = "on"; delete c.error;
  } else if (c.status === "sent" && c.brevo && Date.now() - new Date(c.sentAt || 0).getTime() < 30 * 864e5) {
    const st = { delivered: 0, opens: 0, clicks: 0, unsubscribed: 0 };
    for (const l of ["en", "ar"]) {
      if (!c.brevo[l]) continue;
      const g = ((await api(`/emailCampaigns/${c.brevo[l]}?statistics=globalStats`)).statistics || {}).globalStats || {};
      st.delivered += +g.delivered || 0; st.opens += +(g.uniqueViews ?? g.viewed ?? 0); st.clicks += +(g.uniqueClicks ?? g.clickers ?? 0); st.unsubscribed += +g.unsubscriptions || 0;
    }
    c.stats = st;
  }
}

if (!KEY) {
  if (d.brevo.connected !== false) { d.brevo = { connected: false }; }
  console.log("No BREVO_API_KEY secret yet: nothing sent.");
} else {
  try {
    const acc = await api("/account");
    d.brevo.connected = true; d.brevo.account = acc.companyName || acc.email || "Brevo"; delete d.brevo.error;
    await ensureLists();
  } catch (e) {
    d.brevo.connected = false; d.brevo.error = e.message;
    console.log("Brevo:", e.message);
  }
  if (d.brevo.connected) {
    for (const c of d.campaigns) {
      if (!["test", "scheduled", "sync", "sent"].includes(c.status)) continue;
      if (c.status !== "sent" && !d.settings.senderEmail) { c.error = "Add a sender email in Settings."; continue; }
      try { await handle(c); console.log(c.name, "→", c.status); }
      catch (e) { if (c.status !== "sent") { c.error = e.message; if (c.status !== "test") c.status = "failed"; else c.status = "draft"; } console.log(c.name, "failed:", e.message); }
    }
  }
}
const out = JSON.stringify(d, null, 1) + "\n";
if (out !== raw) { d.brevo.checked = new Date().toISOString(); writeFileSync(FILE, JSON.stringify(d, null, 1) + "\n"); console.log("Saved", FILE); }
