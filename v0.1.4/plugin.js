"use strict";(()=>{var k=class extends Error{code;retryable;constructor(n){super(n.message),this.name="OaksProtocolError",this.code=n.code,this.retryable=!!n.retryable}},A=new Map;function q(e,n){let r=null,a=!1,c=0,i=null,l=new Map,s=new Set,m=null,d=(g,t)=>{!r||a||(t&&t.length>0?r.postMessage(g,t):r.postMessage(g))},f=g=>d(g),b=(g,t,o)=>{if(a||!r)return Promise.reject(new k({code:"CANCELLED",message:"Plugin session is not active"}));if(o?.aborted)return Promise.reject(new k({code:"CANCELLED",message:"Request aborted"}));let y=`p_${++c}`;return new Promise((x,P)=>{let j;if(o){let U=()=>{l.get(y)&&(l.delete(y),f({kind:"notification",method:"cancelRequest",params:{requestId:y}}),P(new k({code:"CANCELLED",message:"Request cancelled"})))};o.addEventListener("abort",U,{once:!0}),j=()=>o.removeEventListener("abort",U)}l.set(y,{resolve:x,reject:P,cleanupAbort:j}),d({kind:"request",requestId:y,method:g,params:t})})},p=g=>({get init(){return i??g},getPeople:(t,o)=>b("getPeople",t,o?.signal),getAncestors:(t,o)=>b("getAncestors",t,o?.signal),getDescendants:(t,o)=>b("getDescendants",t,o?.signal),getAll:t=>b("getAll",{},t?.signal),getMedia:(t,o)=>b("getMedia",t,o?.signal),async getMediaObjectUrl(t,o){let y=await b("getMedia",{mediaId:t,maxWidth:o?.maxWidth,maxHeight:o?.maxHeight},o?.signal),x=new Blob([y.data],{type:y.mimeType||"application/octet-stream"}),P=URL.createObjectURL(x);return s.add(P),A.set(P,x),P},revokeMediaObjectUrl(t){if(s.delete(t)){A.delete(t);try{URL.revokeObjectURL(t)}catch{}}},openPersonLink:(t,o)=>b("openPersonLink",{personId:t,url:o}),selectPerson:t=>f({kind:"notification",method:"selectPerson",params:{personId:t}}),setRootPerson:t=>f({kind:"notification",method:"requestRootPerson",params:{personId:t}}),setPluginState:t=>f({kind:"notification",method:"updatePluginState",params:{pluginState:t}}),setSettingsSchema:t=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:t}}),reportFatalError:(t,o)=>f({kind:"notification",method:"fatalError",params:{message:t,stack:o}})}),h=null,T=async g=>{if(a)return;let t=g.data;if(!(!t||typeof t!="object")){if(t.kind==="response"){let o=l.get(t.requestId);if(!o)return;l.delete(t.requestId),o.cleanupAbort?.();let y=t.payload;y.ok?o.resolve(y.result):o.reject(new k(y.error));return}if(t.kind==="request"&&t.method==="export"){if(!h||!e.onExport){d({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${t.params.format}" is not implemented`}}});return}try{let o=await e.onExport(t.params.format,t.params.options,h),y=o.data instanceof ArrayBuffer?[o.data]:[];d({kind:"response",requestId:t.requestId,payload:{ok:!0,result:o}},y)}catch(o){let y=o instanceof Error?o.message:String(o);d({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:y}}})}return}if(t.kind==="notification")try{switch(t.method){case"init":{i=t.params,h=p(t.params);let o=await e.onInit(t.params,h);f({kind:"notification",method:"ready",params:o});break}case"setRootPerson":{i&&(i={...i,rootPersonId:t.params.personId}),h&&e.onRootPersonChange&&await e.onRootPersonChange(t.params.personId,h);break}case"setSelectedPerson":{i&&(i={...i,selectedPersonId:t.params.personId}),h&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(t.params.personId,h);break}case"setSettings":{i&&(i={...i,settings:t.params.settings}),h&&e.onSettingsChange&&await e.onSettingsChange(t.params.settings,h);break}case"setLocale":{i&&(i={...i,locale:t.params.locale}),h&&e.onLocaleChange&&await e.onLocaleChange(t.params.locale,h);break}case"setTheme":{i&&(i={...i,theme:t.params.theme}),h&&e.onThemeChange&&await e.onThemeChange(t.params.theme,h);break}case"cancelRequest":break}}catch(o){let y=o instanceof Error?o.message:String(o),x=o instanceof Error?o.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:y,stack:x}})}}},w=g=>{r||a||(r=g,r.onmessage=t=>{T(t)},r.start(),f({kind:"notification",method:"booted"}))};if(n?.port)w(n.port);else if(typeof window<"u")if(window.__OAKS_PORT__)w(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(w),m=g=>{if(g.source!==window.parent)return;let t=g.data;!t||t.type!=="oaks:bootstrap"||t.protocolVersion!=="1"||!g.ports?.[0]||(m&&(window.removeEventListener("message",m),m=null),w(g.ports[0]))},window.addEventListener("message",m);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!a){a=!0,m&&typeof window<"u"&&(window.removeEventListener("message",m),m=null);for(let[,g]of l)g.cleanupAbort?.(),g.reject(new k({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let g of s){A.delete(g);try{URL.revokeObjectURL(g)}catch{}}if(s.clear(),r){try{r.close()}catch{}r=null}e.onDestroy?.()}}}}function u(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function D(e,n){if(e.year&&e.month&&e.day)try{return new Intl.DateTimeFormat(n,{year:"numeric",month:"short",day:"numeric"}).format(new Date(Date.UTC(e.year,e.month-1,e.day)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}-${String(e.day).padStart(2,"0")}`}if(e.year&&e.month)try{return new Intl.DateTimeFormat(n,{year:"numeric",month:"short"}).format(new Date(Date.UTC(e.year,e.month-1,1)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}`}return e.year?String(e.year):""}function V(e,n){if(!e)return"";let r=D(e,n);if(!r)return e.raw??"";let a=n.startsWith("pl");switch(e.qualifier){case"about":return`${a?"ok.":"abt."} ${r}`;case"before":return`${a?"przed":"bef."} ${r}`;case"after":return`${a?"po":"aft."} ${r}`;case"calculated":return`${a?"obl.":"cal."} ${r}`;case"estimated":return`${a?"szac.":"est."} ${r}`;case"between":return e.end?`${a?"mi\u0119dzy":"bet."} ${r} ${a?"a":"and"} ${D(e.end,n)}`:r;case"from_to":return e.end?`${r} \u2013 ${D(e.end,n)}`:r;default:return r}}var K={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function L(e){return e.startsWith("pl")?K.pl:K.en}var W={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function _(e){return{sections:[]}}function G(e){let n=new Map(e.people.map(p=>[p.id,p])),r=new Map(e.families.map(p=>[p.id,p])),a=new Map((e.events??[]).map(p=>[p.id,p])),c=new Map((e.places??[]).map(p=>[p.id,p])),i=new Map((e.notes??[]).map(p=>[p.id,p])),l=new Map((e.sources??[]).map(p=>[p.id,p])),s=new Map((e.citations??[]).map(p=>[p.id,p]));return{peopleById:n,familiesById:r,sourcesById:l,resolveEvent:p=>typeof p=="string"?a.get(p):p,resolvePlace:p=>p.place??(p.placeId?c.get(p.placeId):void 0),resolveNote:p=>typeof p=="string"?i.get(p):p,resolveCitation:p=>typeof p=="string"?s.get(p):p}}function X(e,n){let{peopleById:r,familiesById:a}=n,c=[],i=[],l=[],s=[],m=(d,f)=>{if(!f||f===e.id)return;let b=r.get(f);b&&!d.some(p=>p.id===b.id)&&d.push(b)};for(let d of e.parentFamilyIds){let f=a.get(d);if(f){m(c,f.partner1Id),m(c,f.partner2Id);for(let b of f.childIds)m(i,b)}}for(let d of e.spouseFamilyIds){let f=a.get(d);if(f){m(l,f.partner1Id),m(l,f.partner2Id);for(let b of f.childIds)m(s,b)}}return{parents:c,spouses:l,children:s,siblings:i}}function Z(e,n){let{familiesById:r,peopleById:a,resolveEvent:c}=n,i=[];for(let l of e.events){let s=c(l);s&&i.push({event:s})}for(let l of e.spouseFamilyIds){let s=r.get(l);if(!s)continue;let m=s.partner1Id===e.id?s.partner2Id:s.partner1Id,d=m?a.get(m):void 0;for(let f of s.events){let b=c(f);b&&i.push({event:b,familyPartner:d})}}return i.sort((l,s)=>{let m=l.event.date?.year??(l.event.type==="BIRT"?-9999:l.event.type==="DEAT"?9999:5e3),d=s.event.date?.year??(s.event.type==="BIRT"?-9999:s.event.type==="DEAT"?9999:5e3);return m!==d?m-d:(l.event.date?.month??0)-(s.event.date?.month??0)}),i}function Y(e,n,r){let a=[],c=new Set,i=l=>{for(let s of l??[]){let m=r.resolveCitation(s);m&&!c.has(m.id)&&(c.add(m.id),a.push(m))}};i(e.citations);for(let{event:l}of n)i(l.citations);return a}var O=`:root {
  color-scheme: light;
  --pi-bg: var(--oaks-bg, #ffffff);
  --pi-subtle: var(--oaks-canvas, #f8fafc);
  --pi-surface-hover: var(--oaks-surface-hover, #f1f5f9);
  --pi-text: var(--oaks-text, #0f172a);
  --pi-text-secondary: #334155;
  --pi-text-muted: var(--oaks-text-muted, #64748b);
  --pi-border: var(--oaks-border, #e2e8f0);
  --pi-border-strong: var(--oaks-border-strong, #cbd5e1);
  --pi-accent: var(--oaks-accent, #2563eb);
  --pi-accent-soft: var(--oaks-accent-soft, #eff6ff);
  --pi-accent-text: var(--oaks-accent-text, #1d4ed8);
  --pi-badge-bg: #f1f5f9;
  --pi-badge-text: #334155;
}
[data-theme="dark"] {
  color-scheme: dark;
  --pi-bg: var(--oaks-bg, #0f172a);
  --pi-subtle: #1e293b;
  --pi-surface-hover: var(--oaks-surface-hover, #334155);
  --pi-text: var(--oaks-text, #f1f5f9);
  --pi-text-secondary: #cbd5e1;
  --pi-text-muted: var(--oaks-text-muted, #94a3b8);
  --pi-border: var(--oaks-border, #334155);
  --pi-border-strong: var(--oaks-border-strong, #475569);
  --pi-accent: var(--oaks-accent, #60a5fa);
  --pi-accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.16));
  --pi-accent-text: var(--oaks-accent-text, #93c5fd);
  --pi-badge-bg: #1e293b;
  --pi-badge-text: #cbd5e1;
}
#app {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  background: var(--pi-bg);
  color: var(--pi-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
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
  gap: 8px;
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
  min-width: 220px;
}
.pi-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
}
.pi-alt-name {
  font-size: 14px;
  color: var(--pi-text-muted);
  margin-top: 2px;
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
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
}
.pi-event-title {
  font-size: 14px;
  color: var(--pi-text);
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
}
.pi-event-desc {
  font-size: 13px;
  color: var(--pi-text-secondary);
  margin-top: 3px;
}
.pi-event-note {
  font-size: 12px;
  color: var(--pi-text-muted);
  font-style: italic;
  margin-top: 4px;
}
.pi-attr-list {
  margin: 0;
  display: grid;
  grid-template-columns: auto 1fr;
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
}
.pi-note {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--pi-text-secondary);
  white-space: pre-line;
}
.pi-sources {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: var(--pi-text-secondary);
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
}
.ext-link-btn:hover {
  background: var(--pi-accent);
  color: #ffffff;
}
.pi-print-link {
  font-size: 13px;
  color: var(--pi-accent-text);
}
.family-link:focus-visible,
.pi-set-root:focus-visible,
.ext-link-btn:focus-visible {
  outline: 2px solid var(--pi-accent);
  outline-offset: 1px;
}
`;function N(e,n,r,a){if(n.length===0)return"";let c=n.map(i=>{let l=u(i.primaryName.full||r.unknownName);return a?`<span class="pi-print-chip">${l}</span>`:`<button type="button" class="family-link" data-person-id="${u(i.id)}">${l}</button>`}).join("");return`<div class="pi-family-group"><div class="pi-family-label">${u(e)}</div><div class="pi-chip-row">${c}</div></div>`}function te(e,n,r,a,c){return e.map(({event:i,familyPartner:l})=>{let s=i.label||c.tags[i.type]||i.type,m=V(i.date,r),d=n.resolvePlace(i),f=(a.showCoordinates??!0)&&d?.coordinates?` (${d.coordinates.lat.toFixed(4)}, ${d.coordinates.lng.toFixed(4)})`:"",b=a.showNotes??!0?(i.notes??[]).map(p=>n.resolveNote(p)?.text).filter(p=>!!p):[];return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${u(s)}${l?` \u2014 ${u(l.primaryName.full)}`:""}</strong>
          ${m?`<span class="pi-event-date">${u(m)}</span>`:""}
        </div>
        ${d?`<div class="pi-event-place">${u(d.name)}${u(f)}</div>`:""}
        ${i.description?`<div class="pi-event-desc">${u(i.description)}</div>`:""}
        ${b.map(p=>`<div class="pi-event-note">${u(p)}</div>`).join("")}
      </div>`}).join("")}function ne(e,n,r,a){return!(r.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${u(a.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(c=>{let i=c.source??(c.sourceId?n.sourcesById.get(c.sourceId):void 0);return`<li>${[i?.title?`<strong>${u(i.title)}</strong>`:"",i?.author?u(i.author):"",c.page?u(c.page):"",c.text?`<em>${u(c.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||u(c.id)}</li>`}).join("")}
    </ul>
  </section>`}function oe(e,n,r){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${u(n.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(a=>r?`<span class="pi-print-link">${u(a.label||a.url)}: ${u(a.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${u(a.url)}">${u(a.label||a.url)} \u2197</button>`).join("")}
    </div>
  </section>`}function F({hubData:e,mediaUrls:n,activePersonId:r,rootPersonId:a,locale:c,settings:i,forPrint:l}){let s=L(c),m=G(e),d=r?m.peopleById.get(r):void 0;if(!d)return`<div class="pi-empty">${u(s.empty)}</div>`;let f=X(d,m),b=Z(d,m),p=Y(d,b,m),h=d.sex==="M"?s.sexM:d.sex==="F"?s.sexF:d.sex==="X"?s.sexX:s.sexU,T=d.mediaIds.map(o=>n.get(o)).filter(o=>!!o).map(o=>`<img class="pi-portrait" src="${u(o)}" alt="${u(d.primaryName.full)}"/>`).join(""),w=te(b,m,c,i,s),g=i.showNotes??!0?(d.notes??[]).map(o=>m.resolveNote(o)?.text).filter(o=>!!o):[],t=[N(s.parents,f.parents,s,l),N(s.spouses,f.spouses,s,l),N(s.children,f.children,s,l),N(s.siblings,f.siblings,s,l)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${T?`<div class="pi-portraits">${T}</div>`:""}
      <div class="pi-header-body">
        <h1 class="pi-name">${u(d.primaryName.full||s.unknownName)}</h1>
        ${(d.alternateNames??[]).map(o=>{let y=o.type?s.altNameTypes[o.type.toLowerCase()]??o.type:"";return`<div class="pi-alt-name">${u(o.full)}${y?` (${u(y)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${u(h)}</span>
          ${i.showIds??!0?`<span class="pi-badge pi-badge-mono">${u(s.idLabel)}: ${u(d.id)}</span>`:""}
          ${!l&&d.id!==a?`<button type="button" id="btn-set-root" class="pi-set-root">${u(s.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${t?`<section class="pi-section-first">
            <h2 class="pi-section-title">${u(s.immediateFamily)}</h2>
            ${t}
          </section>`:""}

    ${w?`<section class="pi-section">
            <h2 class="pi-section-title">${u(s.events)}</h2>
            ${w}
          </section>`:""}

    ${d.attributes&&d.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${u(s.attributes)}</h2>
            <dl class="pi-attr-list">
              ${d.attributes.map(o=>{let y=o.type.split(":")[0],x=s.tags[y]??o.type;return`<dt class="pi-attr-term">${u(x)}</dt><dd class="pi-attr-val">${u(o.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${g.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${u(s.notes)}</h2>
            ${g.map(o=>`<p class="pi-note">${u(o)}</p>`).join("")}
          </section>`:""}

    ${ne(p,m,i,s)}
    ${oe(d,s,l)}
  </article>`}var I=null,v="en",R=null,$=null,E={...W},H={people:[],families:[]},z=new Map,J=new Set;function C(){return $??R}async function M(e){let n=C();if(!n){H={people:[],families:[]};return}H=(await e.getPeople({ids:[n],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0})).data}function B(e){let n=C();if(!n)return;let r=H.people.find(c=>c.id===n);if(!r)return;let a=r.mediaIds.filter(c=>!z.has(c)&&!J.has(c));a.length!==0&&Promise.all(a.map(async c=>{J.add(c);try{let i=await e.getMediaObjectUrl(c,{maxWidth:480});return z.set(c,i),!0}catch{return!1}})).then(c=>{c.some(Boolean)&&C()===n&&S()})}function Q(e){let n=e==="dark"?"dark":"light";if(!document.getElementById("person-info-styles")){let r=document.createElement("style");r.id="person-info-styles",r.textContent=O,document.head.appendChild(r)}document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n}function S(){let e=document.getElementById("app");if(!e)return;e.innerHTML=F({hubData:H,mediaUrls:z,activePersonId:C(),rootPersonId:R,locale:v,settings:E,forPrint:!1});let n=C(),r=e.querySelector("#btn-set-root");r&&n&&(r.onclick=()=>I?.setRootPerson(n));for(let a of Array.from(e.querySelectorAll(".family-link"))){let c=a.dataset.personId;a.onclick=async()=>{$=c,I?.selectPerson(c),I&&(await M(I),S(),B(I))}}for(let a of Array.from(e.querySelectorAll(".ext-link-btn"))){let c=a.dataset.url;a.onclick=()=>{n&&I?.openPersonLink(n,c)}}}q({async onInit(e,n){return I=n,v=e.locale,Q(e.theme),R=e.rootPersonId,$=e.selectedPersonId??e.rootPersonId,E={...E,...e.settings},await M(n),S(),B(n),{settingsSchema:_(v),supportedExports:["print-html"]}},async onRootPersonChange(e,n){R=e,$||($=e),await M(n),S(),B(n)},async onSelectedPersonChange(e,n){$=e,await M(n),S(),B(n)},onSettingsChange(e){E={...E,...e},S()},onLocaleChange(e,n){v=e,n.setSettingsSchema(_(v)),S()},onThemeChange(e){Q(e)},async onExport(e){if(e==="print-html"){let n=C(),r=F({hubData:H,mediaUrls:z,activePersonId:n,rootPersonId:R,locale:v,settings:E,forPrint:!0}),a=v.startsWith("pl")?"pl":"en",i=(n?H.people.find(m=>m.id===n):void 0)?.primaryName.full?.trim(),l=L(v),s=i?`${i} \u2014 ${l.printTitle}`:l.printTitle;return{mimeType:"text/html",data:`<!DOCTYPE html><html lang="${a}" data-theme="light"><head><meta charset="utf-8"><title>${u(s)}</title><style>${O}body{margin:0;background:#fff;}</style></head><body>${r}</body></html>`,filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${e}`)}});})();
