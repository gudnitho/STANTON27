/* Útlit St. Anton-appsins: valið, hausinn (himinn, snjór, loftbólur, flugvél, tungl) og ræsiskjárinn. Litir og letur eru í CSS undir html[data-look]. */
(function(){
"use strict";
var R=document.documentElement,LS="st27-look",
 U=[["alpaglod","#0B1C52","Alpaglóð","Fyrsta sólin á Patteriol"],["heidskirt","#0A3FAE","Heiðskírt","Blár himinn, hvítur snjór og sól"],["pudur","#56718C","Púðurdagur","Hvítt, mjúkt og allt á kafi"],["skoli","#1D3B2E","Skíðaskólinn 1921","Trérista frá árinu sem hann var stofnaður"],["eitis","#4B1FA8","Eitís ’87","Skærir litir eins og gallinn"],["bjor","#4A2207","Fyrsti bjórinn","Gullinn, með froðu og loftbólum"],["nott","#081426","Stjörnunótt","Dökkt, með réttu tungli og hæðarneti"]],
 K=U.map(function(u){return u[0]}),NM={};U.forEach(function(u){NM[u[0]]=u});
var litid=function(){var k=R.getAttribute("data-look");return K.indexOf(k)<0?K[0]:k},
 kyrr=function(){return matchMedia("(prefers-reduced-motion:reduce)").matches},$=function(q){return document.querySelector(q)},$$=function(q){return[].slice.call(document.querySelectorAll(q))};

/* --- tunglið í O-inu: rétt staða miðað við daginn í dag --- */
function tungl(d){var a=((d-Date.UTC(2000,0,6,18,14))/864e5/29.530588853)%1;if(a<0)a+=1;
 var r=47,c=Math.cos(a*6.283185),vax=a<.5,rx=Math.abs(c)*r,s1=vax?1:0,s2=vax?(c>0?0:1):(c>0?1:0),
 lj="M0 "+-r+"A"+r+" "+r+" 0 0 "+s1+" 0 "+r+"A"+rx.toFixed(2)+" "+r+" 0 0 "+s2+" 0 "+-r+"Z",
 s="<svg xmlns='http://www.w3.org/2000/svg' viewBox='-50 -50 100 100'><defs><radialGradient id='a' cx='.42' cy='.36' r='.75'><stop offset='0' stop-color='#FFFFFF'/><stop offset='.7' stop-color='#E6F1FC'/><stop offset='1' stop-color='#B9D3EC'/></radialGradient><clipPath id='c'><path d='"+lj+"'/></clipPath></defs><circle r='47' fill='#123258'/><circle r='47' fill='none' stroke='#7FB3E6' stroke-width='1.6'/><g clip-path='url(#c)'><circle r='47' fill='url(#a)'/><g fill='#9DBCD9' opacity='.62'><ellipse cx='-15' cy='-15' rx='13' ry='11'/><ellipse cx='9' cy='-16' rx='9' ry='8'/><ellipse cx='18' cy='-3' rx='8.5' ry='7'/><ellipse cx='-25' cy='4' rx='9' ry='14'/><ellipse cx='30' cy='-15' rx='4.4' ry='5.4'/><ellipse cx='-10' cy='18' rx='9' ry='6'/><ellipse cx='26' cy='9' rx='5' ry='4'/></g><circle cx='-4' cy='33' r='3' fill='#fff' opacity='.9'/><circle cx='-17' cy='-1' r='2' fill='#fff' opacity='.9'/></g></svg>";
 return{a:a,m:'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'}}
try{R.style.setProperty("--tungl",tungl(Date.now()).m)}catch(e){}

/* --- skipta um útlit: nýja útlitið opnast í hring frá fingrinum --- */
function merkja(k){$$("[data-utl]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.utl===k))});var n=$("#utlNafn");if(n)n.textContent=NM[k][2]}
function setja(k){R.setAttribute("data-look",k);var m=$('meta[name="theme-color"]');if(m)m.content=NM[k][1];try{localStorage.setItem(LS,k)}catch(e){}merkja(k);dispatchEvent(new Event("utlit"))}
var naest=0;
function velja(k,x,y){if(k===litid())return;var nr=++naest,bida=Promise.race([hlada(k),new Promise(function(r){setTimeout(r,1400)})]);
 merkja(k);bida.then(function(){if(nr!==naest)return;
  if(!document.startViewTransition||kyrr()){setja(k);return}
  R.classList.add("utl-vt");var v=document.startViewTransition(function(){setja(k)});
  v.ready.then(function(){var r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
   R.animate({clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+r+"px at "+x+"px "+y+"px)"]},{duration:680,easing:"cubic-bezier(.45,0,.15,1)",pseudoElement:"::view-transition-new(root)"})}).catch(function(){});
  v.finished.finally(function(){R.classList.remove("utl-vt")})})}
function leika(){var o=$("#heroO");if(!o||kyrr())return;o.classList.remove("ferd");void o.offsetWidth;o.classList.add("ferd")}
var LETUR={alpaglod:['400 20px "Six Caps"','400 20px "League G"','800 20px "Barlow Condensed"'],heidskirt:["400 20px Anton",'700 20px "Archivo N"'],pudur:["400 20px Modak","700 20px Fredoka"],skoli:["900 20px Londrina",'400 20px "Londrina L"'],eitis:["400 20px Righteous","700 20px Rubik"],bjor:['800 20px "Grenze G"',"800 20px Grenze","600 20px Grenze"],nott:['800 20px "Barlow Condensed"']},til={};
function mynd(s){return new Promise(function(r){var i=new Image();i.onload=i.onerror=r;i.src=s;if(i.decode)i.decode().then(r,r)})}
function hlada(k){if(!til[k]){var f=(LETUR[k]||[]).map(function(q){return document.fonts?document.fonts.load(q,"Anton 27 ðþ"):0});til[k]=Promise.all(f.concat(k==="alpaglod"?[mynd(matchMedia("(max-width:619px) and (orientation:portrait)").matches?"fjall-alpaglod-1.webp":"fjall-alpaglod-b-1.webp"),mynd("sky-alpaglod-1.webp")]:[mynd("fjall-"+k+"-1.webp")]))["catch"](function(){})}return til[k]}

/* --- valið sjálft: blað neðst á skjánum, síðan sést á bak við --- */
function spjald(k){return'<button type="button" class="utl-k" data-utl="'+k+'" data-look="'+k+'" aria-pressed="'+(k===litid())+'"><span class="utl-m" aria-hidden="true"><i class="utl-h"></i><span class="nafn"><span class="lt"><i>A</i><i>n</i><i>t</i></span><span class="oe"><i class="sol"></i></span><span class="lt"><i>n</i></span></span><i class="utl-f"></i></span><strong>'+NM[k][2]+"</strong><small>"+NM[k][3]+"</small></button>"}
var blad=null;
function opna(){if(blad){loka();return}K.forEach(hlada);blad=document.createElement("div");blad.className="utl";blad.setAttribute("role","dialog");blad.setAttribute("aria-modal","false");blad.setAttribute("aria-label","Veldu útlit");
 blad.innerHTML='<div class="utl-s"><span class="utl-g" aria-hidden="true"></span><div class="utl-t"><b>Veldu útlit</b><button type="button" class="utl-x" aria-label="Loka">✕</button></div><div class="utl-l">'+K.map(spjald).join("")+"</div></div>";
 document.body.appendChild(blad);var l=blad.querySelector(".utl-l"),v=blad.querySelector('[aria-pressed="true"]');if(v)l.scrollLeft=v.offsetLeft-(l.clientWidth-v.offsetWidth)/2;
 blad.querySelector(".utl-x").addEventListener("click",loka);draga(blad.querySelector(".utl-s"));
 l.addEventListener("click",function(e){var b=e.target.closest("[data-utl]");if(!b)return;velja(b.dataset.utl,e.clientX||innerWidth/2,e.clientY||innerHeight);b.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"})});
 setTimeout(function(){document.addEventListener("pointerdown",utan,true)},0);if(v)v.focus({preventScroll:true})}
function utan(e){if(blad&&!blad.contains(e.target)&&!(e.target.closest&&e.target.closest("#utlBtn,#heroO")))loka()}
function loka(){if(!blad)return;var b=blad;blad=null;document.removeEventListener("pointerdown",utan,true);b.classList.add("ut");setTimeout(function(){b.remove()},kyrr()?0:240);var u=$("#utlBtn");if(u)u.focus({preventScroll:true})}
function draga(s){var y0=null,d=0;s.addEventListener("pointerdown",function(e){if(e.target.closest("button"))return;y0=e.clientY;d=0;s.style.transition="none";try{s.setPointerCapture(e.pointerId)}catch(_){}});s.addEventListener("pointermove",function(e){if(y0===null)return;d=Math.max(0,e.clientY-y0);s.style.transform="translateY("+d+"px)"});
 var upp=function(){if(y0===null)return;y0=null;s.style.transition="";s.style.transform="";if(d>60)loka()};s.addEventListener("pointerup",upp);s.addEventListener("pointercancel",upp)}
addEventListener("keydown",function(e){if(e.key==="Escape"&&blad)loka()});

/* --- himinninn og það sem hreyfist í hausnum --- */
function hreyfing(){var hero=$("#hero"),bak=$("#sky"),fram=$("#fx");if(!hero||!bak||!fram||!bak.getContext)return;
 var B=bak.getContext("2d"),F=fram.getContext("2d"),W=0,H=0,D=1,k="",sest=true,sidast=0,ogn=[],stj=[],glit=[],vel=null,hrap=null,bid=0,TAU=6.2832,r=Math.random,FL={};
 function sn(){var v=typeof snowLevel==="number"?snowLevel:.4;return Math.max(.3,Math.min(1.4,v))}
 function hafl(){return parseFloat(getComputedStyle(hero).getPropertyValue("--mbpx"))||0}
 function staerd(){var q=hero.getBoundingClientRect();W=q.width;H=q.height;D=Math.min(2,devicePixelRatio||1);[bak,fram].forEach(function(c){c.width=Math.round(W*D);c.height=Math.round(H*D)});B.setTransform(D,0,0,D,0,0);F.setTransform(D,0,0,D,0,0);byrja()}
 /* mjúkar flyksur eru teiknaðar einu sinni og síðan stimplaðar */
 function flyksa(s,m,l){var key=s+"|"+m+"|"+l;if(FL[key])return FL[key];var c=document.createElement("canvas"),n=Math.ceil(s*D*2+4);c.width=c.height=n;var g=c.getContext("2d"),q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,s*D);q.addColorStop(0,l);q.addColorStop(m,l);q.addColorStop(1,l.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(0,0,n,n);c.b=n/D;return FL[key]=c}
 function byrja(){k=litid();ogn=[];stj=[];glit=[];vel=hrap=null;bid=1.5;B.clearRect(0,0,W,H);F.clearRect(0,0,W,H);var i,fl=W*H/9000;
  if(k==="alpaglod"){for(i=0;i<Math.min(46,14+W/22);i++)stj.push({x:r()*W,y:Math.pow(r(),1.5)*H*.24,s:.35+r()*.75,p:r()*TAU,h:.4+r()*1.2});
   var ub=parseFloat(getComputedStyle(hero).getPropertyValue("--epx"))||0,e=ub||Math.max(W/390,H/844);for(i=0;i<11;i++)glit.push({x:W/2+(r()-.5)*230*e,y:H*(.36+.24*r()),p:r()*TAU,h:.35+r()*.6,s:1.8+r()*2.8})}
  if(k==="nott")for(i=0;i<Math.min(130,fl*2.6);i++)stj.push({x:r()*W,y:Math.pow(r(),1.25)*H*.52,s:.4+r()*1.15,p:r()*TAU,h:.5+r()*1.7});
  if(k==="heidskirt")for(i=0;i<Math.min(34,10+fl*.55);i++)glit.push({x:r()*W,y:H*(.55+.24*r()),p:r()*TAU,h:.5+r()*.8,s:2.2+r()*3.6});
  var n=k==="pudur"?fl*(1.7+1.2*sn()):k==="skoli"?16+fl*.18:k==="bjor"?fl*1.05:k==="nott"?fl*.55*sn():k==="alpaglod"?Math.min(34,12+W/60):k==="eitis"?Math.min(16,6+W/90):0;
  for(i=0;i<Math.min(190,n);i++)ogn.push(korn(true));if(kyrr())teikna(0,0)}
 function korn(f){var z=.12+.88*Math.pow(r(),k==="pudur"?1.9:1);return{x:r()*W,y:k==="bjor"?(f?r()*H*.66:H*(.6+.1*r())):f?r()*H:-26,z:z,p:r()*TAU,g:r(),t:r()*3|0}}
 var EIT=["#EE1D86","#12B5B8","#4B1FA8","#FF7A1A","#FFFFFF"];
 function form(c,q,s){c.save();c.translate(q.x,q.y);c.rotate(q.p+q.a);c.fillStyle=c.strokeStyle=EIT[q.g*5|0];c.lineWidth=s*.2;c.lineCap=c.lineJoin="round";c.beginPath();
  if(q.t===0){c.moveTo(0,-s*.62);c.lineTo(s*.58,s*.42);c.lineTo(-s*.58,s*.42);c.closePath();c.fill()}
  else if(q.t===1){for(var i=0;i<5;i++)c[i?"lineTo":"moveTo"]((i-2)*s*.42,(i%2?-1:1)*s*.2);c.stroke()}
  else{c.arc(0,0,s*.36,0,TAU);c.stroke()}c.restore()}
 function flug(dt){ /* flugvél sem dregur hvíta rák þvert yfir bláan himininn */
  if(!vel){bid-=dt;if(bid>0)return;var h=r()<.5?1:-1;vel={t:0,h:h,x:h>0?-30:W+30,y:H*(.10+.10*r()),dy:-(4+r()*7),v:26+W*.028,s:[]}}
  var a=vel;a.t+=dt;a.x+=a.h*a.v*dt;a.y+=a.dy*dt*.45;if(a.t*8>a.s.length)a.s.push([a.x,a.y,a.t]);
  B.lineCap="round";for(var i=1;i<a.s.length;i++){var u=a.t-a.s[i][2],al=Math.max(0,.72*(1-u/17));if(al<=0)continue;B.globalAlpha=al;B.strokeStyle="#fff";B.lineWidth=1.1+u*.32;var d=1.3+u*.1;B.beginPath();B.moveTo(a.s[i-1][0]-a.h*9,a.s[i-1][1]-d);B.lineTo(a.s[i][0]-a.h*9,a.s[i][1]-d);B.stroke();if(u<7){B.beginPath();B.moveTo(a.s[i-1][0]-a.h*9,a.s[i-1][1]+d);B.lineTo(a.s[i][0]-a.h*9,a.s[i][1]+d);B.stroke()}}
  B.globalAlpha=1;B.save();B.translate(a.x,a.y);B.scale(a.h,1);B.rotate(-.05);B.fillStyle="#fff";B.beginPath();B.moveTo(8,0);B.quadraticCurveTo(6,-1.6,1,-1.5);B.lineTo(-7,-1.2);B.lineTo(-9.5,-4.4);B.lineTo(-8,-4.4);B.lineTo(-4.6,-1.2);B.lineTo(-7,1.2);B.lineTo(1,1.5);B.quadraticCurveTo(6,1.6,8,0);B.moveTo(2,.2);B.lineTo(-4.4,6);B.lineTo(-2.6,6);B.lineTo(4.6,.4);B.fill();B.restore();
  if((a.h>0?a.x>W+60:a.x<-60)&&a.t>17+W/a.v*.4){vel=null;bid=7+r()*9}}
 function teikna(tt,dt){var i,q;B.clearRect(0,0,W,H);F.clearRect(0,0,W,H);
  if(k==="heidskirt"){if(dt)flug(dt);F.fillStyle="#fff";F.strokeStyle="#fff";F.lineCap="round";for(i=0;i<glit.length;i++){q=glit[i];var g=Math.pow(Math.max(0,Math.sin(tt*q.h+q.p)),14);if(g<.03)continue;F.globalAlpha=g;F.lineWidth=1;F.beginPath();F.moveTo(q.x-q.s*g,q.y);F.lineTo(q.x+q.s*g,q.y);F.moveTo(q.x,q.y-q.s*1.4*g);F.lineTo(q.x,q.y+q.s*1.4*g);F.stroke();F.beginPath();F.arc(q.x,q.y,1.1*g,0,TAU);F.fill()}F.globalAlpha=1;return}
  if(k==="alpaglod"){B.fillStyle="#EAF0FF";for(i=0;i<stj.length;i++){q=stj[i];B.globalAlpha=Math.max(0,(1-q.y/(H*.25)))*(.35+.5*Math.sin(tt*q.h+q.p));if(B.globalAlpha<=.02)continue;B.beginPath();B.arc(q.x,q.y,q.s,0,TAU);B.fill()}B.globalAlpha=1;
   /* glampar á snjónum og fínn snjór í sólargeislanum */
   F.strokeStyle=F.fillStyle="#FFF1E2";F.lineCap="round";for(i=0;i<glit.length;i++){q=glit[i];var gl=Math.pow(Math.max(0,Math.sin(tt*q.h+q.p)),18);if(gl<.03)continue;F.globalAlpha=gl*.9;F.lineWidth=.9;F.beginPath();F.moveTo(q.x-q.s*gl,q.y);F.lineTo(q.x+q.s*gl,q.y);F.moveTo(q.x,q.y-q.s*1.5*gl);F.lineTo(q.x,q.y+q.s*1.5*gl);F.stroke();F.beginPath();F.arc(q.x,q.y,.9*gl,0,TAU);F.fill()}
   for(i=0;i<ogn.length;i++){q=ogn[i];if(dt){q.x+=(7+q.z*20)*dt;q.y+=(2.5+q.z*7+Math.sin(tt*.8+q.p)*5)*dt;if(q.x>W+8){q.x=-8;q.y=H*(.28+.42*r())}if(q.y>H*.8)q.y=H*.3}
    var ys=Math.sin(Math.max(0,Math.min(1,(q.y/H-.24)/.52))*3.1416);if(ys<=0)continue;F.globalAlpha=ys*(.22+.5*q.z)*(.6+.4*Math.sin(tt*2.1+q.p*3));F.fillStyle="#FFE3CF";F.beginPath();F.arc(q.x,q.y,.45+q.z*1.05,0,TAU);F.fill()}F.globalAlpha=1;return}
  if(k==="nott"){B.fillStyle="#fff";for(i=0;i<stj.length;i++){q=stj[i];B.globalAlpha=.9*(.4+.6*Math.sin(tt*q.h+q.p));if(B.globalAlpha<=0)continue;B.beginPath();B.arc(q.x,q.y,q.s,0,TAU);B.fill()}B.globalAlpha=1;
   if(dt){if(!hrap){bid-=dt;if(bid<=0){hrap={x:W*(.15+.7*r()),y:H*(.04+.14*r()),h:r()<.5?1:-1,t:0};bid=9+r()*13}}else{hrap.t+=dt;var u=hrap.t/.75;if(u>=1)hrap=null;else{var L=W*.34,x=hrap.x+hrap.h*L*u,y=hrap.y+L*.36*u,gr=B.createLinearGradient(x,y,x-hrap.h*70,y-25);gr.addColorStop(0,"rgba(255,255,255,"+(.95*Math.sin(u*3.14))+")");gr.addColorStop(1,"rgba(255,255,255,0)");B.strokeStyle=gr;B.lineWidth=1.8;B.lineCap="round";B.beginPath();B.moveTo(x,y);B.lineTo(x-hrap.h*70,y-25);B.stroke()}}}}
  var botn=H*.93;
  for(i=0;i<ogn.length;i++){q=ogn[i];
   if(k==="bjor"){if(dt){q.y-=(14+q.z*46)*dt;q.x+=Math.sin(tt*(1.4+q.g)+q.p)*7*q.z*dt;if(q.y<-8){ogn[i]=korn(false);continue}}
    var s=1.1+q.z*3.9,c=q.g<.24?F:B,al=Math.min(1,(H*.64-q.y)/(H*.12))*Math.min(1,(q.y+8)/40)*(c===F?.8:.95);if(al<=0)continue;c.globalAlpha=al;c.strokeStyle="rgba(255,240,200,.95)";c.fillStyle="rgba(255,236,180,.22)";c.lineWidth=.9;c.beginPath();c.arc(q.x,q.y,s,0,TAU);c.fill();c.stroke();c.fillStyle="#FFFBEF";c.beginPath();c.arc(q.x-s*.34,q.y-s*.36,s*.24,0,TAU);c.fill();c.globalAlpha=1;continue}
   if(k==="eitis"){if(q.a===undefined)q.a=0;if(dt){q.y+=(7+q.z*15)*dt;q.x+=Math.sin(tt*.5+q.p)*7*dt;q.a+=(q.g-.5)*.8*dt;if(q.y>H*.62){ogn[i]=korn(false);continue}}B.globalAlpha=Math.min(1,(H*.62-q.y)/(H*.1));form(B,q,11+q.z*15);B.globalAlpha=1;continue}
   if(dt){var vv=k==="pudur"?26+q.z*92:k==="skoli"?24+q.z*36:16+q.z*46;q.y+=vv*dt;q.x+=(Math.sin(tt*.7+q.p)*13*q.z+(k==="pudur"?-9*q.z:3))*dt;if(q.y>H+26){ogn[i]=korn(false);continue}if(q.x<-26)q.x=W+20;if(q.x>W+26)q.x=-20}
   var d=Math.max(0,Math.min(1,(botn-q.y)/(H*.2)));if(d<=0)continue;
   if(k==="pudur"){var st=q.z<.35?1.5:q.z<.62?2.6:q.z<.84?4.6:8.5,mj=q.z<.62?.45:q.z<.84?.3:.05,fk=flyksa(st,mj,"rgba(255,255,255,1)");F.globalAlpha=d*(q.z>=.84?.62:.55+q.z*.45);F.drawImage(fk,q.x-fk.b/2,q.y-fk.b/2,fk.b,fk.b)}
   else if(k==="skoli"){F.globalAlpha=d;F.fillStyle="#F3F1DC";var a=1.4+q.z*2.5;F.beginPath();F.moveTo(q.x-a,q.y-a*.3);F.lineTo(q.x-a*.1,q.y-a);F.lineTo(q.x+a,q.y-a*.1);F.lineTo(q.x+a*.3,q.y+a);F.lineTo(q.x-a*.7,q.y+a*.6);F.fill()}
   else{F.fillStyle="#fff";F.globalAlpha=(.3+q.z*.6)*d;F.beginPath();F.arc(q.x,q.y,.6+q.z*1.7,0,TAU);F.fill()}}F.globalAlpha=1}
 function lykkja(n){requestAnimationFrame(lykkja);if(!sest||document.hidden)return;var bil=k==="skoli"?120:30;if(n-sidast<bil)return;var dt=Math.min(.14,(n-sidast)/1000);sidast=n;teikna(n/1000,dt)}
 staerd();addEventListener("resize",function(){var q=hero.getBoundingClientRect();if(Math.abs(q.width-W)>1||Math.abs(q.height-H)>24)staerd()});addEventListener("utlit",byrja);
 if("ResizeObserver" in window)new ResizeObserver(function(){var h=hero.offsetHeight;if(Math.abs(h-H)>24)staerd()}).observe(hero);
 if("IntersectionObserver" in window)new IntersectionObserver(function(e){sest=e[e.length-1].isIntersecting}).observe(hero);
 if(!kyrr())requestAnimationFrame(lykkja)}

/* --- ræsiskjárinn: merkið sett saman úr lögum (merki-1.js, aðeins sótt þegar appið er opnað af heimaskjá) --- */
function splHtml(){var m=window.SPL_M;if(!m)return"";var st=function(p,e){return' style="left:'+p[0]+"%;top:"+p[1]+"%;width:"+p[2]+"%;height:"+p[3]+"%"+(e||"")+'"'},im=function(q){return'<img class="spl-'+q+'" alt="" decoding="sync" src="'+m[q].s+'"'+st(m[q].p)+">"},y=m.t.y,g=function(i,a,b){return'<linearGradient id="spl'+i+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+y[0]+'" x2="0" y2="'+y[1]+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'};
 return'<div class="spl-s"><i class="spl-l"></i>'+im("u")+im("b")+im("a")+im("h")+'<i class="spl-g"'+st(m.g.p,";--gm:url("+m.g.s+")")+'></i><svg class="spl-t" viewBox="0 0 1000 1000" aria-hidden="true"><defs>'+g("w","#FFFFFF","#D9E4FF")+g("o","#FF8A4E","#FF5424")+'</defs><path d="'+m.t.p[0]+'" fill="url(#splw)"/><path d="'+m.t.p[1]+'" fill="url(#splo)"/></svg></div>'}
window.SPL_HTML=splHtml;
function opnun(){var force=/[?&]splash\b/.test(location.search),stand=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 if(!(force||stand)||kyrr()||!window.SPL_M)return;var adur=false;try{adur=sessionStorage.getItem("st27-splash")==="1";sessionStorage.setItem("st27-splash","1")}catch(e){}if(adur&&!force)return;
 var d=document.documentElement,s=document.createElement("div"),buin=false,ut=function(){if(buin)return;buin=true;d.classList.remove("spl-on");s.classList.add("out");setTimeout(function(){s.remove()},560)};
 s.className="spl"+(navigator.standalone===true?" ios":"");s.setAttribute("aria-hidden","true");s.innerHTML=splHtml();window.SPL_M=null;d.classList.add("spl-on");document.body.appendChild(s);s.addEventListener("click",ut);setTimeout(ut,1850)}

/* kallað úr appinu þegar síðan er tilbúin */
window.utlInit=function(){var b=$("#utlBtn");if(b){b.setAttribute("aria-label","Veldu útlit");b.addEventListener("click",opna)}
 var o=$("#heroO");if(o)o.addEventListener("click",function(){leika();if(!blad)setTimeout(opna,kyrr()?0:520)});
 var row=$("#utlRow");if(row){row.setAttribute("role","group");row.setAttribute("aria-label","Útlit");row.innerHTML='<span class="utl-rn"><b>Útlit</b><small id="utlNafn"></small></span>'+K.map(function(k){return'<button type="button" class="utl-d" data-utl="'+k+'" data-look="'+k+'" aria-label="'+NM[k][2]+'"><i></i></button>'}).join("");row.addEventListener("click",function(e){var q=e.target.closest("[data-utl]");if(q)velja(q.dataset.utl,e.clientX||innerWidth/2,e.clientY||innerHeight/2)});
  var m=$('.bnav [data-go="more"]');if(m)m.addEventListener("click",function(){K.forEach(hlada)})}
 merkja(litid());hreyfing();opnun();kol=document.createElement("div");kol.className="kol";kol.setAttribute("aria-hidden","true");kol.innerHTML="<b></b>";document.body.appendChild(kol);kolur();addEventListener("scroll",function(){if(!kolRaf)kolRaf=requestAnimationFrame(function(){kolRaf=0;kolur()})},{passive:true})};
/* litir í skiptingunum milli síðna: [grunnur, borði, texti] */
var WC={alpaglod:[["#FF8F66","#0B1C52","#FFF1E6"],["#0B1C52","#FF8F66","#1B0F3A"],["#FFC9A8","#2B3F93","#FFF1E6"],["#3F5DB4","#FFC9A8","#1B0F3A"]],heidskirt:[["#FFC800","#0B4FC4","#fff"],["#0B4FC4","#FFC800","#0B2458"],["#EDF4FC","#1B66D6","#fff"],["#0B2458","#FFC800","#0B2458"]],pudur:[["#F1F5F9","#C81A55","#fff"],["#C81A55","#F1F5F9","#24364D"],["#C6D4E1","#24364D","#fff"]],skoli:[["#DDA62D","#1D3B2E","#F3F1DC"],["#1D3B2E","#DDA62D","#1D3B2E"],["#ECEFDD","#1F6B4A","#F3F1DC"]],eitis:[["#FFD92E","#EE1D86","#fff"],["#12B5B8","#4B1FA8","#fff"],["#EE1D86","#FFD92E","#2B0F78"],["#4B1FA8","#1FC8C8","#1C0754"]],bjor:[["#FFF3D6","#8C2F0A","#FFF3D6"],["#3A1C07","#FFB52E","#3A1C07"],["#8C2F0A","#FFF3D6","#3A1C07"]]},ROD=["idag","dagskra","heim","vedur","hopur","veitingar","lyftur","marielle","svaedid","pakk"];
window.utlWC=function(q){var w=WC[litid()];return w?w[Math.max(0,ROD.indexOf(q))%w.length]:null};

/* ---------- síðurnar: allar byrja efst á sinni fyrirsögn, forsíðumyndin er bara á „Í dag“ ---------- */
var kol=null,kolT="",kolRaf=0,iGangi=false;
function flipi(){return R.getAttribute("data-tab")||"idag"}
/* lítil fyrirsögn sem festist efst þegar skrunað er niður */
function kolur(){if(!kol)return;var h=$("#tab-"+flipi()+" > .peak .sec-title"),a=scrollY>190&&!!h;if(a){var x=h.getAttribute("aria-label")||h.textContent;if(x!==kolT){kolT=x;kol.firstElementChild.textContent=x}}kol.classList.toggle("a",a)}
window.utlTopp=function(){if(!iGangi)scrollTo({top:0,behavior:"auto"})};
/* hryggirnir rísa hver af öðrum */
window.utlRisa=function(p){if(!p||kyrr()||!p.animate)return;[].forEach.call(p.querySelectorAll(".pk-r>path"),function(e,i){e.animate([{transform:"translateY("+(26+i*9)+"px)"},{transform:"none"}],{duration:560+i*70,easing:"cubic-bezier(.2,.9,.25,1)"})});var t=p.querySelector(".pk-alt");if(t)t.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:760})};
/* skipt um síðu: gamla síðan dofnar og nýja byrjar efst. Engin síða bíður eftir hreyfingu */
window.utlSkipti=function(land){return async function(n){iGangi=true;var g=$("section[role=tabpanel]:not([hidden])"),he=$("#hero"),L=[];try{if(navigator.vibrate&&matchMedia("(pointer:coarse)").matches)navigator.vibrate(8)}catch(e){}
 try{if(!kyrr()){L=[].concat(g?[].slice.call(g.children):[],flipi()==="idag"?[he]:[]).filter(function(e){return e&&e.offsetHeight&&e.animate&&e.getBoundingClientRect().top<innerHeight}).map(function(e){return e.animate([{opacity:1},{opacity:0}],{duration:110,easing:"ease-in",fill:"forwards"})});
   await Promise.race([Promise.all(L.map(function(a){return a.finished})),new Promise(function(r){setTimeout(r,160)})])}
  land(n);scrollTo(0,0);L.forEach(function(a){a.cancel()});var p=n==="idag"?he:$("#tab-"+n+" > .peak");if(p&&p.animate&&!kyrr()){p.animate([{opacity:0},{opacity:1}],{duration:300,easing:"ease-out"});if(n!=="idag")utlRisa(p)}}
 finally{iGangi=false;kolur()}
 await new Promise(function(r){setTimeout(r,40)})}};
window.utlVelja=velja;window.utlOpna=opna;window.utlTungl=tungl;
})();
