/* St. Anton 2027. Vistar appið svo það opnist líka án netsambands. Nær í nýjustu útgáfu þegar net er til staðar,
   en bíður ekki lengur en í nokkrar sekúndur eftir hægu neti á fjallinu. */
var C="stanton27-v11";
/* Kort, myndir og letur fara í sér geymslu sem lifir milli útgáfa, svo þau séu ekki sótt aftur við hverja uppfærslu.
   Þegar mynd eða korti er skipt út fær það nýtt skráarheiti og gamla skráin hreinsast út. */
var K="stanton27-kort-1";
var CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./apple-touch-icon.png","./wx.json","./ai.json","./utlit-3.js"];
var MAPS=["./letur-sixcaps-1.woff2","./letur-league-1.woff2","./letur-barlow8-1.woff2","./letur-inter-1.woff2","./letur-barlow5-1.woff2","./letur-barlow6-1.woff2","./letur-barlow7-1.woff2",
 "./fjall-alpaglod-1.webp","./fjall-alpaglod-b-1.webp","./sky-alpaglod-1.webp","./kort-heim-3.jpg","./kort-3d.jpg","./kort-arlberg.jpg",
 /* fjallakortin: vél, gögn, hæðir, fjarlæg fjöll, smáform landsins, þekja, tré og skíðamaður */
 "./kort-vel-a8.js","./kort-gogn-a7.js","./kort-haed-a1.png","./kort-fjaer-a1.png","./kort-form-a1.webp","./kort-thekja-a1.webp","./kort-tre-1.webp","./kort-madur-1.png",
 "./kort-arlberg-hd.jpg","./kort-heim-hd-3.jpg","./merki-2.js",
 /* hin útlitin */
 "./fjall-heidskirt-1.webp","./letur-anton-1.woff2","./letur-archivo-1.woff2","./fjall-pudur-1.webp","./letur-modak-1.woff2","./letur-fredoka-1.woff2","./fjall-skoli-1.webp","./letur-londrina9-1.woff2","./letur-londrina4-1.woff2",
 "./fjall-eitis-1.webp","./letur-righteous-1.woff2","./letur-rubik-1.woff2","./fjall-bjor-1.webp","./letur-gotisch-1.woff2","./letur-grenze8-1.woff2","./letur-grenze6-1.woff2","./fjall-nott-1.webp"];
/* eldri kortavél, aðeins sótt ef sími ræður ekki við þá nýju */
var SEINNA=["./kort-vel-a1.js","./kort-snjor-a1.webp"];
function isMap(u){return u.origin===location.origin&&/\/(kort|fjall|sky|letur|merki)-[^\/]+\.(jpg|png|webp|js|woff2)$/.test(u.pathname)}
/* sækir það sem vantar í kortageymsluna, fáar skrár í einu svo forsíðan sé komin inn þótt netið sé hægt.
   Keyrt við uppsetningu og svo í mesta lagi einu sinni á klukkustund þegar appið er opnað, ef eitthvað náðist ekki eða var hreinsað */
var fyllt=0;
function fylla(){fyllt=Date.now();return caches.open(K).then(function(k){return k.keys().then(function(rs){var til={};rs.forEach(function(r){til[new URL(r.url).pathname]=1});
 var q=MAPS.filter(function(u){return!til[new URL(u,location.href).pathname]});
 function naest(){var u=q.shift();if(!u)return Promise.resolve();return caches.match(u).then(function(o){return o?k.put(u,o):k.add(u)}).catch(function(){}).then(naest)}
 return Promise.all([naest(),naest(),naest(),naest()])})})}
self.addEventListener("install",function(e){self.skipWaiting();
 e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:"reload"})}))}).then(fylla))});
/* fleiri öpp eru á sama léni: aðeins eldri geymslur þessa apps eru hreinsaðar */
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!==K&&k.indexOf("stanton27-")===0}).map(function(k){return caches.delete(k)}))}).then(function(){
 var keep=MAPS.concat(SEINNA).map(function(m){return new URL(m,location.href).pathname});
 return caches.open(K).then(function(k){return k.keys().then(function(rs){return Promise.all(rs.filter(function(r){return keep.indexOf(new URL(r.url).pathname)<0}).map(function(r){return k.delete(r)}))})})}).then(function(){return self.clients.claim()}))});
function good(r){return r&&(r.ok||r.type==="opaque")}
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url),map=isMap(u);
 if(u.origin!==location.origin)return;
 /* kort, myndir og letur: beint úr geymslu */
 if(map){e.respondWith(caches.open(K).then(function(k){return k.match(r,{ignoreSearch:true}).then(function(m){
   if(m)return m;return fetch(r).then(function(res){if(good(res))return k.put(r,res.clone()).then(function(){return res});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(o){return o||Response.error()})})})}));return}
 /* annað: net fyrst, en geymda útgáfan ef netið svarar ekki í tæka tíð. wx.json?t=… vistað án fyrirspurnarstrengs */
 var nav=r.mode==="navigate",key=(u.search&&!nav)?u.origin+u.pathname:r;
 function stored(){return caches.match(key,{ignoreSearch:nav}).then(function(m){return m||(nav?caches.match("./index.html"):undefined)})}
 var net=fetch(r).then(function(res){if(good(res)){var cp=res.clone();return caches.open(C).then(function(c){return c.put(key,cp)}).catch(function(){}).then(function(){return res})}return res});
 e.waitUntil(net.then(function(res){if(nav&&good(res)&&Date.now()-fyllt>36e5)return fylla()}).catch(function(){}));
 e.respondWith(new Promise(function(ok){var done=false;function give(x){if(!done){done=true;ok(x)}}
  var t=setTimeout(function(){stored().then(function(m){if(m)give(m)})},nav?3500:5000);
  net.then(function(res){clearTimeout(t);if(done)return;if(good(res)||!nav)return give(res);stored().then(function(m){give(m||res)})},
   function(){clearTimeout(t);if(done)return;stored().then(function(m){give(m||Response.error())})})}))});
