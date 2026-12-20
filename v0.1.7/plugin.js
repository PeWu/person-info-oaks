"use strict";(()=>{var C=class extends Error{code;retryable;constructor(i){super(i.message),this.name="OaksProtocolError",this.code=i.code,this.retryable=!!i.retryable}},M=new Map;function z(e){return M.get(e)}function D(e,i){let s=null,n=!1,c=0,r=null,a=new Map,o=new Set,l=null,p=(u,t)=>{!s||n||(t&&t.length>0?s.postMessage(u,t):s.postMessage(u))},m=u=>p(u),g=(u,t,d)=>{if(n||!s)return Promise.reject(new C({code:"CANCELLED",message:"Plugin session is not active"}));if(d?.aborted)return Promise.reject(new C({code:"CANCELLED",message:"Request aborted"}));let b=`p_${++c}`;return new Promise((h,y)=>{let v;if(d){let S=()=>{a.get(b)&&(a.delete(b),m({kind:"notification",method:"cancelRequest",params:{requestId:b}}),y(new C({code:"CANCELLED",message:"Request cancelled"})))};d.addEventListener("abort",S,{once:!0}),v=()=>d.removeEventListener("abort",S)}a.set(b,{resolve:h,reject:y,cleanupAbort:v}),p({kind:"request",requestId:b,method:u,params:t})})},f=u=>({get init(){return r??u},getPeople:(t,d)=>g("getPeople",t,d?.signal),getAncestors:(t,d)=>g("getAncestors",t,d?.signal),getDescendants:(t,d)=>g("getDescendants",t,d?.signal),getAll:t=>g("getAll",{},t?.signal),getMedia:(t,d)=>g("getMedia",t,d?.signal),async getMediaObjectUrl(t,d){let b=await g("getMedia",{mediaId:t,maxWidth:d?.maxWidth,maxHeight:d?.maxHeight},d?.signal),h=new Blob([b.data],{type:b.mimeType||"application/octet-stream"}),y=URL.createObjectURL(h);return o.add(y),M.set(y,h),y},revokeMediaObjectUrl(t){if(o.delete(t)){M.delete(t);try{URL.revokeObjectURL(t)}catch{}}},openPersonLink:(t,d)=>g("openPersonLink",{personId:t,url:d}),selectPerson:t=>m({kind:"notification",method:"selectPerson",params:{personId:t}}),setRootPerson:t=>m({kind:"notification",method:"requestRootPerson",params:{personId:t}}),setPluginState:t=>m({kind:"notification",method:"updatePluginState",params:{pluginState:t}}),setSettingsSchema:t=>m({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:t}}),reportFatalError:(t,d)=>m({kind:"notification",method:"fatalError",params:{message:t,stack:d}})}),w=null,E=async u=>{if(n)return;let t=u.data;if(!(!t||typeof t!="object")){if(t.kind==="response"){let d=a.get(t.requestId);if(!d)return;a.delete(t.requestId),d.cleanupAbort?.();let b=t.payload;b.ok?d.resolve(b.result):d.reject(new C(b.error));return}if(t.kind==="request"&&t.method==="export"){if(!w||!e.onExport){p({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${t.params.format}" is not implemented`}}});return}try{let d=await e.onExport(t.params.format,t.params.options,w),b=d.data instanceof ArrayBuffer?[d.data]:[];p({kind:"response",requestId:t.requestId,payload:{ok:!0,result:d}},b)}catch(d){let b=d instanceof Error?d.message:String(d);p({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:b}}})}return}if(t.kind==="notification")try{switch(t.method){case"init":{r=t.params,w=f(t.params);let d=await e.onInit(t.params,w);m({kind:"notification",method:"ready",params:d});break}case"setRootPerson":{r&&(r={...r,rootPersonId:t.params.personId}),w&&e.onRootPersonChange&&await e.onRootPersonChange(t.params.personId,w);break}case"setSelectedPerson":{r&&(r={...r,selectedPersonId:t.params.personId}),w&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(t.params.personId,w);break}case"setSettings":{r&&(r={...r,settings:t.params.settings}),w&&e.onSettingsChange&&await e.onSettingsChange(t.params.settings,w);break}case"setLocale":{r&&(r={...r,locale:t.params.locale}),w&&e.onLocaleChange&&await e.onLocaleChange(t.params.locale,w);break}case"setTheme":{r&&(r={...r,theme:t.params.theme}),w&&e.onThemeChange&&await e.onThemeChange(t.params.theme,w);break}case"cancelRequest":break}}catch(d){let b=d instanceof Error?d.message:String(d),h=d instanceof Error?d.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:b,stack:h}})}}},k=u=>{s||n||(s=u,s.onmessage=t=>{E(t)},s.start(),m({kind:"notification",method:"booted"}))};if(i?.port)k(i.port);else if(typeof window<"u")if(window.__OAKS_PORT__)k(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(k),l=u=>{if(u.source!==window.parent)return;let t=u.data;!t||t.type!=="oaks:bootstrap"||t.protocolVersion!=="1"||!u.ports?.[0]||(l&&(window.removeEventListener("message",l),l=null),k(u.ports[0]))},window.addEventListener("message",l);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){n=!0,l&&typeof window<"u"&&(window.removeEventListener("message",l),l=null);for(let[,u]of a)u.cleanupAbort?.(),u.reject(new C({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let u of o){M.delete(u);try{URL.revokeObjectURL(u)}catch{}}if(o.clear(),s){try{s.close()}catch{}s=null}e.onDestroy?.()}}}}var ae={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function x(e){return e.replace(/[&<>"']/g,i=>ae[i]??i)}function N(e,i){if(i){let n=document.getElementById(i);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let s=document.createElement("style");return i&&(s.id=i),s.textContent=e,(document.head??document.documentElement).appendChild(s),s}var F={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function se(e){let i=e.toLowerCase().split(/[-_]/)[0]??"en";return F[i]??F.en}function U(e,i,s){let{year:n,month:c,day:r}=e;if(n===void 0&&c===void 0&&r===void 0)return"";if(n!==void 0&&c===void 0&&r===void 0)return String(n);let a=r!==void 0&&Number.isInteger(r)&&r>=1&&r<=31?r:void 0;if(c!==void 0&&Number.isInteger(c)&&c>=1&&c<=12){if(s==="numeric"){let o=String(c).padStart(2,"0"),l=a!==void 0?String(a).padStart(2,"0"):"";return n!==void 0&&l?`${n}-${o}-${l}`:n!==void 0?`${n}-${o}`:l?`${o}-${l}`:o}try{let o=new Date(0);o.setUTCFullYear(n??2e3,c-1,a??1);let l={timeZone:"UTC",month:s,...n!==void 0?{year:"numeric"}:{},...a!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(i,l).format(o)}catch{let o=String(c).padStart(2,"0"),l=a!==void 0?`-${String(a).padStart(2,"0")}`:"";return n!==void 0?`${n}-${o}${l}`:`${o}${l}`}}return n!==void 0?String(n):""}function le(e,i,s,n){if(!i||i==="exact")return s?`${e}\u2013${s}`:e;switch(i){case"about":return`${n.about}${e}`;case"before":return`${n.before}${e}`;case"after":return`${n.after}${e}`;case"calculated":return`${n.calculated}${e}`;case"estimated":return`${n.estimated}${e}`;case"between":return s?`${n.betweenPrefix}${e}${n.betweenJoin}${s}`:`${n.betweenPrefix}${e}`;case"from_to":return s?`${n.fromPrefix}${e}${n.fromJoin}${s}`:e}}function O(e,i={}){if(!e)return"";let s=i.locale??"en",n=i.monthStyle??"short",c=i.includeQualifier??!0,r=U(e,s,n);if(!r)return e.raw?.trim()??"";let a=e.end?U(e.end,s,n):"";return c?le(r,e.qualifier,a,se(s)):a?`${r}\u2013${a}`:r}function j(e,i={}){let s=new Map,n=new Map,c=0,r=(a,o)=>{let l=o?.maxWidth??i.maxWidth??"",p=o?.maxHeight??i.maxHeight??"";return`${a}@${l}x${p}`};return{peek(a,o){return s.get(r(a,o))},async get(a,o){let l=r(a,o);if(s.has(l))return s.get(l)??null;let p=n.get(l);if(p)return p;let m=c,g=e.getMediaObjectUrl(a,{maxWidth:o?.maxWidth??i.maxWidth,maxHeight:o?.maxHeight??i.maxHeight,signal:o?.signal}).then(f=>m!==c?(e.revokeMediaObjectUrl(f),null):(s.set(l,f),f)).catch(f=>(m===c&&!P(f)&&s.set(l,null),null)).finally(()=>{n.get(l)===g&&n.delete(l)});return n.set(l,g),g},clear(){c+=1;for(let a of s.values())a&&e.revokeMediaObjectUrl(a);s.clear(),n.clear()}}}function P(e){return!!(e instanceof C&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function q(){let e=0,i=null,s=()=>{e+=1,i?.abort(),i=null},n=()=>{i?.abort();let c=++e,r=new AbortController;return i=r,{seq:c,signal:r.signal,isCurrent:()=>c===e&&!r.signal.aborted}};return{begin:n,cancel:s,async run(c){let r=n();try{let a=await c(r);return r.isCurrent()?a:void 0}catch(a){if(!r.isCurrent()||P(a))return;throw a}}}}function _(e){return new Promise((i,s)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?i(n.result):s(new Error("Failed to encode blob as data URL"))},n.onerror=()=>s(n.error??new Error("FileReader error")),n.readAsDataURL(e)})}function ce(e){return new Promise((i,s)=>{let n=new Image;n.onload=()=>{let c=n.naturalWidth||n.width,r=n.naturalHeight||n.height;if(c<=0||r<=0){s(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=c,a.height=r;let o=a.getContext("2d");if(!o){s(new Error("Could not obtain 2D canvas context"));return}o.drawImage(n,0,0);try{i(a.toDataURL("image/png"))}catch(l){s(l instanceof Error?l:new Error(String(l)))}},n.onerror=()=>s(new Error("Failed to load blob image")),n.src=e})}async function V(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let i=z(e);if(i)return _(i);if(typeof Image<"u"&&typeof document<"u")return ce(e);let s=await fetch(e);if(!s.ok)throw new Error(`Failed to read blob URL (${s.status})`);return _(await s.blob())}var de=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-muted: #64748b;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-info-bg: #eff6ff;
  --oaks-info-border: #bfdbfe;
  --oaks-info-text: #1e40af;
  --oaks-radius: 8px;
}
[data-theme="dark"] {
  color-scheme: dark;
  --oaks-bg: #0f172a;
  --oaks-canvas: #0f172a;
  --oaks-surface: rgba(30, 41, 59, 0.94);
  --oaks-surface-hover: #334155;
  --oaks-text: #f1f5f9;
  --oaks-text-muted: #94a3b8;
  --oaks-border: #334155;
  --oaks-border-strong: #475569;
  --oaks-accent: #60a5fa;
  --oaks-accent-soft: rgba(96, 165, 250, 0.2);
  --oaks-accent-text: #93c5fd;
  --oaks-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
  --oaks-warn-bg: #292014;
  --oaks-warn-border: #d97706;
  --oaks-warn-text: #fcd34d;
  --oaks-info-bg: #172554;
  --oaks-info-border: #1d4ed8;
  --oaks-info-text: #bfdbfe;
}
.oaks-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
}
.oaks-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--oaks-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-toolbar-btn:hover {
  background: var(--oaks-surface-hover);
}
.oaks-toolbar-btn:focus-visible,
.oaks-pill-btn:focus-visible,
.oaks-notice-close:focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
.oaks-selection-pill {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(360px, calc(100% - 160px));
  padding: 6px 10px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
  color: var(--oaks-text);
  font-size: 12.5px;
}
.oaks-selection-pill[hidden],
.oaks-notice[hidden],
.oaks-empty[hidden] {
  display: none !important;
}
.oaks-pill-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.oaks-pill-meta {
  flex: 0 0 auto;
  font-size: 11px;
  color: var(--oaks-text-muted);
}
.oaks-pill-btn {
  flex: 0 0 auto;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--oaks-accent);
  background: var(--oaks-accent-soft);
  color: var(--oaks-accent-text);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-pill-btn:hover {
  background: var(--oaks-accent);
  color: #ffffff;
}
[data-theme="dark"] .oaks-pill-btn:hover {
  color: #0f172a;
}
@media (max-width: 420px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    overflow: hidden;
  }
}
.oaks-notice {
  position: absolute;
  top: 12px;
  left: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(520px, calc(100% - 28px));
  padding: 6px 10px 6px 12px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-info-bg);
  border: 1px solid var(--oaks-info-border);
  color: var(--oaks-info-text);
  font-size: 12px;
  line-height: 1.35;
  box-shadow: var(--oaks-shadow);
}
.oaks-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.oaks-notice-close:hover {
  background: rgba(128, 128, 128, 0.18);
}
.oaks-empty {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--oaks-text-muted);
  pointer-events: none;
}
`;function W(e){let i=e==="dark"?"dark":"light";N(de,"oaks-theme-tokens"),document.documentElement.dataset.theme=i,document.documentElement.style.colorScheme=i}function H(e,i){return{...e,...i??{}}}var X={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",notFound:"Person not found.",loadError:"Could not load person profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",settingShowCoordinates:"Show place coordinates",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",notFound:"Nie znaleziono osoby.",loadError:"Nie uda\u0142o si\u0119 za\u0142adowa\u0107 profilu osoby.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",settingShowCoordinates:"Poka\u017C wsp\xF3\u0142rz\u0119dne miejsc",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function A(e){return e.toLowerCase().startsWith("pl")}function I(e){return A(e)?X.pl:X.en}var $={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function R(e){let i=I(e);return{sections:[{id:"display",title:i.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:i.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:i.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:i.settingShowSources,default:!0},{key:"showCoordinates",type:"boolean",label:i.settingShowCoordinates,default:!0}]}]}}function G(e,i){return O(e,{locale:i})}function K(e){let i=new Map(e.people.map(f=>[f.id,f])),s=new Map(e.families.map(f=>[f.id,f])),n=new Map((e.events??[]).map(f=>[f.id,f])),c=new Map((e.places??[]).map(f=>[f.id,f])),r=new Map((e.notes??[]).map(f=>[f.id,f])),a=new Map((e.sources??[]).map(f=>[f.id,f])),o=new Map((e.citations??[]).map(f=>[f.id,f]));return{peopleById:i,familiesById:s,sourcesById:a,resolveEvent:f=>typeof f=="string"?n.get(f):f,resolvePlace:f=>f.place??(f.placeId?c.get(f.placeId):void 0),resolveNote:f=>typeof f=="string"?r.get(f):f,resolveCitation:f=>typeof f=="string"?o.get(f):f}}function J(e,i){let{peopleById:s,familiesById:n}=i,c=[],r=[],a=[],o=[],l=(p,m)=>{if(!m||m===e.id)return;let g=s.get(m);g&&!p.some(f=>f.id===g.id)&&p.push(g)};for(let p of e.parentFamilyIds){let m=n.get(p);if(m){l(c,m.partner1Id),l(c,m.partner2Id);for(let g of m.childIds)l(r,g)}}for(let p of e.spouseFamilyIds){let m=n.get(p);if(m){l(a,m.partner1Id),l(a,m.partner2Id);for(let g of m.childIds)l(o,g)}}return{parents:c,spouses:a,children:o,siblings:r}}function Z(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function Y(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function Q(e,i){let{familiesById:s,peopleById:n,resolveEvent:c}=i,r=[];for(let a of e.events){let o=c(a);o&&r.push({event:o})}for(let a of e.spouseFamilyIds){let o=s.get(a);if(!o)continue;let l=o.partner1Id===e.id?o.partner2Id:o.partner1Id,p=l?n.get(l):void 0;for(let m of o.events){let g=c(m);g&&r.push({event:g,familyPartner:p})}}return r.sort((a,o)=>{let l=a.event.date?.year??Z(a.event.type),p=o.event.date?.year??Z(o.event.type);if(l!==p)return l-p;let m=a.event.date?.month??0,g=o.event.date?.month??0;if(m!==g)return m-g;let f=a.event.date?.day??0,w=o.event.date?.day??0;return f!==w?f-w:Y(a.event.type)-Y(o.event.type)}),r}function ee(e,i,s){let n=[],c=new Set,r=a=>{for(let o of a??[]){let l=s.resolveCitation(o);l&&!c.has(l.id)&&(c.add(l.id),n.push(l))}};r(e.citations);for(let{event:a}of i)r(a.citations);return n}var B=`:root {
  color-scheme: light;
  --pi-bg: var(--oaks-bg, #ffffff);
  --pi-subtle: var(--oaks-canvas, #f8fafc);
  --pi-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pi-text: var(--oaks-text, #0f172a);
  --pi-text-secondary: color-mix(in srgb, var(--oaks-text, #0f172a) 78%, var(--oaks-text-muted, #64748b));
  --pi-text-muted: var(--oaks-text-muted, #64748b);
  --pi-border: var(--oaks-border, #e2e8f0);
  --pi-border-strong: var(--oaks-border-strong, #cbd5e1);
  --pi-accent: var(--oaks-accent, #2563eb);
  --pi-accent-soft: var(--oaks-accent-soft, #eff6ff);
  --pi-accent-text: var(--oaks-accent-text, #1d4ed8);
  --pi-badge-bg: var(--oaks-surface-hover, #f1f5f9);
  --pi-badge-text: var(--pi-text-secondary);
}
[data-theme="dark"] {
  color-scheme: dark;
  --pi-bg: var(--oaks-bg, #0f172a);
  --pi-subtle: var(--oaks-surface, #1e293b);
  --pi-surface-hover: var(--oaks-surface-hover, #334155);
  --pi-text: var(--oaks-text, #f1f5f9);
  --pi-text-secondary: color-mix(in srgb, var(--oaks-text, #f1f5f9) 78%, var(--oaks-text-muted, #94a3b8));
  --pi-text-muted: var(--oaks-text-muted, #94a3b8);
  --pi-border: var(--oaks-border, #334155);
  --pi-border-strong: var(--oaks-border-strong, #475569);
  --pi-accent: var(--oaks-accent, #60a5fa);
  --pi-accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.16));
  --pi-accent-text: var(--oaks-accent-text, #93c5fd);
  --pi-badge-bg: var(--oaks-surface, #1e293b);
  --pi-badge-text: var(--pi-text-secondary);
}
body {
  margin: 0;
  background: var(--pi-bg);
  color: var(--pi-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
#app {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  background: var(--pi-bg);
  color: var(--pi-text);
}
.pi-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  padding: 24px;
  text-align: center;
  color: var(--pi-text-muted);
  font-size: 14px;
  box-sizing: border-box;
}
.pi-article {
  max-width: 780px;
  margin: 0 auto;
  padding: 24px 28px 40px;
  color: var(--pi-text);
  line-height: 1.5;
}
.pi-header {
  display: flex;
  gap: 18px;
  align-items: flex-start;
  flex-wrap: wrap;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--pi-border);
}
.pi-portraits {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pi-portraits:empty {
  display: none;
}
.pi-portrait {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--pi-border);
}
.pi-header-body {
  flex: 1;
  min-width: 0;
}
.pi-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.pi-alt-name {
  font-size: 14px;
  color: var(--pi-text-muted);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.pi-meta-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 10px;
}
.pi-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--pi-badge-bg);
  color: var(--pi-badge-text);
}
.pi-badge-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow-wrap: anywhere;
}
.pi-set-root {
  border: 1px solid var(--pi-accent);
  background: var(--pi-accent-soft);
  color: var(--pi-accent-text);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}
.pi-set-root:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
.pi-set-root:focus-visible,
.family-link:focus-visible,
.ext-link-btn:focus-visible {
  outline: 2px solid var(--pi-accent);
  outline-offset: 1px;
}
.pi-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--pi-border);
}
.pi-section-first {
  margin-top: 20px;
}
.pi-section-title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--pi-text-muted);
  margin: 0 0 10px;
}
.pi-family-group {
  margin-bottom: 10px;
}
.pi-family-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--pi-text-muted);
  margin: 0 0 4px;
}
.pi-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.family-link {
  border: 1px solid var(--pi-border-strong);
  background: var(--pi-subtle);
  color: var(--pi-accent-text);
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}
.family-link:hover {
  background: var(--pi-surface-hover);
  border-color: var(--pi-accent);
}
.pi-print-chip {
  display: inline-block;
  margin: 2px 6px 2px 0;
  padding: 3px 8px;
  border: 1px solid var(--pi-border-strong);
  border-radius: 6px;
  font-size: 13px;
}
.pi-event {
  padding: 10px 12px;
  border-left: 3px solid var(--pi-accent);
  background: var(--pi-subtle);
  border-radius: 0 8px 8px 0;
  margin-bottom: 8px;
}
.pi-event-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
}
.pi-event-title {
  font-size: 14px;
  color: var(--pi-text);
  overflow-wrap: anywhere;
}
.pi-event-date {
  font-size: 13px;
  color: var(--pi-text-secondary);
  font-weight: 500;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.pi-event-place {
  font-size: 13px;
  color: var(--pi-text-muted);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.pi-event-desc {
  font-size: 13px;
  color: var(--pi-text-secondary);
  margin-top: 3px;
  overflow-wrap: anywhere;
}
.pi-event-note {
  font-size: 12px;
  color: var(--pi-text-muted);
  font-style: italic;
  margin-top: 4px;
  overflow-wrap: anywhere;
}
.pi-attr-list {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, auto) minmax(0, 1fr);
  gap: 6px 14px;
  font-size: 13px;
}
.pi-attr-term {
  font-weight: 600;
  color: var(--pi-text-muted);
  overflow-wrap: anywhere;
}
.pi-attr-val {
  margin: 0;
  color: var(--pi-text);
  overflow-wrap: anywhere;
}
.pi-note {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--pi-text-secondary);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.pi-sources {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: var(--pi-text-secondary);
  overflow-wrap: anywhere;
}
.pi-sources li {
  margin-bottom: 6px;
}
.pi-links-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ext-link-btn {
  border: 1px solid var(--pi-accent);
  background: var(--pi-accent-soft);
  color: var(--pi-accent-text);
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.ext-link-btn:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
[data-theme="dark"] .pi-set-root:hover,
[data-theme="dark"] .ext-link-btn:hover {
  color: #0f172a;
}
.pi-print-link {
  font-size: 13px;
  color: var(--pi-accent-text);
  overflow-wrap: anywhere;
}
@media print {
  .pi-event,
  .pi-family-group,
  .pi-sources li {
    break-inside: avoid;
  }
  .pi-section-title {
    break-after: avoid;
  }
}
`;function L(e,i,s,n){if(i.length===0)return"";let c=i.map(r=>{let a=x(r.primaryName.full.trim()||s.unknownName);return n?`<span class="pi-print-chip">${a}</span>`:`<button type="button" class="family-link" data-person-id="${x(r.id)}">${a}</button>`}).join("");return`<div class="pi-family-group"><h3 class="pi-family-label">${x(e)}</h3><div class="pi-chip-row">${c}</div></div>`}function ue(e,i,s,n,c){return e.map(({event:r,familyPartner:a})=>{let o=r.label||c.tags[r.type]||r.type,l=G(r.date,s),p=i.resolvePlace(r),m=(n.showCoordinates??!0)&&p?.coordinates?` (${p.coordinates.lat.toFixed(4)}, ${p.coordinates.lng.toFixed(4)})`:"",g=n.showNotes??!0?(r.notes??[]).map(w=>i.resolveNote(w)?.text).filter(w=>!!w):[],f=a?a.primaryName.full.trim()||c.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${x(o)}${f?` \u2014 ${x(f)}`:""}</strong>
          ${l?`<span class="pi-event-date">${x(l)}</span>`:""}
        </div>
        ${p?`<div class="pi-event-place">${x(p.name)}${x(m)}</div>`:""}
        ${r.description?`<div class="pi-event-desc">${x(r.description)}</div>`:""}
        ${g.map(w=>`<div class="pi-event-note">${x(w)}</div>`).join("")}
      </div>`}).join("")}function pe(e,i,s,n){return!(s.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${x(n.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(c=>{let r=c.source??(c.sourceId?i.sourcesById.get(c.sourceId):void 0);return`<li>${[r?.title?`<strong>${x(r.title)}</strong>`:"",r?.author?x(r.author):"",c.page?x(c.page):"",c.text?`<em>${x(c.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||x(c.id)}</li>`}).join("")}
    </ul>
  </section>`}function fe(e,i,s){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${x(i.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(n=>s?`<span class="pi-print-link">${x(n.label||n.url)}: ${x(n.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${x(n.url)}" title="${x(n.url)}">${x(n.label||n.url)} <span aria-hidden="true">\u2197</span></button>`).join("")}
    </div>
  </section>`}function T({hubData:e,mediaUrls:i,activePersonId:s,rootPersonId:n,locale:c,settings:r,forPrint:a}){let o=I(c);if(!s)return`<div class="pi-empty">${x(o.empty)}</div>`;let l=K(e),p=l.peopleById.get(s);if(!p)return`<div class="pi-empty">${x(o.notFound)}</div>`;let m=J(p,l),g=Q(p,l),f=ee(p,g,l),w=p.sex==="M"?o.sexM:p.sex==="F"?o.sexF:p.sex==="X"?o.sexX:o.sexU,E=p.primaryName.full.trim()||o.unknownName,k=p.mediaIds.map(h=>({mid:h,url:i.get(h)})).filter(h=>!!h.url).map(({mid:h,url:y})=>`<img class="pi-portrait" data-media-id="${x(h)}" src="${x(y)}" alt="${x(E)}"/>`).join(""),u=a?k?`<div class="pi-portraits">${k}</div>`:"":p.mediaIds.length>0?`<div class="pi-portraits" data-person-id="${x(p.id)}">${k}</div>`:"",t=ue(g,l,c,r,o),d=r.showNotes??!0?(p.notes??[]).map(h=>l.resolveNote(h)?.text).filter(h=>!!h):[],b=[L(o.parents,m.parents,o,a),L(o.spouses,m.spouses,o,a),L(o.children,m.children,o,a),L(o.siblings,m.siblings,o,a)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${u}
      <div class="pi-header-body">
        <h1 class="pi-name">${x(E)}</h1>
        ${(p.alternateNames??[]).map(h=>({full:h.full.trim(),type:h.type})).filter(h=>h.full.length>0).map(h=>{let y=h.type?o.altNameTypes[h.type.toLowerCase()]??h.type:"";return`<div class="pi-alt-name">${x(h.full)}${y?` (${x(y)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${x(w)}</span>
          ${r.showIds??!0?`<span class="pi-badge pi-badge-mono">${x(o.idLabel)}: ${x(p.id)}</span>`:""}
          ${!a&&p.id!==n?`<button type="button" id="btn-set-root" class="pi-set-root">${x(o.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${b?`<section class="pi-section-first">
            <h2 class="pi-section-title">${x(o.immediateFamily)}</h2>
            ${b}
          </section>`:""}

    ${t?`<section class="pi-section">
            <h2 class="pi-section-title">${x(o.events)}</h2>
            ${t}
          </section>`:""}

    ${p.attributes&&p.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${x(o.attributes)}</h2>
            <dl class="pi-attr-list">
              ${p.attributes.map(h=>{let y=h.type.split(":")[0],v=o.tags[y]??h.type;return`<dt class="pi-attr-term">${x(v)}</dt><dd class="pi-attr-val">${x(h.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${d.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${x(o.notes)}</h2>
            ${d.map(h=>`<p class="pi-note">${x(h)}</p>`).join("")}
          </section>`:""}

    ${pe(f,l,r,o)}
    ${fe(p,o,a)}
  </article>`}function te(e,i,s,n){let c=e.querySelector(".pi-portraits");if(!c||c.dataset.personId!==i.id)return;let r=I(n),a=i.primaryName.full.trim()||r.unknownName,o=new Map;for(let p of Array.from(c.querySelectorAll("img.pi-portrait"))){let m=p.dataset.mediaId;m&&o.set(m,p)}let l=c.firstChild;for(let p of i.mediaIds){let m=s.get(p);if(!m)continue;let g=o.get(p);if(!g)g=c.ownerDocument.createElement("img"),g.className="pi-portrait",g.dataset.mediaId=p,g.src=m,g.alt=a,c.insertBefore(g,l);else if(g.getAttribute("src")!==m&&(g.src=m),g.alt!==a&&(g.alt=a),g!==l)c.insertBefore(g,l);else{l=l.nextSibling;continue}l=g.nextSibling}}function ne(e){return`<div class="pi-empty" role="alert">${x(I(e).loadError)}</div>`}function re(e){let{hubData:i,activePersonId:s,locale:n}=e,c=T({...e,forPrint:!0}),r=A(n)?"pl":"en",o=(s?i.people.find(m=>m.id===s):void 0)?.primaryName.full?.trim(),l=I(n),p=o?`${o} \u2014 ${l.printTitle}`:l.printTitle;return`<!DOCTYPE html><html lang="${r}" data-theme="light"><head><meta charset="utf-8"><title>${x(p)}</title><style>${B}body{margin:0;background:#fff;}</style></head><body>${c}</body></html>`}function oe(e){W(e),N(B,"person-info-styles")}function me(){let e=null,i="en",s=null,n=null,c={...$},r={people:[],families:[]},a=null,o=!1,l=!1,p=q();function m(){return n??s}function g(u){let t=new Map;if(!u||!a)return t;let d=r.people.find(b=>b.id===u);if(!d)return t;for(let b of d.mediaIds){let h=a.peek(b);h&&t.set(b,h)}return t}function f(){l=!0;let u=document.getElementById("app");u&&(u.innerHTML=ne(i))}function w(u,t){if(o||!a)return;let d=r.people.find(v=>v.id===u);if(!d)return;let b=a,y=(d.primaryMediaId&&d.mediaIds.includes(d.primaryMediaId)?[d.primaryMediaId,...d.mediaIds.filter(v=>v!==d.primaryMediaId)]:d.mediaIds).filter(v=>b.peek(v)===void 0);y.length!==0&&Promise.all(y.map(async v=>{try{return!!await b.get(v,{signal:t.signal})}catch(S){return P(S),!1}})).then(v=>{if(!(o||!t.isCurrent()||m()!==u)&&v.some(Boolean)){let S=document.getElementById("app");S&&te(S,d,g(u),i)}})}function E(){l=!1;let u=document.getElementById("app");if(!u)return;let t=m();u.innerHTML=T({hubData:r,mediaUrls:g(t),activePersonId:t,rootPersonId:s,locale:i,settings:c,forPrint:!1});let d=u.querySelector("#btn-set-root");d&&t&&(d.onclick=()=>e?.setRootPerson(t));for(let b of Array.from(u.querySelectorAll(".family-link"))){let h=b.dataset.personId;b.onclick=()=>{n=h,e?.selectPerson(h),e&&k(e)}}for(let b of Array.from(u.querySelectorAll(".ext-link-btn"))){let h=b.dataset.url;b.onclick=()=>{t&&e?.openPersonLink(t,h).catch(()=>{})}}}async function k(u){await p.run(async t=>{if(o)return;let d=m();if(!d){r={people:[],families:[]},E();return}try{let b=await u.getPeople({ids:[d],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:t.signal});if(o||!t.isCurrent())return;r=b.data,E(),w(d,t)}catch(b){if(o||!t.isCurrent()||P(b))return;r={people:[],families:[]},f()}})}return{async onInit(u,t){return o=!1,e=t,a?.clear(),a=j(t,{maxWidth:480}),i=u.locale,oe(u.theme),s=u.rootPersonId,n=u.selectedPersonId??null,c=H($,u.settings),await k(t),{settingsSchema:R(i),supportedExports:["print-html"]}},async onRootPersonChange(u,t){let d=m();s=u;let b=m();if(b!==null&&b===d&&r.people.some(h=>h.id===b)){E();return}await k(t)},async onSelectedPersonChange(u,t){n=u,await k(t)},onSettingsChange(u){c=H($,u),l||E()},onLocaleChange(u,t){i=u,t.setSettingsSchema(R(i)),l?f():E()},onThemeChange(u){oe(u)},async onExport(u){if(u==="print-html"){let t=m(),d=t?r.people.find(h=>h.id===t):void 0,b=new Map;if(d&&a){let h=a,y=await Promise.all(d.mediaIds.map(async v=>{let S=h.peek(v)??await h.get(v);if(!S)return null;if(S.startsWith("blob:"))try{return[v,await V(S)]}catch{return null}return[v,S]}));for(let v of y)v&&b.set(v[0],v[1])}return{mimeType:"text/html",data:re({hubData:r,mediaUrls:b,activePersonId:t,rootPersonId:s,locale:i,settings:c}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${u}`)},onDestroy(){o=!0,p.cancel(),a?.clear(),a=null,e=null}}}var ge=typeof globalThis.__vitest_worker__<"u";ge||D(me());})();
