"use strict";(()=>{var T=class extends Error{code;retryable;constructor(n){super(n.message),this.name="OaksProtocolError",this.code=n.code,this.retryable=!!n.retryable}},_=new Map;function Y(e){return _.get(e)}function Z(e,n){let s=null,r=t=>{n?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=t)},a=!1,c=0,l=null,f=new Map,u=new Map,o=new Set,m=null,g=null,d=(t,i)=>{!s||a||(i&&i.length>0?s.postMessage(t,i):s.postMessage(t))},v=t=>d(t),I=(t,i,p)=>{if(a||!s)return Promise.reject(new T({code:"CANCELLED",message:"Plugin session is not active"}));if(p?.aborted)return Promise.reject(new T({code:"CANCELLED",message:"Request aborted"}));let x=`p_${++c}`;return new Promise((k,P)=>{let M;if(p){let R=()=>{f.get(x)&&(f.delete(x),v({kind:"notification",method:"cancelRequest",params:{requestId:x}}),P(new T({code:"CANCELLED",message:"Request cancelled"})))};p.addEventListener("abort",R,{once:!0}),M=()=>p.removeEventListener("abort",R)}f.set(x,{resolve:k,reject:P,cleanupAbort:M}),d({kind:"request",requestId:x,method:t,params:i})})},$=t=>({get init(){return l??t},getPeople:(i,p)=>I("getPeople",i,p?.signal),getAncestors:(i,p)=>I("getAncestors",i,p?.signal),getDescendants:(i,p)=>I("getDescendants",i,p?.signal),getAll:i=>I("getAll",{},i?.signal),getMedia:(i,p)=>I("getMedia",i,p?.signal),async getMediaObjectUrl(i,p){let x=await I("getMedia",{mediaId:i,maxWidth:p?.maxWidth,maxHeight:p?.maxHeight},p?.signal),k=new Blob([x.data],{type:x.mimeType||"application/octet-stream"}),P=URL.createObjectURL(k);return o.add(P),_.set(P,k),P},revokeMediaObjectUrl(i){if(o.delete(i)){_.delete(i);try{URL.revokeObjectURL(i)}catch{}}},openPersonLink:(i,p)=>I("openPersonLink",{personId:i,url:p}),selectPerson:i=>v({kind:"notification",method:"selectPerson",params:{personId:i}}),setRootPerson:i=>v({kind:"notification",method:"requestRootPerson",params:{personId:i}}),setPluginState:i=>v({kind:"notification",method:"updatePluginState",params:{pluginState:i}}),setSettingsSchema:i=>v({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:i}}),reportFatalError:(i,p)=>v({kind:"notification",method:"fatalError",params:{message:i,stack:p}})}),C=null,N=!1,S=[],A=Promise.resolve(),h=async t=>{if(!a)try{switch(t.method){case"setRootPerson":{l&&(l={...l,rootPersonId:t.params.personId}),C&&e.onRootPersonChange&&await e.onRootPersonChange(t.params.personId,C);break}case"setSelectedPerson":{l&&(l={...l,selectedPersonId:t.params.personId}),C&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(t.params.personId,C);break}case"setSettings":{l&&(l={...l,settings:t.params.settings}),C&&e.onSettingsChange&&await e.onSettingsChange(t.params.settings,C);break}case"setLocale":{r(t.params.locale),l&&(l={...l,locale:t.params.locale}),C&&e.onLocaleChange&&await e.onLocaleChange(t.params.locale,C);break}case"setTheme":{l&&(l={...l,theme:t.params.theme}),C&&e.onThemeChange&&await e.onThemeChange(t.params.theme,C);break}}}catch(i){let p=i instanceof Error?i.message:String(i),x=i instanceof Error?i.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:p,stack:x}})}},y=t=>{A=A.then(()=>h(t))},E=async t=>{if(a)return;let i=t.data;if(!(!i||typeof i!="object")){if(i.kind==="response"){let p=f.get(i.requestId);if(!p)return;f.delete(i.requestId),p.cleanupAbort?.();let x=i.payload;x.ok?p.resolve(x.result):p.reject(new T(x.error));return}if(i.kind==="request"&&i.method==="export"){if(!C||!e.onExport){d({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${i.params.format}" is not implemented`}}});return}let p=new AbortController;u.set(i.requestId,p);try{let x=p.signal;if(await new Promise(M=>{let R=()=>{x.removeEventListener("abort",R),M()};x.addEventListener("abort",R,{once:!0}),A.then(R)}),x.aborted)throw new DOMException("Export cancelled","AbortError");let k=await e.onExport(i.params.format,i.params.options,C,p.signal);if(p.signal.aborted){d({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let P=k.data instanceof ArrayBuffer?[k.data]:[];d({kind:"response",requestId:i.requestId,payload:{ok:!0,result:k}},P)}catch(x){if(p.signal.aborted||x instanceof DOMException&&x.name==="AbortError"){d({kind:"response",requestId:i.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let k=x instanceof Error?x.message:String(x),P=x instanceof T?{code:x.code,message:x.message,...x.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:k};d({kind:"response",requestId:i.requestId,payload:{ok:!1,error:P}})}finally{u.get(i.requestId)===p&&u.delete(i.requestId)}return}if(i.kind==="notification"){if(i.method==="cancelRequest"){let p=u.get(i.params.requestId);p&&(p.abort(),u.delete(i.params.requestId));return}if(i.method==="init"){try{r(i.params.locale),l=i.params,C=$(i.params);let p=await e.onInit(i.params,C);if(a)return;v({kind:"notification",method:"ready",params:p}),N=!0;let x=S.splice(0);for(let k of x)y(k)}catch(p){let x=p instanceof Error?p.message:String(p),k=p instanceof Error?p.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:x,stack:k}})}return}N?y(i):S.push(i)}}},w=t=>{s||a||(s=t,s.onmessage=i=>{E(i)},s.start(),v({kind:"notification",method:"booted"}))};if(n?.port)w(n.port);else if(typeof window<"u")if(window.__OAKS_PORT__)w(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(w),m=t=>{if(t.source!==window.parent)return;let i=t.data;!i||i.type!=="oaks:bootstrap"||i.protocolVersion!=="1"||!t.ports?.[0]||(m&&(window.removeEventListener("message",m),m=null),w(t.ports[0]))},window.addEventListener("message",m);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(g=t=>{if(a||!s||t.defaultPrevented)return;let i=t.target;if(i){let M=i.tagName?.toUpperCase();if(M==="INPUT"||M==="TEXTAREA"||M==="SELECT"||i.isContentEditable||i.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let p=t.key==="Escape"&&!t.ctrlKey&&!t.metaKey&&!t.altKey,x=t.key==="/"&&!t.ctrlKey&&!t.metaKey&&!t.altKey,k=(t.key==="k"||t.key==="K")&&(t.metaKey||t.ctrlKey)&&!t.altKey,P=t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.key==="1"||t.key==="2"||t.key==="3"||t.code==="Digit1"||t.code==="Digit2"||t.code==="Digit3");!p&&!x&&!k&&!P||(t.preventDefault(),v({kind:"notification",method:"hostShortcut",params:{key:t.key,...t.code?{code:t.code}:{},...t.ctrlKey?{ctrlKey:!0}:{},...t.metaKey?{metaKey:!0}:{},...t.altKey?{altKey:!0}:{},...t.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",g)),{destroy(){if(!a){if(a=!0,S.length=0,typeof window<"u"&&(m&&(window.removeEventListener("message",m),m=null),g&&(window.removeEventListener("keydown",g),g=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let t=window.__OAKS_PORT_CALLBACKS__.indexOf(w);t!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(t,1)}for(let[,t]of u)t.abort();u.clear();for(let[,t]of f)t.cleanupAbort?.(),t.reject(new T({code:"CANCELLED",message:"Plugin destroyed"}));f.clear();for(let t of o){_.delete(t);try{URL.revokeObjectURL(t)}catch{}}if(o.clear(),s){try{s.close()}catch{}s=null}e.onDestroy?.()}}}}var we={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function b(e){return e.replace(/[&<>"']/g,n=>we[n]??n)}function j(e,n){if(n){let r=document.getElementById(n);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let s=document.createElement("style");return n&&(s.id=n),s.textContent=e,(document.head??document.documentElement).appendChild(s),s}var G={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},ve={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function ke(e,n=!1){if(n)return ve;let s=e.toLowerCase().split(/[-_]/)[0]??"en";return G[s]??G.en}function Ee(e,n){let s=new Date(0);return s.setUTCFullYear(e??2e3,n,0),s.getUTCDate()}function J(e,n,s){let{year:r,month:a,day:c}=e;if(r===void 0&&a===void 0&&c===void 0)return"";if(r!==void 0&&a===void 0&&c===void 0)return String(r);if(a!==void 0&&Number.isInteger(a)&&a>=1&&a<=12){let l=Ee(r,a),f=c!==void 0&&Number.isInteger(c)&&c>=1&&c<=l?c:void 0;if(s==="numeric"){let u=String(a).padStart(2,"0"),o=f!==void 0?String(f).padStart(2,"0"):"";return r!==void 0&&o?`${r}-${u}-${o}`:r!==void 0?`${r}-${u}`:o?`${u}-${o}`:u}try{let u=new Date(0);u.setUTCFullYear(r??2e3,a-1,f??1);let o={timeZone:"UTC",month:s,...r!==void 0?{year:"numeric"}:{},...f!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(n,o).format(u)}catch{let u=String(a).padStart(2,"0"),o=f!==void 0?`-${String(f).padStart(2,"0")}`:"";return r!==void 0?`${r}-${u}${o}`:`${u}${o}`}}return r!==void 0?String(r):""}function Ce(e,n,s,r){if(!n||n==="exact")return s?`${e}\u2013${s}`:e;switch(n){case"about":return`${r.about}${e}`;case"before":return`${r.before}${e}`;case"after":return`${r.after}${e}`;case"calculated":return`${r.calculated}${e}`;case"estimated":return`${r.estimated}${e}`;case"between":return s?`${r.betweenPrefix}${e}${r.betweenJoin}${s}`:`${r.betweenPrefix}${e}`;case"from_to":return s?`${r.fromPrefix}${e}${r.fromJoin}${s}`:e}}function ee(e,n={}){if(!e)return"";let s=n.locale??"en",r=!!n.compact,a=n.monthStyle??(r?"numeric":"short"),c=n.includeQualifier??!0,l=J(e,s,a);if(!l)return e.raw?.trim()??"";let f=e.end?J(e.end,s,a):"";return c?Ce(l,e.qualifier,f,ke(s,r)):f?`${l}\u2013${f}`:l}function te(e,n={}){let s=new Map,r=new Map,a=0,c=(l,f)=>{let u=f?.maxWidth??n.maxWidth??"",o=f?.maxHeight??n.maxHeight??"";return`${l}@${u}x${o}`};return{peek(l,f){return s.get(c(l,f))},async get(l,f){let u=f?.signal;if(u?.aborted)return null;let o=c(l,f);if(s.has(o))return s.get(o)??null;let m=r.get(o),g=m??{controller:new AbortController,subscribers:new Set},{controller:d,subscribers:v}=g,I=new Promise(N=>{let S=h=>{u?.removeEventListener("abort",A),v.delete(S),N(h)},A=()=>{S(null),v.size||(r.delete(o),d.abort())};v.add(S),u?.addEventListener("abort",A,{once:!0})});if(m)return I;r.set(o,g);let $=a;return(async()=>{let N=null;try{let S=await e.getMediaObjectUrl(l,{maxWidth:f?.maxWidth??n.maxWidth,maxHeight:f?.maxHeight??n.maxHeight,signal:d.signal});$!==a||d.signal.aborted?e.revokeMediaObjectUrl(S):(s.set(o,S),N=S)}catch(S){$===a&&!d.signal.aborted&&!z(S)&&s.set(o,null)}finally{r.get(o)===g&&r.delete(o);for(let S of v)S(N)}})(),I},clear(){a+=1;for(let l of s.values())l&&e.revokeMediaObjectUrl(l);s.clear();for(let{controller:l,subscribers:f}of r.values()){for(let u of f)u(null);l.abort()}r.clear()}}}function z(e){return!!(e instanceof T&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function ne(){let e=0,n=null,s=()=>{e+=1,n?.abort(),n=null},r=()=>{n?.abort();let a=++e,c=new AbortController;return n=c,{seq:a,signal:c.signal,isCurrent:()=>a===e&&!c.signal.aborted}};return{begin:r,cancel:s,async run(a){let c=r();try{let l=await a(c);return c.isCurrent()?l:void 0}catch(l){if(!c.isCurrent()||z(l))return;throw l}}}}function Q(e){return new Promise((n,s)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?n(r.result):s(new Error("Failed to encode blob as data URL"))},r.onerror=()=>s(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function Se(e){return new Promise((n,s)=>{let r=new Image;r.onload=()=>{let a=r.naturalWidth||r.width,c=r.naturalHeight||r.height;if(a<=0||c<=0){s(new Error("Image has zero dimensions"));return}let l=document.createElement("canvas");l.width=a,l.height=c;let f=l.getContext("2d");if(!f){s(new Error("Could not obtain 2D canvas context"));return}f.drawImage(r,0,0);try{n(l.toDataURL("image/png"))}catch(u){s(u instanceof Error?u:new Error(String(u)))}},r.onerror=()=>s(new Error("Failed to load blob image")),r.src=e})}async function re(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let n=Y(e);if(n)return Q(n);if(typeof Image<"u"&&typeof document<"u")return Se(e);let s=await fetch(e);if(!s.ok)throw new Error(`Failed to read blob URL (${s.status})`);return Q(await s.blob())}var Ie=`:root {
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
  box-sizing: border-box;
  max-width: min(360px, calc(100% - 240px));
  flex-wrap: wrap;
  overflow: hidden;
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
@media (max-width: 600px) {
  .oaks-selection-pill {
    bottom: 76px;
    max-width: calc(100% - 28px);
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
`;function oe(e){let n=e==="dark"?"dark":"light";j(Ie,"oaks-theme-tokens"),document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n}function K(e,n){let s={...e};if(n)for(let[r,a]of Object.entries(n))a!==void 0&&(s[r]=a);return s}function ie(e,n){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(n&&n.isEager===!1&&e.complete===!1)}function ae(e){let n=globalThis;return typeof window>"u"||n.__vitest_worker__||n.process?.env?.VITEST?null:Z(e())}function ce(e){let n=new Map(e.people.map(d=>[d.id,d])),s=new Map(e.families.map(d=>[d.id,d])),r=new Map((e.events??[]).map(d=>[d.id,d])),a=new Map((e.places??[]).map(d=>[d.id,d])),c=new Map((e.notes??[]).map(d=>[d.id,d])),l=new Map((e.sources??[]).map(d=>[d.id,d])),f=new Map((e.citations??[]).map(d=>[d.id,d]));return{peopleById:n,familiesById:s,sourcesById:l,resolveEvent:d=>typeof d=="string"?r.get(d):d,resolvePlace:d=>d.place??(d.placeId?a.get(d.placeId):void 0),resolveNote:d=>typeof d=="string"?c.get(d):d,resolveCitation:d=>typeof d=="string"?f.get(d):d}}function de(e,n){let{peopleById:s,familiesById:r}=n,a=[],c=[],l=[],f=[],u=(o,m)=>{if(!m||m===e.id)return;let g=s.get(m);g&&!o.some(d=>d.id===g.id)&&o.push(g)};for(let o of e.parentFamilyIds){let m=r.get(o);if(m){u(a,m.partner1Id),u(a,m.partner2Id);for(let g of m.childIds)u(c,g)}}for(let o of e.spouseFamilyIds){let m=r.get(o);if(m){u(l,m.partner1Id),u(l,m.partner2Id);for(let g of m.childIds)u(f,g)}}return{parents:a,spouses:l,children:f,siblings:c}}function se(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function le(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function ue(e,n){let{familiesById:s,peopleById:r,resolveEvent:a}=n,c=[];for(let l of e.events){let f=a(l);f&&c.push({event:f})}for(let l of e.spouseFamilyIds){let f=s.get(l);if(!f)continue;let u=f.partner1Id===e.id?f.partner2Id:f.partner1Id,o=u?r.get(u):void 0;for(let m of f.events){let g=a(m);g&&c.push({event:g,familyPartner:o})}}return c.sort((l,f)=>{let u=l.event.date?.year??se(l.event.type),o=f.event.date?.year??se(f.event.type);if(u!==o)return u-o;let m=l.event.date?.month??0,g=f.event.date?.month??0;if(m!==g)return m-g;let d=l.event.date?.day??0,v=f.event.date?.day??0;return d!==v?d-v:le(l.event.type)-le(f.event.type)}),c}function fe(e,n,s){let r=[],a=new Set,c=l=>{for(let f of l??[]){let u=s.resolveCitation(f);u&&!a.has(u.id)&&(a.add(u.id),r.push(u))}};c(e.citations);for(let{event:l}of n)c(l.citations);return r}function D(e){let n=[],s=new Set,r=a=>{!a||s.has(a)||(s.add(a),n.push(a))};r(e.primaryMediaId);for(let a of e.mediaIds)r(a);return n}var F={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",notFound:"Person not found.",retry:"Retry",loading:"The profile is still loading.",partial:"This profile shows only the data loaded from the source.",dismiss:"Dismiss notice",loadError:"Could not load person profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion",EXID:"External ID"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",notFound:"Nie znaleziono osoby.",retry:"Pon\xF3w pr\xF3b\u0119",loading:"Trwa \u0142adowanie profilu.",partial:"Profil przedstawia tylko dane wczytane ze \u017Ar\xF3d\u0142a.",dismiss:"Zamknij powiadomienie",loadError:"Nie uda\u0142o si\u0119 za\u0142adowa\u0107 profilu osoby.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie",EXID:"Identyfikator zewn\u0119trzny"}}};function q(e){return e.toLowerCase().startsWith("pl")}function L(e){return q(e)?F.pl:F.en}var O={showIds:!0,showSources:!0,showNotes:!0};function V(e){let n=L(e);return{sections:[{id:"display",title:n.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:n.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:n.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:n.settingShowSources,default:!0}]}]}}function pe(e,n){return ee(e,{locale:n})}var W=`:root {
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
.pi-scope {display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; background:var(--oaks-info-bg, var(--pi-subtle)); color:var(--oaks-info-fg, inherit);}
.pi-scope button {background:transparent; color:inherit; border:0; cursor:pointer; font-size:18px;}
.pi-scope button:focus-visible,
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
`;function U(e,n,s,r){if(n.length===0)return"";let a=n.map(c=>{let l=b(c.primaryName?.full?.trim()||s.unknownName);return r?`<span class="pi-print-chip">${l}</span>`:`<button type="button" class="family-link" data-person-id="${b(c.id)}">${l}</button>`}).join("");return`<div class="pi-family-group"><h3 class="pi-family-label">${b(e)}</h3><div class="pi-chip-row">${a}</div></div>`}function Pe(e,n,s,r,a){return e.map(({event:c,familyPartner:l})=>{let f=c.label&&c.label!==F.en.tags[c.type]?c.label:a.tags[c.type]||c.type,u=pe(c.date,s),o=n.resolvePlace(c),m=(r.showCoordinates??!0)&&o?.coordinates?`${o.coordinates.lat.toFixed(4)}, ${o.coordinates.lng.toFixed(4)}`:"",g=o?.name?.trim()??"",d="";if(g&&m){let $=`${g} (${m})`;d=`<div class="pi-event-place pi-event-place--named" title="${b($)}"><span class="pi-event-place-name">${b(g)}</span><span class="pi-event-coords">${b(m)}</span></div>`}else g?d=`<div class="pi-event-place"><span class="pi-event-place-name">${b(g)}</span></div>`:m&&(d=`<div class="pi-event-place"><span class="pi-event-coords">${b(m)}</span></div>`);let v=r.showNotes??!0?(c.notes??[]).map($=>n.resolveNote($)?.text).filter($=>!!$):[],I=l?l.primaryName?.full?.trim()||a.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${b(f)}${I?` \u2014 ${b(I)}`:""}</strong>
          ${u?`<span class="pi-event-date">${b(u)}</span>`:""}
        </div>
        ${d}
        ${c.description?`<div class="pi-event-desc">${b(c.description)}</div>`:""}
        ${v.map($=>`<div class="pi-event-note">${b($)}</div>`).join("")}
      </div>`}).join("")}function $e(e,n,s,r){return!(s.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${b(r.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(a=>{let c=a.source??(a.sourceId?n.sourcesById.get(a.sourceId):void 0);return`<li>${[c?.title?`<strong>${b(c.title)}</strong>`:"",c?.author?b(c.author):"",a.page?b(a.page):"",a.text?`<em>${b(a.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||b(a.id)}</li>`}).join("")}
    </ul>
  </section>`}function Ae(e,n,s){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${b(n.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(r=>{let a=r.label?.trim();return s?`<span class="pi-print-link">${a&&a!==r.url?`${b(a)}: ${b(r.url)}`:b(r.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${b(r.url)}" title="${b(r.url)}">${b(a||r.url)} <span aria-hidden="true">\u2197</span></button>`}).join("")}
    </div>
  </section>`}function X({hubData:e,mediaUrls:n,activePersonId:s,rootPersonId:r,locale:a,settings:c,forPrint:l,partial:f=!1,errorMessage:u=null}){if(u)return`<div class="pi-empty" role="alert">${b(u)}</div>`;let o=L(a);if(!s)return`<div class="pi-empty">${b(o.empty)}</div>`;let m=f?`<div class="pi-scope" role="status">${b(o.partial)}${l?"":`<button type="button" title="${b(o.dismiss)}" aria-label="${b(o.dismiss)}">\xD7</button>`}</div>`:"",g=ce(e),d=g.peopleById.get(s);if(!d)return`${m}<div class="pi-empty">${b(o.notFound)}</div>`;let v=de(d,g),I=ue(d,g),$=fe(d,I,g),C=d.sex==="M"?o.sexM:d.sex==="F"?o.sexF:d.sex==="X"?o.sexX:o.sexU,N=d.primaryName?.full?.trim()||o.unknownName,S=D(d),A=S.map(t=>({mid:t,url:n.get(t)})).filter(t=>!!t.url).map(({mid:t,url:i})=>`<img class="pi-portrait" data-media-id="${b(t)}" src="${b(i)}" alt="${b(N)}"/>`).join(""),h=l?A?`<div class="pi-portraits">${A}</div>`:"":S.length>0?`<div class="pi-portraits" data-person-id="${b(d.id)}">${A}</div>`:"",y=Pe(I,g,a,c,o),E=c.showNotes??!0?(d.notes??[]).map(t=>g.resolveNote(t)?.text).filter(t=>!!t):[],w=[U(o.parents,v.parents,o,l),U(o.spouses,v.spouses,o,l),U(o.children,v.children,o,l),U(o.siblings,v.siblings,o,l)].filter(Boolean).join("");return`${m}<article class="pi-article">
    <header class="pi-header">
      ${h}
      <div class="pi-header-body">
        <h1 class="pi-name">${b(N)}</h1>
        ${(d.alternateNames??[]).map(t=>({full:t?.full?.trim()??"",type:t?.type})).filter(t=>t.full.length>0).map(t=>{let i=t.type?o.altNameTypes[t.type.toLowerCase()]??t.type:"";return`<div class="pi-alt-name">${b(t.full)}${i?` (${b(i)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${b(C)}</span>
          ${c.showIds??!0?`<span class="pi-badge pi-badge-mono">${b(o.idLabel)}: ${b(d.id)}</span>`:""}
          ${!l&&d.id!==r?`<button type="button" id="btn-set-root" class="pi-set-root">${b(o.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${w?`<section class="pi-section">
            <h2 class="pi-section-title">${b(o.immediateFamily)}</h2>
            ${w}
          </section>`:""}

    ${y?`<section class="pi-section">
            <h2 class="pi-section-title">${b(o.events)}</h2>
            ${y}
          </section>`:""}

    ${d.attributes&&d.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${b(o.attributes)}</h2>
            <dl class="pi-attr-list">
              ${d.attributes.map(t=>{let i=t.type.split(":")[0],p=o.tags[i]??t.type;return`<dt class="pi-attr-term">${b(p)}</dt><dd class="pi-attr-val">${b(t.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${E.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${b(o.notes)}</h2>
            ${E.map(t=>`<p class="pi-note">${b(t)}</p>`).join("")}
          </section>`:""}

    ${$e($,g,c,o)}
    ${Ae(d,o,l)}
  </article>`}function me(e,n,s,r){let a=e.querySelector(".pi-portraits");if(!a||a.dataset.personId!==n.id)return;let c=L(r),l=n.primaryName?.full?.trim()||c.unknownName,f=new Map;for(let o of Array.from(a.querySelectorAll("img.pi-portrait"))){let m=o.dataset.mediaId;m&&f.set(m,o)}let u=a.firstChild;for(let o of D(n)){let m=s.get(o);if(!m)continue;let g=f.get(o);if(!g)g=a.ownerDocument.createElement("img"),g.className="pi-portrait",g.dataset.mediaId=o,g.src=m,g.alt=l,a.insertBefore(g,u);else if(g.getAttribute("src")!==m&&(g.src=m),g.alt!==l&&(g.alt=l),g!==u)a.insertBefore(g,u);else{u=u.nextSibling;continue}u=g.nextSibling}}function ge(e){return`<div class="pi-empty" role="alert">${b(L(e).loadError)}</div>`}function be(e){let{hubData:n,activePersonId:s,locale:r}=e,a=X({...e,forPrint:!0}),c=q(r)?"pl":"en",f=(s?n.people.find(m=>m.id===s):void 0)?.primaryName?.full?.trim(),u=L(r),o=f?`${f} \u2014 ${u.printTitle}`:u.printTitle;return`<!DOCTYPE html><html lang="${c}" data-theme="light"><head><meta charset="utf-8"><title>${b(o)}</title><style>${W}body{margin:0;background:#fff;}</style></head><body>${a}</body></html>`}var he=4;function ye(e){oe(e),j(W,"person-info-styles")}function Me(){let e=null,n="en",s=null,r=null,a={...O},c=null,l=!1,f=!1,u=null,o=!1,m=null,g=ne();function d(){return r??s}function v(h){let y=new Map;if(!h||!u)return y;let E=c?.hubData.people.find(w=>w.id===h);if(!E)return y;for(let w of D(E)){let t=u.peek(w);t&&y.set(w,t)}return y}function I(){m=null;let h=document.getElementById("app");h&&(h.innerHTML=ge(n))}function $(h,y){if(o||!u)return;let E=c?.hubData.people.find(k=>k.id===h);if(!E)return;let w=u,t=D(E).filter(k=>w.peek(k)===void 0);if(t.length===0)return;let i=0,p=Math.min(he,t.length),x=async()=>{for(;i<t.length;){if(o||!y.isCurrent()||d()!==h)return;let k=t[i++];try{if(await w.get(k,{signal:y.signal})&&!o&&y.isCurrent()&&d()===h){let M=document.getElementById("app");M&&me(M,E,v(h),n)}}catch(P){if(z(P))return}}};for(let k=0;k<p;k++)x()}function C(){if(!c){let i=document.getElementById("app");if(i&&(i.textContent=f?L(n).loadError:L(n).loading,f&&e)){let p=document.createElement("button");p.type="button",p.textContent=L(n).retry,p.onclick=()=>{e&&!o&&A(e)},i.append(p)}return}if(c.failed)return I();let h=document.getElementById("app");if(!h)return;let y=c.activePersonId,E=y!==m;m=y,h.innerHTML=X({hubData:c.hubData,partial:c.partial&&!l,mediaUrls:v(y),activePersonId:y,rootPersonId:s,locale:n,settings:a,forPrint:!1});let w=h.querySelector(".pi-scope button");w&&(w.onclick=()=>{l=!0,w.parentElement?.remove()}),E&&(h.scrollTop=0);let t=h.querySelector("#btn-set-root");t&&y&&(t.onclick=()=>e?.setRootPerson(y));for(let i of Array.from(h.querySelectorAll(".family-link"))){let p=i.dataset.personId;i.onclick=()=>{r=p,e?.selectPerson(p),e&&A(e)}}for(let i of Array.from(h.querySelectorAll(".ext-link-btn"))){let p=i.dataset.url;i.onclick=()=>{y&&e?.openPersonLink(y,p).catch(()=>{})}}}async function N(h){c=null,f=!1,l=!1,C(),await g.run(async y=>{if(o)return;let E=d();if(!E){c={activePersonId:E,hubData:{people:[],families:[]},partial:!1,failed:!1},C();return}try{let w=await h.getPeople({ids:[E],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:y.signal});if(o||!y.isCurrent())return;c={activePersonId:E,hubData:w.data,partial:ie(w,h.init.sourceInfo),failed:!1},C(),$(E,y)}catch(w){if(o||!y.isCurrent())return;if(z(w)){f=!0,C();return}c={activePersonId:E,hubData:{people:[],families:[]},partial:!1,failed:!0},I()}})}let S=0;function A(h){let y=++S,E=document.getElementById("app");E?.setAttribute("aria-busy","true"),N(h).catch(()=>{!o&&y===S&&I()}).finally(()=>{!o&&y===S&&E?.setAttribute("aria-busy","false")})}return{async onInit(h,y){return o=!1,m=null,e=y,u?.clear(),u=te(y,{maxWidth:480}),n=h.locale,ye(h.theme),s=h.rootPersonId,r=h.selectedPersonId??null,a=K(O,h.settings),A(y),{settingsSchema:V(n),supportedExports:["print-html"]}},async onRootPersonChange(h,y){if(o)return;let E=d();s=h;let w=d();if(w!==null&&w===E&&c?.hubData.people.some(t=>t.id===w)){C();return}A(y)},async onSelectedPersonChange(h,y){if(o)return;let E=d();r=h;let w=d();w!==null&&w===E&&c?.hubData.people.some(t=>t.id===w)||A(y)},onSettingsChange(h){o||(a=K(O,h),C())},onLocaleChange(h,y){o||(n=h,y.setSettingsSchema(V(n)),C())},onThemeChange(h){o||ye(h)},async onExport(h,y,E,w){if(o)throw new Error("Plugin is destroyed");if(h==="print-html"){if(w?.throwIfAborted(),!c)throw new Error(f?L(n).loadError:L(n).loading);let t={...c,rootPersonId:s,locale:n,settings:a,errorMessage:c.failed?L(n).loadError:null},i=t.hubData.people.find(x=>x.id===t.activePersonId),p=new Map;if(i&&u){let x=u,k=D(i),P=0,M=Math.min(he,k.length),R=async()=>{for(;P<k.length;){if(w?.throwIfAborted(),o)return;let B=k[P++],H=x.peek(B);if(H===void 0)try{H=await x.get(B,{signal:w})}catch{continue}if(w?.throwIfAborted(),!(!H||o))if(H.startsWith("blob:"))try{p.set(B,await re(H))}catch{}else p.set(B,H)}};await Promise.all(Array.from({length:M},()=>R()))}if(w?.throwIfAborted(),o)throw new Error("Plugin is destroyed");return{mimeType:"text/html",data:be({...t,mediaUrls:p}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${h}`)},onDestroy(){o=!0,c=null,m=null,g.cancel(),u?.clear(),u=null,e=null;let h=document.getElementById("app");h&&(h.innerHTML="",h.removeAttribute("aria-busy")),document.getElementById("person-info-styles")?.remove()}}}ae(Me);})();
