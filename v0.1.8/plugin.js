"use strict";(()=>{var I=class extends Error{code;retryable;constructor(i){super(i.message),this.name="OaksProtocolError",this.code=i.code,this.retryable=!!i.retryable}},A=new Map;function j(e){return A.get(e)}function H(e,i){let s=null,n=!1,l=0,o=null,a=new Map,r=new Map,c=new Set,u=null,b=(d,t)=>{!s||n||(t&&t.length>0?s.postMessage(d,t):s.postMessage(d))},m=d=>b(d),f=(d,t,p)=>{if(n||!s)return Promise.reject(new I({code:"CANCELLED",message:"Plugin session is not active"}));if(p?.aborted)return Promise.reject(new I({code:"CANCELLED",message:"Request aborted"}));let h=`p_${++l}`;return new Promise((g,w)=>{let k;if(p){let C=()=>{a.get(h)&&(a.delete(h),m({kind:"notification",method:"cancelRequest",params:{requestId:h}}),w(new I({code:"CANCELLED",message:"Request cancelled"})))};p.addEventListener("abort",C,{once:!0}),k=()=>p.removeEventListener("abort",C)}a.set(h,{resolve:g,reject:w,cleanupAbort:k}),b({kind:"request",requestId:h,method:d,params:t})})},S=d=>({get init(){return o??d},getPeople:(t,p)=>f("getPeople",t,p?.signal),getAncestors:(t,p)=>f("getAncestors",t,p?.signal),getDescendants:(t,p)=>f("getDescendants",t,p?.signal),getAll:t=>f("getAll",{},t?.signal),getMedia:(t,p)=>f("getMedia",t,p?.signal),async getMediaObjectUrl(t,p){let h=await f("getMedia",{mediaId:t,maxWidth:p?.maxWidth,maxHeight:p?.maxHeight},p?.signal),g=new Blob([h.data],{type:h.mimeType||"application/octet-stream"}),w=URL.createObjectURL(g);return c.add(w),A.set(w,g),w},revokeMediaObjectUrl(t){if(c.delete(t)){A.delete(t);try{URL.revokeObjectURL(t)}catch{}}},openPersonLink:(t,p)=>f("openPersonLink",{personId:t,url:p}),selectPerson:t=>m({kind:"notification",method:"selectPerson",params:{personId:t}}),setRootPerson:t=>m({kind:"notification",method:"requestRootPerson",params:{personId:t}}),setPluginState:t=>m({kind:"notification",method:"updatePluginState",params:{pluginState:t}}),setSettingsSchema:t=>m({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:t}}),reportFatalError:(t,p)=>m({kind:"notification",method:"fatalError",params:{message:t,stack:p}})}),v=null,y=async d=>{if(n)return;let t=d.data;if(!(!t||typeof t!="object")){if(t.kind==="response"){let p=a.get(t.requestId);if(!p)return;a.delete(t.requestId),p.cleanupAbort?.();let h=t.payload;h.ok?p.resolve(h.result):p.reject(new I(h.error));return}if(t.kind==="request"&&t.method==="export"){if(!v||!e.onExport){b({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${t.params.format}" is not implemented`}}});return}let p=new AbortController;r.set(t.requestId,p);try{let h=await e.onExport(t.params.format,t.params.options,v,p.signal);if(p.signal.aborted){b({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let g=h.data instanceof ArrayBuffer?[h.data]:[];b({kind:"response",requestId:t.requestId,payload:{ok:!0,result:h}},g)}catch(h){if(p.signal.aborted||h instanceof DOMException&&h.name==="AbortError"){b({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let g=h instanceof Error?h.message:String(h),w=h instanceof I?{code:h.code,message:h.message,...h.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:g};b({kind:"response",requestId:t.requestId,payload:{ok:!1,error:w}})}finally{r.get(t.requestId)===p&&r.delete(t.requestId)}return}if(t.kind==="notification")try{switch(t.method){case"init":{o=t.params,v=S(t.params);let p=await e.onInit(t.params,v);m({kind:"notification",method:"ready",params:p});break}case"setRootPerson":{o&&(o={...o,rootPersonId:t.params.personId}),v&&e.onRootPersonChange&&await e.onRootPersonChange(t.params.personId,v);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:t.params.personId}),v&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(t.params.personId,v);break}case"setSettings":{o&&(o={...o,settings:t.params.settings}),v&&e.onSettingsChange&&await e.onSettingsChange(t.params.settings,v);break}case"setLocale":{o&&(o={...o,locale:t.params.locale}),v&&e.onLocaleChange&&await e.onLocaleChange(t.params.locale,v);break}case"setTheme":{o&&(o={...o,theme:t.params.theme}),v&&e.onThemeChange&&await e.onThemeChange(t.params.theme,v);break}case"cancelRequest":{let p=r.get(t.params.requestId);p&&(p.abort(),r.delete(t.params.requestId));break}}}catch(p){let h=p instanceof Error?p.message:String(p),g=p instanceof Error?p.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:h,stack:g}})}}},E=d=>{s||n||(s=d,s.onmessage=t=>{y(t)},s.start(),m({kind:"notification",method:"booted"}))};if(i?.port)E(i.port);else if(typeof window<"u")if(window.__OAKS_PORT__)E(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(E),u=d=>{if(d.source!==window.parent)return;let t=d.data;!t||t.type!=="oaks:bootstrap"||t.protocolVersion!=="1"||!d.ports?.[0]||(u&&(window.removeEventListener("message",u),u=null),E(d.ports[0]))},window.addEventListener("message",u);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!n){if(n=!0,typeof window<"u"&&(u&&(window.removeEventListener("message",u),u=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let d=window.__OAKS_PORT_CALLBACKS__.indexOf(E);d!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(d,1)}for(let[,d]of r)d.abort();r.clear();for(let[,d]of a)d.cleanupAbort?.(),d.reject(new I({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let d of c){A.delete(d);try{URL.revokeObjectURL(d)}catch{}}if(c.clear(),s){try{s.close()}catch{}s=null}e.onDestroy?.()}}}}var ue={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function x(e){return e.replace(/[&<>"']/g,i=>ue[i]??i)}function T(e,i){if(i){let n=document.getElementById(i);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let s=document.createElement("style");return i&&(s.id=i),s.textContent=e,(document.head??document.documentElement).appendChild(s),s}var q={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function pe(e){let i=e.toLowerCase().split(/[-_]/)[0]??"en";return q[i]??q.en}function V(e,i,s){let{year:n,month:l,day:o}=e;if(n===void 0&&l===void 0&&o===void 0)return"";if(n!==void 0&&l===void 0&&o===void 0)return String(n);let a=o!==void 0&&Number.isInteger(o)&&o>=1&&o<=31?o:void 0;if(l!==void 0&&Number.isInteger(l)&&l>=1&&l<=12){if(s==="numeric"){let r=String(l).padStart(2,"0"),c=a!==void 0?String(a).padStart(2,"0"):"";return n!==void 0&&c?`${n}-${r}-${c}`:n!==void 0?`${n}-${r}`:c?`${r}-${c}`:r}try{let r=new Date(0);r.setUTCFullYear(n??2e3,l-1,a??1);let c={timeZone:"UTC",month:s,...n!==void 0?{year:"numeric"}:{},...a!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(i,c).format(r)}catch{let r=String(l).padStart(2,"0"),c=a!==void 0?`-${String(a).padStart(2,"0")}`:"";return n!==void 0?`${n}-${r}${c}`:`${r}${c}`}}return n!==void 0?String(n):""}function fe(e,i,s,n){if(!i||i==="exact")return s?`${e}\u2013${s}`:e;switch(i){case"about":return`${n.about}${e}`;case"before":return`${n.before}${e}`;case"after":return`${n.after}${e}`;case"calculated":return`${n.calculated}${e}`;case"estimated":return`${n.estimated}${e}`;case"between":return s?`${n.betweenPrefix}${e}${n.betweenJoin}${s}`:`${n.betweenPrefix}${e}`;case"from_to":return s?`${n.fromPrefix}${e}${n.fromJoin}${s}`:e}}function K(e,i={}){if(!e)return"";let s=i.locale??"en",n=i.monthStyle??"short",l=i.includeQualifier??!0,o=V(e,s,n);if(!o)return e.raw?.trim()??"";let a=e.end?V(e.end,s,n):"";return l?fe(o,e.qualifier,a,pe(s)):a?`${o}\u2013${a}`:o}function X(e,i={}){let s=new Map,n=new Map,l=0,o=(a,r)=>{let c=r?.maxWidth??i.maxWidth??"",u=r?.maxHeight??i.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,r){return s.get(o(a,r))},async get(a,r){let c=o(a,r);if(s.has(c))return s.get(c)??null;let u=n.get(c);if(u)return u;let b=l,m=e.getMediaObjectUrl(a,{maxWidth:r?.maxWidth??i.maxWidth,maxHeight:r?.maxHeight??i.maxHeight,signal:r?.signal}).then(f=>b!==l?(e.revokeMediaObjectUrl(f),null):(s.set(c,f),f)).catch(f=>(b===l&&!$(f)&&s.set(c,null),null)).finally(()=>{n.get(c)===m&&n.delete(c)});return n.set(c,m),m},clear(){l+=1;for(let a of s.values())a&&e.revokeMediaObjectUrl(a);s.clear(),n.clear()}}}function $(e){return!!(e instanceof I&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Z(){let e=0,i=null,s=()=>{e+=1,i?.abort(),i=null},n=()=>{i?.abort();let l=++e,o=new AbortController;return i=o,{seq:l,signal:o.signal,isCurrent:()=>l===e&&!o.signal.aborted}};return{begin:n,cancel:s,async run(l){let o=n();try{let a=await l(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||$(a))return;throw a}}}}function W(e){return new Promise((i,s)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?i(n.result):s(new Error("Failed to encode blob as data URL"))},n.onerror=()=>s(n.error??new Error("FileReader error")),n.readAsDataURL(e)})}function me(e){return new Promise((i,s)=>{let n=new Image;n.onload=()=>{let l=n.naturalWidth||n.width,o=n.naturalHeight||n.height;if(l<=0||o<=0){s(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=l,a.height=o;let r=a.getContext("2d");if(!r){s(new Error("Could not obtain 2D canvas context"));return}r.drawImage(n,0,0);try{i(a.toDataURL("image/png"))}catch(c){s(c instanceof Error?c:new Error(String(c)))}},n.onerror=()=>s(new Error("Failed to load blob image")),n.src=e})}async function G(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let i=j(e);if(i)return W(i);if(typeof Image<"u"&&typeof document<"u")return me(e);let s=await fetch(e);if(!s.ok)throw new Error(`Failed to read blob URL (${s.status})`);return W(await s.blob())}var ge=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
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
  --oaks-surface-solid: #1e293b;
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
    flex-wrap: wrap;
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
.oaks-notice.oaks-notice-inline {
  position: static;
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  box-shadow: none;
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
`;function Y(e){let i=e==="dark"?"dark":"light";T(ge,"oaks-theme-tokens"),document.documentElement.dataset.theme=i,document.documentElement.style.colorScheme=i}function _(e,i){return{...e,...i??{}}}function ee(e){let i=new Map(e.people.map(f=>[f.id,f])),s=new Map(e.families.map(f=>[f.id,f])),n=new Map((e.events??[]).map(f=>[f.id,f])),l=new Map((e.places??[]).map(f=>[f.id,f])),o=new Map((e.notes??[]).map(f=>[f.id,f])),a=new Map((e.sources??[]).map(f=>[f.id,f])),r=new Map((e.citations??[]).map(f=>[f.id,f]));return{peopleById:i,familiesById:s,sourcesById:a,resolveEvent:f=>typeof f=="string"?n.get(f):f,resolvePlace:f=>f.place??(f.placeId?l.get(f.placeId):void 0),resolveNote:f=>typeof f=="string"?o.get(f):f,resolveCitation:f=>typeof f=="string"?r.get(f):f}}function te(e,i){let{peopleById:s,familiesById:n}=i,l=[],o=[],a=[],r=[],c=(u,b)=>{if(!b||b===e.id)return;let m=s.get(b);m&&!u.some(f=>f.id===m.id)&&u.push(m)};for(let u of e.parentFamilyIds){let b=n.get(u);if(b){c(l,b.partner1Id),c(l,b.partner2Id);for(let m of b.childIds)c(o,m)}}for(let u of e.spouseFamilyIds){let b=n.get(u);if(b){c(a,b.partner1Id),c(a,b.partner2Id);for(let m of b.childIds)c(r,m)}}return{parents:l,spouses:a,children:r,siblings:o}}function J(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function Q(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function ne(e,i){let{familiesById:s,peopleById:n,resolveEvent:l}=i,o=[];for(let a of e.events){let r=l(a);r&&o.push({event:r})}for(let a of e.spouseFamilyIds){let r=s.get(a);if(!r)continue;let c=r.partner1Id===e.id?r.partner2Id:r.partner1Id,u=c?n.get(c):void 0;for(let b of r.events){let m=l(b);m&&o.push({event:m,familyPartner:u})}}return o.sort((a,r)=>{let c=a.event.date?.year??J(a.event.type),u=r.event.date?.year??J(r.event.type);if(c!==u)return c-u;let b=a.event.date?.month??0,m=r.event.date?.month??0;if(b!==m)return b-m;let f=a.event.date?.day??0,S=r.event.date?.day??0;return f!==S?f-S:Q(a.event.type)-Q(r.event.type)}),o}function re(e,i,s){let n=[],l=new Set,o=a=>{for(let r of a??[]){let c=s.resolveCitation(r);c&&!l.has(c.id)&&(l.add(c.id),n.push(c))}};o(e.citations);for(let{event:a}of i)o(a.citations);return n}function L(e){let i=[],s=new Set,n=l=>{!l||s.has(l)||(s.add(l),i.push(l))};n(e.primaryMediaId);for(let l of e.mediaIds)n(l);return i}var oe={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",notFound:"Person not found.",loadError:"Could not load person profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",settingShowCoordinates:"Show place coordinates",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",notFound:"Nie znaleziono osoby.",loadError:"Nie uda\u0142o si\u0119 za\u0142adowa\u0107 profilu osoby.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",settingShowCoordinates:"Poka\u017C wsp\xF3\u0142rz\u0119dne miejsc",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function B(e){return e.toLowerCase().startsWith("pl")}function M(e){return B(e)?oe.pl:oe.en}var N={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function z(e){let i=M(e);return{sections:[{id:"display",title:i.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:i.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:i.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:i.settingShowSources,default:!0},{key:"showCoordinates",type:"boolean",label:i.settingShowCoordinates,default:!0}]}]}}function ie(e,i){return K(e,{locale:i})}var D=`:root {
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
  flex: 1 1 min(200px, 100%);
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
@media (max-width: 420px) {
  .pi-article {
    padding: 16px 16px 32px;
  }
  .pi-name {
    font-size: 22px;
  }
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
`;function R(e,i,s,n){if(i.length===0)return"";let l=i.map(o=>{let a=x(o.primaryName.full.trim()||s.unknownName);return n?`<span class="pi-print-chip">${a}</span>`:`<button type="button" class="family-link" data-person-id="${x(o.id)}">${a}</button>`}).join("");return`<div class="pi-family-group"><h3 class="pi-family-label">${x(e)}</h3><div class="pi-chip-row">${l}</div></div>`}function he(e,i,s,n,l){return e.map(({event:o,familyPartner:a})=>{let r=o.label||l.tags[o.type]||o.type,c=ie(o.date,s),u=i.resolvePlace(o),b=(n.showCoordinates??!0)&&u?.coordinates?` (${u.coordinates.lat.toFixed(4)}, ${u.coordinates.lng.toFixed(4)})`:"",m=u?.name?.trim()??"",f=m||b?`${m}${m?b:b.trim()}`:"",S=n.showNotes??!0?(o.notes??[]).map(y=>i.resolveNote(y)?.text).filter(y=>!!y):[],v=a?a.primaryName.full.trim()||l.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${x(r)}${v?` \u2014 ${x(v)}`:""}</strong>
          ${c?`<span class="pi-event-date">${x(c)}</span>`:""}
        </div>
        ${f?`<div class="pi-event-place">${x(f)}</div>`:""}
        ${o.description?`<div class="pi-event-desc">${x(o.description)}</div>`:""}
        ${S.map(y=>`<div class="pi-event-note">${x(y)}</div>`).join("")}
      </div>`}).join("")}function be(e,i,s,n){return!(s.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${x(n.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(l=>{let o=l.source??(l.sourceId?i.sourcesById.get(l.sourceId):void 0);return`<li>${[o?.title?`<strong>${x(o.title)}</strong>`:"",o?.author?x(o.author):"",l.page?x(l.page):"",l.text?`<em>${x(l.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||x(l.id)}</li>`}).join("")}
    </ul>
  </section>`}function xe(e,i,s){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${x(i.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(n=>{let l=n.label?.trim();return s?`<span class="pi-print-link">${l&&l!==n.url?`${x(l)}: ${x(n.url)}`:x(n.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${x(n.url)}" title="${x(n.url)}">${x(l||n.url)} <span aria-hidden="true">\u2197</span></button>`}).join("")}
    </div>
  </section>`}function O({hubData:e,mediaUrls:i,activePersonId:s,rootPersonId:n,locale:l,settings:o,forPrint:a}){let r=M(l);if(!s)return`<div class="pi-empty">${x(r.empty)}</div>`;let c=ee(e),u=c.peopleById.get(s);if(!u)return`<div class="pi-empty">${x(r.notFound)}</div>`;let b=te(u,c),m=ne(u,c),f=re(u,m,c),S=u.sex==="M"?r.sexM:u.sex==="F"?r.sexF:u.sex==="X"?r.sexX:r.sexU,v=u.primaryName.full.trim()||r.unknownName,y=L(u),E=y.map(g=>({mid:g,url:i.get(g)})).filter(g=>!!g.url).map(({mid:g,url:w})=>`<img class="pi-portrait" data-media-id="${x(g)}" src="${x(w)}" alt="${x(v)}"/>`).join(""),d=a?E?`<div class="pi-portraits">${E}</div>`:"":y.length>0?`<div class="pi-portraits" data-person-id="${x(u.id)}">${E}</div>`:"",t=he(m,c,l,o,r),p=o.showNotes??!0?(u.notes??[]).map(g=>c.resolveNote(g)?.text).filter(g=>!!g):[],h=[R(r.parents,b.parents,r,a),R(r.spouses,b.spouses,r,a),R(r.children,b.children,r,a),R(r.siblings,b.siblings,r,a)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${d}
      <div class="pi-header-body">
        <h1 class="pi-name">${x(v)}</h1>
        ${(u.alternateNames??[]).map(g=>({full:g.full.trim(),type:g.type})).filter(g=>g.full.length>0).map(g=>{let w=g.type?r.altNameTypes[g.type.toLowerCase()]??g.type:"";return`<div class="pi-alt-name">${x(g.full)}${w?` (${x(w)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${x(S)}</span>
          ${o.showIds??!0?`<span class="pi-badge pi-badge-mono">${x(r.idLabel)}: ${x(u.id)}</span>`:""}
          ${!a&&u.id!==n?`<button type="button" id="btn-set-root" class="pi-set-root">${x(r.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${h?`<section class="pi-section-first">
            <h2 class="pi-section-title">${x(r.immediateFamily)}</h2>
            ${h}
          </section>`:""}

    ${t?`<section class="pi-section">
            <h2 class="pi-section-title">${x(r.events)}</h2>
            ${t}
          </section>`:""}

    ${u.attributes&&u.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${x(r.attributes)}</h2>
            <dl class="pi-attr-list">
              ${u.attributes.map(g=>{let w=g.type.split(":")[0],k=r.tags[w]??g.type;return`<dt class="pi-attr-term">${x(k)}</dt><dd class="pi-attr-val">${x(g.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${p.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${x(r.notes)}</h2>
            ${p.map(g=>`<p class="pi-note">${x(g)}</p>`).join("")}
          </section>`:""}

    ${be(f,c,o,r)}
    ${xe(u,r,a)}
  </article>`}function ae(e,i,s,n){let l=e.querySelector(".pi-portraits");if(!l||l.dataset.personId!==i.id)return;let o=M(n),a=i.primaryName.full.trim()||o.unknownName,r=new Map;for(let u of Array.from(l.querySelectorAll("img.pi-portrait"))){let b=u.dataset.mediaId;b&&r.set(b,u)}let c=l.firstChild;for(let u of L(i)){let b=s.get(u);if(!b)continue;let m=r.get(u);if(!m)m=l.ownerDocument.createElement("img"),m.className="pi-portrait",m.dataset.mediaId=u,m.src=b,m.alt=a,l.insertBefore(m,c);else if(m.getAttribute("src")!==b&&(m.src=b),m.alt!==a&&(m.alt=a),m!==c)l.insertBefore(m,c);else{c=c.nextSibling;continue}c=m.nextSibling}}function se(e){return`<div class="pi-empty" role="alert">${x(M(e).loadError)}</div>`}function le(e){let{hubData:i,activePersonId:s,locale:n}=e,l=O({...e,forPrint:!0}),o=B(n)?"pl":"en",r=(s?i.people.find(b=>b.id===s):void 0)?.primaryName.full?.trim(),c=M(n),u=r?`${r} \u2014 ${c.printTitle}`:c.printTitle;return`<!DOCTYPE html><html lang="${o}" data-theme="light"><head><meta charset="utf-8"><title>${x(u)}</title><style>${D}body{margin:0;background:#fff;}</style></head><body>${l}</body></html>`}var we=4;function ce(e){Y(e),T(D,"person-info-styles")}function ve(){let e=null,i="en",s=null,n=null,l={...N},o={people:[],families:[]},a=null,r=!1,c=!1,u=null,b=Z();function m(){return n??s}function f(d){let t=new Map;if(!d||!a)return t;let p=o.people.find(h=>h.id===d);if(!p)return t;for(let h of L(p)){let g=a.peek(h);g&&t.set(h,g)}return t}function S(){c=!0,u=null;let d=document.getElementById("app");d&&(d.innerHTML=se(i))}function v(d,t){if(r||!a)return;let p=o.people.find(P=>P.id===d);if(!p)return;let h=a,g=L(p).filter(P=>h.peek(P)===void 0);if(g.length===0)return;let w=0,k=Math.min(we,g.length),C=async()=>{for(;w<g.length;){if(r||!t.isCurrent()||m()!==d)return;let P=g[w++];try{if(await h.get(P,{signal:t.signal})&&!r&&t.isCurrent()&&m()===d){let U=document.getElementById("app");U&&ae(U,p,f(d),i)}}catch(F){if($(F))return}}};for(let P=0;P<k;P++)C()}function y(){c=!1;let d=document.getElementById("app");if(!d)return;let t=m(),p=t!==u;u=t,d.innerHTML=O({hubData:o,mediaUrls:f(t),activePersonId:t,rootPersonId:s,locale:i,settings:l,forPrint:!1}),p&&(d.scrollTop=0);let h=d.querySelector("#btn-set-root");h&&t&&(h.onclick=()=>e?.setRootPerson(t));for(let g of Array.from(d.querySelectorAll(".family-link"))){let w=g.dataset.personId;g.onclick=()=>{n=w,e?.selectPerson(w),e&&E(e)}}for(let g of Array.from(d.querySelectorAll(".ext-link-btn"))){let w=g.dataset.url;g.onclick=()=>{t&&e?.openPersonLink(t,w).catch(()=>{})}}}async function E(d){await b.run(async t=>{if(r)return;let p=m();if(!p){o={people:[],families:[]},y();return}try{let h=await d.getPeople({ids:[p],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:t.signal});if(r||!t.isCurrent())return;o=h.data,y(),v(p,t)}catch(h){if(r||!t.isCurrent()||$(h))return;o={people:[],families:[]},S()}})}return{async onInit(d,t){return r=!1,u=null,e=t,a?.clear(),a=X(t,{maxWidth:480}),i=d.locale,ce(d.theme),s=d.rootPersonId,n=d.selectedPersonId??null,l=_(N,d.settings),await E(t),{settingsSchema:z(i),supportedExports:["print-html"]}},async onRootPersonChange(d,t){let p=m();s=d;let h=m();if(h!==null&&h===p&&o.people.some(g=>g.id===h)){y();return}await E(t)},async onSelectedPersonChange(d,t){let p=m();n=d;let h=m();h!==null&&h===p&&o.people.some(g=>g.id===h)||await E(t)},onSettingsChange(d){l=_(N,d),c||y()},onLocaleChange(d,t){i=d,t.setSettingsSchema(z(i)),c?S():y()},onThemeChange(d){ce(d)},async onExport(d){if(d==="print-html"){let t=m(),p=t?o.people.find(g=>g.id===t):void 0,h=new Map;if(p&&a){let g=a,w=await Promise.all(L(p).map(async k=>{let C=g.peek(k);if(C===void 0)try{C=await g.get(k)}catch{return null}if(!C)return null;if(C.startsWith("blob:"))try{return[k,await G(C)]}catch{return null}return[k,C]}));for(let k of w)k&&h.set(k[0],k[1])}return{mimeType:"text/html",data:le({hubData:o,mediaUrls:h,activePersonId:t,rootPersonId:s,locale:i,settings:l}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${d}`)},onDestroy(){r=!0,u=null,b.cancel(),a?.clear(),a=null,e=null;let d=document.getElementById("app");d&&(d.innerHTML="")}}}var ye=typeof globalThis.__vitest_worker__<"u";ye||H(ve());})();
