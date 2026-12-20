"use strict";(()=>{var k=class extends Error{code;retryable;constructor(n){super(n.message),this.name="OaksProtocolError",this.code=n.code,this.retryable=!!n.retryable}},R=new Map;function G(e){return R.get(e)}function K(e,n){let o=null,t=!1,s=0,r=null,i=new Map,a=new Set,c=null,d=(x,l)=>{!o||t||(l&&l.length>0?o.postMessage(x,l):o.postMessage(x))},p=x=>d(x),f=(x,l,m)=>{if(t||!o)return Promise.reject(new k({code:"CANCELLED",message:"Plugin session is not active"}));if(m?.aborted)return Promise.reject(new k({code:"CANCELLED",message:"Request aborted"}));let w=`p_${++s}`;return new Promise((b,y)=>{let H;if(m){let V=()=>{i.get(w)&&(i.delete(w),p({kind:"notification",method:"cancelRequest",params:{requestId:w}}),y(new k({code:"CANCELLED",message:"Request cancelled"})))};m.addEventListener("abort",V,{once:!0}),H=()=>m.removeEventListener("abort",V)}i.set(w,{resolve:b,reject:y,cleanupAbort:H}),d({kind:"request",requestId:w,method:x,params:l})})},u=x=>({get init(){return r??x},getPeople:(l,m)=>f("getPeople",l,m?.signal),getAncestors:(l,m)=>f("getAncestors",l,m?.signal),getDescendants:(l,m)=>f("getDescendants",l,m?.signal),getAll:l=>f("getAll",{},l?.signal),getMedia:(l,m)=>f("getMedia",l,m?.signal),async getMediaObjectUrl(l,m){let w=await f("getMedia",{mediaId:l,maxWidth:m?.maxWidth,maxHeight:m?.maxHeight},m?.signal),b=new Blob([w.data],{type:w.mimeType||"application/octet-stream"}),y=URL.createObjectURL(b);return a.add(y),R.set(y,b),y},revokeMediaObjectUrl(l){if(a.delete(l)){R.delete(l);try{URL.revokeObjectURL(l)}catch{}}},openPersonLink:(l,m)=>f("openPersonLink",{personId:l,url:m}),selectPerson:l=>p({kind:"notification",method:"selectPerson",params:{personId:l}}),setRootPerson:l=>p({kind:"notification",method:"requestRootPerson",params:{personId:l}}),setPluginState:l=>p({kind:"notification",method:"updatePluginState",params:{pluginState:l}}),setSettingsSchema:l=>p({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:l}}),reportFatalError:(l,m)=>p({kind:"notification",method:"fatalError",params:{message:l,stack:m}})}),h=null,M=async x=>{if(t)return;let l=x.data;if(!(!l||typeof l!="object")){if(l.kind==="response"){let m=i.get(l.requestId);if(!m)return;i.delete(l.requestId),m.cleanupAbort?.();let w=l.payload;w.ok?m.resolve(w.result):m.reject(new k(w.error));return}if(l.kind==="request"&&l.method==="export"){if(!h||!e.onExport){d({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${l.params.format}" is not implemented`}}});return}try{let m=await e.onExport(l.params.format,l.params.options,h),w=m.data instanceof ArrayBuffer?[m.data]:[];d({kind:"response",requestId:l.requestId,payload:{ok:!0,result:m}},w)}catch(m){let w=m instanceof Error?m.message:String(m);d({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:w}}})}return}if(l.kind==="notification")try{switch(l.method){case"init":{r=l.params,h=u(l.params);let m=await e.onInit(l.params,h);p({kind:"notification",method:"ready",params:m});break}case"setRootPerson":{r&&(r={...r,rootPersonId:l.params.personId}),h&&e.onRootPersonChange&&await e.onRootPersonChange(l.params.personId,h);break}case"setSelectedPerson":{r&&(r={...r,selectedPersonId:l.params.personId}),h&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(l.params.personId,h);break}case"setSettings":{r&&(r={...r,settings:l.params.settings}),h&&e.onSettingsChange&&await e.onSettingsChange(l.params.settings,h);break}case"setLocale":{r&&(r={...r,locale:l.params.locale}),h&&e.onLocaleChange&&await e.onLocaleChange(l.params.locale,h);break}case"setTheme":{r&&(r={...r,theme:l.params.theme}),h&&e.onThemeChange&&await e.onThemeChange(l.params.theme,h);break}case"cancelRequest":break}}catch(m){let w=m instanceof Error?m.message:String(m),b=m instanceof Error?m.stack:void 0;p({kind:"notification",method:"fatalError",params:{message:w,stack:b}})}}},S=x=>{o||t||(o=x,o.onmessage=l=>{M(l)},o.start(),p({kind:"notification",method:"booted"}))};if(n?.port)S(n.port);else if(typeof window<"u")if(window.__OAKS_PORT__)S(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(S),c=x=>{if(x.source!==window.parent)return;let l=x.data;!l||l.type!=="oaks:bootstrap"||l.protocolVersion!=="1"||!x.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),S(x.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!t){t=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,x]of i)x.cleanupAbort?.(),x.reject(new k({code:"CANCELLED",message:"Plugin destroyed"}));i.clear();for(let x of a){R.delete(x);try{URL.revokeObjectURL(x)}catch{}}if(a.clear(),o){try{o.close()}catch{}o=null}e.onDestroy?.()}}}}var he={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function g(e){return e.replace(/[&<>"']/g,n=>he[n]??n)}function F(e,n){if(n){let t=document.getElementById(n);if(t&&t.tagName.toLowerCase()==="style")return t.textContent=e,t}let o=document.createElement("style");return n&&(o.id=n),o.textContent=e,(document.head??document.documentElement).appendChild(o),o}var J={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function xe(e){let n=e.toLowerCase().split(/[-_]/)[0]??"en";return J[n]??J.en}function X(e,n,o){let{year:t,month:s,day:r}=e;if(t===void 0&&s===void 0&&r===void 0)return"";if(t!==void 0&&s===void 0&&r===void 0)return String(t);let i=r!==void 0&&Number.isInteger(r)&&r>=1&&r<=31?r:void 0;if(s!==void 0&&Number.isInteger(s)&&s>=1&&s<=12){if(o==="numeric"){let a=String(s).padStart(2,"0"),c=i!==void 0?String(i).padStart(2,"0"):"";return t!==void 0&&c?`${t}-${a}-${c}`:t!==void 0?`${t}-${a}`:c?`${a}-${c}`:a}try{let a=new Date(0);a.setUTCFullYear(t??2e3,s-1,i??1);let c={timeZone:"UTC",month:o,...t!==void 0?{year:"numeric"}:{},...i!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(n,c).format(a)}catch{let a=String(s).padStart(2,"0"),c=i!==void 0?`-${String(i).padStart(2,"0")}`:"";return t!==void 0?`${t}-${a}${c}`:`${a}${c}`}}return t!==void 0?String(t):""}function we(e,n,o,t){if(!n||n==="exact")return o?`${e}\u2013${o}`:e;switch(n){case"about":return`${t.about}${e}`;case"before":return`${t.before}${e}`;case"after":return`${t.after}${e}`;case"calculated":return`${t.calculated}${e}`;case"estimated":return`${t.estimated}${e}`;case"between":return o?`${t.betweenPrefix}${e}${t.betweenJoin}${o}`:`${t.betweenPrefix}${e}`;case"from_to":return o?`${t.fromPrefix}${e}${t.fromJoin}${o}`:e}}function Z(e,n={}){if(!e)return"";let o=n.locale??"en",t=n.monthStyle??"short",s=n.includeQualifier??!0,r=X(e,o,t);if(!r)return e.raw?.trim()??"";let i=e.end?X(e.end,o,t):"";return s?we(r,e.qualifier,i,xe(o)):i?`${r}\u2013${i}`:r}function Y(e,n={}){let o=new Map,t=new Map,s=0,r=(i,a)=>{let c=a?.maxWidth??n.maxWidth??"",d=a?.maxHeight??n.maxHeight??"";return`${i}@${c}x${d}`};return{peek(i,a){return o.get(r(i,a))},async get(i,a){let c=r(i,a);if(o.has(c))return o.get(c)??null;let d=t.get(c);if(d)return d;let p=s,f=e.getMediaObjectUrl(i,{maxWidth:a?.maxWidth??n.maxWidth,maxHeight:a?.maxHeight??n.maxHeight,signal:a?.signal}).then(u=>p!==s?(e.revokeMediaObjectUrl(u),null):(o.set(c,u),u)).catch(u=>(p===s&&!A(u)&&o.set(c,null),null)).finally(()=>{t.get(c)===f&&t.delete(c)});return t.set(c,f),f},clear(){s+=1;for(let i of o.values())i&&e.revokeMediaObjectUrl(i);o.clear(),t.clear()}}}function A(e){return!!(e instanceof k&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function ee(){let e=0,n=null,o=()=>{e+=1,n?.abort(),n=null},t=()=>{n?.abort();let s=++e,r=new AbortController;return n=r,{seq:s,signal:r.signal,isCurrent:()=>s===e&&!r.signal.aborted}};return{begin:t,cancel:o,async run(s){let r=t();try{let i=await s(r);return r.isCurrent()?i:void 0}catch(i){if(!r.isCurrent()||A(i))return;throw i}}}}function Q(e){return new Promise((n,o)=>{let t=new FileReader;t.onload=()=>{typeof t.result=="string"?n(t.result):o(new Error("Failed to encode blob as data URL"))},t.onerror=()=>o(t.error??new Error("FileReader error")),t.readAsDataURL(e)})}function ye(e){return new Promise((n,o)=>{let t=new Image;t.onload=()=>{let s=t.naturalWidth||t.width,r=t.naturalHeight||t.height;if(s<=0||r<=0){o(new Error("Image has zero dimensions"));return}let i=document.createElement("canvas");i.width=s,i.height=r;let a=i.getContext("2d");if(!a){o(new Error("Could not obtain 2D canvas context"));return}a.drawImage(t,0,0);try{n(i.toDataURL("image/png"))}catch(c){o(c instanceof Error?c:new Error(String(c)))}},t.onerror=()=>o(new Error("Failed to load blob image")),t.src=e})}async function te(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let n=G(e);if(n)return Q(n);if(typeof Image<"u"&&typeof document<"u")return ye(e);let o=await fetch(e);if(!o.ok)throw new Error(`Failed to read blob URL (${o.status})`);return Q(await o.blob())}var ve=`:root {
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
`;function ne(e){let n=e==="dark"?"dark":"light";F(ve,"oaks-theme-tokens"),document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n}var re={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",settingShowCoordinates:"Show place coordinates",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",settingShowCoordinates:"Poka\u017C wsp\xF3\u0142rz\u0119dne miejsc",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function O(e){return e.toLowerCase().startsWith("pl")}function $(e){return O(e)?re.pl:re.en}var _={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function j(e){let n=$(e);return{sections:[{id:"display",title:n.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:n.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:n.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:n.settingShowSources,default:!0},{key:"showCoordinates",type:"boolean",label:n.settingShowCoordinates,default:!0}]}]}}function oe(e,n){return Z(e,{locale:n})}function se(e){let n=new Map(e.people.map(u=>[u.id,u])),o=new Map(e.families.map(u=>[u.id,u])),t=new Map((e.events??[]).map(u=>[u.id,u])),s=new Map((e.places??[]).map(u=>[u.id,u])),r=new Map((e.notes??[]).map(u=>[u.id,u])),i=new Map((e.sources??[]).map(u=>[u.id,u])),a=new Map((e.citations??[]).map(u=>[u.id,u]));return{peopleById:n,familiesById:o,sourcesById:i,resolveEvent:u=>typeof u=="string"?t.get(u):u,resolvePlace:u=>u.place??(u.placeId?s.get(u.placeId):void 0),resolveNote:u=>typeof u=="string"?r.get(u):u,resolveCitation:u=>typeof u=="string"?a.get(u):u}}function ce(e,n){let{peopleById:o,familiesById:t}=n,s=[],r=[],i=[],a=[],c=(d,p)=>{if(!p||p===e.id)return;let f=o.get(p);f&&!d.some(u=>u.id===f.id)&&d.push(f)};for(let d of e.parentFamilyIds){let p=t.get(d);if(p){c(s,p.partner1Id),c(s,p.partner2Id);for(let f of p.childIds)c(r,f)}}for(let d of e.spouseFamilyIds){let p=t.get(d);if(p){c(i,p.partner1Id),c(i,p.partner2Id);for(let f of p.childIds)c(a,f)}}return{parents:s,spouses:i,children:a,siblings:r}}function ie(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function ae(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function le(e,n){let{familiesById:o,peopleById:t,resolveEvent:s}=n,r=[];for(let i of e.events){let a=s(i);a&&r.push({event:a})}for(let i of e.spouseFamilyIds){let a=o.get(i);if(!a)continue;let c=a.partner1Id===e.id?a.partner2Id:a.partner1Id,d=c?t.get(c):void 0;for(let p of a.events){let f=s(p);f&&r.push({event:f,familyPartner:d})}}return r.sort((i,a)=>{let c=i.event.date?.year??ie(i.event.type),d=a.event.date?.year??ie(a.event.type);if(c!==d)return c-d;let p=i.event.date?.month??0,f=a.event.date?.month??0;if(p!==f)return p-f;let u=i.event.date?.day??0,h=a.event.date?.day??0;return u!==h?u-h:ae(i.event.type)-ae(a.event.type)}),r}function de(e,n,o){let t=[],s=new Set,r=i=>{for(let a of i??[]){let c=o.resolveCitation(a);c&&!s.has(c.id)&&(s.add(c.id),t.push(c))}};r(e.citations);for(let{event:i}of n)r(i.citations);return t}var q=`:root {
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
  margin-bottom: 4px;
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
  grid-template-columns: auto minmax(0, 1fr);
  gap: 6px 14px;
  font-size: 13px;
}
.pi-attr-term {
  font-weight: 600;
  color: var(--pi-text-muted);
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
  .pi-section {
    break-inside: avoid;
  }
}
`;function B(e,n,o,t){if(n.length===0)return"";let s=n.map(r=>{let i=g(r.primaryName.full||o.unknownName);return t?`<span class="pi-print-chip">${i}</span>`:`<button type="button" class="family-link" data-person-id="${g(r.id)}">${i}</button>`}).join("");return`<div class="pi-family-group"><div class="pi-family-label">${g(e)}</div><div class="pi-chip-row">${s}</div></div>`}function ke(e,n,o,t,s){return e.map(({event:r,familyPartner:i})=>{let a=r.label||s.tags[r.type]||r.type,c=oe(r.date,o),d=n.resolvePlace(r),p=(t.showCoordinates??!0)&&d?.coordinates?` (${d.coordinates.lat.toFixed(4)}, ${d.coordinates.lng.toFixed(4)})`:"",f=t.showNotes??!0?(r.notes??[]).map(h=>n.resolveNote(h)?.text).filter(h=>!!h):[],u=i?i.primaryName.full||s.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${g(a)}${u?` \u2014 ${g(u)}`:""}</strong>
          ${c?`<span class="pi-event-date">${g(c)}</span>`:""}
        </div>
        ${d?`<div class="pi-event-place">${g(d.name)}${g(p)}</div>`:""}
        ${r.description?`<div class="pi-event-desc">${g(r.description)}</div>`:""}
        ${f.map(h=>`<div class="pi-event-note">${g(h)}</div>`).join("")}
      </div>`}).join("")}function Se(e,n,o,t){return!(o.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${g(t.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(s=>{let r=s.source??(s.sourceId?n.sourcesById.get(s.sourceId):void 0);return`<li>${[r?.title?`<strong>${g(r.title)}</strong>`:"",r?.author?g(r.author):"",s.page?g(s.page):"",s.text?`<em>${g(s.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||g(s.id)}</li>`}).join("")}
    </ul>
  </section>`}function Ee(e,n,o){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${g(n.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(t=>o?`<span class="pi-print-link">${g(t.label||t.url)}: ${g(t.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${g(t.url)}" title="${g(t.url)}">${g(t.label||t.url)} <span aria-hidden="true">\u2197</span></button>`).join("")}
    </div>
  </section>`}function W({hubData:e,mediaUrls:n,activePersonId:o,rootPersonId:t,locale:s,settings:r,forPrint:i}){let a=$(s),c=se(e),d=o?c.peopleById.get(o):void 0;if(!d)return`<div class="pi-empty">${g(a.empty)}</div>`;let p=ce(d,c),f=le(d,c),u=de(d,f,c),h=d.sex==="M"?a.sexM:d.sex==="F"?a.sexF:d.sex==="X"?a.sexX:a.sexU,M=d.primaryName.full||a.unknownName,S=d.mediaIds.map(b=>({mid:b,url:n.get(b)})).filter(b=>!!b.url).map(({mid:b,url:y})=>`<img class="pi-portrait" data-media-id="${g(b)}" src="${g(y)}" alt="${g(M)}"/>`).join(""),x=i?S?`<div class="pi-portraits">${S}</div>`:"":d.mediaIds.length>0?`<div class="pi-portraits" data-person-id="${g(d.id)}">${S}</div>`:"",l=ke(f,c,s,r,a),m=r.showNotes??!0?(d.notes??[]).map(b=>c.resolveNote(b)?.text).filter(b=>!!b):[],w=[B(a.parents,p.parents,a,i),B(a.spouses,p.spouses,a,i),B(a.children,p.children,a,i),B(a.siblings,p.siblings,a,i)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${x}
      <div class="pi-header-body">
        <h1 class="pi-name">${g(M)}</h1>
        ${(d.alternateNames??[]).map(b=>{let y=b.type?a.altNameTypes[b.type.toLowerCase()]??b.type:"";return`<div class="pi-alt-name">${g(b.full)}${y?` (${g(y)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${g(h)}</span>
          ${r.showIds??!0?`<span class="pi-badge pi-badge-mono">${g(a.idLabel)}: ${g(d.id)}</span>`:""}
          ${!i&&d.id!==t?`<button type="button" id="btn-set-root" class="pi-set-root">${g(a.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${w?`<section class="pi-section-first">
            <h2 class="pi-section-title">${g(a.immediateFamily)}</h2>
            ${w}
          </section>`:""}

    ${l?`<section class="pi-section">
            <h2 class="pi-section-title">${g(a.events)}</h2>
            ${l}
          </section>`:""}

    ${d.attributes&&d.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${g(a.attributes)}</h2>
            <dl class="pi-attr-list">
              ${d.attributes.map(b=>{let y=b.type.split(":")[0],H=a.tags[y]??b.type;return`<dt class="pi-attr-term">${g(H)}</dt><dd class="pi-attr-val">${g(b.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${m.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${g(a.notes)}</h2>
            ${m.map(b=>`<p class="pi-note">${g(b)}</p>`).join("")}
          </section>`:""}

    ${Se(u,c,r,a)}
    ${Ee(d,a,i)}
  </article>`}function ue(e,n,o,t){let s=e.querySelector(".pi-portraits");if(!s||s.dataset.personId!==n.id)return;let r=$(t),i=n.primaryName.full||r.unknownName,a=new Map;for(let d of Array.from(s.querySelectorAll("img.pi-portrait"))){let p=d.dataset.mediaId;p&&a.set(p,d)}let c=s.firstChild;for(let d of n.mediaIds){let p=o.get(d);if(!p)continue;let f=a.get(d);if(!f)f=s.ownerDocument.createElement("img"),f.className="pi-portrait",f.dataset.mediaId=d,f.src=p,f.alt=i,s.insertBefore(f,c);else if(f.getAttribute("src")!==p&&(f.src=p),f.alt!==i&&(f.alt=i),f!==c)s.insertBefore(f,c);else{c=c.nextSibling;continue}c=f.nextSibling}}function pe(e){let{hubData:n,activePersonId:o,locale:t}=e,s=W({...e,forPrint:!0}),r=O(t)?"pl":"en",a=(o?n.people.find(p=>p.id===o):void 0)?.primaryName.full?.trim(),c=$(t),d=a?`${a} \u2014 ${c.printTitle}`:c.printTitle;return`<!DOCTYPE html><html lang="${r}" data-theme="light"><head><meta charset="utf-8"><title>${g(d)}</title><style>${q}body{margin:0;background:#fff;}</style></head><body>${s}</body></html>`}var E=null,C="en",L=null,z=null,N={..._},I={people:[],families:[]},v=null,P=!1,me=ee();function U(){return z??L}function ge(e){let n=new Map;if(!e||!v)return n;let o=I.people.find(t=>t.id===e);if(!o)return n;for(let t of o.mediaIds){let s=v.peek(t);s&&n.set(t,s)}return n}async function T(e){await me.run(async n=>{if(P)return;let o=U();if(!o){I={people:[],families:[]},D();return}let t=await e.getPeople({ids:[o],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n.signal});P||!n.isCurrent()||(I=t.data,D(),Ce(o,n))})}function Ce(e,n){if(P||!v)return;let o=I.people.find(r=>r.id===e);if(!o)return;let t=v,s=o.mediaIds.filter(r=>t.peek(r)===void 0);s.length!==0&&Promise.all(s.map(async r=>{try{return!!await t.get(r,{signal:n.signal})}catch(i){return A(i),!1}})).then(r=>{if(!(P||!n.isCurrent()||U()!==e)&&r.some(Boolean)){let i=document.getElementById("app");i&&ue(i,o,ge(e),C)}})}function fe(e){ne(e),F(q,"person-info-styles")}function D(){let e=document.getElementById("app");if(!e)return;let n=U();e.innerHTML=W({hubData:I,mediaUrls:ge(n),activePersonId:n,rootPersonId:L,locale:C,settings:N,forPrint:!1});let o=e.querySelector("#btn-set-root");o&&n&&(o.onclick=()=>E?.setRootPerson(n));for(let t of Array.from(e.querySelectorAll(".family-link"))){let s=t.dataset.personId;t.onclick=()=>{z=s,E?.selectPerson(s),E&&T(E)}}for(let t of Array.from(e.querySelectorAll(".ext-link-btn"))){let s=t.dataset.url;t.onclick=()=>{n&&E?.openPersonLink(n,s)}}}K({async onInit(e,n){return P=!1,E=n,v?.clear(),v=Y(n,{maxWidth:480}),C=e.locale,fe(e.theme),L=e.rootPersonId,z=e.selectedPersonId??null,N={..._,...e.settings},await T(n),{settingsSchema:j(C),supportedExports:["print-html"]}},async onRootPersonChange(e,n){L=e,await T(n)},async onSelectedPersonChange(e,n){z=e,await T(n)},onSettingsChange(e){N={...N,...e},D()},onLocaleChange(e,n){C=e,n.setSettingsSchema(j(C)),D()},onThemeChange(e){fe(e)},async onExport(e){if(e==="print-html"){let n=U(),o=n?I.people.find(s=>s.id===n):void 0,t=new Map;if(o&&v)for(let s of o.mediaIds){let r=v.peek(s)??await v.get(s);if(r)if(r.startsWith("blob:"))try{t.set(s,await te(r))}catch{}else t.set(s,r)}return{mimeType:"text/html",data:pe({hubData:I,mediaUrls:t,activePersonId:n,rootPersonId:L,locale:C,settings:N}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${e}`)},onDestroy(){P=!0,me.cancel(),v?.clear(),v=null,E=null}});})();
