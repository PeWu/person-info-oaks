"use strict";(()=>{var z=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},H=new Map;function W(e){return H.get(e)}function Z(e,t){let s=null,n=i=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=i)},a=!1,d=0,l=null,p=new Map,u=new Map,r=new Set,g=null,b=null,c=(i,o)=>{!s||a||(o&&o.length>0?s.postMessage(i,o):s.postMessage(i))},v=i=>c(i),N=(i,o,m)=>{if(a||!s)return Promise.reject(new z({code:"CANCELLED",message:"Plugin session is not active"}));if(m?.aborted)return Promise.reject(new z({code:"CANCELLED",message:"Request aborted"}));let f=`p_${++d}`;return new Promise((C,M)=>{let D;if(m){let T=()=>{p.get(f)&&(p.delete(f),v({kind:"notification",method:"cancelRequest",params:{requestId:f}}),M(new z({code:"CANCELLED",message:"Request cancelled"})))};m.addEventListener("abort",T,{once:!0}),D=()=>m.removeEventListener("abort",T)}p.set(f,{resolve:C,reject:M,cleanupAbort:D}),c({kind:"request",requestId:f,method:i,params:o})})},A=i=>({get init(){return l??i},getPeople:(o,m)=>N("getPeople",o,m?.signal),getAncestors:(o,m)=>N("getAncestors",o,m?.signal),getDescendants:(o,m)=>N("getDescendants",o,m?.signal),getAll:o=>N("getAll",{},o?.signal),getMedia:(o,m)=>N("getMedia",o,m?.signal),async getMediaObjectUrl(o,m){let f=await N("getMedia",{mediaId:o,maxWidth:m?.maxWidth,maxHeight:m?.maxHeight},m?.signal),C=new Blob([f.data],{type:f.mimeType||"application/octet-stream"}),M=URL.createObjectURL(C);return r.add(M),H.set(M,C),M},revokeMediaObjectUrl(o){if(r.delete(o)){H.delete(o);try{URL.revokeObjectURL(o)}catch{}}},openPersonLink:(o,m,f)=>N("openPersonLink",{personId:o,url:m},f?.signal),selectPerson:o=>v({kind:"notification",method:"selectPerson",params:{personId:o}}),setRootPerson:o=>v({kind:"notification",method:"requestRootPerson",params:{personId:o}}),setPluginState:o=>v({kind:"notification",method:"updatePluginState",params:{pluginState:o}}),setSettingsSchema:o=>v({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:o}}),reportFatalError:(o,m)=>v({kind:"notification",method:"fatalError",params:{message:o,stack:m}})}),I=null,R=!1,S=!1,L=[],h=Promise.resolve(),w=async i=>{if(!a)try{switch(i.method){case"setRootPerson":{l&&(l={...l,rootPersonId:i.params.personId}),I&&e.onRootPersonChange&&await e.onRootPersonChange(i.params.personId,I);break}case"setSelectedPerson":{l&&(l={...l,selectedPersonId:i.params.personId}),I&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(i.params.personId,I);break}case"setSettings":{l&&(l={...l,settings:i.params.settings}),I&&e.onSettingsChange&&await e.onSettingsChange(i.params.settings,I);break}case"setLocale":{n(i.params.locale),l&&(l={...l,locale:i.params.locale}),I&&e.onLocaleChange&&await e.onLocaleChange(i.params.locale,I);break}case"setTheme":{l&&(l={...l,theme:i.params.theme}),I&&e.onThemeChange&&await e.onThemeChange(i.params.theme,I);break}}}catch(o){let m=o instanceof Error?o.message:String(o),f=o instanceof Error?o.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:m,stack:f}})}},E=i=>{h=h.then(()=>w(i))},k=async i=>{if(a)return;let o=i.data;if(!(!o||typeof o!="object")){if(o.kind==="response"){let m=p.get(o.requestId);if(!m)return;p.delete(o.requestId),m.cleanupAbort?.();let f=o.payload;f.ok?m.resolve(f.result):m.reject(new z(f.error));return}if(o.kind==="request"){if(o.method!=="export"){let f=o;typeof f.requestId=="string"&&c({kind:"response",requestId:f.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(f.method)}`}}});return}if(!S||!I){c({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!e.onExport){c({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${o.params.format}" is not implemented`}}});return}let m=new AbortController;u.set(o.requestId,m);try{let f=m.signal;if(await new Promise(D=>{let T=()=>{f.removeEventListener("abort",T),D()};f.addEventListener("abort",T,{once:!0}),h.then(T)}),f.aborted)throw new DOMException("Export cancelled","AbortError");let C=await e.onExport(o.params.format,o.params.options,I,m.signal);if(m.signal.aborted){c({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let M=C.data instanceof ArrayBuffer?[C.data]:[];c({kind:"response",requestId:o.requestId,payload:{ok:!0,result:C}},M)}catch(f){if(m.signal.aborted||f instanceof DOMException&&f.name==="AbortError"){c({kind:"response",requestId:o.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let C=f instanceof Error?f.message:String(f),M=f instanceof z?{code:f.code,message:f.message,...f.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:C};c({kind:"response",requestId:o.requestId,payload:{ok:!1,error:M}})}finally{u.get(o.requestId)===m&&u.delete(o.requestId)}return}if(o.kind==="notification"){if(o.method==="cancelRequest"){let m=u.get(o.params.requestId);m&&(m.abort(),u.delete(o.params.requestId));return}if(o.method==="init"){if(R)return;R=!0;try{n(o.params.locale),l=o.params,I=A(o.params);let m=await e.onInit(o.params,I);if(a)return;S=!0,v({kind:"notification",method:"ready",params:m});let f=L.splice(0);for(let C of f)E(C)}catch(m){let f=m instanceof Error?m.message:String(m),C=m instanceof Error?m.stack:void 0;v({kind:"notification",method:"fatalError",params:{message:f,stack:C}})}return}S?E(o):L.push(o)}}},x=i=>{s||a||(s=i,s.onmessage=o=>{k(o)},s.start(),v({kind:"notification",method:"booted"}))};if(t?.port)x(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)x(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(x),g=i=>{if(i.source!==window.parent)return;let o=i.data;!o||o.type!=="oaks:bootstrap"||o.protocolVersion!=="1"||!i.ports?.[0]||(g&&(window.removeEventListener("message",g),g=null),x(i.ports[0]))},window.addEventListener("message",g);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return t?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(b=i=>{if(a||!s||i.defaultPrevented)return;let o=i.target;if(o){let D=o.tagName?.toUpperCase();if(D==="INPUT"||D==="TEXTAREA"||D==="SELECT"||o.isContentEditable||o.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let m=i.key==="Escape"&&!i.ctrlKey&&!i.metaKey&&!i.altKey,f=i.key==="/"&&!i.ctrlKey&&!i.metaKey&&!i.altKey,C=(i.key==="k"||i.key==="K")&&(i.metaKey||i.ctrlKey)&&!i.altKey,M=i.altKey&&!i.ctrlKey&&!i.metaKey&&(i.key==="1"||i.key==="2"||i.key==="3"||i.code==="Digit1"||i.code==="Digit2"||i.code==="Digit3");!m&&!f&&!C&&!M||(i.preventDefault(),v({kind:"notification",method:"hostShortcut",params:{key:i.key,...i.code?{code:i.code}:{},...i.ctrlKey?{ctrlKey:!0}:{},...i.metaKey?{metaKey:!0}:{},...i.altKey?{altKey:!0}:{},...i.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",b)),{destroy(){if(!a){if(a=!0,L.length=0,typeof window<"u"&&(g&&(window.removeEventListener("message",g),g=null),b&&(window.removeEventListener("keydown",b),b=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let i=window.__OAKS_PORT_CALLBACKS__.indexOf(x);i!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(i,1)}for(let[,i]of u)i.abort();u.clear();for(let[,i]of p)i.cleanupAbort?.(),i.reject(new z({code:"CANCELLED",message:"Plugin destroyed"}));p.clear();for(let i of r){H.delete(i);try{URL.revokeObjectURL(i)}catch{}}if(r.clear(),s){try{s.close()}catch{}s=null}e.onDestroy?.()}}}}var Fe={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function y(e){return e.replace(/[&<>"']/g,t=>Fe[t]??t)}function _(e,t){if(t){let n=document.getElementById(t);if(n&&n.tagName.toLowerCase()==="style")return n.textContent=e,n}let s=document.createElement("style");return t&&(s.id=t),s.textContent=e,(document.head??document.documentElement).appendChild(s),s}var Y={bg:{about:"\u043E\u043A. ",before:"\u043F\u0440\u0435\u0434\u0438 ",after:"\u0441\u043B\u0435\u0434 ",calculated:"\u043F\u0440\u0438\u0431\u043B. ",estimated:"\u043E\u0446. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u043F\u043E\u0447. "},cs:{about:"okolo ",before:"p\u0159ed ",after:"po ",calculated:"vypo\u010Dt. ",estimated:"odhadem ",betweenPrefix:"mezi ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},es:{about:"aprox. ",before:"antes de ",after:"despu\xE9s de ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" y ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},fi:{about:"n. ",before:"ennen ",after:{text:" j\xE4lkeen",suffix:!0},calculated:"lask. ",estimated:"arv. ",betweenPrefix:"",betweenJoin:"\u2013",betweenSuffix:" v\xE4lill\xE4",fromPrefix:"",fromJoin:"\u2013",born:"s. ",died:"k. "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "},hu:{about:"kb. ",before:{text:" el\u0151tt",suffix:!0},after:{text:" ut\xE1n",suffix:!0},calculated:"sz\xE1m. ",estimated:"becs. ",betweenPrefix:"",betweenJoin:" \xE9s ",betweenSuffix:" k\xF6z\xF6tt",fromPrefix:"",fromJoin:"\u2013",born:"sz\xFCl. ",died:"\u2020 "},it:{about:"circa ",before:"prima del ",after:"dopo il ",calculated:"calc. ",estimated:"stim. ",betweenPrefix:"tra ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"m. "},nl:{about:"ca. ",before:"voor ",after:"na ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"tussen ",betweenJoin:" en ",fromPrefix:"",fromJoin:"\u2013",born:"geb. ",died:"overl. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},pt:{about:"aprox. ",before:"antes de ",after:"ap\xF3s ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},ru:{about:"\u043E\u043A. ",before:"\u0434\u043E ",after:"\u043F\u043E\u0441\u043B\u0435 ",calculated:"\u0432\u044B\u0447. ",estimated:"\u043E\u0446\u0435\u043D. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u0443\u043C. "},sv:{about:"ung. ",before:"f\xF6re ",after:"efter ",calculated:"ber. ",estimated:"uppsk. ",betweenPrefix:"mellan ",betweenJoin:" och ",fromPrefix:"",fromJoin:"\u2013",born:"f. ",died:"d. "},uk:{about:"\u0431\u043B. ",before:"\u0434\u043E ",after:"\u043F\u0456\u0441\u043B\u044F ",calculated:"\u043E\u0431\u0447\u0438\u0441\u043B. ",estimated:"\u043E\u0440\u0456\u0454\u043D\u0442. ",betweenPrefix:"\u043C\u0456\u0436 ",betweenJoin:" \u0456 ",fromPrefix:"",fromJoin:"\u2013",born:"\u043D\u0430\u0440. ",died:"\u043F\u043E\u043C. "}},Be={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function Ue(e,t=!1){if(t)return Be;let s=e.toLowerCase().split(/[-_]/)[0]??"en";return Y[s]??Y.en}function He(e,t){let s=new Date(0);return s.setUTCFullYear(e??2e3,t,0),s.getUTCDate()}function Q(e,t,s){let{year:n,month:a,day:d}=e;if(n===void 0&&a===void 0&&d===void 0)return"";if(n!==void 0&&a===void 0&&d===void 0)return String(n);if(a!==void 0&&Number.isInteger(a)&&a>=1&&a<=12){let l=He(n,a),p=d!==void 0&&Number.isInteger(d)&&d>=1&&d<=l?d:void 0;if(s==="numeric"){let u=String(a).padStart(2,"0"),r=p!==void 0?String(p).padStart(2,"0"):"";return n!==void 0&&r?`${n}-${u}-${r}`:n!==void 0?`${n}-${u}`:r?`${u}-${r}`:u}try{let u=new Date(0);u.setUTCFullYear(n??2e3,a-1,p??1);let r={timeZone:"UTC",month:s,...n!==void 0?{year:"numeric"}:{},...p!==void 0?{day:"numeric"}:{}};return new Intl.DateTimeFormat(t,r).format(u)}catch{let u=String(a).padStart(2,"0"),r=p!==void 0?`-${String(p).padStart(2,"0")}`:"";return n!==void 0?`${n}-${u}${r}`:`${u}${r}`}}return n!==void 0?String(n):""}function B(e,t){return typeof t=="string"?`${t}${e}`:t.suffix?`${e}${t.text}`:`${t.text}${e}`}function Oe(e,t,s,n){if(!t||t==="exact")return s?`${e}\u2013${s}`:e;switch(t){case"about":return B(e,n.about);case"before":return B(e,n.before);case"after":return B(e,n.after);case"calculated":return B(e,n.calculated);case"estimated":return B(e,n.estimated);case"between":return s?`${n.betweenPrefix}${e}${n.betweenJoin}${s}${n.betweenSuffix??""}`:`${n.betweenPrefix}${e}${n.betweenSuffix??""}`;case"from_to":return s?`${n.fromPrefix}${e}${n.fromJoin}${s}`:e}}function te(e,t={}){if(!e)return"";let s=t.locale??"en",n=!!t.compact,a=t.monthStyle??(n?"numeric":"short"),d=t.includeQualifier??!0,l=Q(e,s,a);if(!l)return e.raw?.trim()??"";let p=e.end?Q(e.end,s,a):"";return d?Oe(l,e.qualifier,p,Ue(s,n)):p?`${l}\u2013${p}`:l}function ne(e,t={}){let s=new Map,n=new Map,a=0,d=(l,p)=>{let u=p?.maxWidth??t.maxWidth??"",r=p?.maxHeight??t.maxHeight??"";return`${l}@${u}x${r}`};return{peek(l,p){return s.get(d(l,p))},async get(l,p){let u=p?.signal;if(u?.aborted)return null;let r=d(l,p);if(s.has(r))return s.get(r)??null;let g=n.get(r),b=g??{controller:new AbortController,subscribers:new Set},{controller:c,subscribers:v}=b,N=new Promise(R=>{let S=h=>{u?.removeEventListener("abort",L),v.delete(S),R(h)},L=()=>{S(null),v.size||(n.delete(r),c.abort())};v.add(S),u?.addEventListener("abort",L,{once:!0})});if(g)return N;n.set(r,b);let A=a;return(async()=>{let R=null;try{let S=await e.getMediaObjectUrl(l,{maxWidth:p?.maxWidth??t.maxWidth,maxHeight:p?.maxHeight??t.maxHeight,signal:c.signal});A!==a||c.signal.aborted?e.revokeMediaObjectUrl(S):(s.set(r,S),R=S)}catch(S){A===a&&!c.signal.aborted&&!U(S)&&s.set(r,null)}finally{n.get(r)===b&&n.delete(r);for(let S of v)S(R)}})(),N},clear(){a+=1;for(let l of s.values())l&&e.revokeMediaObjectUrl(l);s.clear();for(let{controller:l,subscribers:p}of n.values()){for(let u of p)u(null);l.abort()}n.clear()}}}function U(e){return!!(e instanceof z&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function re(){let e=0,t=null,s=()=>{e+=1,t?.abort(),t=null},n=()=>{t?.abort();let a=++e,d=new AbortController;return t=d,{seq:a,signal:d.signal,isCurrent:()=>a===e&&!d.signal.aborted}};return{begin:n,cancel:s,async run(a){let d=n();try{let l=await a(d);return d.isCurrent()?l:void 0}catch(l){if(!d.isCurrent()||U(l))return;throw l}}}}function ee(e){return new Promise((t,s)=>{let n=new FileReader;n.onload=()=>{typeof n.result=="string"?t(n.result):s(new Error("Failed to encode blob as data URL"))},n.onerror=()=>s(n.error??new Error("FileReader error")),n.readAsDataURL(e)})}function je(e){return new Promise((t,s)=>{let n=new Image;n.onload=()=>{let a=n.naturalWidth||n.width,d=n.naturalHeight||n.height;if(a<=0||d<=0){s(new Error("Image has zero dimensions"));return}let l=document.createElement("canvas");l.width=a,l.height=d;let p=l.getContext("2d");if(!p){s(new Error("Could not obtain 2D canvas context"));return}p.drawImage(n,0,0);try{t(l.toDataURL("image/png"))}catch(u){s(u instanceof Error?u:new Error(String(u)))}},n.onerror=()=>s(new Error("Failed to load blob image")),n.src=e})}async function oe(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=W(e);if(t)return ee(t);if(typeof Image<"u"&&typeof document<"u")return je(e);let s=await fetch(e);if(!s.ok)throw new Error(`Failed to read blob URL (${s.status})`);return ee(await s.blob())}var _e=`:root {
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
  --oaks-selection: #0f172a;
  --oaks-selection-soft: rgba(15, 23, 42, 0.14);
  --oaks-selection-shadow: drop-shadow(0 0 4px rgba(15, 23, 42, 0.48));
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
  --oaks-selection: #f8fafc;
  --oaks-selection-soft: rgba(248, 250, 252, 0.22);
  --oaks-selection-shadow: drop-shadow(0 0 5px rgba(248, 250, 252, 0.55));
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
:focus:not(:focus-visible) {
  outline: none;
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
`;function ie(e){let t=e==="dark"?"dark":"light";_(_e,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function V(e,t){let s={...e};if(t)for(let[n,a]of Object.entries(t))a!==void 0&&(s[n]=a);return s}function ae(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function se(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Z(e())}function de(e){let t=new Map(e.people.map(c=>[c.id,c])),s=new Map(e.families.map(c=>[c.id,c])),n=new Map((e.events??[]).map(c=>[c.id,c])),a=new Map((e.places??[]).map(c=>[c.id,c])),d=new Map((e.notes??[]).map(c=>[c.id,c])),l=new Map((e.sources??[]).map(c=>[c.id,c])),p=new Map((e.citations??[]).map(c=>[c.id,c]));return{peopleById:t,familiesById:s,sourcesById:l,resolveEvent:c=>typeof c=="string"?n.get(c):c,resolvePlace:c=>c.place??(c.placeId?a.get(c.placeId):void 0),resolveNote:c=>typeof c=="string"?d.get(c):c,resolveCitation:c=>typeof c=="string"?p.get(c):c}}function ue(e,t){let{peopleById:s,familiesById:n}=t,a=[],d=[],l=[],p=[],u=(r,g)=>{if(!g||g===e.id)return;let b=s.get(g);b&&!r.some(c=>c.id===b.id)&&r.push(b)};for(let r of e.parentFamilyIds){let g=n.get(r);if(g){u(a,g.partner1Id),u(a,g.partner2Id);for(let b of g.childIds)u(d,b)}}for(let r of e.spouseFamilyIds){let g=n.get(r);if(g){u(l,g.partner1Id),u(l,g.partner2Id);for(let b of g.childIds)u(p,b)}}return{parents:a,spouses:l,children:p,siblings:d}}function le(e){return e==="BIRT"?-9999:e==="DEAT"?9998:e==="BURI"||e==="CREM"?9999:5e3}function ce(e){return e==="BIRT"?-2:e==="CHR"||e==="BAPM"?-1:e==="DEAT"?1:e==="BURI"||e==="CREM"?2:0}function pe(e,t){let{familiesById:s,peopleById:n,resolveEvent:a}=t,d=[];for(let l of e.events){let p=a(l);p&&d.push({event:p})}for(let l of e.spouseFamilyIds){let p=s.get(l);if(!p)continue;let u=p.partner1Id===e.id?p.partner2Id:p.partner1Id,r=u?n.get(u):void 0;for(let g of p.events){let b=a(g);b&&d.push({event:b,familyPartner:r})}}return d.sort((l,p)=>{let u=l.event.date?.year??le(l.event.type),r=p.event.date?.year??le(p.event.type);if(u!==r)return u-r;let g=l.event.date?.month??0,b=p.event.date?.month??0;if(g!==b)return g-b;let c=l.event.date?.day??0,v=p.event.date?.day??0;return c!==v?c-v:ce(l.event.type)-ce(p.event.type)}),d}function fe(e,t,s){let n=[],a=new Set,d=l=>{for(let p of l??[]){let u=s.resolveCitation(p);u&&!a.has(u.id)&&(a.add(u.id),n.push(u))}};d(e.citations);for(let{event:l}of t)d(l.citations);return n}function F(e){let t=[],s=new Set,n=a=>{!a||s.has(a)||(s.add(a),t.push(a))};n(e.primaryMediaId);for(let a of e.mediaIds)n(a);return t}var me={immediateFamily:"\u041D\u0430\u0439-\u0431\u043B\u0438\u0437\u043A\u043E \u0441\u0435\u043C\u0435\u0439\u0441\u0442\u0432\u043E",parents:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u0438",spouses:"\u0421\u044A\u043F\u0440\u0443\u0437\u0438 \u0438 \u043F\u0430\u0440\u0442\u043D\u044C\u043E\u0440\u0438",children:"\u0414\u0435\u0446\u0430",siblings:"\u0411\u0440\u0430\u0442\u044F \u0438 \u0441\u0435\u0441\u0442\u0440\u0438",events:"\u0416\u0438\u0442\u0435\u0439\u0441\u043A\u0438 \u0441\u044A\u0431\u0438\u0442\u0438\u044F",attributes:"\u0424\u0430\u043A\u0442\u0438 \u0438 \u0430\u0442\u0440\u0438\u0431\u0443\u0442\u0438",notes:"\u0411\u0435\u043B\u0435\u0436\u043A\u0438",sources:"\u0418\u0437\u0442\u043E\u0447\u043D\u0438\u0446\u0438 \u0438 \u0446\u0438\u0442\u0430\u0442\u0438",links:"\u0412\u044A\u043D\u0448\u043D\u0438 \u0432\u0440\u044A\u0437\u043A\u0438",idLabel:"ID",setRoot:"\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u044A\u0440\u0432\u043E\u0442\u043E \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",printTitle:"\u041F\u0440\u043E\u0444\u0438\u043B \u043D\u0430 \u043B\u0438\u0446\u0435\u0442\u043E",empty:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0432\u0438\u0434\u0438\u0442\u0435 \u0431\u0438\u043E\u0433\u0440\u0430\u0444\u0438\u0447\u043D\u0438\u044F \u043C\u0443 \u043F\u0440\u043E\u0444\u0438\u043B.",notFound:"\u041B\u0438\u0446\u0435\u0442\u043E \u043D\u0435 \u0435 \u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043E.",retry:"\u041E\u043F\u0438\u0442\u0430\u0439 \u043E\u0442\u043D\u043E\u0432\u043E",loading:"\u041F\u0440\u043E\u0444\u0438\u043B\u044A\u0442 \u0432\u0441\u0435 \u043E\u0449\u0435 \u0441\u0435 \u0437\u0430\u0440\u0435\u0436\u0434\u0430.",partial:"\u0422\u043E\u0437\u0438 \u043F\u0440\u043E\u0444\u0438\u043B \u043F\u043E\u043A\u0430\u0437\u0432\u0430 \u0441\u0430\u043C\u043E \u0434\u0430\u043D\u043D\u0438\u0442\u0435, \u0437\u0430\u0440\u0435\u0434\u0435\u043D\u0438 \u043E\u0442 \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u043A\u0430.",dismiss:"\u0417\u0430\u0442\u0432\u043E\u0440\u0438 \u0438\u0437\u0432\u0435\u0441\u0442\u0438\u0435\u0442\u043E",loadError:"\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043F\u0440\u043E\u0444\u0438\u043B\u0430 \u043D\u0430 \u043B\u0438\u0446\u0435\u0442\u043E.",unknownName:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E \u0438\u043C\u0435",sexM:"\u041C\u044A\u0436",sexF:"\u0416\u0435\u043D\u0430",sexX:"\u041D\u0435\u0431\u0438\u043D\u0430\u0440\u0435\u043D",sexU:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D \u043F\u043E\u043B",settingsDisplay:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435",settingShowIds:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u0439 \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440\u0438\u0442\u0435 \u043D\u0430 \u0437\u0430\u043F\u0438\u0441\u0438\u0442\u0435",settingShowNotes:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u0439 \u0431\u0435\u043B\u0435\u0436\u043A\u0438\u0442\u0435",settingShowSources:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u0439 \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u0446\u0438\u0442\u0435 \u0438 \u0446\u0438\u0442\u0430\u0442\u0438\u0442\u0435",altNameTypes:{maiden:"\u043C\u043E\u043C\u0438\u043D\u0441\u043A\u043E \u0438\u043C\u0435",birth:"\u0440\u043E\u0436\u0434\u0435\u043D\u043E \u0438\u043C\u0435",married:"\u0438\u043C\u0435 \u0441\u043B\u0435\u0434 \u0431\u0440\u0430\u043A",aka:"\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D/\u0430 \u0438 \u043A\u0430\u0442\u043E",immigrant:"\u0438\u043C\u0438\u0433\u0440\u0430\u043D\u0442\u0441\u043A\u043E \u0438\u043C\u0435"},tags:{BIRT:"\u0420\u0430\u0436\u0434\u0430\u043D\u0435",CHR:"\u041A\u0440\u044A\u0449\u0435\u043D\u0435",BAPM:"\u041A\u0440\u044A\u0449\u0435\u043D\u0435",DEAT:"\u0421\u043C\u044A\u0440\u0442",BURI:"\u041F\u043E\u0433\u0440\u0435\u0431\u0435\u043D\u0438\u0435",CREM:"\u041A\u0440\u0435\u043C\u0438\u0440\u0430\u043D\u0435",MARR:"\u0411\u0440\u0430\u043A\u043E\u0441\u044A\u0447\u0435\u0442\u0430\u043D\u0438\u0435",DIV:"\u0420\u0430\u0437\u0432\u043E\u0434",ENGA:"\u0413\u043E\u0434\u0435\u0436",OCCU:"\u041F\u0440\u043E\u0444\u0435\u0441\u0438\u044F",TITL:"\u0422\u0438\u0442\u043B\u0430",RESI:"\u041C\u0435\u0441\u0442\u043E\u0436\u0438\u0442\u0435\u043B\u0441\u0442\u0432\u043E",EDUC:"\u041E\u0431\u0440\u0430\u0437\u043E\u0432\u0430\u043D\u0438\u0435",CENS:"\u041F\u0440\u0435\u0431\u0440\u043E\u044F\u0432\u0430\u043D\u0435 \u043D\u0430 \u043D\u0430\u0441\u0435\u043B\u0435\u043D\u0438\u0435\u0442\u043E",EMIG:"\u0415\u043C\u0438\u0433\u0440\u0438\u0440\u0430\u043D\u0435",IMMI:"\u0418\u043C\u0438\u0433\u0440\u0438\u0440\u0430\u043D\u0435",NATU:"\u041D\u0430\u0442\u0443\u0440\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F",EVEN:"\u0421\u044A\u0431\u0438\u0442\u0438\u0435",FACT:"\u0424\u0430\u043A\u0442",RELI:"\u0420\u0435\u043B\u0438\u0433\u0438\u044F",EXID:"\u0412\u044A\u043D\u0448\u0435\u043D \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440"}};var ge={immediateFamily:"Nejbli\u017E\u0161\xED rodina",parents:"Rodi\u010De",spouses:"Man\u017Eel\xE9 a partne\u0159i",children:"D\u011Bti",siblings:"Sourozenci",events:"\u017Divotn\xED ud\xE1losti",attributes:"Fakta a atributy",notes:"Pozn\xE1mky",sources:"Zdroje a citace",links:"Extern\xED odkazy",idLabel:"ID",setRoot:"Zobrazit rodokmen pro tuto osobu",printTitle:"Profil osoby",empty:"Vyberte osobu pro zobrazen\xED jej\xEDho biografick\xE9ho profilu.",notFound:"Osoba nebyla nalezena.",retry:"Zkusit znovu",loading:"Profil se st\xE1le na\u010D\xEDt\xE1.",partial:"Tento profil zobrazuje pouze \xFAdaje na\u010Dten\xE9 ze zdroje.",dismiss:"Zav\u0159\xEDt ozn\xE1men\xED",loadError:"Nepoda\u0159ilo se na\u010D\xEDst profil osoby.",unknownName:"N.N.",sexM:"Mu\u017E",sexF:"\u017Dena",sexX:"Nebin\xE1rn\xED",sexU:"Nezn\xE1m\xE9 pohlav\xED",settingsDisplay:"Zobrazen\xED",settingShowIds:"Zobrazit ID z\xE1znam\u016F",settingShowNotes:"Zobrazit pozn\xE1mky",settingShowSources:"Zobrazit zdroje a citace",altNameTypes:{maiden:"za svobodna",birth:"rodn\xE9",married:"po svatb\u011B",aka:"tak\xE9 zn\xE1m(a) jako",immigrant:"imigra\u010Dn\xED"},tags:{BIRT:"Narozen\xED",CHR:"K\u0159est",BAPM:"K\u0159est",DEAT:"\xDAmrt\xED",BURI:"Poh\u0159eb",CREM:"Kremace",MARR:"Svatba",DIV:"Rozvod",ENGA:"Zasnouben\xED",OCCU:"Povol\xE1n\xED",TITL:"Titul",RESI:"Bydli\u0161t\u011B",EDUC:"Vzd\u011Bl\xE1n\xED",CENS:"S\u010D\xEDt\xE1n\xED lidu",EMIG:"Emigrace",IMMI:"Imigrace",NATU:"Z\xEDsk\xE1n\xED ob\u010Danstv\xED",EVEN:"Ud\xE1lost",FACT:"\xDAdaj",RELI:"Vyzn\xE1n\xED",EXID:"Extern\xED ID"}};var be={immediateFamily:"Engere Familie",parents:"Eltern",spouses:"Ehe- und Lebenspartner",children:"Kinder",siblings:"Geschwister",events:"Lebensereignisse",attributes:"Fakten und Merkmale",notes:"Notizen",sources:"Quellen und Zitate",links:"Externe Links",idLabel:"ID",setRoot:"Stammbaum f\xFCr diese Person anzeigen",printTitle:"Personenprofil",empty:"W\xE4hlen Sie eine Person aus, um ihr biografisches Profil anzuzeigen.",notFound:"Person nicht gefunden.",retry:"Erneut versuchen",loading:"Das Profil wird noch geladen.",partial:"Dieses Profil zeigt nur die aus der Quelle geladenen Daten.",dismiss:"Hinweis schlie\xDFen",loadError:"Personenprofil konnte nicht geladen werden.",unknownName:"N.N.",sexM:"M\xE4nnlich",sexF:"Weiblich",sexX:"Nicht-bin\xE4r",sexU:"Unbekanntes Geschlecht",settingsDisplay:"Anzeige",settingShowIds:"Datensatz-IDs anzeigen",settingShowNotes:"Notizen anzeigen",settingShowSources:"Quellen und Zitate anzeigen",altNameTypes:{maiden:"M\xE4dchenname",birth:"Geburtsname",married:"Ehename",aka:"auch bekannt als",immigrant:"Einwanderungsname"},tags:{BIRT:"Geburt",CHR:"Taufe",BAPM:"Taufe",DEAT:"Tod",BURI:"Beerdigung",CREM:"Feuerbestattung",MARR:"Heirat",DIV:"Scheidung",ENGA:"Verlobung",OCCU:"Beruf",TITL:"Titel",RESI:"Wohnort",EDUC:"Ausbildung",CENS:"Volksz\xE4hlung",EMIG:"Auswanderung",IMMI:"Einwanderung",NATU:"Einb\xFCrgerung",EVEN:"Ereignis",FACT:"Merkmal",RELI:"Religion",EXID:"Externe ID"}};var he={immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",notFound:"Person not found.",retry:"Retry",loading:"The profile is still loading.",partial:"This profile shows only the data loaded from the source.",dismiss:"Dismiss notice",loadError:"Could not load person profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",settingsDisplay:"Display",settingShowIds:"Show record IDs",settingShowNotes:"Show notes",settingShowSources:"Show sources and citations",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion",EXID:"External ID"}};var ye={immediateFamily:"Familia inmediata",parents:"Padres",spouses:"C\xF3nyuges y parejas",children:"Hijos",siblings:"Hermanos",events:"Eventos vitales",attributes:"Hechos y atributos",notes:"Notas",sources:"Fuentes y citas",links:"Enlaces externos",idLabel:"ID",setRoot:"Mostrar \xE1rbol para esta persona",printTitle:"Perfil de la persona",empty:"Selecciona una persona para ver su perfil biogr\xE1fico.",notFound:"Persona no encontrada.",retry:"Reintentar",loading:"El perfil a\xFAn se est\xE1 cargando.",partial:"Este perfil muestra solo los datos cargados desde la fuente.",dismiss:"Cerrar aviso",loadError:"No se pudo cargar el perfil de la persona.",unknownName:"N.N.",sexM:"Masculino",sexF:"Femenino",sexX:"No binario",sexU:"Sexo desconocido",settingsDisplay:"Visualizaci\xF3n",settingShowIds:"Mostrar IDs de registro",settingShowNotes:"Mostrar notas",settingShowSources:"Mostrar fuentes y citas",altNameTypes:{maiden:"de soltera",birth:"de nacimiento",married:"de casado/a",aka:"tambi\xE9n conocido como",immigrant:"de inmigrante"},tags:{BIRT:"Nacimiento",CHR:"Bautizo",BAPM:"Bautismo",DEAT:"Defunci\xF3n",BURI:"Entierro",CREM:"Cremaci\xF3n",MARR:"Matrimonio",DIV:"Divorcio",ENGA:"Compromiso",OCCU:"Ocupaci\xF3n",TITL:"T\xEDtulo",RESI:"Residencia",EDUC:"Educaci\xF3n",CENS:"Censo",EMIG:"Emigraci\xF3n",IMMI:"Inmigraci\xF3n",NATU:"Naturalizaci\xF3n",EVEN:"Evento",FACT:"Hecho",RELI:"Religi\xF3n",EXID:"ID externo"}};var xe={immediateFamily:"L\xE4hiperhe",parents:"Vanhemmat",spouses:"Puolisot ja kumppanit",children:"Lapset",siblings:"Sisarukset",events:"El\xE4m\xE4ntapahtumat",attributes:"Tiedot ja ominaisuudet",notes:"Muistiinpanot",sources:"L\xE4hteet ja viitteet",links:"Ulkoiset linkit",idLabel:"ID",setRoot:"N\xE4yt\xE4 sukupuu t\xE4lle henkil\xF6lle",printTitle:"Henkil\xF6profiili",empty:"Valitse henkil\xF6 n\xE4hd\xE4ksesi h\xE4nen el\xE4m\xE4kerrallisen profiilinsa.",notFound:"Henkil\xF6\xE4 ei l\xF6ytynyt.",retry:"Yrit\xE4 uudelleen",loading:"Profiilia ladataan yh\xE4.",partial:"T\xE4m\xE4 profiili n\xE4ytt\xE4\xE4 vain l\xE4hteest\xE4 ladatut tiedot.",dismiss:"Sulje ilmoitus",loadError:"Henkil\xF6profiilia ei voitu ladata.",unknownName:"N.N.",sexM:"Mies",sexF:"Nainen",sexX:"Muunsukupuolinen",sexU:"Tuntematon sukupuoli",settingsDisplay:"N\xE4ytt\xF6",settingShowIds:"N\xE4yt\xE4 tietueiden tunnisteet",settingShowNotes:"N\xE4yt\xE4 muistiinpanot",settingShowSources:"N\xE4yt\xE4 l\xE4hteet ja viitteet",altNameTypes:{maiden:"tytt\xF6nimi",birth:"syntym\xE4nimi",married:"avionimi",aka:"tunnetaan my\xF6s nimell\xE4",immigrant:"maahanmuuttajanimi"},tags:{BIRT:"Syntym\xE4",CHR:"Kaste",BAPM:"Kaste",DEAT:"Kuolema",BURI:"Hautaus",CREM:"Tuhkaus",MARR:"Avioliitto",DIV:"Avioero",ENGA:"Kihlaus",OCCU:"Ammatti",TITL:"Arvonimi",RESI:"Asuinpaikka",EDUC:"Koulutus",CENS:"V\xE4est\xF6nlaskenta",EMIG:"Maastamuutto",IMMI:"Maahanmuutto",NATU:"Kansalaistaminen",EVEN:"Tapahtuma",FACT:"Fakta",RELI:"Uskonto",EXID:"Ulkoinen tunniste"}};var we={immediateFamily:"Famille proche",parents:"Parents",spouses:"Conjoints et partenaires",children:"Enfants",siblings:"Fr\xE8res et s\u0153urs",events:"\xC9v\xE9nements de vie",attributes:"Faits et attributs",notes:"Notes",sources:"Sources et citations",links:"Liens externes",idLabel:"ID",setRoot:"Afficher l'arbre pour cette personne",printTitle:"Profil de la personne",empty:"S\xE9lectionnez une personne pour afficher son profil biographique.",notFound:"Personne introuvable.",retry:"R\xE9essayer",loading:"Le profil est encore en cours de chargement.",partial:"Ce profil affiche uniquement les donn\xE9es charg\xE9es depuis la source.",dismiss:"Fermer l'avis",loadError:"Impossible de charger le profil de la personne.",unknownName:"N.N.",sexM:"Homme",sexF:"Femme",sexX:"Non-binaire",sexU:"Sexe inconnu",settingsDisplay:"Affichage",settingShowIds:"Afficher les identifiants",settingShowNotes:"Afficher les notes",settingShowSources:"Afficher les sources et citations",altNameTypes:{maiden:"nom de jeune fille",birth:"nom de naissance",married:"nom marital",aka:"alias",immigrant:"nom d'immigrant"},tags:{BIRT:"Naissance",CHR:"Bapt\xEAme",BAPM:"Bapt\xEAme",DEAT:"D\xE9c\xE8s",BURI:"Fun\xE9railles",CREM:"Cr\xE9mation",MARR:"Mariage",DIV:"Divorce",ENGA:"Fian\xE7ailles",OCCU:"Profession",TITL:"Titre",RESI:"Lieu de r\xE9sidence",EDUC:"\xC9tudes",CENS:"Recensement",EMIG:"\xC9migration",IMMI:"Immigration",NATU:"Naturalisation",EVEN:"\xC9v\xE9nement",FACT:"Fait",RELI:"Religion",EXID:"Identifiant externe"}};var ke={immediateFamily:"K\xF6zvetlen csal\xE1d",parents:"Sz\xFCl\u0151k",spouses:"H\xE1zast\xE1rsak \xE9s \xE9lett\xE1rsak",children:"Gyermekek",siblings:"Testv\xE9rek",events:"\xC9letesem\xE9nyek",attributes:"T\xE9nyek \xE9s jellemz\u0151k",notes:"Jegyzetek",sources:"Forr\xE1sok \xE9s hivatkoz\xE1sok",links:"K\xFCls\u0151 hivatkoz\xE1sok",idLabel:"ID",setRoot:"Csal\xE1dfa megjelen\xEDt\xE9se ehhez a szem\xE9lyhez",printTitle:"Szem\xE9ly adatlapja",empty:"V\xE1lasszon ki egy szem\xE9lyt az \xE9letrajzi adatlap megtekint\xE9s\xE9hez.",notFound:"A szem\xE9ly nem tal\xE1lhat\xF3.",retry:"\xDAjra",loading:"Az adatlap m\xE9g t\xF6lt\u0151dik.",partial:"Ez az adatlap csak a forr\xE1sb\xF3l bet\xF6lt\xF6tt adatokat mutatja.",dismiss:"\xC9rtes\xEDt\xE9s bez\xE1r\xE1sa",loadError:"Nem siker\xFClt bet\xF6lteni a szem\xE9ly adatlapj\xE1t.",unknownName:"N.N.",sexM:"F\xE9rfi",sexF:"N\u0151",sexX:"Nem bin\xE1ris",sexU:"Ismeretlen nem",settingsDisplay:"Megjelen\xEDt\xE9s",settingShowIds:"Rekordazonos\xEDt\xF3k megjelen\xEDt\xE9se",settingShowNotes:"Jegyzetek megjelen\xEDt\xE9se",settingShowSources:"Forr\xE1sok \xE9s hivatkoz\xE1sok megjelen\xEDt\xE9se",altNameTypes:{maiden:"le\xE1nykori n\xE9v",birth:"sz\xFClet\xE9si n\xE9v",married:"h\xE1zass\xE1gi n\xE9v",aka:"m\xE1s n\xE9ven",immigrant:"bev\xE1ndorl\xE1si n\xE9v"},tags:{BIRT:"Sz\xFClet\xE9s",CHR:"Keresztel\xE9s",BAPM:"Keresztel\u0151",DEAT:"Hal\xE1loz\xE1s",BURI:"Temet\xE9s",CREM:"Hamvaszt\xE1s",MARR:"H\xE1zass\xE1g",DIV:"V\xE1l\xE1s",ENGA:"Eljegyz\xE9s",OCCU:"Foglalkoz\xE1s",TITL:"C\xEDm",RESI:"Lak\xF3hely",EDUC:"Tanulm\xE1nyok",CENS:"N\xE9psz\xE1ml\xE1l\xE1s",EMIG:"Kiv\xE1ndorl\xE1s",IMMI:"Bev\xE1ndorl\xE1s",NATU:"Honos\xEDt\xE1s",EVEN:"Esem\xE9ny",FACT:"T\xE9ny",RELI:"Vall\xE1s",EXID:"K\xFCls\u0151 azonos\xEDt\xF3"}};var ve={immediateFamily:"Famiglia stretta",parents:"Genitori",spouses:"Coniugi e partner",children:"Figli",siblings:"Fratelli e sorelle",events:"Eventi di vita",attributes:"Fatti e attributi",notes:"Note",sources:"Fonti e citazioni",links:"Link esterni",idLabel:"ID",setRoot:"Mostra albero per questa persona",printTitle:"Profilo della persona",empty:"Seleziona una persona per visualizzarne il profilo biografico.",notFound:"Persona non trovata.",retry:"Riprova",loading:"Il profilo \xE8 ancora in caricamento.",partial:"Questo profilo mostra solo i dati caricati dalla fonte.",dismiss:"Chiudi avviso",loadError:"Impossibile caricare il profilo della persona.",unknownName:"N.N.",sexM:"Maschio",sexF:"Femmina",sexX:"Non binario",sexU:"Sesso sconosciuto",settingsDisplay:"Visualizzazione",settingShowIds:"Mostra ID dei record",settingShowNotes:"Mostra note",settingShowSources:"Mostra fonti e citazioni",altNameTypes:{maiden:"da nubile",birth:"alla nascita",married:"dopo il matrimonio",aka:"detto anche",immigrant:"all'immigrazione"},tags:{BIRT:"Nascita",CHR:"Battesimo",BAPM:"Battesimo",DEAT:"Morte",BURI:"Sepoltura",CREM:"Cremazione",MARR:"Matrimonio",DIV:"Divorzio",ENGA:"Fidanzamento",OCCU:"Professione",TITL:"Titolo",RESI:"Residenza",EDUC:"Istruzione",CENS:"Censimento",EMIG:"Emigrazione",IMMI:"Immigrazione",NATU:"Naturalizzazione",EVEN:"Evento",FACT:"Fatto",RELI:"Religione",EXID:"ID esterno"}};var Ee={immediateFamily:"Directe familie",parents:"Ouders",spouses:"Echtgenoten en partners",children:"Kinderen",siblings:"Broers en zussen",events:"Levensgebeurtenissen",attributes:"Feiten en kenmerken",notes:"Notities",sources:"Bronnen en vermeldingen",links:"Externe links",idLabel:"ID",setRoot:"Toon stamboom voor deze persoon",printTitle:"Persoonsprofiel",empty:"Selecteer een persoon om het biografische profiel te bekijken.",notFound:"Persoon niet gevonden.",retry:"Opnieuw proberen",loading:"Het profiel wordt nog geladen.",partial:"Dit profiel toont alleen de gegevens die uit de bron zijn geladen.",dismiss:"Melding sluiten",loadError:"Kan het persoonsprofiel niet laden.",unknownName:"N.N.",sexM:"Man",sexF:"Vrouw",sexX:"Non-binair",sexU:"Onbekend geslacht",settingsDisplay:"Weergave",settingShowIds:"Record-ID's tonen",settingShowNotes:"Notities tonen",settingShowSources:"Bronnen en vermeldingen tonen",altNameTypes:{maiden:"meisjesnaam",birth:"geboortenaam",married:"gehuwde naam",aka:"ook bekend als",immigrant:"immigrantnaam"},tags:{BIRT:"Geboorte",CHR:"Doop",BAPM:"Doop",DEAT:"Overlijden",BURI:"Begrafenis",CREM:"Crematie",MARR:"Huwelijk",DIV:"Echtscheiding",ENGA:"Verloving",OCCU:"Beroep",TITL:"Titel",RESI:"Woonplaats",EDUC:"Opleiding",CENS:"Volkstelling",EMIG:"Emigratie",IMMI:"Immigratie",NATU:"Naturalisatie",EVEN:"Gebeurtenis",FACT:"Feit",RELI:"Religie",EXID:"Externe ID"}};var Ie={immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",notFound:"Nie znaleziono osoby.",retry:"Pon\xF3w pr\xF3b\u0119",loading:"Trwa \u0142adowanie profilu.",partial:"Profil przedstawia tylko dane wczytane ze \u017Ar\xF3d\u0142a.",dismiss:"Zamknij powiadomienie",loadError:"Nie uda\u0142o si\u0119 za\u0142adowa\u0107 profilu osoby.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",settingsDisplay:"Wy\u015Bwietlanie",settingShowIds:"Poka\u017C identyfikatory rekord\xF3w",settingShowNotes:"Poka\u017C notatki",settingShowSources:"Poka\u017C \u017Ar\xF3d\u0142a i cytowania",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie",EXID:"Identyfikator zewn\u0119trzny"}};var Se={immediateFamily:"Fam\xEDlia imediata",parents:"Pais",spouses:"C\xF4njuges e parceiros",children:"Filhos",siblings:"Irm\xE3os",events:"Eventos de vida",attributes:"Fatos e atributos",notes:"Notas",sources:"Fontes e cita\xE7\xF5es",links:"Links externos",idLabel:"ID",setRoot:"Mostrar \xE1rvore para esta pessoa",printTitle:"Perfil da pessoa",empty:"Selecione uma pessoa para ver o seu perfil biogr\xE1fico.",notFound:"Pessoa n\xE3o encontrada.",retry:"Tentar novamente",loading:"O perfil ainda est\xE1 carregando.",partial:"Este perfil mostra apenas os dados carregados da fonte.",dismiss:"Dispensar aviso",loadError:"N\xE3o foi poss\xEDvel carregar o perfil da pessoa.",unknownName:"N.N.",sexM:"Masculino",sexF:"Feminino",sexX:"N\xE3o bin\xE1rio",sexU:"Sexo desconhecido",settingsDisplay:"Exibi\xE7\xE3o",settingShowIds:"Mostrar IDs dos registros",settingShowNotes:"Mostrar notas",settingShowSources:"Mostrar fontes e cita\xE7\xF5es",altNameTypes:{maiden:"de solteira",birth:"de nascimento",married:"de casado(a)",aka:"tamb\xE9m conhecido como",immigrant:"de imigrante"},tags:{BIRT:"Nascimento",CHR:"Batizado",BAPM:"Batismo",DEAT:"Falecimento",BURI:"Sepultamento",CREM:"Crema\xE7\xE3o",MARR:"Casamento",DIV:"Div\xF3rcio",ENGA:"Noivado",OCCU:"Ocupa\xE7\xE3o",TITL:"T\xEDtulo",RESI:"Resid\xEAncia",EDUC:"Educa\xE7\xE3o",CENS:"Censo",EMIG:"Emigra\xE7\xE3o",IMMI:"Imigra\xE7\xE3o",NATU:"Naturaliza\xE7\xE3o",EVEN:"Evento",FACT:"Fato",RELI:"Religi\xE3o",EXID:"ID externo"}};var Ce={immediateFamily:"\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0440\u043E\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u0438\u043A\u0438",parents:"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u0438",spouses:"\u0421\u0443\u043F\u0440\u0443\u0433\u0438 \u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u044B",children:"\u0414\u0435\u0442\u0438",siblings:"\u0411\u0440\u0430\u0442\u044C\u044F \u0438 \u0441\u0451\u0441\u0442\u0440\u044B",events:"\u0421\u043E\u0431\u044B\u0442\u0438\u044F \u0436\u0438\u0437\u043D\u0438",attributes:"\u0424\u0430\u043A\u0442\u044B \u0438 \u0430\u0442\u0440\u0438\u0431\u0443\u0442\u044B",notes:"\u0417\u0430\u043C\u0435\u0442\u043A\u0438",sources:"\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u0438 \u0441\u0441\u044B\u043B\u043A\u0438",links:"\u0412\u043D\u0435\u0448\u043D\u0438\u0435 \u0441\u0441\u044B\u043B\u043A\u0438",idLabel:"ID",setRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0434\u0440\u0435\u0432\u043E \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430",printTitle:"\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u043F\u0435\u0440\u0441\u043E\u043D\u044B",empty:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0435\u0433\u043E \u0431\u0438\u043E\u0433\u0440\u0430\u0444\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C.",notFound:"\u0427\u0435\u043B\u043E\u0432\u0435\u043A \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D.",retry:"\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",loading:"\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u0435\u0449\u0451 \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u0442\u0441\u044F.",partial:"\u042D\u0442\u043E\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u044C \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u0430\u043D\u043D\u044B\u0435, \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u044B\u0435 \u0438\u0437 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430.",dismiss:"\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435",loadError:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u0440\u043E\u0444\u0438\u043B\u044C \u043F\u0435\u0440\u0441\u043E\u043D\u044B.",unknownName:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",sexM:"\u041C\u0443\u0436\u0441\u043A\u043E\u0439",sexF:"\u0416\u0435\u043D\u0441\u043A\u0438\u0439",sexX:"\u041D\u0435\u0431\u0438\u043D\u0430\u0440\u043D\u044B\u0439",sexU:"\u041F\u043E\u043B \u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u0435\u043D",settingsDisplay:"\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435",settingShowIds:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C ID \u0437\u0430\u043F\u0438\u0441\u0435\u0439",settingShowNotes:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0437\u0430\u043C\u0435\u0442\u043A\u0438",settingShowSources:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0438 \u0438 \u0441\u0441\u044B\u043B\u043A\u0438",altNameTypes:{maiden:"\u0434\u0435\u0432\u0438\u0447\u044C\u044F \u0444\u0430\u043C\u0438\u043B\u0438\u044F",birth:"\u043F\u0440\u0438 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u0438",married:"\u0432 \u0431\u0440\u0430\u043A\u0435",aka:"\u043E\u043D(\u0430) \u0436\u0435",immigrant:"\u0432 \u044D\u043C\u0438\u0433\u0440\u0430\u0446\u0438\u0438"},tags:{BIRT:"\u0420\u043E\u0436\u0434\u0435\u043D\u0438\u0435",CHR:"\u041A\u0440\u0435\u0449\u0435\u043D\u0438\u0435",BAPM:"\u041A\u0440\u0435\u0449\u0435\u043D\u0438\u0435",DEAT:"\u0421\u043C\u0435\u0440\u0442\u044C",BURI:"\u041F\u043E\u0445\u043E\u0440\u043E\u043D\u044B",CREM:"\u041A\u0440\u0435\u043C\u0430\u0446\u0438\u044F",MARR:"\u0411\u0440\u0430\u043A",DIV:"\u0420\u0430\u0437\u0432\u043E\u0434",ENGA:"\u041F\u043E\u043C\u043E\u043B\u0432\u043A\u0430",OCCU:"\u041F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F",TITL:"\u0422\u0438\u0442\u0443\u043B",RESI:"\u041C\u0435\u0441\u0442\u043E \u0436\u0438\u0442\u0435\u043B\u044C\u0441\u0442\u0432\u0430",EDUC:"\u041E\u0431\u0440\u0430\u0437\u043E\u0432\u0430\u043D\u0438\u0435",CENS:"\u041F\u0435\u0440\u0435\u043F\u0438\u0441\u044C \u043D\u0430\u0441\u0435\u043B\u0435\u043D\u0438\u044F",EMIG:"\u042D\u043C\u0438\u0433\u0440\u0430\u0446\u0438\u044F",IMMI:"\u0418\u043C\u043C\u0438\u0433\u0440\u0430\u0446\u0438\u044F",NATU:"\u041D\u0430\u0442\u0443\u0440\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F",EVEN:"\u0421\u043E\u0431\u044B\u0442\u0438\u0435",FACT:"\u0424\u0430\u043A\u0442",RELI:"\u0420\u0435\u043B\u0438\u0433\u0438\u044F",EXID:"\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0438\u0434\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0442\u043E\u0440"}};var Ne={immediateFamily:"N\xE4rmaste familj",parents:"F\xF6r\xE4ldrar",spouses:"Makar och partner",children:"Barn",siblings:"Syskon",events:"Livsh\xE4ndelser",attributes:"Fakta och attribut",notes:"Anteckningar",sources:"K\xE4llor och h\xE4nvisningar",links:"Externa l\xE4nkar",idLabel:"ID",setRoot:"Visa sl\xE4kttr\xE4d f\xF6r denna person",printTitle:"Personprofil",empty:"V\xE4lj en person f\xF6r att visa den biografiska profilen.",notFound:"Personen hittades inte.",retry:"F\xF6rs\xF6k igen",loading:"Profilen laddas fortfarande.",partial:"Denna profil visar endast de uppgifter som laddats fr\xE5n k\xE4llan.",dismiss:"St\xE4ng meddelande",loadError:"Det gick inte att ladda personprofilen.",unknownName:"N.N.",sexM:"Man",sexF:"Kvinna",sexX:"Icke-bin\xE4r",sexU:"Ok\xE4nt k\xF6n",settingsDisplay:"Visning",settingShowIds:"Visa post-ID:n",settingShowNotes:"Visa anteckningar",settingShowSources:"Visa k\xE4llor och h\xE4nvisningar",altNameTypes:{maiden:"flicknamn",birth:"f\xF6delsenamn",married:"\xE4ktenskapsnamn",aka:"alias",immigrant:"immigrantnamn"},tags:{BIRT:"F\xF6delse",CHR:"Dop",BAPM:"Dop",DEAT:"D\xF6d",BURI:"Begravning",CREM:"Kremering",MARR:"\xC4ktenskap",DIV:"Skilsm\xE4ssa",ENGA:"F\xF6rlovning",OCCU:"Yrke",TITL:"Titel",RESI:"Bostadsort",EDUC:"Utbildning",CENS:"Folkr\xE4kning",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalisering",EVEN:"H\xE4ndelse",FACT:"Faktum",RELI:"Religion",EXID:"Externt ID"}};var Me={immediateFamily:"\u041D\u0430\u0439\u0431\u043B\u0438\u0436\u0447\u0456 \u0440\u043E\u0434\u0438\u0447\u0456",parents:"\u0411\u0430\u0442\u044C\u043A\u0438",spouses:"\u041F\u043E\u0434\u0440\u0443\u0436\u0436\u044F \u0442\u0430 \u043F\u0430\u0440\u0442\u043D\u0435\u0440\u0438",children:"\u0414\u0456\u0442\u0438",siblings:"\u0411\u0440\u0430\u0442\u0438 \u0456 \u0441\u0435\u0441\u0442\u0440\u0438",events:"\u041F\u043E\u0434\u0456\u0457 \u0436\u0438\u0442\u0442\u044F",attributes:"\u0424\u0430\u043A\u0442\u0438 \u0442\u0430 \u0430\u0442\u0440\u0438\u0431\u0443\u0442\u0438",notes:"\u041D\u043E\u0442\u0430\u0442\u043A\u0438",sources:"\u0414\u0436\u0435\u0440\u0435\u043B\u0430 \u0442\u0430 \u043F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F",links:"\u0417\u043E\u0432\u043D\u0456\u0448\u043D\u0456 \u043F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F",idLabel:"ID",setRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0434\u0435\u0440\u0435\u0432\u043E \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",printTitle:"\u041F\u0440\u043E\u0444\u0456\u043B\u044C \u043E\u0441\u043E\u0431\u0438",empty:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0457\u0457 \u0431\u0456\u043E\u0433\u0440\u0430\u0444\u0456\u0447\u043D\u0438\u0439 \u043F\u0440\u043E\u0444\u0456\u043B\u044C.",notFound:"\u041E\u0441\u043E\u0431\u0443 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E.",retry:"\u0421\u043F\u0440\u043E\u0431\u0443\u0432\u0430\u0442\u0438 \u0449\u0435 \u0440\u0430\u0437",loading:"\u041F\u0440\u043E\u0444\u0456\u043B\u044C \u0449\u0435 \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0443\u0454\u0442\u044C\u0441\u044F.",partial:"\u0426\u0435\u0439 \u043F\u0440\u043E\u0444\u0456\u043B\u044C \u043F\u043E\u043A\u0430\u0437\u0443\u0454 \u043B\u0438\u0448\u0435 \u0434\u0430\u043D\u0456, \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u0456 \u0437 \u0434\u0436\u0435\u0440\u0435\u043B\u0430.",dismiss:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438 \u0441\u043F\u043E\u0432\u0456\u0449\u0435\u043D\u043D\u044F",loadError:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u043F\u0440\u043E\u0444\u0456\u043B\u044C \u043E\u0441\u043E\u0431\u0438.",unknownName:"\u041D.\u041D.",sexM:"\u0427\u043E\u043B\u043E\u0432\u0456\u0447\u0430",sexF:"\u0416\u0456\u043D\u043E\u0447\u0430",sexX:"\u041D\u0435\u0431\u0456\u043D\u0430\u0440\u043D\u0430",sexU:"\u0421\u0442\u0430\u0442\u044C \u043D\u0435\u0432\u0456\u0434\u043E\u043C\u0430",settingsDisplay:"\u0412\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F",settingShowIds:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 ID \u0437\u0430\u043F\u0438\u0441\u0456\u0432",settingShowNotes:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u043E\u0442\u0430\u0442\u043A\u0438",settingShowSources:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0434\u0436\u0435\u0440\u0435\u043B\u0430 \u0442\u0430 \u043F\u043E\u0441\u0438\u043B\u0430\u043D\u043D\u044F",altNameTypes:{maiden:"\u0434\u0456\u0432\u043E\u0447\u0435 \u043F\u0440\u0456\u0437\u0432\u0438\u0449\u0435",birth:"\u043F\u0440\u0438 \u043D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u0456",married:"\u0443 \u0448\u043B\u044E\u0431\u0456",aka:"\u0442\u0430\u043A\u043E\u0436 \u0432\u0456\u0434\u043E\u043C\u0438\u0439(\u0430) \u044F\u043A",immigrant:"\u043F\u0456\u0441\u043B\u044F \u0456\u043C\u043C\u0456\u0433\u0440\u0430\u0446\u0456\u0457"},tags:{BIRT:"\u041D\u0430\u0440\u043E\u0434\u0436\u0435\u043D\u043D\u044F",CHR:"\u0425\u0440\u0435\u0449\u0435\u043D\u043D\u044F",BAPM:"\u0425\u0440\u0435\u0449\u0435\u043D\u043D\u044F",DEAT:"\u0421\u043C\u0435\u0440\u0442\u044C",BURI:"\u041F\u043E\u0445\u043E\u0432\u0430\u043D\u043D\u044F",CREM:"\u041A\u0440\u0435\u043C\u0430\u0446\u0456\u044F",MARR:"\u0428\u043B\u044E\u0431",DIV:"\u0420\u043E\u0437\u043B\u0443\u0447\u0435\u043D\u043D\u044F",ENGA:"\u0417\u0430\u0440\u0443\u0447\u0438\u043D\u0438",OCCU:"\u041F\u0440\u043E\u0444\u0435\u0441\u0456\u044F",TITL:"\u0422\u0438\u0442\u0443\u043B",RESI:"\u041C\u0456\u0441\u0446\u0435 \u043F\u0440\u043E\u0436\u0438\u0432\u0430\u043D\u043D\u044F",EDUC:"\u041E\u0441\u0432\u0456\u0442\u0430",CENS:"\u041F\u0435\u0440\u0435\u043F\u0438\u0441 \u043D\u0430\u0441\u0435\u043B\u0435\u043D\u043D\u044F",EMIG:"\u0415\u043C\u0456\u0433\u0440\u0430\u0446\u0456\u044F",IMMI:"\u0406\u043C\u043C\u0456\u0433\u0440\u0430\u0446\u0456\u044F",NATU:"\u041D\u0430\u0442\u0443\u0440\u0430\u043B\u0456\u0437\u0430\u0446\u0456\u044F",EVEN:"\u041F\u043E\u0434\u0456\u044F",FACT:"\u0424\u0430\u043A\u0442",RELI:"\u0420\u0435\u043B\u0456\u0433\u0456\u044F",EXID:"\u0417\u043E\u0432\u043D\u0456\u0448\u043D\u0456\u0439 \u0456\u0434\u0435\u043D\u0442\u0438\u0444\u0456\u043A\u0430\u0442\u043E\u0440"}};var Ae={bg:me,cs:ge,de:be,en:he,es:ye,fi:xe,fr:we,hu:ke,it:ve,nl:Ee,pl:Ie,pt:Se,ru:Ce,sv:Ne,uk:Me};var K=Ae;function q(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&Object.prototype.hasOwnProperty.call(Ae,t)?t:"en"}function P(e){return K[q(e)]}var O={showIds:!0,showSources:!0,showNotes:!0};function G(e){let t=P(e);return{sections:[{id:"display",title:t.settingsDisplay,fields:[{key:"showIds",type:"boolean",label:t.settingShowIds,default:!0},{key:"showNotes",type:"boolean",label:t.settingShowNotes,default:!0},{key:"showSources",type:"boolean",label:t.settingShowSources,default:!0}]}]}}function Le(e,t){return te(e,{locale:t})}var X=`:root {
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
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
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
.pi-scope {display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; background:var(--oaks-info-bg, var(--pi-subtle)); color:var(--oaks-info-text, inherit);}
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
`;function j(e,t,s,n){if(t.length===0)return"";let a=t.map(d=>{let l=y(d.primaryName?.full?.trim()||s.unknownName);return n?`<span class="pi-print-chip">${l}</span>`:`<button type="button" class="family-link" data-person-id="${y(d.id)}">${l}</button>`}).join("");return`<div class="pi-family-group"><h3 class="pi-family-label">${y(e)}</h3><div class="pi-chip-row">${a}</div></div>`}function Ve(e,t,s,n,a){return e.map(({event:d,familyPartner:l})=>{let p=d.label&&d.label!==K.en.tags[d.type]?d.label:a.tags[d.type]||d.type,u=Le(d.date,s),r=t.resolvePlace(d),g=(n.showCoordinates??!0)&&r?.coordinates?`${r.coordinates.lat.toFixed(4)}, ${r.coordinates.lng.toFixed(4)}`:"",b=r?.name?.trim()??"",c="";if(b&&g){let A=`${b} (${g})`;c=`<div class="pi-event-place pi-event-place--named" title="${y(A)}"><span class="pi-event-place-name">${y(b)}</span><span class="pi-event-coords">${y(g)}</span></div>`}else b?c=`<div class="pi-event-place"><span class="pi-event-place-name">${y(b)}</span></div>`:g&&(c=`<div class="pi-event-place"><span class="pi-event-coords">${y(g)}</span></div>`);let v=n.showNotes??!0?(d.notes??[]).map(A=>t.resolveNote(A)?.text).filter(A=>!!A):[],N=l?l.primaryName?.full?.trim()||a.unknownName:"";return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${y(p)}${N?` \u2014 ${y(N)}`:""}</strong>
          ${u?`<span class="pi-event-date">${y(u)}</span>`:""}
        </div>
        ${c}
        ${d.description?`<div class="pi-event-desc">${y(d.description)}</div>`:""}
        ${v.map(A=>`<div class="pi-event-note">${y(A)}</div>`).join("")}
      </div>`}).join("")}function Ke(e,t,s,n){return!(s.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${y(n.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(a=>{let d=a.source??(a.sourceId?t.sourcesById.get(a.sourceId):void 0);return`<li>${[d?.title?`<strong>${y(d.title)}</strong>`:"",d?.author?y(d.author):"",a.page?y(a.page):"",a.text?`<em>${y(a.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||y(a.id)}</li>`}).join("")}
    </ul>
  </section>`}function qe(e,t,s){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${y(t.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(n=>{let a=n.label?.trim();return s?`<span class="pi-print-link">${a&&a!==n.url?`${y(a)}: ${y(n.url)}`:y(n.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${y(n.url)}" title="${y(n.url)}">${y(a||n.url)} <span aria-hidden="true">\u2197</span></button>`}).join("")}
    </div>
  </section>`}function J({hubData:e,mediaUrls:t,activePersonId:s,rootPersonId:n,locale:a,settings:d,forPrint:l,partial:p=!1,errorMessage:u=null}){if(u)return`<div class="pi-empty" role="alert">${y(u)}</div>`;let r=P(a);if(!s)return`<div class="pi-empty">${y(r.empty)}</div>`;let g=p?`<div class="pi-scope" role="status">${y(r.partial)}${l?"":`<button type="button" title="${y(r.dismiss)}" aria-label="${y(r.dismiss)}">\xD7</button>`}</div>`:"",b=de(e),c=b.peopleById.get(s);if(!c)return`${g}<div class="pi-empty">${y(r.notFound)}</div>`;let v=ue(c,b),N=pe(c,b),A=fe(c,N,b),I=c.sex==="M"?r.sexM:c.sex==="F"?r.sexF:c.sex==="X"?r.sexX:r.sexU,R=c.primaryName?.full?.trim()||r.unknownName,S=F(c),L=S.map(x=>({mid:x,url:t.get(x)})).filter(x=>!!x.url).map(({mid:x,url:i})=>`<img class="pi-portrait" data-media-id="${y(x)}" src="${y(i)}" alt="${y(R)}"/>`).join(""),h=l?L?`<div class="pi-portraits">${L}</div>`:"":S.length>0?`<div class="pi-portraits" data-person-id="${y(c.id)}">${L}</div>`:"",w=Ve(N,b,a,d,r),E=d.showNotes??!0?(c.notes??[]).map(x=>b.resolveNote(x)?.text).filter(x=>!!x):[],k=[j(r.parents,v.parents,r,l),j(r.spouses,v.spouses,r,l),j(r.children,v.children,r,l),j(r.siblings,v.siblings,r,l)].filter(Boolean).join("");return`${g}<article class="pi-article">
    <header class="pi-header">
      ${h}
      <div class="pi-header-body">
        <h1 class="pi-name">${y(R)}</h1>
        ${(c.alternateNames??[]).map(x=>({full:x?.full?.trim()??"",type:x?.type})).filter(x=>x.full.length>0).map(x=>{let i=x.type?r.altNameTypes[x.type.toLowerCase()]??x.type:"";return`<div class="pi-alt-name">${y(x.full)}${i?` (${y(i)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${y(I)}</span>
          ${d.showIds??!0?`<span class="pi-badge pi-badge-mono">${y(r.idLabel)}: ${y(c.id)}</span>`:""}
          ${!l&&c.id!==n?`<button type="button" id="btn-set-root" class="pi-set-root">${y(r.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${k?`<section class="pi-section">
            <h2 class="pi-section-title">${y(r.immediateFamily)}</h2>
            ${k}
          </section>`:""}

    ${w?`<section class="pi-section">
            <h2 class="pi-section-title">${y(r.events)}</h2>
            ${w}
          </section>`:""}

    ${c.attributes&&c.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${y(r.attributes)}</h2>
            <dl class="pi-attr-list">
              ${c.attributes.map(x=>{let i=x.type.split(":")[0],o=r.tags[i]??x.type;return`<dt class="pi-attr-term">${y(o)}</dt><dd class="pi-attr-val">${y(x.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${E.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${y(r.notes)}</h2>
            ${E.map(x=>`<p class="pi-note">${y(x)}</p>`).join("")}
          </section>`:""}

    ${Ke(A,b,d,r)}
    ${qe(c,r,l)}
  </article>`}function Pe(e,t,s,n){let a=e.querySelector(".pi-portraits");if(!a||a.dataset.personId!==t.id)return;let d=P(n),l=t.primaryName?.full?.trim()||d.unknownName,p=new Map;for(let r of Array.from(a.querySelectorAll("img.pi-portrait"))){let g=r.dataset.mediaId;g&&p.set(g,r)}let u=a.firstChild;for(let r of F(t)){let g=s.get(r);if(!g)continue;let b=p.get(r);if(!b)b=a.ownerDocument.createElement("img"),b.className="pi-portrait",b.dataset.mediaId=r,b.src=g,b.alt=l,a.insertBefore(b,u);else if(b.getAttribute("src")!==g&&(b.src=g),b.alt!==l&&(b.alt=l),b!==u)a.insertBefore(b,u);else{u=u.nextSibling;continue}u=b.nextSibling}}function Re(e){return`<div class="pi-empty" role="alert">${y(P(e).loadError)}</div>`}function Te(e){let{hubData:t,activePersonId:s,locale:n}=e,a=J({...e,forPrint:!0}),d=q(n),p=(s?t.people.find(g=>g.id===s):void 0)?.primaryName?.full?.trim(),u=P(n),r=p?`${p} \u2014 ${u.printTitle}`:u.printTitle;return`<!DOCTYPE html><html lang="${d}" data-theme="light"><head><meta charset="utf-8"><title>${y(r)}</title><style>${X}body{margin:0;background:#fff;}</style></head><body>${a}</body></html>`}var De=4;function ze(e){ie(e),_(X,"person-info-styles")}function Ge(){let e=null,t="en",s=null,n=null,a={...O},d=null,l=!1,p=!1,u=null,r=!1,g=null,b=re();function c(){return n??s}function v(h){let w=new Map;if(!h||!u)return w;let E=d?.hubData.people.find(k=>k.id===h);if(!E)return w;for(let k of F(E)){let x=u.peek(k);x&&w.set(k,x)}return w}function N(){g=null;let h=document.getElementById("app");h&&(h.innerHTML=Re(t))}function A(h,w){if(r||!u)return;let E=d?.hubData.people.find(f=>f.id===h);if(!E)return;let k=u,x=F(E).filter(f=>k.peek(f)===void 0);if(x.length===0)return;let i=0,o=Math.min(De,x.length),m=async()=>{for(;i<x.length;){if(r||!w.isCurrent()||c()!==h)return;let f=x[i++];try{if(await k.get(f,{signal:w.signal})&&!r&&w.isCurrent()&&c()===h){let M=document.getElementById("app");M&&Pe(M,E,v(h),t)}}catch(C){if(U(C))return}}};for(let f=0;f<o;f++)m()}function I(){if(!d){let i=document.getElementById("app");if(i){let o=document.createElement("div");o.className="pi-empty",o.setAttribute("role","status"),p||o.setAttribute("aria-busy","true");let m=document.createElement("span");if(m.textContent=p?P(t).loadError:P(t).loading,o.append(m),p&&e){let f=document.createElement("button");f.type="button",f.className="pi-set-root",f.textContent=P(t).retry,f.onclick=()=>{e&&!r&&L(e)},o.append(f)}i.replaceChildren(o)}return}if(d.failed)return N();let h=document.getElementById("app");if(!h)return;let w=d.activePersonId,E=w!==g;g=w,h.innerHTML=J({hubData:d.hubData,partial:d.partial&&!l,mediaUrls:v(w),activePersonId:w,rootPersonId:s,locale:t,settings:a,forPrint:!1});let k=h.querySelector(".pi-scope button");k&&(k.onclick=()=>{l=!0,k.parentElement?.remove()}),E&&(h.scrollTop=0);let x=h.querySelector("#btn-set-root");x&&w&&(x.onclick=()=>e?.setRootPerson(w));for(let i of Array.from(h.querySelectorAll(".family-link"))){let o=i.dataset.personId;i.onclick=()=>{n=o,e?.selectPerson(o),e&&L(e)}}for(let i of Array.from(h.querySelectorAll(".ext-link-btn"))){let o=i.dataset.url;i.onclick=()=>{w&&e?.openPersonLink(w,o).catch(()=>{})}}}async function R(h){d=null,p=!1,l=!1,I(),await b.run(async w=>{if(r)return;let E=c();if(!E){d={activePersonId:E,hubData:{people:[],families:[]},partial:!1,failed:!1},I();return}try{let k=await h.getPeople({ids:[E],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:w.signal});if(r||!w.isCurrent())return;d={activePersonId:E,hubData:k.data,partial:ae(k,h.init.sourceInfo),failed:!1},I(),A(E,w)}catch(k){if(r||!w.isCurrent())return;if(U(k)){p=!0,I();return}d={activePersonId:E,hubData:{people:[],families:[]},partial:!1,failed:!0},N()}})}let S=0;function L(h){let w=++S,E=document.getElementById("app");E?.setAttribute("aria-busy","true"),R(h).catch(()=>{!r&&w===S&&N()}).finally(()=>{!r&&w===S&&E?.setAttribute("aria-busy","false")})}return{async onInit(h,w){return r=!1,g=null,e=w,u?.clear(),u=ne(w,{maxWidth:480}),t=h.locale,ze(h.theme),s=h.rootPersonId,n=h.selectedPersonId??null,a=V(O,h.settings),L(w),{settingsSchema:G(t),supportedExports:["print-html"]}},async onRootPersonChange(h,w){if(r)return;let E=c();s=h;let k=c();if(k!==null&&k===E&&d?.hubData.people.some(x=>x.id===k)){I();return}L(w)},async onSelectedPersonChange(h,w){if(r)return;let E=c();n=h;let k=c();k!==null&&k===E&&d?.hubData.people.some(x=>x.id===k)||L(w)},onSettingsChange(h){r||(a=V(O,h),I())},onLocaleChange(h,w){r||(t=h,w.setSettingsSchema(G(t)),I())},onThemeChange(h){r||ze(h)},async onExport(h,w,E,k){if(r)throw new Error("Plugin is destroyed");if(h==="print-html"){if(k?.throwIfAborted(),!d)throw new Error(p?P(t).loadError:P(t).loading);let x={...d,rootPersonId:s,locale:t,settings:a,errorMessage:d.failed?P(t).loadError:null},i=x.hubData.people.find(m=>m.id===x.activePersonId),o=new Map;if(i&&u){let m=u,f=F(i),C=0,M=Math.min(De,f.length),D=async()=>{for(;C<f.length;){if(k?.throwIfAborted(),r)return;let T=f[C++],$=m.peek(T);if($===void 0)try{$=await m.get(T,{signal:k})}catch{continue}if(k?.throwIfAborted(),!(!$||r))if($.startsWith("blob:"))try{o.set(T,await oe($))}catch{}else o.set(T,$)}};await Promise.all(Array.from({length:M},()=>D()))}if(k?.throwIfAborted(),r)throw new Error("Plugin is destroyed");return{mimeType:"text/html",data:Te({...x,mediaUrls:o}),filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${h}`)},onDestroy(){r=!0,d=null,g=null,b.cancel(),u?.clear(),u=null,e=null;let h=document.getElementById("app");h&&(h.innerHTML="",h.removeAttribute("aria-busy")),document.getElementById("person-info-styles")?.remove()}}}se(Ge);})();
