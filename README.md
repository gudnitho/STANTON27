# STANTON27 – skíðaferðin á Ski Arlberg 2027

Vefapp (PWA) fyrir skíðaferð hópsins til St. Anton am Arlberg, 26. febrúar – 3. mars 2027.
Byggt á [VT27](https://github.com/gudnitho/VT27) og aðlagað að Ski Arlberg (St. Anton, St. Christoph, Stuben, Zürs, Lech, Warth-Schröcken).

**Lifandi:** https://gudnitho.github.io/STANTON27/

## Eiginleikar
- **Í dag** – plan dagsins, hægt að skipta um svæði (7 svæði: Valluga & Galzig, Gampen & Kapall, Rendl, Stuben & Albona, Zürs, Lech · Weißer Ring, Warth-Schröcken)
- **Dagskrá** – allir dagar ferðarinnar, leiðakort í 2D/3D með spilun og raddleiðsögn
- **Leiðsögn** – þrír flipar: Frá A til B (54 staðir), Veitingastaðir (leið og áætlaður tími að 23 stöðum) og Heim í skálann (Chalet Arlbergblick) frá 20 stöðum. „Hvar er ég?“ með staðsetningu símans, leit að lyftu eða brekkunúmeri, gönguleiðir milli lyfta, síðustu lyftur heim og yfirlitskort. Hver leið sést í 3D, með augum skíðamanns eða á opinbera kortinu, líka á öllum skjánum
- **Veður & snjór** – Open-Meteo í beinni + snjódýpt, snjóflóðahætta og saga vetrarins
- **Lyftur & myndavélar** – staða lyfta og brekkna frá Ski Arlberg
- **Hópurinn** – myndir, nöfn og símanúmer (ýtt á mynd til að hringja), Slopes og staðsetning hópsins
- **Matur & Après**, **Svæðið**, **Skálinn**, **Pakklisti**, **Fróðleiksmolar**, **Hjálp** (stutt kennsla skref fyrir skref), velkomuskjár
- Virkar án nets (service worker). Engar dagatalstengingar.

## Sjálfvirk gögn (wx.json)
`.github/workflows/wx.yml` keyrir á 3 klst. fresti á netþjónum GitHub:
1. `tools/update-wx.mjs` sækir veðurspá (Open-Meteo), snjódýpt (skiarlberg.at), snjóflóðahættu (avalanche.report / EAWS) og stöðu lyfta og brekkna (Intermaps) og skrifar `wx.json`.
2. `tools/ai-text.mjs` (valfrjálst) lætur Claude skrifa veðuryfirlit og tillögu dagsins í `ai.json`.
3. Breytingar eru vistaðar í repoið og síðan birt á GitHub Pages í sömu keyrslu.

Ef gagnalind bregst er eldri gildum haldið. Ef `ai.json` er eldra en 30 klst. reiknar appið veðurtextana sjálft.

### Uppsetning (einu sinni)
1. **Settings → Pages → Source: GitHub Actions.**
2. **Settings → Actions → General → Workflow permissions: Read and write.**
3. (Valfrjálst) **Settings → Secrets and variables → Actions:** bæta við leyniorðinu `ANTHROPIC_API_KEY` til að fá Claude-texta. Líkanið má breyta með breytunni `ANTHROPIC_MODEL` (sjálfgefið `claude-sonnet-5-5`). Textinn er endurnýjaður á um 10 klst. fresti.
4. Keyra „Veður og birting“ handvirkt einu sinni undir **Actions**.

## Breytingar
- Þátttakendur, símanúmer og gælunöfn: `FAMILIES`, `PHONE` og `NICK` í `index.html`.
- Hlekkir sem koma síðar (Slopes, Spotify, Google Photos): `LINKS` efst í skriftunni í `index.html`.
- Eftir breytingar á `index.html` eða kortum: hækka útgáfunúmerið `C` í `sw.js` (t.d. `stanton27-v11`) svo símarnir sæki nýju útgáfuna.

Kortin (`kort-*.jpg`) byggja á opinbera brekkukortinu frá Ski Arlberg (2026/27, © Ski Arlberg). Lyftur og brekkur leiðakortanna eru raktar eftir máluðu línunum á kortinu (`TR` í `index.html`, hnit = punktar á kortinu / 3).

3D-kortin: vél `kort-vel-a8.js`, gögn `kort-gogn-a7.js` (brekkur, lyftur og hús úr OpenStreetMap, ODbL; litir og númer eins og á opinbera kortinu), landslag úr hæðargögnum BEV (CC BY 4.0). Ráði sími ekki við vélina tekur sú eldri við (`kort-vel-a1.js`).

## Útlit
Sjö útlit eru á sömu síðunni: Alpaglóð (sjálfgefið), Heiðskírt, Púðurdagur, Skíðaskólinn 1921, Eitís ’87, Fyrsti bjórinn og Stjörnunótt. Hver sími velur sitt með hnappnum „Útlit“ efst á forsíðunni eða undir „Meira“ og valið geymist í símanum (`st27-look`). Útlitin eru CSS-breytur undir `html[data-look="…"]`; myndir (`fjall-*.webp`), letur (`letur-*.woff2`) og vélin (`utlit-3.js`) eru geymd með appinu svo allt virki án nets. Merkið (hjálmur með Patteriol speglað í glerinu, krosslögð skíði og MooserWirt dauft á bak við) er í lögum í `merki-2.js` fyrir opnunina og sú skrá er aðeins sótt þegar appið er opnað af heimaskjá.
