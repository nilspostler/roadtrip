/* Faro → Gdańsk · Extras v3
   Additiv: läuft neben der App, ändert index.html nicht. Fehler hier legen die App nie lahm.
   Echte Karte + echte Straßen-Route, Orts-Vorschläge, Vorhersage, Poster. */
(()=>{
'use strict';
if(window.__rtx)return;window.__rtx=1;
const CFG=window.RT_CONFIG||{};const TESTDB=window.RT_TEST_DB||null;
if(!TESTDB&&!(CFG.firebase&&CFG.firebase.apiKey))return;
const TR=String(CFG.tripId||'faro-gdansk');
const LEAF=window.RT_LEAF||'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist';
const GEO=window.RT_GEO||'https://cdn.jsdelivr.net/npm/@amcharts/amcharts5-geodata@5.1.4/region/world/';
const TILE=window.RT_TILE||'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LANG=()=>{const l=document.documentElement.lang;return l==='pl'||l==='en'?l:'de'};
const isNum=v=>v!==''&&v!=null&&!isNaN(+v);
const R=Math.PI/180;
const hav=(a,b)=>{const dLa=(b.lat-a.lat)*R,dLo=(b.lng-a.lng)*R;const h=Math.sin(dLa/2)**2+Math.cos(a.lat*R)*Math.cos(b.lat*R)*Math.sin(dLo/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const r4=v=>(+v).toFixed(4);
const pdt=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const clean=o=>JSON.parse(JSON.stringify(o));
const L3=(de,pl,en)=>({de,pl,en});
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function toast(m){const e=$('#toast');if(!e)return;e.textContent=m;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,3200)}
async function getJSON(url,opt,ms){const c=new AbortController();const to=setTimeout(()=>c.abort(),ms||15000);try{const r=await fetch(url,{...(opt||{}),signal:c.signal});if(!r.ok)return null;return await r.json()}catch(e){return null}finally{clearTimeout(to)}}
const safe=(name,fn)=>{try{const r=fn();if(r&&r.catch)r.catch(e=>console.warn('[rtx]',name,e));return r}catch(e){console.warn('[rtx]',name,e)}};

/* ---------- Texte ---------- */
const X={
de:{addPlace:'✨ Ort suchen',title:'Ort hinzufügen',ph:'Ort eingeben, z. B. Tavira',searching:'Suche …',none:'Nichts gefunden – anders schreiben?',kind:'Art',nights:'Nächte',after:'Einfügen nach',take:'Vorschläge mitnehmen',sClimate:'Klima & Wasser',sTodos:'To-dos',sCamp:'Stellplatz',sSong:'Song',sInsta:'Foto-Idee',sNote:'Info-Text',add:'Hinzufügen',cancel:'Abbrechen',work:'Hole Vorschläge …',added:'Hinzugefügt – alles lässt sich noch ändern.',offline:'Ohne Internet gehen keine Vorschläge.',sugBtn:'✨ Vorschläge für diesen Ort',sugPick:'Welcher Ort?',sugDone:'Vorschläge sind eingetragen. Prüfen, ändern, speichern.',sugChanged:'Ort geändert – Felder ersetzt.',climate:'Klima',day:'Tag',night:'Nacht',sea:'Wasser',todosH:'To-dos (eine Zeile pro Punkt, werden beim Speichern ergänzt)',campPick:'Anderer Stellplatz',info:'Info-Text übernehmen',posterTip:'Poster zum Aufhängen',posterTitle:'Dein Poster',save:'Speichern',share:'Teilen',close:'Schließen',making:'Poster wird gemalt …',mapReal:'Straßenkarte',mapIll:'Illustration',tapName:'Ort an dieser Stelle',unknown:'Unbenannter Ort',showers:'Dusche',wcs:'WC',pw:'Strom',km:'km',posterKm:'Kilometer',posterNights:'Nächte',posterStops:'Stopps',posterCountries:'Länder',opening:'Öffnung prüfen',osm:'Vorschlag aus OpenStreetMap – Preis, Öffnung und Dusche bitte prüfen.',beach:'Strand: ',home:'Heimweg',err:'Das hat nicht geklappt'},
pl:{addPlace:'✨ Szukaj miejsca',title:'Dodaj miejsce',ph:'Wpisz miejsce, np. Tavira',searching:'Szukam …',none:'Nic nie znaleziono – wpisz inaczej?',kind:'Rodzaj',nights:'Noce',after:'Wstaw po',take:'Weź podpowiedzi',sClimate:'Klimat i woda',sTodos:'Do zrobienia',sCamp:'Nocleg',sSong:'Piosenka',sInsta:'Pomysł na zdjęcie',sNote:'Opis',add:'Dodaj',cancel:'Anuluj',work:'Pobieram podpowiedzi …',added:'Dodano – wszystko można jeszcze zmienić.',offline:'Bez internetu podpowiedzi nie działają.',sugBtn:'✨ Podpowiedzi dla tego miejsca',sugPick:'Które miejsce?',sugDone:'Podpowiedzi wpisane. Sprawdź, zmień, zapisz.',sugChanged:'Miejsce zmienione – pola zastąpione.',climate:'Klimat',day:'Dzień',night:'Noc',sea:'Woda',todosH:'Do zrobienia (jedna linia = jeden punkt, dodane przy zapisie)',campPick:'Inny nocleg',info:'Przejmij opis',posterTip:'Plakat na ścianę',posterTitle:'Wasz plakat',save:'Zapisz',share:'Udostępnij',close:'Zamknij',making:'Plakat się maluje …',mapReal:'Mapa drogowa',mapIll:'Ilustracja',tapName:'Miejsce w tym punkcie',unknown:'Miejsce bez nazwy',showers:'Prysznic',wcs:'WC',pw:'Prąd',km:'km',posterKm:'Kilometry',posterNights:'Noce',posterStops:'Przystanki',posterCountries:'Kraje',opening:'Sprawdź otwarcie',osm:'Podpowiedź z OpenStreetMap – sprawdź cenę, otwarcie i prysznic.',beach:'Plaża: ',home:'Droga do domu',err:'To się nie udało'},
en:{addPlace:'✨ Find place',title:'Add a place',ph:'Type a place, e.g. Tavira',searching:'Searching …',none:'Nothing found – try another spelling?',kind:'Type',nights:'Nights',after:'Insert after',take:'Include suggestions',sClimate:'Climate & water',sTodos:'To-dos',sCamp:'Campsite',sSong:'Song',sInsta:'Photo idea',sNote:'Info text',add:'Add',cancel:'Cancel',work:'Fetching suggestions …',added:'Added – everything can still be edited.',offline:'No suggestions without internet.',sugBtn:'✨ Suggestions for this place',sugPick:'Which place?',sugDone:'Suggestions filled in. Review, change, save.',sugChanged:'Place changed – fields replaced.',climate:'Climate',day:'Day',night:'Night',sea:'Water',todosH:'To-dos (one line per item, added when you save)',campPick:'Other campsite',info:'Use info text',posterTip:'Poster for the wall',posterTitle:'Your poster',save:'Save',share:'Share',close:'Close',making:'Painting the poster …',mapReal:'Road map',mapIll:'Illustration',tapName:'Place at this spot',unknown:'Unnamed place',showers:'Shower',wcs:'WC',pw:'Power',km:'km',posterKm:'Kilometres',posterNights:'Nights',posterStops:'Stops',posterCountries:'Countries',opening:'Check opening',osm:'Suggestion from OpenStreetMap – please check price, opening and shower.',beach:'Beach: ',home:'Way home',err:'That did not work'}};
const t=k=>(X[LANG()]||X.de)[k]??X.de[k]??k;
const KINDS={city:L3('Stadt','Miasto','City'),surf:L3('Surfen','Surfing','Surfing'),wind:L3('Windsurfen','Windsurfing','Windsurfing'),nature:L3('Natur','Natura','Nature'),transit:L3('Etappe','Etap','Stopover'),family:L3('Familie','Rodzina','Family')};

/* ---------- Daten ---------- */
const ST={stops:[],settings:null,routes:{},fc:{},ready:false};
const sortedStops=()=>[...ST.stops].sort((a,b)=>(a.order??0)-(b.order??0));
let DB=null;
function schedule(){const st=sortedStops();const start=pdt((ST.settings&&ST.settings.start)||'2027-02-01');let off=0;return st.map(s=>{const arr=addD(start,off);off+=(+s.nights||0);return {s,arr,dep:addD(start,off)}})}
async function initDB(){
  if(TESTDB)return TESTDB;
  const B='https://www.gstatic.com/firebasejs/10.12.2/';
  const [A,F,Au]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-firestore.js'),import(B+'firebase-auth.js')]);
  let app=null;for(let i=0;i<200&&!app;i++){if(A.getApps().length)app=A.getApp();else await sleep(250)}
  if(!app)return null;
  const auth=Au.getAuth(app);
  await new Promise(res=>{const un=Au.onAuthStateChanged(auth,u=>{if(u){un();res()}})});
  const fs=F.getFirestore(app);
  const col=c=>F.collection(fs,'trips',TR,c),ref=(c,id)=>F.doc(fs,'trips',TR,c,id);
  return {
    sub:(c,cb)=>F.onSnapshot(col(c),s=>cb(s.docs.map(x=>({...x.data(),id:x.id})))),
    subDoc:(c,id,cb)=>F.onSnapshot(ref(c,id),s=>cb(s.exists()?s.data():null)),
    set:(c,id,data,merge)=>F.setDoc(ref(c,id),data,merge?{merge:true}:undefined),
    upd:(c,id,data)=>F.updateDoc(ref(c,id),data),
    del:(c,id)=>F.deleteDoc(ref(c,id))};
}

/* ---------- Polyline ---------- */
function decodePoly(str,prec){const f=10**(prec||5);let i=0,lat=0,lng=0;const out=[];while(i<str.length){let b,s=0,r=0;do{b=str.charCodeAt(i++)-63;r|=(b&31)<<s;s+=5}while(b>=32);lat+=(r&1)?~(r>>1):(r>>1);s=0;r=0;do{b=str.charCodeAt(i++)-63;r|=(b&31)<<s;s+=5}while(b>=32);lng+=(r&1)?~(r>>1):(r>>1);out.push([lat/f,lng/f])}return out}
const legSig=(a,b)=>`${r4(a.lat)},${r4(a.lng)}|${r4(b.lat)},${r4(b.lng)}`;

/* ---------- Routing (OSRM) ---------- */
let busyRoute=false;
async function osrm(a,b){
  const u=`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=polyline&steps=false`;
  const j=await getJSON(u,null,25000);if(!j||j.code!=='Ok'||!j.routes||!j.routes[0])return null;
  const r=j.routes[0];return {p:r.geometry,km:Math.round(r.distance/1000),h:Math.round(r.duration/3600*1.12*10)/10};
}
async function reconcileRoutes(){
  if(busyRoute||!DB||!ST.ready||!navigator.onLine)return;busyRoute=true;
  try{const st=sortedStops();let n=0;
    for(let i=1;i<st.length;i++){const a=st[i-1],b=st[i];const sig=legSig(a,b);const cur=ST.routes[b.id];
      if(cur&&cur.sig===sig&&cur.p)continue;
      const res=await osrm(a,b);if(!res){await sleep(1500);continue}
      const manual=cur&&isNum(b.legKm)&&+b.legKm!==+cur.km;
      await DB.set('routes',b.id,{sig,p:res.p,km:res.km,h:res.h,ts:Date.now()});
      if(!manual){try{await DB.upd('stops',b.id,{legKm:res.km,legH:res.h})}catch(e){}}
      n++;await sleep(900)}
    if(n)toast(({de:'Route auf echten Straßen berechnet.',pl:'Trasa po prawdziwych drogach policzona.',en:'Route on real roads calculated.'})[LANG()]);
  }catch(e){console.warn('[rtx] route',e)}finally{busyRoute=false}
}

/* ---------- Echte Karte (Leaflet) ---------- */
let LM=null,layer=null,tiles=null,mapOn=false,fitted=false,lastSel=null,redrawT=0;
const wantSvg=()=>LS.get('rtx-map')==='svg';
async function loadLeaflet(){
  if(window.L&&window.L.map)return window.L;
  await new Promise((res,rej)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=LEAF+'/leaflet.css';document.head.appendChild(l);const s=document.createElement('script');s.src=LEAF+'/leaflet.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  return window.L}
const MAPCSS=`
.mapbox{isolation:isolate}
#lmap{position:absolute;inset:0;z-index:0;background:var(--water)}
.mapbox .mctl,.mapbox .madd,.mapbox .legend,.mapbox .mhint,.rt-attr{z-index:5}
.mapbox::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;border-radius:inherit;box-shadow:inset 0 0 70px rgba(130,80,30,.28),inset 0 0 0 1px rgba(90,60,30,.25)}
.mapbox.xreal #map{display:none}
.mapbox:not(.xreal) #lmap{display:none}
.leaflet-tile-pane{filter:sepia(.55) saturate(.8) hue-rotate(-12deg) contrast(.94) brightness(1.04)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .leaflet-tile-pane{filter:invert(.92) hue-rotate(180deg) sepia(.45) saturate(.7) brightness(.92) contrast(.88)}}
:root[data-theme=dark] .leaflet-tile-pane{filter:invert(.92) hue-rotate(180deg) sepia(.45) saturate(.7) brightness(.92) contrast(.88)}
.leaflet-container{font:inherit;background:var(--water)}
.rtm{position:relative;width:30px;height:30px;border-radius:50%;background:var(--card);border:3px solid var(--k,#c65d3b);display:grid;place-items:center;font:800 13px "DM Sans",sans-serif;color:var(--ink);box-shadow:0 2px 6px rgba(58,44,36,.35)}
.rtm.sel{background:var(--k);color:#fff;transform:scale(1.3)}
.rtm.today{outline:3px solid #c65d3b;outline-offset:2px}
.rtm .rtl{display:none;position:absolute;left:34px;top:3px;white-space:nowrap;font:700 13px "DM Sans",sans-serif;color:var(--ink);background:color-mix(in srgb,var(--card) 88%,transparent);padding:1px 7px;border-radius:8px;box-shadow:0 1px 3px rgba(58,44,36,.25)}
.rtm.sel .rtl,.lab-all .rtm .rtl{display:block}
.rt-attr{position:absolute;right:8px;bottom:3px;font-size:9px;color:var(--mute);background:color-mix(in srgb,var(--card) 80%,transparent);padding:1px 6px;border-radius:6px;pointer-events:none}
.madd{display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100% - 24px)}
.mapbox .madd{bottom:24px}
.mapbox.xfull{position:fixed!important;inset:0!important;top:0!important;width:100%!important;height:100vh!important;height:100dvh!important;max-height:none!important;min-height:0!important;border-radius:0!important;z-index:60!important}
.mapbox.xfull .mctl{top:calc(env(safe-area-inset-top) + 12px)}
.mapbox.xfull .legend{top:calc(env(safe-area-inset-top) + 12px)}
.mapbox.xfull .madd{bottom:calc(env(safe-area-inset-bottom) + 28px)}
.mapbox.xfull .rt-attr{bottom:calc(env(safe-area-inset-bottom) + 4px)}
`;
function injectCSS(id,css){if($('#'+id))return;const s=document.createElement('style');s.id=id;s.textContent=css;document.head.appendChild(s)}
function setMapMode(real){const box=$('.mapbox');if(!box)return;box.classList.toggle('xreal',!!real);mapOn=!!real;
  const b=$('#xtog');if(b){b.title=real?t('mapIll'):t('mapReal');b.setAttribute('aria-label',b.title)}
  if(real&&LM){setTimeout(()=>{LM.invalidateSize();drawLeaflet(true)},60)}}
const FULLIC='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const EXITIC='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
function setFull(on){const box=$('.mapbox');if(!box)return;box.classList.toggle('xfull',!!on);document.documentElement.style.overflow=on?'hidden':'';
  const b=$('#xfull');if(b){b.innerHTML=on?EXITIC:FULLIC;const tx=({de:on?'Vollbild beenden':'Vollbild',pl:on?'Zamknij pełny ekran':'Pełny ekran',en:on?'Exit full screen':'Full screen'})[LANG()];b.title=tx;b.setAttribute('aria-label',tx)}
  setTimeout(()=>{if(LM)LM.invalidateSize();window.dispatchEvent(new Event('resize'))},80)}
function injectFullButton(){const ctl=$('.mapbox .mctl');if(!ctl||$('#xfull'))return;injectCSS('rtx-css',MAPCSS);const b=document.createElement('button');b.id='xfull';b.type='button';b.innerHTML=FULLIC;b.onclick=()=>setFull(!$('.mapbox').classList.contains('xfull'));ctl.insertBefore(b,ctl.firstChild);
  setFull(false);if(!window.__rtxEsc){window.__rtxEsc=1;window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.mapbox.xfull'))setFull(false)});window.addEventListener('hashchange',()=>{if($('.mapbox.xfull'))setFull(false)})}}
async function initMap(){
  const box=$('.mapbox');if(!box||LM)return;
  injectCSS('rtx-css',MAPCSS);
  const ctl=$('.mctl',box);
  if(ctl&&!$('#xtog')){const b=document.createElement('button');b.id='xtog';b.type='button';b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5l6-3 6 3 6-3v14l-6 3-6-3-6 3z"/><path d="M9 3.5v14M15 6.5v14"/></svg>';ctl.appendChild(b)}
  let L;try{L=await loadLeaflet()}catch(e){console.warn('[rtx] leaflet',e);return}
  const div=document.createElement('div');div.id='lmap';$('#map',box).after(div);
  LM=L.map(div,{zoomControl:false,attributionControl:false,minZoom:3,maxZoom:17,zoomSnap:.5,zoomDelta:.5,worldCopyJump:false});
  tiles=L.tileLayer(TILE,{maxZoom:17,crossOrigin:true}).addTo(LM);
  layer=L.layerGroup().addTo(LM);
  const at=document.createElement('div');at.className='rt-attr';at.textContent='© OpenStreetMap-Mitwirkende';box.appendChild(at);
  LM.setView([44,4],4);
  LM.on('zoomend',()=>div.classList.toggle('lab-all',LM.getZoom()>=8));
  LM.on('click',e=>{const h=$('#mhint');if(h&&!h.hidden){const ab=$('#addBtn');if(ab)ab.click();openAdd({lat:e.latlng.lat,lng:e.latlng.lng})}});
  if(ctl)ctl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='xtog'){e.stopPropagation();LS.set('rtx-map',mapOn?'svg':'real');setMapMode(!mapOn);return}
    if(!mapOn)return;
    if(b.id==='zin'){e.stopPropagation();LM.zoomIn()}
    else if(b.id==='zout'){e.stopPropagation();LM.zoomOut()}
    else if(b.id==='zfit'){e.stopPropagation();fitMap()}},true);
  new ResizeObserver(()=>{if(LM&&mapOn&&div.clientWidth){LM.invalidateSize();if(!fitted)drawLeaflet(true)}}).observe(div);
  const gd=$('#gdyn');if(gd)new MutationObserver(()=>{clearTimeout(redrawT);redrawT=setTimeout(()=>drawLeaflet(false),40)}).observe(gd,{childList:true});
  window.addEventListener('online',()=>{if(!wantSvg())setMapMode(true)});
  window.addEventListener('offline',()=>setMapMode(false));
  setMapMode(navigator.onLine&&!wantSvg());
  drawLeaflet(true);
}
function fitMap(){if(!LM)return;const st=sortedStops();if(!st.length)return;const b=window.L.latLngBounds(st.map(s=>[s.lat,s.lng]));LM.fitBounds(b,{padding:[36,36]});fitted=true}
function drawLeaflet(forceFit){
  if(!LM||!layer||!window.L)return;const L=window.L;const st=sortedStops();layer.clearLayers();if(!st.length)return;
  const sel=($('#gdyn .mk.sel')||{}).dataset&&$('#gdyn .mk.sel').dataset.id;const today=$('#gdyn .mk.today')?$('#gdyn .mk.today').dataset.id:null;
  const gi=st.findIndex(s=>s.kind==='goal');
  st.forEach((s,i)=>{if(!i)return;const prev=st[i-1];const r=ST.routes[s.id];const ok=r&&r.p&&r.sig===legSig(prev,s);const pts=ok?decodePoly(r.p,5):[[prev.lat,prev.lng],[s.lat,s.lng]];const home=gi>=0&&i>gi;
    if(ok||home)L.polyline(pts,{color:'#fbf6ec',weight:home?8:9,opacity:.85,lineJoin:'round',interactive:false}).addTo(layer);
    L.polyline(pts,home?{color:'#7b6a5c',weight:4,dashArray:'2 9',lineCap:'round',interactive:false}:ok?{color:'#c65d3b',weight:5,opacity:.96,lineJoin:'round',interactive:false}:{color:'#c65d3b',weight:3,dashArray:'7 8',opacity:.75,interactive:false}).addTo(layer)});
  st.forEach((s,i)=>{const cls=`rtm k-${s.kind}${sel===s.id?' sel':''}${today===s.id?' today':''}`;
    const icon=L.divIcon({className:'',iconSize:[30,30],iconAnchor:[15,15],html:`<div class="${cls}"><b>${i===0?'★':i}</b><span class="rtl">${esc(s.name)}</span></div>`});
    L.marker([s.lat,s.lng],{icon,zIndexOffset:sel===s.id?1000:0,keyboard:false}).on('click',()=>{const it=$(`#slist .sitem[data-id="${s.id}"]`);if(it)it.click()}).addTo(layer)});
  if(!fitted||forceFit){if($('#lmap').clientWidth){fitMap()}}
  else if(sel&&sel!==lastSel){const s=st.find(x=>x.id===sel);if(s&&!LM.getBounds().pad(-.1).contains([s.lat,s.lng]))LM.panTo([s.lat,s.lng])}
  lastSel=sel;
}

/* ---------- Vorhersage (Open-Meteo) ---------- */
let busyFc=false;
async function refreshForecast(){
  if(busyFc||!DB||!ST.ready||!navigator.onLine)return;busyFc=true;
  try{const today=pdt(dstr(new Date()));
    const items=schedule().filter(x=>x.s.kind!=='end'&&x.dep>=addD(today,-1)&&x.arr<=addD(today,14));
    if(!items.length)return;
    const fresh=Date.now()-3*3600e3;const need=items.filter(x=>!(ST.fc[x.s.id]&&ST.fc[x.s.id].ts>fresh));if(!need.length)return;
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${need.map(x=>(+x.s.lat).toFixed(3)).join(',')}&longitude=${need.map(x=>(+x.s.lng).toFixed(3)).join(',')}&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,precipitation_sum&timezone=auto&forecast_days=16`;
    const j=await getJSON(u);if(!j)return;const arr=Array.isArray(j)?j:[j];
    const now=new Date();const upd=`${String(now.getDate()).padStart(2,'0')}.${String(now.getMonth()+1).padStart(2,'0')}. ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    for(let k=0;k<need.length;k++){const it=need[k],d=arr[k]&&arr[k].daily;if(!d||!d.time)continue;
      let days=d.time.map((tm,i)=>({d:tm,tmin:d.temperature_2m_min[i],tmax:d.temperature_2m_max[i],wind:d.wind_speed_10m_max[i],gust:d.wind_gusts_10m_max[i],rain:d.precipitation_sum[i]})).filter(x=>x.d>=dstr(it.arr)).slice(0,7);
      if(!days.length)continue;
      if(it.s.kind==='surf'||it.s.kind==='wind'){
        const m=await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${(+it.s.lat).toFixed(3)}&longitude=${(+it.s.lng).toFixed(3)}&daily=wave_height_max,wave_period_max&timezone=auto&forecast_days=16`);
        if(m&&m.daily&&m.daily.time){days=days.map(x=>{const i=m.daily.time.indexOf(x.d);return i<0?x:{...x,wave:m.daily.wave_height_max[i],period:m.daily.wave_period_max[i]}})}}
      await DB.set('forecast',it.s.id,clean({updated:upd,ts:Date.now(),days}));await sleep(200)}
  }catch(e){console.warn('[rtx] forecast',e)}finally{busyFc=false}
}

/* ---------- Vorschläge ---------- */
async function geocode(q,count){const l=LANG();const j=await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=${count||6}&language=${l}&format=json`);
  return ((j&&j.results)||[]).map(r=>({name:r.name,lat:r.latitude,lng:r.longitude,cc:String(r.country_code||'').toUpperCase(),country:r.country||'',region:r.admin1||'',pop:r.population||0}))}
async function reverse(lat,lng){const j=await getJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10&accept-language=${LANG()}`);
  if(!j||!j.address)return null;const a=j.address;return {name:a.city||a.town||a.village||a.municipality||a.county||j.name||'',lat:+lat,lng:+lng,cc:String(a.country_code||'').toUpperCase(),country:a.country||'',region:a.state||'',pop:0}}
const MONTH_FALLBACK=2;
async function climateFor(p){
  const start=(ST.settings&&ST.settings.start)||'2027-02-01';const mon=(pdt(start).getMonth()+1)||MONTH_FALLBACK;const y=new Date().getFullYear();
  const j=await getJSON(`https://archive-api.open-meteo.com/v1/archive?latitude=${p.lat.toFixed(3)}&longitude=${p.lng.toFixed(3)}&start_date=${y-5}-01-01&end_date=${y-1}-12-31&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,null,30000);
  const out={};
  if(j&&j.daily&&j.daily.time){const hi=[],lo=[];j.daily.time.forEach((d,i)=>{if(+d.slice(5,7)===mon){const a=j.daily.temperature_2m_max[i],b=j.daily.temperature_2m_min[i];if(a!=null)hi.push(a);if(b!=null)lo.push(b)}});
    const av=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null;out.hi=av(hi);out.lo=av(lo)}
  const m=await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${p.lat.toFixed(3)}&longitude=${p.lng.toFixed(3)}&hourly=sea_surface_temperature&start_date=${y-1}-${String(mon).padStart(2,'0')}-01&end_date=${y-1}-${String(mon).padStart(2,'0')}-28&timezone=auto`,null,20000);
  if(m&&m.hourly&&m.hourly.sea_surface_temperature){const v=m.hourly.sea_surface_temperature.filter(x=>x!=null);if(v.length)out.sea=Math.round(v.reduce((x,y)=>x+y,0)/v.length)}
  return out}
const OVP=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
async function overpass(q){for(const u of (window.RT_OVP||OVP)){const j=await getJSON(u,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}},28000);if(j&&j.elements)return j.elements}return []}
const elPos=e=>e.lat!=null?{lat:e.lat,lng:e.lon}:e.center?{lat:e.center.lat,lng:e.center.lon}:null;
async function placesFor(p){
  const q=`[out:json][timeout:20];(nwr[tourism~"^(attraction|museum|viewpoint)$"][name](around:6000,${p.lat},${p.lng});nwr[historic~"^(castle|monument|ruins|archaeological_site|fort|memorial|city_gate|tower)$"][name](around:6000,${p.lat},${p.lng});nwr[natural~"^(beach|peak|cave_entrance|bay)$"][name](around:12000,${p.lat},${p.lng}););out tags center 150;`;
  const els=await overpass(q);const seen=new Set();const items=[];
  els.forEach(e=>{const g=elPos(e),tg=e.tags||{};if(!g||!tg.name||seen.has(tg.name))return;seen.add(tg.name);const km=hav(p,g);
    const type=tg.natural==='beach'||tg.natural==='bay'?'beach':tg.tourism==='viewpoint'?'view':'sight';
    const score=(tg.wikipedia||tg.wikidata?4:0)+(tg.tourism==='attraction'?1:0)+(tg.heritage?1:0)+(type==='view'?.5:0)-km*.15;
    items.push({name:tg.name,type,score,km})});
  items.sort((a,b)=>b.score-a.score);
  return {sights:items.filter(x=>x.type==='sight').slice(0,4),beaches:items.filter(x=>x.type==='beach').slice(0,3),views:items.filter(x=>x.type==='view').slice(0,2)}}
const CAMP_PRICE={ES:28,PT:28,FR:24,DE:28,PL:18,IT:32,AT:30,CH:35,NL:32,BE:30};
function parseCharge(s){const m=String(s||'').match(/(\d+(?:[.,]\d+)?)\s*(?:€|eur)/i);return m?Math.round(+m[1].replace(',','.')):0}
async function campsFor(p){
  const q=`[out:json][timeout:20];nwr[tourism~"^(camp_site|caravan_site)$"](around:25000,${p.lat},${p.lng});out tags center 60;`;
  const els=await overpass(q);const out=[];
  els.forEach(e=>{const g=elPos(e),tg=e.tags||{};if(!g||!tg.name||tg.backcountry==='yes'||tg.access==='private'||tg.access==='no')return;const km=hav(p,g);
    const shower=tg.shower?tg.shower!=='no':tg.tourism==='camp_site';const wc=tg.toilets?tg.toilets!=='no':tg.tourism==='camp_site';const power=tg.power_supply==='yes'||tg.electricity==='yes';
    const score=(shower?3:0)+(wc?1:0)+(power?2:0)+(tg.caravans==='no'?-2:0)+(tg.website||tg['contact:website']?.5:0)-km*.15;
    const url=tg.website||tg['contact:website']||'';
    out.push({score,km:Math.round(km),shower,wc,power,camp:{name:tg.name,lat:g.lat,lng:g.lng,price:parseCharge(tg.charge)||CAMP_PRICE[p.cc]||25,shower,wc,url:/^https:\/\//.test(url)?url:'',check:true,
      open:L3(tg.opening_hours||'Öffnung prüfen',tg.opening_hours||'Sprawdź otwarcie',tg.opening_hours||'Check opening'),note:L3(X.de.osm,X.pl.osm,X.en.osm)}})});
  out.sort((a,b)=>b.score-a.score);return out.slice(0,6)}
async function noteFor(p){const res={};await Promise.all(['de','pl','en'].map(async l=>{
  const j=await getJSON(`https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(p.name.replace(/ /g,'_'))}?redirect=true`);
  if(j&&j.type==='standard'&&j.extract&&j.extract.length>40){const s=j.extract.match(/[^.!?]+[.!?]+(\s|$)/g)||[j.extract];let o='';let n=0;for(const x of s){if(n>=2||(o+x).length>300)break;o+=x;n++}res[l]=(o||s[0]).trim()}}));
  return res.de||res.pl||res.en?{de:res.de||res.en||res.pl,pl:res.pl||res.en||res.de,en:res.en||res.de||res.pl}:null}
const SONGS={
 surf:['Jack Johnson – Better Together','The Beach Boys – Wouldn\'t It Be Nice','Dick Dale – Misirlou','Kings of Convenience – Cayman Islands','Tom Misch – It Runs Through Me'],
 ES:['Rosalía – Malamente','Manu Chao – Me Gustas Tú','Jarabe de Palo – La Flaca','Estopa – Vino Tinto','Vetusta Morla – Copenhague'],
 PT:['Madredeus – O Pastor','Amália Rodrigues – Estranha Forma de Vida','Salvador Sobral – Amar pelos Dois','Mariza – Barco Negro'],
 FR:['Phoenix – 1901','Stromae – Papaoutai','Zaz – Je veux','Daft Punk – Digital Love'],
 DE:['Kraftwerk – Autobahn','Peter Fox – Haus am See','Milky Chance – Stolen Dance','AnnenMayKantereit – Pocahontas'],
 PL:['Dawid Podsiadło – Małomiasteczkowy','Lady Pank – Mniej niż zero','Myslovitz – Długość dźwięku samotności','Mrozu – Jak nie my to kto'],
 IT:['Domenico Modugno – Volare','Jovanotti – L\'ombelico del mondo','Måneskin – Beggin\'','Eros Ramazzotti – Più bella cosa'],
 _:['Fleetwood Mac – Go Your Own Way','Tom Petty – Free Fallin\'','Bon Iver – Skinny Love','Khruangbin – Maria También','Tame Impala – The Less I Know the Better']};
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
function songFor(p,kind){const pool=(kind==='surf'||kind==='wind'?SONGS.surf:[]).concat(SONGS[p.cc]||[],SONGS._);const t0=pool[hash(p.name)%pool.length];
  return {t:t0,mood:L3('Vorschlag – passt zur Gegend','Podpowiedź – pasuje do okolicy','Suggestion – fits the area')}}
function todosFor(p,kind,pl){const out=[];
  const g={city:L3('Altstadt-Spaziergang & lokales Essen','Spacer po starym mieście i lokalne jedzenie','Old-town stroll & local food'),surf:L3('Morgens Wellen checken (Windy)','Rano sprawdzić fale (Windy)','Check the waves in the morning (Windy)'),wind:L3('Morgens Wind checken (Windy)','Rano sprawdzić wiatr (Windy)','Check the wind in the morning (Windy)'),nature:L3('Kurze Wanderung oder Strandspaziergang','Krótki spacer albo spacer po plaży','Short hike or beach walk'),family:L3('Zeit zum Ausruhen & Wäsche waschen','Czas na odpoczynek i pranie','Rest & do laundry'),transit:L3('Pause mit Aussicht einplanen','Zaplanować przerwę z widokiem','Plan a break with a view')};
  if(g[kind])out.push(g[kind]);
  (pl.sights||[]).forEach(s=>out.push(s.name));
  if(kind==='surf'||kind==='wind'||kind==='nature')(pl.beaches||[]).slice(0,2).forEach(b=>out.push(L3(X.de.beach+b.name,X.pl.beach+b.name,X.en.beach+b.name)));
  out.push(L3('Sonnenuntergang genießen','Zachód słońca','Enjoy the sunset'));
  return out.map(x=>({t:x,done:false}))}
function instaFor(p,kind,pl){const sp=((pl.views||[])[0]||(pl.sights||[])[0]||{}).name||p.name;const bc=((pl.beaches||[])[0]||{}).name||'';
  const T={city:L3(`${sp} früh morgens – bevor die Menschen kommen.`,`${sp} wcześnie rano – zanim przyjdą tłumy.`,`${sp} early in the morning – before the crowds.`),
    surf:L3(`Boards im Gegenlicht${bc?' – '+bc:''}, goldene Stunde.`,`Deski pod światło${bc?' – '+bc:''}, złota godzina.`,`Boards against the light${bc?' – '+bc:''}, golden hour.`),
    wind:L3(`Segel und Meer im Gegenlicht${bc?' – '+bc:''}.`,`Żagiel i morze pod światło${bc?' – '+bc:''}.`,`Sail and sea against the light${bc?' – '+bc:''}.`),
    nature:L3(`${sp} im goldenen Licht.`,`${sp} w złotym świetle.`,`${sp} in golden light.`),
    family:L3('Ein Foto, das nach Zuhause aussieht.','Zdjęcie, które wygląda jak dom.','A photo that feels like home.'),
    transit:L3(`${sp}: kurzer Stopp, ein Foto.`,`${sp}: krótki przystanek, jedno zdjęcie.`,`${sp}: quick stop, one photo.`)};
  return T[kind]||T.nature}
async function suggest(p,o){
  const w=o.want,out={};const jobs=[];
  if(w.climate)jobs.push(climateFor(p).then(v=>out.climate=v));
  if(w.todos||w.insta)jobs.push(placesFor(p).then(v=>out.places=v));
  if(w.camp)jobs.push(campsFor(p).then(v=>out.camps=v));
  if(w.note)jobs.push(noteFor(p).then(v=>out.note=v));
  await Promise.all(jobs.map(j=>j.catch(e=>console.warn('[rtx] sug',e))));
  const pl=out.places||{};
  if(w.todos)out.todo=todosFor(p,o.kind,pl);
  if(w.insta)out.insta=instaFor(p,o.kind,pl);
  if(w.song)out.song=songFor(p,o.kind);
  return out}

/* ---------- Land / Preise sicherstellen ---------- */
async function ensureCountry(cc){if(!cc||!ST.settings||!DB)return;const pr=ST.settings.prices||{};if(pr[cc]!=null)return;
  try{await DB.set('meta','settings',{prices:{[cc]:+pr.XX||2}},true)}catch(e){console.warn('[rtx] country',e)}}
function orderFor(lat,lng,afterId){const st=sortedStops();
  if(afterId){const i=st.findIndex(s=>s.id===afterId);const a=st[i],b=st[i+1];return b?((a.order||0)+(b.order||0))/2:(a.order||0)+10}
  let best=st.length,bc=Infinity;const q={lat,lng};for(let i=0;i<st.length-1;i++){const c=hav(st[i],q)+hav(q,st[i+1])-hav(st[i],st[i+1]);if(c<bc){bc=c;best=i+1}}
  const a=st[best-1],b=st[best];return a&&b?((a.order||0)+(b.order||0))/2:a?(a.order||0)+10:(b?(b.order||0)-10:10)}

/* ---------- Dialog „Ort hinzufügen“ ---------- */
const MODALCSS=`
.xm-scrim{position:fixed;inset:0;background:rgba(40,28,20,.5);z-index:120;display:grid;place-items:end center}
.xm{width:min(560px,100%);max-height:92vh;overflow:auto;background:var(--paper);border-radius:22px 22px 0 0;padding:20px 18px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;box-shadow:0 -10px 40px rgba(0,0,0,.25)}
@media(min-width:700px){.xm-scrim{place-items:center}.xm{border-radius:22px}}
.xm h2{font:italic 600 32px/1.05 Fraunces,Georgia,serif;margin:0}
.xr{display:flex;flex-direction:column;align-items:flex-start;gap:0;width:100%;text-align:left;border:1.5px solid var(--line);background:var(--card);border-radius:14px;padding:10px 14px;min-height:52px;cursor:pointer}
.xr b{font-size:17px}.xr small{color:var(--mute)}
.xck{display:flex;align-items:center;gap:8px;min-height:40px;font-weight:600}
.xck input{width:20px;height:20px;accent-color:var(--sage)}
.xs{border:1.5px dashed var(--terra);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
.xs .row3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.xposter img{width:100%;border-radius:8px;box-shadow:var(--shadow)}
`;
let modal=null;
function closeModal(){if(modal){modal.remove();modal=null}}
function openModal(inner){injectCSS('rtx-modal-css',MODALCSS);closeModal();modal=document.createElement('div');modal.className='xm-scrim';modal.innerHTML=`<div class="xm" role="dialog" aria-modal="true">${inner}</div>`;
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.body.appendChild(modal);return modal.firstChild}
const kindOptions=sel=>Object.keys(KINDS).map(k=>`<option value="${k}"${k===sel?' selected':''}>${esc(KINDS[k][LANG()])}</option>`).join('');
function guessKind(p){return p.pop>=100000?'city':'nature'}
function openAdd(pre){
  if(!navigator.onLine){toast(t('offline'));return}
  const m=openModal(`<h2>${esc(t('title'))}</h2><input class="inp" id="xq" placeholder="${esc(t('ph'))}" autocomplete="off" autocapitalize="words"><div id="xl" style="display:flex;flex-direction:column;gap:8px"></div><button class="btn alt" id="xc">${esc(t('cancel'))}</button>`);
  $('#xc',m).onclick=closeModal;
  let timer=0,seq=0;
  const run=async()=>{const q=$('#xq',m).value.trim();const my=++seq;if(q.length<2){$('#xl',m).innerHTML='';return}
    $('#xl',m).innerHTML=`<span class="mute">${esc(t('searching'))}</span>`;const res=await geocode(q,6);if(my!==seq)return;
    $('#xl',m).innerHTML=res.length?res.map((r,i)=>`<button class="xr" data-i="${i}"><b>${esc(r.name)}</b><small>${esc([r.region,r.country].filter(Boolean).join(', '))}</small></button>`).join(''):`<span class="mute">${esc(t('none'))}</span>`;
    $$('.xr',m).forEach(b=>b.onclick=()=>optionsStep(res[+b.dataset.i]))};
  $('#xq',m).addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,320)});
  $('#xq',m).focus();
  if(pre&&pre.lat!=null){$('#xl',m).innerHTML=`<span class="mute">${esc(t('searching'))}</span>`;reverse(pre.lat,pre.lng).then(p=>{optionsStep(p&&p.name?p:{name:t('unknown'),lat:pre.lat,lng:pre.lng,cc:'',pop:0})})}
}
function optionsStep(p){
  const st=sortedStops();const best=(()=>{let bi=st.length-1,bc=Infinity;for(let i=0;i<st.length-1;i++){const c=hav(st[i],p)+hav(p,st[i+1])-hav(st[i],st[i+1]);if(c<bc){bc=c;bi=i}}return st[bi]?st[bi].id:''})();
  const kind=guessKind(p);
  const ck=(k,l)=>`<label class="xck"><input type="checkbox" data-w="${k}" checked>${esc(t(l))}</label>`;
  const m=openModal(`<h2>${esc(p.name)}</h2><div class="mute">${esc([p.region,p.country].filter(Boolean).join(', '))}</div>
   <div class="grid2"><label class="f">${esc(t('kind'))}<select id="xk">${kindOptions(kind)}</select></label><label class="f">${esc(t('nights'))}<input id="xn" type="number" min="0" max="30" value="1"></label></div>
   <label class="f">${esc(t('after'))}<select id="xa">${st.map(s=>`<option value="${esc(s.id)}"${s.id===best?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
   <div class="lbl" style="margin:4px 0 0">${esc(t('take'))}</div><div>${ck('climate','sClimate')}${ck('todos','sTodos')}${ck('camp','sCamp')}${ck('song','sSong')}${ck('insta','sInsta')}${ck('note','sNote')}</div>
   <div id="xst" class="mute"></div><div class="acts"><button class="btn hot" id="xgo">${esc(t('add'))}</button><button class="btn alt" id="xc">${esc(t('cancel'))}</button></div>`);
  $('#xc',m).onclick=closeModal;
  $('#xgo',m).onclick=async()=>{const btn=$('#xgo',m);btn.disabled=true;$('#xst',m).textContent=t('work');
    try{const want={};$$('[data-w]',m).forEach(c=>want[c.dataset.w]=c.checked);const k=$('#xk',m).value;const nights=Math.max(0,parseInt($('#xn',m).value)||0);
      const sug=await suggest(p,{kind:k,want});const camp=(sug.camps&&sug.camps[0])?sug.camps[0].camp:null;
      const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      const doc=clean({name:p.name,country:p.cc||'XX',lat:+p.lat.toFixed(4),lng:+p.lng.toFixed(4),nights,kind:k,toll:0,order:orderFor(p.lat,p.lng,$('#xa',m).value),
        climate:sug.climate&&Object.keys(sug.climate).length?sug.climate:null,todo:sug.todo||[],camp:camp||null,insta:sug.insta||null,song:sug.song||null,note:sug.note||null});
      await ensureCountry(doc.country);await DB.set('stops',id,doc);closeModal();toast(t('added'));
      if(location.hash!=='#route')location.hash='#route';
      for(let i=0;i<30;i++){const it=$(`#slist .sitem[data-id="${id}"]`);if(it){it.click();break}await sleep(150)}
    }catch(e){console.warn('[rtx] add',e);btn.disabled=false;$('#xst',m).textContent=t('err')}}
}
function injectAddButton(){const bx=$('.madd');if(!bx||$('#xAdd'))return;const b=document.createElement('button');b.id='xAdd';b.type='button';b.className='btn alt';b.textContent=t('addPlace');b.style.background='var(--card)';b.onclick=()=>{if(!ST.ready){toast('…');return}openAdd()};bx.appendChild(b)}

/* ---------- Hilfe in der Bearbeiten-Maske ---------- */
function stopByHeadName(){const h=$('#sheet .shead h2');if(!h)return null;const n=h.textContent.trim().toLowerCase();return ST.stops.find(s=>String(s.name).trim().toLowerCase()===n)||null}
function decorateForm(f){
  if(f.dataset.xdone||!f.elements.pos)return;f.dataset.xdone='1';injectCSS('rtx-modal-css',MODALCSS);
  const orig=stopByHeadName();const posLabel=f.elements.pos.closest('label');
  const box=document.createElement('div');box.className='xs';
  box.innerHTML=`<button type="button" class="btn alt sm" id="xsug" style="align-self:flex-start;background:var(--card)">${esc(t('sugBtn'))}</button><div id="xmsg" class="mute" style="font-size:14px"></div><div id="xpick" style="display:flex;flex-direction:column;gap:8px"></div><div id="xbody" hidden></div>`;
  posLabel.after(box);
  let pending=null;
  const setv=(n,v,force)=>{const el=f.elements[n];if(!el)return;if(el.type==='checkbox'){if(force||!el.dataset.xset){el.checked=!!v}return}if(force||!String(el.value).trim()){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}};
  const tt=v=>v==null?'':typeof v==='string'?v:(v[LANG()]||v.de||'');
  async function apply(p,rawKind){
    $('#xmsg',box).textContent=t('work');$('#xpick',box).innerHTML='';
    if(!navigator.onLine){$('#xmsg',box).textContent=t('offline');return}
    const kind=f.elements.kind?f.elements.kind.value:rawKind;const changed=!!(orig&&String(orig.name).trim().toLowerCase()!==String(f.elements.name.value).trim().toLowerCase())||!orig;
    const sug=await suggest(p,{kind,want:{climate:1,todos:1,camp:1,song:1,insta:1,note:1}});
    await ensureCountry(p.cc);
    setv('pos',`${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`,true);
    const cs=f.elements.country;if(cs&&p.cc){if(![...cs.options].some(o=>o.value===p.cc)){const o=document.createElement('option');o.textContent=p.cc;cs.appendChild(o)}cs.value=p.cc}
    setv('song',sug.song?sug.song.t:'',changed);setv('insta',tt(sug.insta),changed);
    const first=sug.camps&&sug.camps[0];
    const fillCamp=c=>{setv('cname',c.name,true);setv('cprice',c.price,true);setv('cshower',c.shower,true);setv('cwc',c.wc,true);setv('curl',c.url||'',true);setv('copen',tt(c.open),true);setv('cnote',tt(c.note),true)};
    if(first&&(changed||!String(f.elements.cname.value).trim()))fillCamp(first.camp);
    const cl=sug.climate||{};const old=(orig&&orig.climate)||{};
    pending={climate:{hi:cl.hi??old.hi??'',lo:cl.lo??old.lo??'',sea:cl.sea??old.sea??''},note:sug.note,todos:(sug.todo||[]).map(x=>tt(x.t)),lat:p.lat,lng:p.lng};
    const body=$('#xbody',box);body.hidden=false;
    body.innerHTML=`<div class="lbl">${esc(t('climate'))}</div><div class="row3"><label class="f">${esc(t('day'))} °C<input id="xhi" type="number" value="${esc(pending.climate.hi)}"></label><label class="f">${esc(t('night'))} °C<input id="xlo" type="number" value="${esc(pending.climate.lo)}"></label><label class="f">${esc(t('sea'))} °C<input id="xsea" type="number" value="${esc(pending.climate.sea)}"></label></div>
      <label class="f" style="margin-top:8px">${esc(t('todosH'))}<textarea id="xtodos" style="min-height:130px">${esc(pending.todos.join('\n'))}</textarea></label>
      ${sug.note?`<label class="xck"><input id="xnote" type="checkbox" ${changed||!(orig&&orig.note)?'checked':''}>${esc(t('info'))}</label><div class="mute" style="font-size:13px">${esc(tt(sug.note))}</div>`:''}
      ${sug.camps&&sug.camps.length>1?`<div class="lbl" style="margin-top:8px">${esc(t('campPick'))}</div><div style="display:flex;flex-direction:column;gap:6px">${sug.camps.map((c,i)=>`<button type="button" class="xr" data-c="${i}"><b>${esc(c.camp.name)}</b><small>${c.shower?'✓ '+esc(t('showers')):'? '+esc(t('showers'))}${c.wc?' · ✓ '+esc(t('wcs')):''}${c.power?' · ✓ '+esc(t('pw')):''} · ${c.km} ${esc(t('km'))}</small></button>`).join('')}</div>`:''}`;
    $$('[data-c]',body).forEach(b=>b.onclick=()=>fillCamp(sug.camps[+b.dataset.c].camp));
    $('#xmsg',box).textContent=changed&&orig?t('sugChanged'):t('sugDone');
  }
  $('#xsug',box).onclick=async()=>{const q=f.elements.name.value.trim();if(q.length<2){toast(t('ph'));return}
    if(!navigator.onLine){$('#xmsg',box).textContent=t('offline');return}
    $('#xmsg',box).textContent=t('searching');const res=await geocode(q,5);
    if(!res.length){$('#xmsg',box).textContent=t('none');return}
    if(res.length===1){apply(res[0]);return}
    $('#xmsg',box).textContent=t('sugPick');
    $('#xpick',box).innerHTML=res.map((r,i)=>`<button type="button" class="xr" data-i="${i}"><b>${esc(r.name)}</b><small>${esc([r.region,r.country].filter(Boolean).join(', '))}</small></button>`).join('');
    $$('.xr',$('#xpick',box)).forEach(b=>b.onclick=()=>apply(res[+b.dataset.i]))};
  f.addEventListener('submit',()=>{if(!pending)return;const snap={...pending,name:f.elements.name.value.trim(),
      hi:($('#xhi',box)||{}).value,lo:($('#xlo',box)||{}).value,sea:($('#xsea',box)||{}).value,
      lines:(($('#xtodos',box)||{}).value||'').split('\n').map(x=>x.trim()).filter(Boolean),useNote:!!($('#xnote',box)&&$('#xnote',box).checked),origId:orig&&orig.id};
    setTimeout(()=>finishForm(snap),500)},true);
}
async function finishForm(s){
  try{let st=null;for(let i=0;i<20&&!st;i++){st=s.origId?ST.stops.find(x=>x.id===s.origId):ST.stops.find(x=>String(x.name).trim().toLowerCase()===s.name.toLowerCase()&&Math.abs(x.lat-s.lat)<.05&&Math.abs(x.lng-s.lng)<.05);if(!st)await sleep(200)}
    if(!st)return;const upd={};
    const txt=v=>v==null?'':typeof v==='string'?v:(v.de||'');
    const have=new Set((st.todo||[]).map(x=>txt(x.t).trim().toLowerCase()));
    const add=s.lines.filter(l=>!have.has(l.toLowerCase())).map(l=>({t:l,done:false}));
    if(add.length)upd.todo=[...(st.todo||[]),...add];
    const cl={};if(isNum(s.hi))cl.hi=+s.hi;if(isNum(s.lo))cl.lo=+s.lo;if(isNum(s.sea))cl.sea=+s.sea;if(Object.keys(cl).length)upd.climate=cl;
    if(s.useNote&&s.note)upd.note=s.note;
    if(Object.keys(upd).length)await DB.upd('stops',st.id,clean(upd));
  }catch(e){console.warn('[rtx] finishForm',e)}}
function watchSheet(){const sh=$('#sheet');if(!sh)return;const go=()=>{const f=$('#ef',sh);if(f)safe('decorate',()=>decorateForm(f))};new MutationObserver(go).observe(sh,{childList:true,subtree:true});go()}

/* ---------- Poster ---------- */
const VANSVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 130"><rect x="22" y="-4" width="196" height="12" rx="6" fill="#2e5a5e" transform="translate(0 4)"/><path d="M14 14H200q18 0 26 14l20 34q5 8 5 18v14q0 8-8 8H14q-10 0-10-10V24q0-10 10-10z" fill="#f3ebdd" stroke="#3a2c24" stroke-width="5"/><path d="M6 76H250v20q0 6-6 6H14q-8 0-8-8z" fill="#c65d3b"/><rect x="22" y="28" width="56" height="30" rx="6" fill="#9ccbc8" stroke="#3a2c24" stroke-width="4"/><rect x="88" y="28" width="56" height="30" rx="6" fill="#9ccbc8" stroke="#3a2c24" stroke-width="4"/><path d="M156 28h34q9 0 13 8l15 24h-62z" fill="#9ccbc8" stroke="#3a2c24" stroke-width="4"/><circle cx="56" cy="104" r="19" fill="#2c221c"/><circle cx="56" cy="104" r="7" fill="#e9dcc6"/><circle cx="204" cy="104" r="19" fill="#2c221c"/><circle cx="204" cy="104" r="7" fill="#e9dcc6"/></svg>`;
const Pm=(lng,lat)=>[lng,-Math.log(Math.tan(Math.PI/4+lat*R/2))/R];
async function geoFeatures(){const imp=async f=>{try{const m=await import(GEO+f);return m.default&&m.default.features?m.default.features:null}catch(e){return null}};
  const [a,b]=await Promise.all([imp('europeHigh.js'),imp('africaLow.js')]);return [...(a||[]),...(b||[])]}
const ringPath=(g,fn)=>{const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];const p=new Path2D();for(const poly of polys)for(const ring of poly){let f=true;for(const [lo,la] of ring){if(lo<-30||lo>45||la<25||la>72)continue;const [x,y]=fn(lo,la);f?p.moveTo(x,y):p.lineTo(x,y);f=false}if(!f)p.closePath()}return p};
async function makePoster(){
  const st=sortedStops();if(st.length<2)return null;
  await Promise.all(['italic 600 200px Fraunces','700 60px Caveat','700 40px "DM Sans"'].map(f=>document.fonts.load(f).catch(()=>{})));
  const feats=await geoFeatures();
  const W=2970,H=4200,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const lang=LANG();const sch=schedule();
  /* Papier */
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#f7e3c8');bg.addColorStop(.3,'#f3e8d3');bg.addColorStop(1,'#eadcc0');g.fillStyle=bg;g.fillRect(0,0,W,H);
  /* Sonne */
  g.save();g.beginPath();g.arc(W-400,470,240,0,7);g.clip();const sg=g.createLinearGradient(0,230,0,710);sg.addColorStop(0,'#f7c35f');sg.addColorStop(1,'#d9603f');g.fillStyle=sg;g.fillRect(W-700,200,600,600);g.fillStyle='#f6d9b9';[[560,9],[596,13],[636,18],[682,24],[732,30]].forEach(([y,h])=>g.fillRect(W-700,y,600,h));g.restore();
  /* Titel */
  const nameA=st[0].name,goal=st.find(s=>s.kind==='goal')||st[st.length-1];const title=`${nameA} → ${goal.name}`;
  g.fillStyle='#3a2c24';let fs=250;g.font=`italic 600 ${fs}px Fraunces, Georgia, serif`;while(g.measureText(title).width>W-420&&fs>110){fs-=8;g.font=`italic 600 ${fs}px Fraunces, Georgia, serif`}
  g.fillText(title,200,420);
  const start=pdt((ST.settings&&ST.settings.start)||'2027-02-01');const gArr=(sch.find(x=>x.s.id===goal.id)||{arr:start}).arr;
  const mo=({de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],pl:['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'],en:['January','February','March','April','May','June','July','August','September','October','November','December']})[lang];
  const names=((ST.settings&&ST.settings.names)||[]).filter(Boolean).join(' & ');
  g.fillStyle='#c65d3b';g.font='700 118px Caveat, cursive';g.fillText(`${names?names+' · ':''}${start.getDate()}.–${gArr.getDate()}. ${mo[gArr.getMonth()]} ${gArr.getFullYear()}`,204,590);
  /* Kartenfläche */
  const box={x:150,y:720,w:W-300,h:H-720-760};
  g.save();g.beginPath();g.roundRect?g.roundRect(box.x,box.y,box.w,box.h,50):g.rect(box.x,box.y,box.w,box.h);g.clip();
  g.fillStyle='#b7d3cd';g.fillRect(box.x,box.y,box.w,box.h);
  const pts=st.map(s=>Pm(s.lng,s.lat));const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const sc=Math.min(box.w/((x1-x0)*1.22),box.h/((y1-y0)*1.16));const ox=box.x+(box.w-(x1-x0)*sc)/2-x0*sc,oy=box.y+(box.h-(y1-y0)*sc)/2-y0*sc;
  const PX=(lo,la)=>{const p=Pm(lo,la);return [p[0]*sc+ox,p[1]*sc+oy]};
  /* Gitter */
  g.strokeStyle='rgba(46,90,94,.16)';g.lineWidth=2;for(let lo=-20;lo<=30;lo+=5){const a=PX(lo,30),b=PX(lo,62);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}for(let la=30;la<=62;la+=5){const a=PX(-20,la),b=PX(30,la);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  /* Land */
  const usedCC=new Set(st.map(s=>s.country));
  feats.forEach(f=>{const p=ringPath(f.geometry,PX);const on=usedCC.has((f.properties&&f.properties.id)||f.id);g.fillStyle=on?'#ecd3a8':'#f2e3c9';g.fill(p);g.strokeStyle='#bfa57a';g.lineWidth=4;g.lineJoin='round';g.stroke(p)});
  /* Ländernamen */
  let dn=null;try{dn=new Intl.DisplayNames([lang],{type:'region'})}catch(e){}
  feats.forEach(f=>{const id=(f.properties&&f.properties.id)||f.id;if(!usedCC.has(id)||!dn)return;const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;let best=null,ba=0;polys.forEach(poly=>{const r=poly[0];let a=1e9,b=-1e9,c=1e9,d=-1e9;r.forEach(([lo,la])=>{a=Math.min(a,lo);b=Math.max(b,lo);c=Math.min(c,la);d=Math.max(d,la)});const ar=(b-a)*(d-c);if(ar>ba){ba=ar;best=[(a+b)/2,(c+d)/2]}});if(!best)return;
    const [cx,cy]=PX(best[0],best[1]);if(cx<box.x+100||cx>box.x+box.w-100||cy<box.y+60||cy>box.y+box.h-60)return;
    const nm=String(dn.of(id)||'').toUpperCase();g.font='700 64px "DM Sans", sans-serif';g.fillStyle='rgba(120,90,50,.38)';const sp=26;const w=[...nm].reduce((a,ch)=>a+g.measureText(ch).width+sp,-sp);let x=cx-w/2;if(x<box.x+50||x+w>box.x+box.w-50)return;[...nm].forEach(ch=>{g.fillText(ch,x,cy);x+=g.measureText(ch).width+sp})});
  /* Route */
  g.lineCap='round';g.lineJoin='round';const gi=st.findIndex(s=>s.kind==='goal');
  const legs=[];st.forEach((s,i)=>{if(!i)return;const prev=st[i-1],r=ST.routes[s.id];const ok=r&&r.p&&r.sig===legSig(prev,s);legs.push({pts:ok?decodePoly(r.p,5):[[prev.lat,prev.lng],[s.lat,s.lng]],home:gi>=0&&i>gi,ok})});
  const stroke=(l,col,w,dash)=>{g.setLineDash(dash||[]);g.strokeStyle=col;g.lineWidth=w;g.beginPath();l.pts.forEach(([la,lo],k)=>{const [x,y]=PX(lo,la);k?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()};
  legs.forEach(l=>stroke(l,'#fbf6ec',l.home?22:24));
  legs.forEach(l=>l.home?stroke(l,'#7b6a5c',11,[3,26]):stroke(l,'#c65d3b',l.ok?13:10,l.ok?null:[26,22]));g.setLineDash([]);
  /* Stopps + Labels */
  const stopPx=st.map(s=>PX(s.lng,s.lat));
  const colK={city:'#c65d3b',surf:'#4f8f92',wind:'#e7ad48',nature:'#86a078',transit:'#9b8f84',family:'#c27a8c',start:'#2e5a5e',goal:'#2e5a5e',end:'#2e5a5e'};
  const fmtD=(arr,dep,n)=>{const e=n>0?addD(dep,-1):arr;return n>0&&+e!==+arr?`${arr.getDate()}.–${e.getDate()}.${e.getMonth()+1}.`:`${arr.getDate()}.${arr.getMonth()+1}.`};
  const boxes=stopPx.map(([x,y])=>({x:x-40,y:y-40,w:80,h:80}));
  const ov=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  const lab=[];
  st.forEach((s,i)=>{const [x,y]=stopPx[i];g.font='italic 600 62px Fraunces, Georgia, serif';const w1=g.measureText(s.name).width;const dt=fmtD(sch[i].arr,sch[i].dep,+s.nights||0);g.font='700 44px Caveat, cursive';const w2=g.measureText(dt).width;const w=Math.max(w1,w2)+24,h=118;
    let bestB=null,bo=Infinity,bestR=0;
    outer:for(const r of [52,130,240,360])for(const a of [0,4,6,2,7,5,1,3]){const th=a*Math.PI/4,c=Math.cos(th),sn=Math.sin(th);
      const b={x:x+(c>.3?r:c<-.3?-w-r:-w/2),y:y+(sn>.3?r:sn<-.3?-h-r:-h/2),w,h};let o=0;boxes.forEach((q,k)=>{if(k!==i)o+=ov(b,q)});
      if(b.x<box.x+20||b.x+b.w>box.x+box.w-20||b.y<box.y+20||b.y+b.h>box.y+box.h-20)o+=1e7;
      if(o<bo){bo=o;bestB=b;bestR=r;if(o===0)break outer}}
    boxes.push(bestB);lab.push({b:bestB,r:bestR,dt,s,i})});
  g.lineCap='round';
  lab.forEach(({b,r,i})=>{if(r<100)return;const [x,y]=stopPx[i];const tx=Math.max(b.x,Math.min(x,b.x+b.w)),ty=Math.max(b.y,Math.min(y,b.y+b.h));g.strokeStyle='#7b6a5c';g.lineWidth=4;g.setLineDash([2,10]);g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();g.setLineDash([])});
  stopPx.forEach(([x,y],i)=>{g.beginPath();g.arc(x,y,34,0,7);g.fillStyle='#fbf6ec';g.fill();g.lineWidth=11;g.strokeStyle=colK[st[i].kind]||'#c65d3b';g.stroke();g.fillStyle='#3a2c24';g.font='800 40px "DM Sans", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i===0?'★':String(i),x,y+2)});
  g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
  lab.forEach(({b,dt,s})=>{g.font='italic 600 62px Fraunces, Georgia, serif';g.strokeStyle='rgba(251,246,236,.92)';g.lineWidth=14;g.strokeText(s.name,b.x+10,b.y+60);g.fillStyle='#3a2c24';g.fillText(s.name,b.x+10,b.y+60);
    g.font='700 44px Caveat, cursive';g.strokeText(dt,b.x+10,b.y+106);g.fillStyle='#c65d3b';g.fillText(dt,b.x+10,b.y+106)});
  /* Kompass */
  const kx=box.x+box.w-190,ky=box.y+box.h-190;g.save();g.translate(kx,ky);g.strokeStyle='#5a4636';g.fillStyle='#5a4636';g.lineWidth=5;g.beginPath();g.arc(0,0,92,0,7);g.stroke();g.beginPath();g.arc(0,0,72,0,7);g.lineWidth=2;g.stroke();
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],k)=>{g.beginPath();g.moveTo(dx*130,dy*130);g.lineTo(-dy*22,dx*22);g.lineTo(dy*22,-dx*22);g.closePath();g.fillStyle=k===0?'#c65d3b':'#5a4636';g.fill()});g.fillStyle='#3a2c24';g.font='800 40px "DM Sans", sans-serif';g.textAlign='center';g.fillText('N',0,-148);g.restore();g.textAlign='left';
  g.restore();
  /* Rahmen */
  g.strokeStyle='#3a2c24';g.lineWidth=8;g.beginPath();g.roundRect?g.roundRect(box.x,box.y,box.w,box.h,50):g.rect(box.x,box.y,box.w,box.h);g.stroke();
  g.strokeStyle='#3a2c24';g.lineWidth=5;g.strokeRect(70,70,W-140,H-140);g.strokeStyle='#c65d3b';g.lineWidth=3;g.strokeRect(92,92,W-184,H-184);
  /* Fuß */
  const up=st.filter((s,i)=>gi<0||i<=gi);let km=0;st.forEach((s,i)=>{if(i&&(gi<0||i<=gi))km+=isNum(s.legKm)?+s.legKm:Math.round(hav(st[i-1],s)*1.3)});
  const nights=up.reduce((a,s)=>a+(+s.nights||0),0)-(gi>=0?+st[gi].nights||0:0);const countries=new Set(up.map(s=>s.country)).size;
  const stats=[[Math.round(km).toLocaleString(lang==='en'?'en-GB':lang),t('posterKm')],[nights,t('posterNights')],[Math.max(0,up.length-1),t('posterStops')],[countries,t('posterCountries')]];
  const fy=box.y+box.h+120;stats.forEach(([v,l],k)=>{const x=200+k*(W-400)/4;g.fillStyle='#3a2c24';g.font='italic 600 150px Fraunces, Georgia, serif';g.fillText(String(v),x,fy+80);g.fillStyle='#7b6a5c';g.font='700 48px "DM Sans", sans-serif';g.fillText(l,x+4,fy+150)});
  g.strokeStyle='#e0cfae';g.lineWidth=4;g.beginPath();g.moveTo(200,fy+210);g.lineTo(W-200,fy+210);g.stroke();
  g.fillStyle='#c65d3b';g.font='700 92px Caveat, cursive';g.fillText(({de:'Salz in den Haaren, Sand im Van.',pl:'Sól we włosach, piasek w vanie.',en:'Salt in our hair, sand in the van.'})[lang],200,fy+360);
  try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(VANSVG);await im.decode();g.drawImage(im,W-200-600,fy+215,600,289)}catch(e){}
  /* Korn */
  const gr=document.createElement('canvas');gr.width=gr.height=300;const gg=gr.getContext('2d');const id=gg.createImageData(300,300);for(let i=0;i<id.data.length;i+=4){const v=120+Math.random()*100;id.data[i]=v;id.data[i+1]=v*.9;id.data[i+2]=v*.75;id.data[i+3]=Math.random()<.5?14:0}gg.putImageData(id,0,0);
  g.fillStyle=g.createPattern(gr,'repeat');g.fillRect(0,0,W,H);
  return await new Promise(res=>cv.toBlob(res,'image/png'));
}
async function openPoster(){
  const m=openModal(`<h2>${esc(t('posterTitle'))}</h2><div id="xpv" class="mute">${esc(t('making'))}</div><div class="acts"><button class="btn alt" id="xc">${esc(t('close'))}</button></div>`);$('#xc',m).onclick=closeModal;
  let blob=null;try{blob=await makePoster()}catch(e){console.warn('[rtx] poster',e)}
  if(!modal)return;if(!blob){$('#xpv',m).textContent=t('err');return}
  const url=URL.createObjectURL(blob);const file=new File([blob],'roadtrip-poster.png',{type:'image/png'});
  $('#xpv',m).className='xposter';$('#xpv',m).innerHTML=`<img src="${url}" alt="">`;
  const acts=$('.acts',m);const sv=document.createElement('button');sv.className='btn hot';sv.textContent=t('save');sv.onclick=()=>{const a=document.createElement('a');a.href=url;a.download='roadtrip-poster.png';document.body.appendChild(a);a.click();a.remove()};acts.prepend(sv);
  if(navigator.canShare&&navigator.canShare({files:[file]})){const sh=document.createElement('button');sh.className='btn';sh.textContent=t('share');sh.onclick=()=>navigator.share({files:[file]}).catch(()=>{});acts.prepend(sh)}
}
function injectPosterButton(){const ctl=$('.mapbox .mctl');if(!ctl||$('#xposter'))return;const b=document.createElement('button');b.id='xposter';b.type='button';b.title=t('posterTip');b.setAttribute('aria-label',t('posterTip'));
  b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M7 15l3-4 3 3 2-2 3 3M9 7.5h.01"/></svg>';
  b.onclick=()=>{if(!ST.ready)return;openPoster()};ctl.appendChild(b)}
window.__rtx_api={makePoster,suggest,geocode,openAdd,openPoster,reconcileRoutes,refreshForecast,ST};

/* ---------- Start ---------- */
(async()=>{
  try{DB=await initDB()}catch(e){console.warn('[rtx] db',e);return}
  if(!DB)return;
  let got=0;const need=3;const done=()=>{if(++got===need){ST.ready=true;safe('routes',reconcileRoutes);safe('forecast',refreshForecast)}};
  let f1=0,f2=0,f3=0;
  DB.sub('stops',list=>{ST.stops=list;if(!f1){f1=1;done()}if(ST.ready){clearTimeout(reconcileRoutes.t);reconcileRoutes.t=setTimeout(()=>safe('routes',reconcileRoutes),1500)}drawLeaflet(false)});
  DB.subDoc('meta','settings',d=>{ST.settings=d;if(!f2){f2=1;done()}});
  DB.sub('routes',list=>{ST.routes={};list.forEach(r=>ST.routes[r.id]=r);if(!f3){f3=1;done()}drawLeaflet(false)});
  DB.sub('forecast',list=>{ST.fc={};list.forEach(r=>ST.fc[r.id]=r)});
  const boot=()=>{safe('addbtn',injectAddButton);safe('full',injectFullButton);safe('poster',injectPosterButton);safe('sheet',watchSheet);safe('map',initMap)};
  boot();
  new MutationObserver(()=>{if(!$('#xAdd')&&$('.madd'))safe('addbtn',injectAddButton);if(!$('#xposter')&&$('.mapbox .mctl'))safe('poster',injectPosterButton);if(!$('#xfull')&&$('.mapbox .mctl'))safe('full',injectFullButton)}).observe(document.body,{childList:true,subtree:true});
  setInterval(()=>safe('forecast',refreshForecast),30*60e3);
})();
})();
