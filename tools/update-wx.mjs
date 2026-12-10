// Sækir veður, snjódýpt, snjóflóðahættu og stöðu lyfta/brekkna og skrifar wx.json.
// Keyrir í GitHub Actions (sjá .github/workflows/wx.yml). Engin aukapakkar: Node 20+.
// Ef einhver gagnalind bregst er eldri gildum úr wx.json haldið, svo appið tæmist aldrei.
import { readFile, writeFile } from "node:fs/promises";

const TZ = "Europe/Vienna";
const UA = { "user-agent": "STANTON27-skidaferdaapp (+https://gudnitho.github.io/STANTON27/)", "accept-language": "en" };
const PTS = {
  sa: { name: "St. Anton", pts: [[47.1296, 10.2682, 1304, "St. Anton 1.304 m"], [47.1576, 10.2122, 2811, "Valluga 2.811 m"]], snow: "st-anton" },
  lz: { name: "Lech Zürs", pts: [[47.2085, 10.1415, 1450, "Lech 1.450 m"], [47.2000, 10.1585, 2350, "Rüfikopf 2.350 m"]], snow: "lech-zuers" },
  ws: { name: "Warth-Schröcken", pts: [[47.2566, 10.1835, 1494, "Warth 1.494 m"], [47.2545, 10.1330, 2043, "Saloberkopf 2.043 m"]], snow: "warth-schroecken" },
};
// snjóflóðasvæði (heiti í EAWS-gögnum) fyrir hvert skíðasvæði
const AVA = { sa: /verwall|lechtal|arlberg|ferwall/i, lz: /lechquellen|verwall|arlberg/i, ws: /lechquellen|allg[aä]u|tannberg|bregenzerwald/i };
const DW = ["Sun", "Mán", "Þri", "Mið", "Fim", "Fös", "Lau"], DIRS = ["N", "NA", "A", "SA", "S", "SV", "V", "NV"];

const log = (...a) => console.log(...a);
async function get(url, type = "json", tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(r.status + " " + url);
      return type === "json" ? await r.json() : await r.text();
    } catch (e) { if (i === tries - 1) { log("VILLA:", e.message); return null } await new Promise(r => setTimeout(r, 3000)) }
  }
}
const rd = v => typeof v === "number" ? Math.round(v) : null;
function ic(c) { if (typeof c !== "number") return null; if (c === 0) return "sol"; if (c <= 2) return "lettskyjad"; if (c === 3) return "skyjad"; if (c === 45 || c === 48) return "thoka"; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snjokoma"; if (c >= 51) return "rigning"; return "skyjad" }
function localParts(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: `${p.year}-${p.month}-${p.day}T${p.hour}:00`, h: +p.hour };
}
function isoWithOffset(d = new Date()) {
  const L = localParts(d), m = new Intl.DateTimeFormat("en", { timeZone: TZ, timeZoneName: "longOffset" }).formatToParts(d).find(x => x.type === "timeZoneName").value.replace("GMT", "") || "+00:00";
  const mm = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, minute: "2-digit" }).format(d).padStart(2, "0");
  return `${L.hour.slice(0, 13)}:${mm}:00${m}`;
}
export const norm = t => String(t || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

// ---------- 1. Veðurspá (Open-Meteo) ----------
async function weather(prev) {
  const now = localParts();
  const out = [];
  for (const [id, R] of Object.entries(PTS)) {
    const old = (prev.resorts || []).find(r => r.id === id) || {};
    const J = [];
    for (const p of R.pts) {
      J.push(await get(`https://api.open-meteo.com/v1/forecast?latitude=${p[0]}&longitude=${p[1]}&elevation=${p[2]}&hourly=temperature_2m,snowfall,weather_code,wind_speed_10m,wind_direction_10m,freezing_level_height&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_speed_10m_max&timezone=${encodeURIComponent(TZ)}&past_days=1&forecast_days=7`));
    }
    if (J.some(j => !j || !j.hourly)) { log("Veðurspá vantar fyrir", id, "– eldri gildum haldið"); out.push(old.id ? old : { id, name: R.name, levels: R.pts.map(p => ({ name: p[3] })), forecast: [] }); continue }
    const levels = R.pts.map((p, li) => {
      const j = J[li], h = j.hourly, t = h.time, today = j.daily.time[1];
      let i = t.indexOf(now.hour); if (i < 0) i = t.length - 1;
      const iam = t.indexOf(today + "T09:00"), ipm = t.indexOf(today + "T15:00");
      let f = 0; for (let x = Math.max(0, i - 23); x <= i; x++) f += h.snowfall[x] || 0;
      const ws = h.wind_speed_10m[i], wd = h.wind_direction_10m[i];
      const ol = (old.levels || [])[li] || {};
      return { name: p[3], temp_am: rd(h.temperature_2m[iam]), temp_pm: rd(h.temperature_2m[ipm]), icon_am: ic(h.weather_code[iam]), icon_pm: ic(h.weather_code[ipm]), sky: "",
        wind: typeof ws === "number" ? Math.round(ws) + " km/klst" + (typeof wd === "number" ? " " + DIRS[Math.round(wd / 45) % 8] : "") : "", fresh_cm: Math.round(f), depth_cm: ol.depth_cm ?? null };
    });
    const v = J[0].daily, top = J[1].daily, fc = []; let sn = 0;
    for (let d = 1; d < v.time.length && fc.length < 6; d++) {
      const dt = new Date(v.time[d] + "T12:00:00Z");
      fc.push({ date: v.time[d], day: DW[dt.getUTCDay()], icon: ic(v.weather_code[d]), snow_cm: rd(top.snowfall_sum[d]), t_min: rd(v.temperature_2m_min[d]), t_max: rd(v.temperature_2m_max[d]), wind: rd(top.wind_speed_10m_max[d]) });
      if (d <= 3) sn += top.snowfall_sum[d] || 0;
    }
    const fz = J[0].hourly.freezing_level_height, ix = J[0].hourly.time.indexOf(now.hour), fzv = fz[ix < 0 ? fz.length - 1 : ix];
    out.push({ id, name: R.name, snow_next_cm: Math.round(sn), snow_days: 3, avalanche: old.avalanche ?? null, freezing_m: typeof fzv === "number" ? Math.round(fzv / 50) * 50 : null, levels, forecast: fc });
  }
  return out;
}

// ---------- 2. Snjódýpt (Ski Arlberg) ----------
function strip(html) { return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ") }
async function snow(resorts) {
  for (const r of resorts) {
    const html = await get(`https://www.skiarlberg.at/en/${PTS[r.id].snow}/live-info/snow-avalanche-report`, "text");
    if (!html) continue;
    const t = strip(html);
    const num = re => { const m = t.match(re); return m ? +m[1] : null };
    const valley = num(/Valley\D{0,40}?(\d{1,3})\s*cm/i), mountain = num(/Mountain\D{0,40}?(\d{1,3})\s*cm/i), fresh = num(/New snow\D{0,60}?(\d{1,3})\s*cm/i);
    log("Snjór", r.id, { valley, mountain, fresh });
    if (valley != null && r.levels[0]) r.levels[0].depth_cm = valley;
    if (mountain != null && r.levels[1]) r.levels[1].depth_cm = mountain;
    if (fresh != null) r.fresh_report_cm = fresh;
    const lv = t.match(/(?:danger level|avalanche danger)\D{0,40}?([1-5])\b/i);
    if (lv && r.avalanche == null) r.avalanche_page = +lv[1];
  }
}

// ---------- 3. Snjóflóðahætta (EAWS / avalanche.report) ----------
const LV = { low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5 };
async function avalanche(resorts) {
  const L = localParts(), dates = [L.date, new Date(Date.now() - 864e5).toISOString().slice(0, 10)];
  if (L.h >= 17) dates.unshift(new Date(Date.now() + 864e5).toISOString().slice(0, 10));
  const bulletins = [];
  for (const reg of ["AT-07", "AT-08"]) {
    for (const d of dates) {
      const j = await get(`https://static.avalanche.report/eaws_bulletins/${d}/${d}-${reg}.raw.json`, "json", 1);
      if (j && Array.isArray(j.bulletins)) { bulletins.push(...j.bulletins); log("Snjóflóðaspá", reg, d, j.bulletins.length); break }
    }
  }
  for (const r of resorts) {
    let best = null;
    for (const b of bulletins) {
      const names = (b.regions || []).map(x => `${x.name || ""} ${x.regionID || ""}`).join(" ");
      if (!AVA[r.id].test(names)) continue;
      for (const dr of b.dangerRatings || []) { const v = LV[dr.mainValue]; if (v && (best == null || v > best)) best = v }
    }
    r.avalanche = best ?? r.avalanche_page ?? null;
    delete r.avalanche_page;
  }
}

// ---------- 4. Lyftur og brekkur (Intermaps) ----------
function st(s) { s = String(s || "").toLowerCase(); if (!s) return null; if (/^open|geöffnet|in betrieb/.test(s)) return "open"; if (/clos|geschlossen|prep|vorbereitung|out of/.test(s)) return "closed"; return null }
function hhmm(v) { const m = String(v || "").match(/(\d{1,2})[:.](\d{2})/); return m ? m[1].padStart(2, "0") + ":" + m[2] : null }
async function lifts(prev) {
  const j = await get("https://winter.intermaps.com/skiarlberg/data?lang=en");
  if (!j) return prev.status || null;
  const L = {}, R = {}, H = {}, cnt = { lifts_open: 0, lifts_total: 0, runs_open: 0, runs_total: 0 };
  // gögnin eru í listunum "lifts" og "slopes"; annars er leitað í öllu skjalinu
  const items = [];
  const walk = (o, kind) => { if (Array.isArray(o)) o.forEach(x => walk(x, kind)); else if (o && typeof o === "object") { if (o.popup && (o.popup.title || o.title)) items.push([o, kind]); else Object.values(o).forEach(x => walk(x, kind)) } };
  if (Array.isArray(j.lifts) || Array.isArray(j.slopes)) { walk(j.lifts || [], "lift"); walk(j.slopes || j.runs || [], "run") } else walk(j, null);
  for (const [it, kind] of items) {
    const p = it.popup || {}, title = p.title || it.title || "", s = st(p.status ?? it.status), type = String(p["lynx-type"] || it.type || "").toLowerCase();
    const id = String(it.id || "");
    const isRun = kind ? kind === "run" : (type === "slope" || /^R_/.test(id) || /slope|ski route/i.test(p.subtitle || ""));
    const isLift = kind ? kind === "lift" : (!isRun && /^L_/.test(id));
    if (isRun) {
      const n = String(p.number || (title.match(/^(\d{1,3}[a-z]?)\b/i) || [])[1] || "").toLowerCase();
      cnt.runs_total++; if (s === "open") cnt.runs_open++;
      if (n) R[n] = R[n] === "open" ? "open" : (s ?? R[n] ?? null);
    } else if (isLift) {
      const k = norm(title); if (!k) continue;
      cnt.lifts_total++; if (s === "open") cnt.lifts_open++;
      L[k] = L[k] === "open" ? "open" : (s ?? L[k] ?? null);
      const info = p.info || {}, a = hhmm(info["opening-hours-from"]), b = hhmm(info["opening-hours-to"]);
      if (a && b) H[k] = a + "-" + b;
    }
  }
  log("Lyftur", cnt);
  if (!cnt.lifts_total) return prev.status || null;
  return { updated: isoWithOffset(), lifts: L, runs: R, hours: H, counts: cnt };
}

// ---------- 5. Texti og saga ----------
function seasonText(status, resorts) {
  const c = status && status.counts, parts = [];
  if (c && c.lifts_total) parts.push(`Ski Arlberg: ${c.lifts_open} af ${c.lifts_total} lyftum opnar` + (c.runs_total ? ` og ${c.runs_open} af ${c.runs_total} brekkum og leiðum.` : "."));
  const sa = resorts.find(r => r.id === "sa");
  if (sa && sa.levels[1] && sa.levels[1].depth_cm != null) parts.push(`Snjódýpt í St. Anton: ${sa.levels[0].depth_cm ?? "–"} cm í þorpinu og ${sa.levels[1].depth_cm} cm uppi.`);
  return parts.join(" ");
}
function noteText(resorts) {
  const sa = resorts.find(r => r.id === "sa"), out = [];
  if (sa && sa.snow_next_cm) out.push(`Um ${sa.snow_next_cm} cm af nýjum snjó spáð á toppana næstu 3 daga.`);
  const av = Math.max(...resorts.map(r => r.avalanche || 0));
  if (av) out.push(`Snjóflóðahætta ${av}/5.`);
  return out.join(" ");
}
function seasonOf(date) { const y = +date.slice(0, 4), m = +date.slice(5, 7); return m >= 8 ? `${y}/${String(y + 1).slice(2)}` : `${y - 1}/${String(y).slice(2)}` }

// ---------- keyrsla ----------
const prev = JSON.parse(await readFile("wx.json", "utf8").catch(() => "{}"));
const resorts = await weather(prev);
await snow(resorts);
await avalanche(resorts);
const status = await lifts(prev);
const today = localParts().date;
let hist = Array.isArray(prev.hist) ? prev.hist.filter(h => h[1] !== today) : [];
const sa = resorts.find(r => r.id === "sa");
if (sa && sa.levels[1] && typeof sa.levels[1].depth_cm === "number") hist.push([seasonOf(today), today, sa.levels[1].depth_cm, sa.levels[0].depth_cm ?? null]);
hist = hist.slice(-150);
const wx = {
  updated: isoWithOffset(),
  season: seasonText(status, resorts),
  note: noteText(resorts),
  resorts,
  status,
  suggest: null,
  hist,
  sources: ["Open-Meteo", "Ski Arlberg (skiarlberg.at / Intermaps)", "avalanche.report (EAWS)"],
};
await writeFile("wx.json", JSON.stringify(wx, null, 1) + "\n");
log("wx.json skrifað", wx.updated);
