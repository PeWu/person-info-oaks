"use strict";(()=>{var M=class extends Error{code;retryable;constructor(n){super(n.message),this.name="OaksProtocolError",this.code=n.code,this.retryable=!!n.retryable}},H=new Map;function q(e){return H.get(e)}function V(e,n){let o=null,t=!1,a=0,i=null,c=new Map,d=new Map,r=new Set,p=null,f=null,m=(s,l)=>{!o||t||(l&&l.length>0?o.postMessage(s,l):o.postMessage(s))},u=s=>m(s),I=(s,l,g)=>{if(t||!o)return Promise.reject(new M({code:"CANCELLED",message:"Plugin session is not active"}));if(g?.aborted)return Promise.reject(new M({code:"CANCELLED",message:"Request aborted"}));let y=`p_${++a}`;return new Promise((S,P)=>{let T;if(g){let K=()=>{c.get(y)&&(c.delete(y),u({kind:"notification",method:"cancelRequest",params:{requestId:y}}),P(new M({code:"CANCELLED",message:"Request cancelled"})))};g.addEventListener("abort",K,{once:!0}),T=()=>g.removeEventListener("abort",K)}c.set(y,{resolve:S,reject:P,cleanupAbort:T}),m({kind:"request",requestId:y,method:s,params:l})})},A=s=>({get init(){return i??s},getPeople:(l,g)=>I("getPeople",l,g?.signal),getAncestors:(l,g)=>I("getAncestors",l,g?.signal),getDescendants:(l,g)=>I("getDescendants",l,g?.signal),getAll:l=>I("getAll",{},l?.signal),getMedia:(l,g)=>I("getMedia",l,g?.signal),async getMediaObjectUrl(l,g){let y=await I("getMedia",{mediaId:l,maxWidth:g?.maxWidth,maxHeight:g?.maxHeight},g?.signal),S=new Blob([y.data],{type:y.mimeType||"application/octet-stream"}),P=URL.createObjectURL(S);return r.add(P),H.set(P,S),P},revokeMediaObjectUrl(l){if(r.delete(l)){H.delete(l);try{URL.revokeObjectURL(l)}catch{}}},openPersonLink:(l,g)=>I("openPersonLink",{personId:l,url:g}),selectPerson:l=>u({kind:"notification",method:"selectPerson",params:{personId:l}}),setRootPerson:l=>u({kind:"notification",method:"requestRootPerson",params:{personId:l}}),setPluginState:l=>u({kind:"notification",method:"updatePluginState",params:{pluginState:l}}),setSettingsSchema:l=>u({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:l}}),reportFatalError:(l,g)=>u({kind:"notification",method:"fatalError",params:{message:l,stack:g}})}),k=null,$=!1,h=[],w=Promise.resolve(),C=async s=>{if(!t)try{switch(s.method){case"setRootPerson":{i&&(i={...i,rootPersonId:s.params.personId}),k&&e.onRootPersonChange&&await e.onRootPersonChange(s.params.personId,k);break}case"setSelectedPerson":{i&&(i={...i,selectedPersonId:s.params.personId}),k&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(s.params.personId,k);break}case"setSettings":{i&&(i={...i,settings:s.params.settings}),k&&e.onSettingsChange&&await e.onSettingsChange(s.params.settings,k);break}case"setLocale":{i&&(i={...i,locale:s.params.locale}),k&&e.onLocaleChange&&await e.onLocaleChange(s.params.locale,k);break}case"setTheme":{i&&(i={...i,theme:s.params.theme}),k&&e.onThemeChange&&await e.onThemeChange(s.params.theme,k);break}}}catch(l){let g=l instanceof Error?l.message:String(l),y=l instanceof Error?l.stack:void 0;u({kind:"notification",method:"fatalError",params:{message:g,stack:y}})}},v=s=>{w=w.then(()=>C(s))},E=async s=>{if(t)return;let l=s.data;if(!(!l||typeof l!="object")){if(l.kind==="response"){let g=c.get(l.requestId);if(!g)return;c.delete(l.requestId),g.cleanupAbort?.();let y=l.payload;y.ok?g.resolve(y.result):g.reject(new M(y.error));return}if(l.kind==="request"&&l.method==="export"){if(!k||!e.onExport){m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${l.params.format}" is not implemented`}}});return}let g=new AbortController;d.set(l.requestId,g);try{let y=await e.onExport(l.params.format,l.params.options,k,g.signal);if(g.signal.aborted){m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let S=y.data instanceof ArrayBuffer?[y.data]:[];m({kind:"response",requestId:l.requestId,payload:{ok:!0,result:y}},S)}catch(y){if(g.signal.aborted||y instanceof DOMException&&y.name==="AbortError"){m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let S=y instanceof Error?y.message:String(y),P=y instanceof M?{code:y.code,message:y.message,...y.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:S};m({kind:"response",requestId:l.requestId,payload:{ok:!1,error:P}})}finally{d.get(l.requestId)===g&&d.delete(l.requestId)}return}if(l.kind==="notification"){if(l.method==="cancelRequest"){let g=d.get(l.params.requestId);g&&(g.abort(),d.delete(l.params.requestId));return}if(l.method==="init"){try{i=l.params,k=A(l.params);let g=await e.onInit(l.params,k);if(t)return;u({kind:"notification",method:"ready",params:g}),$=!0;let y=h.splice(0);for(let S of y)v(S)}catch(g){let y=g instanceof Error?g.message:String(g),S=g instanceof Error?g.stack:void 0;u({kind:"notification",method:"fatalError",params:{message:y,stack:S}})}return}$?v(l):h.push(l)}}},x=s=>{o||t||(o=s,o.onmessage=l=>{E(l)},o.start(),u({kind:"notification",method:"booted"}))};if(n?.port)x(n.port);else if(typeof window<"u")if(window.__OAKS_PORT__)x(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(x),p=s=>{if(s.source!==window.parent)return;let l=s.data;!l||l.type!=="oaks:bootstrap"||l.protocolVersion!=="1"||!s.ports?.[0]||(p&&(window.removeEventListener("message",p),p=null),x(s.ports[0]))},window.addEventListener("message",p);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(f=s=>{if(t||!o||s.defaultPrevented)return;let l=s.target;if(l){let T=l.tagName?.toUpperCase();if(T==="INPUT"||T==="TEXTAREA"||T==="SELECT"||l.isContentEditable||l.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let g=s.key==="Escape"&&!s.ctrlKey&&!s.metaKey&&!s.altKey,y=s.key==="/"&&!s.ctrlKey&&!s.metaKey&&!s.altKey,S=(s.key==="k"||s.key==="K")&&(s.metaKey||s.ctrlKey)&&!s.altKey,P=s.altKey&&!s.ctrlKey&&!s.metaKey&&(s.key==="1"||s.key==="2"||s.key==="3"||s.code==="Digit1"||s.code==="Digit2"||s.code==="Digit3");!g&&!y&&!S&&!P||(s.preventDefault(),u({kind:"notification",method:"hostShortcut",params:{key:s.key,...s.code?{code:s.code}:{},...s.ctrlKey?{ctrlKey:!0}:{},...s.metaKey?{metaKey:!0}:{},...s.altKey?{altKey:!0}:{},...s.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",f)),{destroy(){if(!t){if(t=!0,h.length=0,typeof window<"u"&&(p&&(window.removeEventListener("message",p),p=null),f&&(window.removeEventListener("keydown",f),f=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let s=window.__OAKS_PORT_CALLBACKS__.indexOf(x);s!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(s,1)}for(let[,s]of d)s.abort();d.clear();for(let[,s]of c)s.cleanupAbort?.(),s.reject(new M({code:"CANCELLED",message:"Plugin destroyed"}));c.clear();for(let s of r){H.delete(s);try{URL.revokeObjectURL(s)}catch{}}if(r.clear(),o){try{o.close()}catch{}o=null}e.onDestroy?.()}}}}var be={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function b(e){return e.replace(/[&<>"']/g,n=>be[n]??n)}function D(e,n){if(n){let t=document.getElementById(n);if(t&&t.tagName.toLowerCase()==="style")return t.textContent=e,t}let o=document.createElement("style");return n&&(o.id=n),o.textContent=e,(document.head??document.documentElement).appendChild(o),o}var W={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},he={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function xe(e,n=!1){if(n)return he;let o=e.toLowerCase().split(/[-_]/)[0]??"en";return W[o]??W.en}function ye(e,n){let o=new Date(0);return o.setUTCFullYear(e??2e3,n,0),o.getUTCDate()}function X(e,n,o){let{year:t,month:a,day:i}=e;if(t===void 0&&a===void 0&&i===void 0)return"";if(t!==void 0&&a===void 0&&i===void 0)return String(t);if(a!==void 0&&Number.isInteger(a)&&a>=1&&a<=12){let c=ye(t,a),d=i!==void 0&&Number.isInteger(i)&&i>=1&&i<=c?i:void 0;if(o==="numeric"){let r=String(a).padStart(2,"0"),p=d!==void 0?String(d).padStart(2,"0"):"";return t!==void 0&&p?`${t}-${r}-${p}`:t!==void 0?`${t}-${r}`:p?`${r}-${p}`:r}try{let r=new Date(0);r.setUTCFullYear(t??2e3,a-1,d??1);let p={timeZone:"UTC",month:o,...t!==void 0?{year:"numeric"}:{},...d!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(n,p).format(r)}catch{let r=String(a).padStart(2,"0"),p=d!==void 0?`-${String(d).padStart(2,"0")}`:"";return t!==void 0?`${t}-${r}${p}`:`${r}${p}`}}return t!==void 0?String(t):""}function we(e,n,o,t){if(!n||n==="exact")return o?`${e}\u2013${o}`:e;switch(n){case"about":return`${t.about}${e}`;case"before":return`${t.before}${e}`;case"after":return`${t.after}${e}`;case"calculated":return`${t.calculated}${e}`;case"estimated":return`${t.estimated}${e}`;case"between":return o?`${t.betweenPrefix}${e}${t.betweenJoin}${o}`:`${t.betweenPrefix}${e}`;case"from_to":return o?`${t.fromPrefix}${e}${t.fromJoin}${o}`:e}}function G(e,n={}){if(!e)return"";let o=n.locale??"en",t=!!n.compact,a=n.monthStyle??(t?"numeric":"short"),i=n.includeQualifier??!0,c=X(e,o,a);if(!c)return e.raw?.trim()??"";let d=e.end?X(e.end,o,a):"";return i?we(c,e.qualifier,d,xe(o,t)):d?`${c}\u2013${d}`:c}function Z(e,n={}){let o=new Map,t=new Map,a=0,i=(c,d)=>{let r=d?.maxWidth??n.maxWidth??"",p=d?.maxHeight??n.maxHeight??"";return`${c}@${r}x${p}`};return{peek(c,d){return o.get(i(c,d))},async get(c,d){let r=i(c,d);if(o.has(r))return o.get(r)??null;let p=t.get(r);if(p)return p;let f=a,m=e.getMediaObjectUrl(c,{maxWidth:d?.maxWidth??n.maxWidth,maxHeight:d?.maxHeight??n.maxHeight,signal:d?.signal}).then(u=>f!==a?(e.revokeMediaObjectUrl(u),null):(o.set(r,u),u)).catch(u=>(f===a&&!R(u)&&o.set(r,null),null)).finally(()=>{t.get(r)===m&&t.delete(r)});return t.set(r,m),m},clear(){a+=1;for(let c of o.values())c&&e.revokeMediaObjectUrl(c);o.clear(),t.clear()}}}function R(e){return!!(e instanceof M&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function J(){let e=0,n=null,o=()=>{e+=1,n?.abort(),n=null},t=()=>{n?.abort();let a=++e,i=new AbortController;return n=i,{seq:a,signal:i.signal,isCurrent:()=>a===e&&!i.signal.aborted}};return{begin:t,cancel:o,async run(a){let i=t();try{let c=await a(i);return i.isCurrent()?c:void 0}catch(c){if(!i.isCurrent()||R(c))return;throw c}}}}function Y(e){return new Promise((n,o)=>{let t=new FileReader;t.onload=()=>{typeof t.result=="string"?n(t.result):o(new Error("Failed to encode blob as data URL"))},t.onerror=()=>o(t.error??new Error("FileReader error")),t.readAsDataURL(e)})}function ve(e){return new Promise((n,o)=>{let t=new Image;t.onload=()=>{let a=t.naturalWidth||t.width,i=t.naturalHeight||t.height;if(a<=0||i<=0){o(new Error("Image has zero dimensions"));return}let c=document.createElement("canvas");c.width=a,c.height=i;let d=c.getContext("2d");if(!d){o(new Error("Could not obtain 2D canvas context"));return}d.drawImage(t,0,0);try{n(c.toDataURL("image/png"))}catch(r){o(r instanceof Error?r:new Error(String(r)))}},t.onerror=()=>o(new Error("Failed to load blob image")),t.src=e})}async function Q(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let n=q(e);if(n)return Y(n);if(typeof Image<"u"&&typeof document<"u")return ve(e);let o=await fetch(e);if(!o.ok)throw new Error(`Failed to read blob URL (${o.status})`);return Y(await o.blob())}var ke=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-secondary: #334155;
  --oaks-text-muted: #475569;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-error-bg: #fef2f2;
  --oaks-error-border: #fca5a5;
  --oaks-error-text: #991b1b;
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
  --oaks-text-secondary: #cbd5e1;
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
  --oaks-error-bg: #450a0a;
  --oaks-error-border: #dc2626;
  --oaks-error-text: #fecaca;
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
@media (pointer: coarse) {
  .oaks-toolbar-btn {
    min-width: 44px;
    height: 44px;
  }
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
  flex: 0 1 auto;
  max-width: 100%;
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
@media (max-width: 480px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    flex-wrap: wrap;
    overflow: hidden;
  }
  .oaks-pill-btn {
    white-space: normal;
    text-align: center;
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
  user-select: text;
}
.oaks-notice.oaks-notice-warn {
  background: var(--oaks-warn-bg);
  border-color: var(--oaks-warn-border);
  color: var(--oaks-warn-text);
}
.oaks-notice.oaks-notice-error {
  background: var(--oaks-error-bg);
  border-color: var(--oaks-error-border);
  color: var(--oaks-error-text);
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
  user-select: text;
}
`;function ee(e){let n=e==="dark"?"dark":"light";D(ke,"oaks-theme-tokens"),document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n}function _(e,n){let o={...e};if(n)for(let[t,a]of Object.entries(n))a!==void 0&&(o[t]=a);return o}function te(e){let n=globalThis;return typeof window>"u"||n.__vitest_worker__||n.process?.env?.VITEST?null:V(e())}function oe(e){let n=new Map(e.people.map(u=>[u.id,u])),o=new Map(e.families.map(u=>[u.id,u])),t=new Map((e.events??[]).map(u=>[u.id,u])),a=new Map((e.places??[]).map(u=>[u.id,u])),i=new Map((e.notes??[]).map(u=>[u.id,u])),c=new Map((e.sources??[]).map(u=>[u.id,u])),d=new Map((e.citations??[]).map(u=>[u.id,u]));return{peopleById:n,familiesById:o,sourcesById:c,resolveEvent:u=>typeof u=="string"?t.get(u):u,resolvePlace:u=>u.place??(u.placeId?a.get(u.placeId):void 0),resolveNote:u=>typeof u=="string"?i.get(u):u,resolveCitation:u=>typeof u=="string"?d.get(u):u}}function ie(e,n){let{peopleById:o,familiesById:t}=n,a=[],i=[],c=[],d=[],r=(p,f)=>{if(!f||f===e.id)return;let m=o.get(f);m&&!p.some(u=>u.id===m.id)&&p.push(m)};for(let p of e.parentFamilyIds){let f=t.get(p);if(f){r(a,f.partner1Id),r(a,f.partner2Id);for(let m of f.childIds)r(i,m)}}for(let p of e.spouseFamilyIds){let f=t.get(p);if(f){r(c,f.partner1Id),r(c,f.partner2Id);for(let m of f.childIds)r(d,m)}}return{parents:a,spouses:c,children:d,siblings:i}}function ne(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function re(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function ae(e,n){let{familiesById:o,peopleById:t,resolveEvent:a}=n,i=[];for(let c of e.events){let d=a(c);d&&i.push({event:d})}for(let c of e.spouseFamilyIds){let d=o.get(c);if(!d)continue;let r=d.partner1Id===e.id?d.partner2Id:d.partner1Id,p=r?t.get(r):void 0;for(let f of d.events){let m=a(f);m&&i.push({event:m,familyPartner:p})}}return i.sort((c,d)=>{let r=c.event.date?.year??ne(c.event.type),p=d.event.date?.year??ne(d.event.type);if(r!==p)return r-p;let f=c.event.date?.month??0,m=d.event.date?.month??0;if(f!==m)return f-m;let u=c.event.date?.day??0,I=d.event.date?.day??0;return u!==I?u-I:re(c.event.type)-re(d.event.type)}),i}function se(e,n,o){let t=[],a=new Set,i=c=>{for(let d of c??[]){let r=o.resolveCitation(d);r&&!a.has(r.id)&&(a.add(r.id),t.push(r))}};i(e.citations);for(let{event:c}of n)i(c.citations);return t}function N(e){let n=[],o=new Set,t=a=>{!a||o.has(a)||(o.add(a),n.push(a))};t(e.primaryMediaId);for(let a of e.mediaIds)t(a);return n}var le={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",notFound:"Person not found.",loadError:"Could not load person profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",settingShowCoordinates:"Show place coordinates",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",notFound:"Nie znaleziono osoby.",loadError:"Nie uda\u0142o si\u0119 za\u0142adowa\u0107 profilu osoby.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",settingShowCoordinates:"Poka\u017C wsp\xF3\u0142rz\u0119dne miejsc",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function F(e){return e.toLowerCase().startsWith("pl")}function L(e){return F(e)?le.pl:le.en}var B={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function O(e){let n=L(e);return{sections:[{id:"display",title:n.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:n.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:n.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:n.settingShowSources,default:!0},{key:"showCoordinates",type:"boolean",label:n.settingShowCoordinates,default:!0}]}]}}function ce(e,n){return G(e,{locale:n})}var U=`:root {
  color-scheme: light;
  --pi-bg: var(--oaks-bg, #ffffff);
  --pi-subtle: var(--oaks-surface-solid, var(--oaks-canvas, #f8fafc));
  --pi-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pi-text: var(--oaks-text, #0f172a);
  --pi-text-secondary: var(--oaks-text-secondary, #334155);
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
  --pi-subtle: var(--oaks-surface-solid, var(--oaks-surface, #1e293b));
  --pi-surface-hover: var(--oaks-surface-hover, #334155);
  --pi-text: var(--oaks-text, #f1f5f9);
  --pi-text-secondary: var(--oaks-text-secondary, #cbd5e1);
  --pi-text-muted: var(--oaks-text-muted, #94a3b8);
  --pi-border: var(--oaks-border, #334155);
  --pi-border-strong: var(--oaks-border-strong, #475569);
  --pi-accent: var(--oaks-accent, #60a5fa);
  --pi-accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.16));
  --pi-accent-text: var(--oaks-accent-text, #93c5fd);
  --pi-badge-bg: var(--oaks-surface-solid, var(--oaks-surface, #1e293b));
  --pi-badge-text: var(--pi-text-secondary);
}
html,
body {
  height: 100%;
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
}
.pi-section + .pi-section {
  padding-top: 16px;
  border-top: 1px solid var(--pi-border);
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
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 8px;
  font-size: 13px;
  color: var(--pi-text-muted);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.pi-event-coords {
  font-size: 11.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--pi-text-muted);
  opacity: 0.8;
  white-space: nowrap;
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
@page {
  margin: 14mm;
}
@media (max-width: 420px) {
  .pi-article {
    padding: 16px 16px 32px;
  }
  .pi-name {
    font-size: 22px;
  }
  .pi-event-place--named .pi-event-coords {
    display: none;
  }
  .pi-attr-list {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .pi-attr-val {
    margin-bottom: 6px;
  }
}
@media print {
  .pi-event-place--named .pi-event-coords {
    display: inline;
  }
  .pi-event,
  .pi-family-group,
  .pi-sources li {
    break-inside: avoid;
  }
  .pi-section-title {
    break-after: avoid;
  }
}
`;function z(e,n,o,t){if(n.length===0)return"";let a=n.map(i=>{let c=b(i.primaryName?.full?.trim()||o.unknownName);return t?`<span class="pi-print-chip">${c}</span>`:`<button type="button" class="family-link" data-person-id="${b(i.id)}">${c}</button>`}).join("");return`<div class="pi-family-group"><h3 class="pi-family-label">${b(e)}</h3><div class="pi-chip-row">${a}</div></div>`}function Ee(e,n,o,t,a){return e.map(({event:i,familyPartner:c})=>{let d=i.label||a.tags[i.type]||i.type,r=ce(i.date,o),p=n.resolvePlace(i),f=(t.showCoordinates??!0)&&p?.coordinates?`${p.coordinates.lat.toFixed(4)}, ${p.coordinates.lng.toFixed(4)}`:"",m=p?.name?.trim()??"",u="";if(m&&f){let k=`${m} (${f})`;u=`<div class="pi-event-place pi-event-place--named" title="${b(k)}"><span class="pi-event-place-name">${b(m)}</span><span class="pi-event-coords">${b(f)}</span></div>`}else m?u=`<div class="pi-event-place"><span class="pi-event-place-name">${b(m)}</span></div>`:f&&(u=`<div class="pi-event-place"><span class="pi-event-coords">${b(f)}</span></div>`);let I=t.showNotes??!0?(i.notes??[]).map(k=>n.resolveNote(k)?.text).filter(k=>!!k):[],A=c?c.primaryName?.full?.trim()||a.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${b(d)}${A?` \u2014 ${b(A)}`:""}</strong>
          ${r?`<span class="pi-event-date">${b(r)}</span>`:""}
        </div>
        ${u}
        ${i.description?`<div class="pi-event-desc">${b(i.description)}</div>`:""}
        ${I.map(k=>`<div class="pi-event-note">${b(k)}</div>`).join("")}
      </div>`}).join("")}function Ce(e,n,o,t){return!(o.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${b(t.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(a=>{let i=a.source??(a.sourceId?n.sourcesById.get(a.sourceId):void 0);return`<li>${[i?.title?`<strong>${b(i.title)}</strong>`:"",i?.author?b(i.author):"",a.page?b(a.page):"",a.text?`<em>${b(a.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||b(a.id)}</li>`}).join("")}
    </ul>
  </section>`}function Se(e,n,o){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${b(n.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(t=>{let a=t.label?.trim();return o?`<span class="pi-print-link">${a&&a!==t.url?`${b(a)}: ${b(t.url)}`:b(t.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${b(t.url)}" title="${b(t.url)}">${b(a||t.url)} <span aria-hidden="true">\u2197</span></button>`}).join("")}
    </div>
  </section>`}function j({hubData:e,mediaUrls:n,activePersonId:o,rootPersonId:t,locale:a,settings:i,forPrint:c,errorMessage:d=null}){if(d)return`<div class="pi-empty" role="alert">${b(d)}</div>`;let r=L(a);if(!o)return`<div class="pi-empty">${b(r.empty)}</div>`;let p=oe(e),f=p.peopleById.get(o);if(!f)return`<div class="pi-empty">${b(r.notFound)}</div>`;let m=ie(f,p),u=ae(f,p),I=se(f,u,p),A=f.sex==="M"?r.sexM:f.sex==="F"?r.sexF:f.sex==="X"?r.sexX:r.sexU,k=f.primaryName?.full?.trim()||r.unknownName,$=N(f),h=$.map(x=>({mid:x,url:n.get(x)})).filter(x=>!!x.url).map(({mid:x,url:s})=>`<img class="pi-portrait" data-media-id="${b(x)}" src="${b(s)}" alt="${b(k)}"/>`).join(""),w=c?h?`<div class="pi-portraits">${h}</div>`:"":$.length>0?`<div class="pi-portraits" data-person-id="${b(f.id)}">${h}</div>`:"",C=Ee(u,p,a,i,r),v=i.showNotes??!0?(f.notes??[]).map(x=>p.resolveNote(x)?.text).filter(x=>!!x):[],E=[z(r.parents,m.parents,r,c),z(r.spouses,m.spouses,r,c),z(r.children,m.children,r,c),z(r.siblings,m.siblings,r,c)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${w}
      <div class="pi-header-body">
        <h1 class="pi-name">${b(k)}</h1>
        ${(f.alternateNames??[]).map(x=>({full:x?.full?.trim()??"",type:x?.type})).filter(x=>x.full.length>0).map(x=>{let s=x.type?r.altNameTypes[x.type.toLowerCase()]??x.type:"";return`<div class="pi-alt-name">${b(x.full)}${s?` (${b(s)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${b(A)}</span>
          ${i.showIds??!0?`<span class="pi-badge pi-badge-mono">${b(r.idLabel)}: ${b(f.id)}</span>`:""}
          ${!c&&f.id!==t?`<button type="button" id="btn-set-root" class="pi-set-root">${b(r.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${E?`<section class="pi-section">
            <h2 class="pi-section-title">${b(r.immediateFamily)}</h2>
            ${E}
          </section>`:""}

    ${C?`<section class="pi-section">
            <h2 class="pi-section-title">${b(r.events)}</h2>
            ${C}
          </section>`:""}

    ${f.attributes&&f.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${b(r.attributes)}</h2>
            <dl class="pi-attr-list">
              ${f.attributes.map(x=>{let s=x.type.split(":")[0],l=r.tags[s]??x.type;return`<dt class="pi-attr-term">${b(l)}</dt><dd class="pi-attr-val">${b(x.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${v.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${b(r.notes)}</h2>
            ${v.map(x=>`<p class="pi-note">${b(x)}</p>`).join("")}
          </section>`:""}

    ${Ce(I,p,i,r)}
    ${Se(f,r,c)}
  </article>`}function de(e,n,o,t){let a=e.querySelector(".pi-portraits");if(!a||a.dataset.personId!==n.id)return;let i=L(t),c=n.primaryName?.full?.trim()||i.unknownName,d=new Map;for(let p of Array.from(a.querySelectorAll("img.pi-portrait"))){let f=p.dataset.mediaId;f&&d.set(f,p)}let r=a.firstChild;for(let p of N(n)){let f=o.get(p);if(!f)continue;let m=d.get(p);if(!m)m=a.ownerDocument.createElement("img"),m.className="pi-portrait",m.dataset.mediaId=p,m.src=f,m.alt=c,a.insertBefore(m,r);else if(m.getAttribute("src")!==f&&(m.src=f),m.alt!==c&&(m.alt=c),m!==r)a.insertBefore(m,r);else{r=r.nextSibling;continue}r=m.nextSibling}}function ue(e){return`<div class="pi-empty" role="alert">${b(L(e).loadError)}</div>`}function fe(e){let{hubData:n,activePersonId:o,locale:t}=e,a=j({...e,forPrint:!0}),i=F(t)?"pl":"en",d=(o?n.people.find(f=>f.id===o):void 0)?.primaryName?.full?.trim(),r=L(t),p=d?`${d} \u2014 ${r.printTitle}`:r.printTitle;return`<!DOCTYPE html><html lang="${i}" data-theme="light"><head><meta charset="utf-8"><title>${b(p)}</title><style>${U}body{margin:0;background:#fff;}</style></head><body>${a}</body></html>`}var pe=4;function me(e){ee(e),D(U,"person-info-styles")}function Ie(){let e=null,n="en",o=null,t=null,a={...B},i={people:[],families:[]},c=null,d=!1,r=!1,p=null,f=J();function m(){return t??o}function u(h){let w=new Map;if(!h||!c)return w;let C=i.people.find(v=>v.id===h);if(!C)return w;for(let v of N(C)){let E=c.peek(v);E&&w.set(v,E)}return w}function I(){r=!0,p=null;let h=document.getElementById("app");h&&(h.innerHTML=ue(n))}function A(h,w){if(d||!c)return;let C=i.people.find(g=>g.id===h);if(!C)return;let v=c,E=N(C).filter(g=>v.peek(g)===void 0);if(E.length===0)return;let x=0,s=Math.min(pe,E.length),l=async()=>{for(;x<E.length;){if(d||!w.isCurrent()||m()!==h)return;let g=E[x++];try{if(await v.get(g,{signal:w.signal})&&!d&&w.isCurrent()&&m()===h){let S=document.getElementById("app");S&&de(S,C,u(h),n)}}catch(y){if(R(y))return}}};for(let g=0;g<s;g++)l()}function k(){r=!1;let h=document.getElementById("app");if(!h)return;let w=m(),C=w!==p;p=w,h.innerHTML=j({hubData:i,mediaUrls:u(w),activePersonId:w,rootPersonId:o,locale:n,settings:a,forPrint:!1}),C&&(h.scrollTop=0);let v=h.querySelector("#btn-set-root");v&&w&&(v.onclick=()=>e?.setRootPerson(w));for(let E of Array.from(h.querySelectorAll(".family-link"))){let x=E.dataset.personId;E.onclick=()=>{t=x,e?.selectPerson(x),e&&$(e)}}for(let E of Array.from(h.querySelectorAll(".ext-link-btn"))){let x=E.dataset.url;E.onclick=()=>{w&&e?.openPersonLink(w,x).catch(()=>{})}}}async function $(h){await f.run(async w=>{if(d)return;let C=m();if(!C){i={people:[],families:[]},k();return}try{let v=await h.getPeople({ids:[C],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:w.signal});if(d||!w.isCurrent())return;i=v.data,k(),A(C,w)}catch(v){if(d||!w.isCurrent()||R(v))return;i={people:[],families:[]},I()}})}return{async onInit(h,w){return d=!1,p=null,e=w,c?.clear(),c=Z(w,{maxWidth:480}),n=h.locale,me(h.theme),o=h.rootPersonId,t=h.selectedPersonId??null,a=_(B,h.settings),await $(w),{settingsSchema:O(n),supportedExports:["print-html"]}},async onRootPersonChange(h,w){if(d)return;let C=m();o=h;let v=m();if(v!==null&&v===C&&i.people.some(E=>E.id===v)){k();return}await $(w)},async onSelectedPersonChange(h,w){if(d)return;let C=m();t=h;let v=m();v!==null&&v===C&&i.people.some(E=>E.id===v)||await $(w)},onSettingsChange(h){d||(a=_(B,h),r||k())},onLocaleChange(h,w){d||(n=h,w.setSettingsSchema(O(n)),r?I():k())},onThemeChange(h){d||me(h)},async onExport(h){if(d)throw new Error("Plugin is destroyed");if(h==="print-html"){let w=m(),C=!r&&w?i.people.find(E=>E.id===w):void 0,v=new Map;if(C&&c){let E=c,x=N(C),s=0,l=Math.min(pe,x.length),g=async()=>{for(;s<x.length;){if(d)return;let y=x[s++],S=E.peek(y);if(S===void 0)try{S=await E.get(y)}catch{continue}if(!(!S||d))if(S.startsWith("blob:"))try{v.set(y,await Q(S))}catch{}else v.set(y,S)}};await Promise.all(Array.from({length:l},()=>g()))}return{mimeType:"text/html",data:fe({hubData:i,mediaUrls:v,activePersonId:w,rootPersonId:o,locale:n,settings:a,errorMessage:r?L(n).loadError:null}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${h}`)},onDestroy(){d=!0,p=null,f.cancel(),c?.clear(),c=null,e=null;let h=document.getElementById("app");h&&(h.innerHTML=""),document.getElementById("person-info-styles")?.remove()}}}te(Ie);})();
