// Valfrjálst: lætur Claude skrifa veðuryfirlit og tillögu dagsins á íslensku í ai.json.
// Keyrir aðeins ef leyniorðið ANTHROPIC_API_KEY er skráð í stillingum repoins (Settings → Secrets and variables → Actions).
// Appið notar ai.json ef skráin er yngri en 30 klst.; annars reiknar það textana sjálft úr wx.json.
import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.ANTHROPIC_API_KEY;
if (!KEY) { console.log("Enginn ANTHROPIC_API_KEY – ai.json óbreytt."); process.exit(0) }
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const FORCE = process.env.FORCE_AI === "true";
const MIN_AGE_H = +(process.env.AI_MIN_AGE_H || 10);

const prev = JSON.parse(await readFile("ai.json", "utf8").catch(() => "{}"));
const age = prev.updated ? (Date.now() - new Date(prev.updated).getTime()) / 36e5 : 999;
if (!FORCE && age < MIN_AGE_H) { console.log(`ai.json er ${age.toFixed(1)} klst. gamalt – bíður.`); process.exit(0) }

const wx = JSON.parse(await readFile("wx.json", "utf8"));
const now = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vienna", dateStyle: "short", timeStyle: "short" }).format(new Date());
const today = now.slice(0, 10);
const tomorrow = new Date(Date.parse(today + "T12:00:00Z") + 864e5).toISOString().slice(0, 10);
const firstSki = "2027-02-27", lastSki = "2027-03-02";
const sugDate = tomorrow < firstSki ? firstSki : tomorrow;

const PLAN = `Ferðin: 26. feb – 3. mars 2027. Gisting: Chalet Arlbergblick í Dengert, ofan við St. Anton (um 1440 m), rétt hjá MooserWirt; heim um brekku 50 (Zammermoos – St. Anton).
Dagskrá (sjálfgefið svæði, hópurinn getur breytt):
- Fös 26. feb: ferðadagur (FI532 til München, akstur).
- Lau 27. feb: skíðadagur 1 – valluga (Galzig, Valluga, Schindlergrat, Ulmer Hütte).
- Sun 28. feb: skíðadagur 2 – lech (Weißer Ring um Zürs, Madloch, Zug, Lech, Rüfikopf).
- Mán 1. mars: skíðadagur 3 – kapall (Gampen, Kapall, Nasserein).
- Þri 2. mars: útskráning, morgunskíði ef tími gefst, akstur til München.
- Mið 3. mars: FI533 heim.
Svæði sem hægt er að velja (lykill: lýsing):
valluga: St. Anton – Galzig, Valluga, Schindlergrat (hátt, berskjaldað)
kapall: St. Anton – Gampen, Kapall, Nasserein (lægra, skjólbetra)
rendl: Rendl – Riffel og Gampberg (skógur neðst, gott í þoku)
stuben: Stuben – Albona (oft besti snjórinn)
zurs: Zürs um Flexenbahn (krefst Flexenbahn, Trittkopfbahn I og Valfagehrbahn)
lech: Weißer Ring (langur dagur, Madloch – Zug er ótroðin skíðaleið; Rüfikopfbahn frá Lech fyrir 14:15)
warth: Warth-Schröcken um Auenfeldjet (mjög langur dagur, aðeins í góðu veðri)
Regla hópsins: í lélegu skyggni eða roki: Gampen, Kapall eða Rendl. Í sól: Valluga eða yfir til Zürs og Lech. Ef tengilyftur (Flexenbahn, Auenfeldjet, Madlochbahn) gætu lokað vegna vinds skal ekki fara yfir.`;

const prompt = `Þú skrifar veðuryfirlit á íslensku fyrir skíðaferða-app íslensks hóps (vanir skíðamenn) á Ski Arlberg.
Klukkan í Austurríki er ${now}. Í dag er ${today}.

${PLAN}

Nýjustu gögn (JSON: spá frá Open-Meteo fyrir þorp og topp hvers svæðis, snjódýpt frá Ski Arlberg, snjóflóðahætta 1–5, staða lyfta "open"/"closed"):
${JSON.stringify({ updated: wx.updated, season: wx.season, resorts: wx.resorts, counts: wx.status && wx.status.counts, closed_lifts: wx.status ? Object.entries(wx.status.lifts || {}).filter(([, v]) => v === "closed").map(([k]) => k).slice(0, 60) : [] })}

Svaraðu EINGÖNGU með JSON-hlut, án annars texta, á þessu formi:
{"answers":{
 "today":{"intro":"…","sa":"…","lz":"…","ws":"…","outro":"…"},
 "tomorrow":{"intro":"…","sa":"…","lz":"…","ws":"…","outro":"…"},
 "next3":{"intro":"…","sa":"• Dagur: …\\n• …","lz":"…","ws":"…","outro":"…"},
 "plan":"…",
 "best":"…"},
 "suggest":{"date":"${sugDate}","area":"<einn lykill úr listanum>","text":"…"}}
Reglur:
- sa = St. Anton (þorp 1304 m, Valluga 2811 m), lz = Lech Zürs (Lech 1450 m, Rüfikopf 2350 m), ws = Warth-Schröcken (Warth 1494 m, Saloberkopf 2043 m).
- Stuttar, hnitmiðaðar setningar. Hiti í °, vindur í km/klst, snjór í cm. Notaðu aðeins tölur úr gögnunum; skáldaðu ekkert.
- "plan": berðu spána saman við skíðadaga ferðarinnar. Ef ferðin er meira en 6 dögum frá, segðu að of snemmt sé að breyta planinu og lýstu stöðunni á svæðinu (snjór, opnar lyftur).
- "best": besta svæðið fyrir morgundaginn (eða fyrsta skíðadag) og af hverju, með lyftum og brekkum sem passa. Ef morgundagurinn er ekki í ferðinni, bættu við línunni "(Á við morgundaginn, ekki ferðadagana.)".
- "suggest.text": 1–2 setningar, á við daginn ${sugDate}.
- Engin markdown-merki önnur en "• " í upphafi lína.`;

const r = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
  body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: "user", content: prompt }] }),
});
if (!r.ok) { console.log("Villa frá Claude:", r.status, (await r.text()).slice(0, 500)); process.exit(0) }
const j = await r.json();
const txt = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
let out;
try { out = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1)) } catch (e) { console.log("Gat ekki lesið svarið:", txt.slice(0, 400)); process.exit(0) }
const AREAS = ["valluga", "kapall", "rendl", "stuben", "zurs", "lech", "warth"];
if (out.suggest && !AREAS.includes(out.suggest.area)) out.suggest = null;
if (out.suggest && (out.suggest.date < firstSki || out.suggest.date > lastSki)) out.suggest.date = sugDate;
await writeFile("ai.json", JSON.stringify({ updated: new Date().toISOString(), model: MODEL, answers: out.answers || null, suggest: out.suggest || null }, null, 1) + "\n");
console.log("ai.json skrifað.");
