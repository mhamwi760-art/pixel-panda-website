// Daily social numbers for the admin panel (admin.html → Social media).
// Runs in GitHub Actions (.github/workflows/social-stats.yml). Access keys come from GitHub secrets and
// never reach the website. Each platform is skipped quietly when its secret is missing or its API refuses.
//   META_PAGE_TOKEN  long-lived Page access token (Facebook Page + its linked Instagram account)
//   META_PAGE_ID     Facebook Page ID (optional; read from the token when empty)
//   PINTEREST_TOKEN  Pinterest API token with user_accounts:read
// Writes _admin/stats.json: { "<platform>": [{ d, n, v, e, src }], "_auto": { "<platform>": "YYYY-MM-DD" } }
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "_admin/stats.json";
const G = "https://graph.facebook.com/v23.0";
const today = new Date().toISOString().slice(0, 10);
const since = Math.floor(Date.now() / 1000) - 28 * 86400, until = Math.floor(Date.now() / 1000);
const env = (k) => (process.env[k] || "").trim();

let stats = {};
try { stats = JSON.parse(readFileSync(FILE, "utf8")); } catch {}
stats._auto = stats._auto || {};

async function get(url, headers = {}) {
  const r = await fetch(url, { headers });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error((j.error && j.error.message) || j.message || "HTTP " + r.status);
  return j;
}
const total = (j) => (j.data || []).reduce((t, m) => t + ((m.total_value && m.total_value.value) || (m.values || []).reduce((a, v) => a + (+v.value || 0), 0)), 0);
async function tryNum(fn) { try { return await fn(); } catch (e) { console.log("  skipped:", e.message); return undefined; } }

function save(k, row) {
  const arr = (stats[k] = (stats[k] || []).filter((x) => x.d !== today));
  const clean = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined));
  arr.push({ d: today, ...clean, src: "auto" });
  while (arr.length > 90) arr.shift();
  stats._auto[k] = today;
  console.log(k, JSON.stringify(clean));
}

async function meta() {
  const tok = env("META_PAGE_TOKEN"); if (!tok) return console.log("Meta: no META_PAGE_TOKEN, skipped");
  const page = await get(`${G}/${env("META_PAGE_ID") || "me"}?fields=id,followers_count,fan_count,instagram_business_account{id,followers_count}&access_token=${tok}`);
  const ig = page.instagram_business_account;
  // Facebook Page
  save("facebook", {
    n: page.followers_count ?? page.fan_count,
    v: await tryNum(async () => total(await get(`${G}/${page.id}/insights?metric=page_media_view&period=day&since=${since}&until=${until}&access_token=${tok}`))),
    e: await tryNum(async () => total(await get(`${G}/${page.id}/insights?metric=page_post_engagements&period=day&since=${since}&until=${until}&access_token=${tok}`)))
  });
  // Instagram (the account linked to the Page)
  if (ig) save("instagram", {
    n: ig.followers_count,
    v: await tryNum(async () => total(await get(`${G}/${ig.id}/insights?metric=views&metric_type=total_value&period=day&since=${since}&until=${until}&access_token=${tok}`))),
    e: await tryNum(async () => total(await get(`${G}/${ig.id}/insights?metric=total_interactions&metric_type=total_value&period=day&since=${since}&until=${until}&access_token=${tok}`)))
  });
}

async function pinterest() {
  const tok = env("PINTEREST_TOKEN"); if (!tok) return console.log("Pinterest: no PINTEREST_TOKEN, skipped");
  const H = { Authorization: "Bearer " + tok };
  const me = await get("https://api.pinterest.com/v5/user_account", H);
  const end = today, start = new Date(Date.now() - 28 * 86400e3).toISOString().slice(0, 10);
  const a = await tryNum(() => get(`https://api.pinterest.com/v5/user_account/analytics?start_date=${start}&end_date=${end}&metric_types=IMPRESSION,ENGAGEMENT`, H));
  const sm = a && a.all && a.all.summary_metrics || {};
  save("pinterest", { n: me.follower_count, v: sm.IMPRESSION, e: sm.ENGAGEMENT });
}

for (const [name, fn] of [["Meta", meta], ["Pinterest", pinterest]]) {
  try { await fn(); } catch (e) { console.log(name + " failed:", e.message); }
}
writeFileSync(FILE, JSON.stringify(stats, null, 1) + "\n");
