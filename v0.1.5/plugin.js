"use strict";(()=>{var y=class extends Error{code;retryable;constructor(n){super(n.message),this.name="OaksProtocolError",this.code=n.code,this.retryable=!!n.retryable}},T=new Map;function j(e,n){let o=null,s=!1,c=0,r=null,l=new Map,a=new Set,f=null,u=(g,t)=>{!o||s||(t&&t.length>0?o.postMessage(g,t):o.postMessage(g))},m=g=>u(g),h=(g,t,i)=>{if(s||!o)return Promise.reject(new y({code:"CANCELLED",message:"Plugin session is not active"}));if(i?.aborted)return Promise.reject(new y({code:"CANCELLED",message:"Request aborted"}));let b=`p_${++c}`;return new Promise((w,$)=>{let _;if(i){let O=()=>{l.get(b)&&(l.delete(b),m({kind:"notification",method:"cancelRequest",params:{requestId:b}}),$(new y({code:"CANCELLED",message:"Request cancelled"})))};i.addEventListener("abort",O,{once:!0}),_=()=>i.removeEventListener("abort",O)}l.set(b,{resolve:w,reject:$,cleanupAbort:_}),u({kind:"request",requestId:b,method:g,params:t})})},d=g=>({get init(){return r??g},getPeople:(t,i)=>h("getPeople",t,i?.signal),getAncestors:(t,i)=>h("getAncestors",t,i?.signal),getDescendants:(t,i)=>h("getDescendants",t,i?.signal),getAll:t=>h("getAll",{},t?.signal),getMedia:(t,i)=>h("getMedia",t,i?.signal),async getMediaObjectUrl(t,i){let b=await h("getMedia",{mediaId:t,maxWidth:i?.maxWidth,maxHeight:i?.maxHeight},i?.signal),w=new Blob([b.data],{type:b.mimeType||"application/octet-stream"}),$=URL.createObjectURL(w);return a.add($),T.set($,w),$},revokeMediaObjectUrl(t){if(a.delete(t)){T.delete(t);try{URL.revokeObjectURL(t)}catch{}}},openPersonLink:(t,i)=>h("openPersonLink",{personId:t,url:i}),selectPerson:t=>m({kind:"notification",method:"selectPerson",params:{personId:t}}),setRootPerson:t=>m({kind:"notification",method:"requestRootPerson",params:{personId:t}}),setPluginState:t=>m({kind:"notification",method:"updatePluginState",params:{pluginState:t}}),setSettingsSchema:t=>m({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:t}}),reportFatalError:(t,i)=>m({kind:"notification",method:"fatalError",params:{message:t,stack:i}})}),x=null,M=async g=>{if(s)return;let t=g.data;if(!(!t||typeof t!="object")){if(t.kind==="response"){let i=l.get(t.requestId);if(!i)return;l.delete(t.requestId),i.cleanupAbort?.();let b=t.payload;b.ok?i.resolve(b.result):i.reject(new y(b.error));return}if(t.kind==="request"&&t.method==="export"){if(!x||!e.onExport){u({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${t.params.format}" is not implemented`}}});return}try{let i=await e.onExport(t.params.format,t.params.options,x),b=i.data instanceof ArrayBuffer?[i.data]:[];u({kind:"response",requestId:t.requestId,payload:{ok:!0,result:i}},b)}catch(i){let b=i instanceof Error?i.message:String(i);u({kind:"response",requestId:t.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:b}}})}return}if(t.kind==="notification")try{switch(t.method){case"init":{r=t.params,x=d(t.params);let i=await e.onInit(t.params,x);m({kind:"notification",method:"ready",params:i});break}case"setRootPerson":{r&&(r={...r,rootPersonId:t.params.personId}),x&&e.onRootPersonChange&&await e.onRootPersonChange(t.params.personId,x);break}case"setSelectedPerson":{r&&(r={...r,selectedPersonId:t.params.personId}),x&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(t.params.personId,x);break}case"setSettings":{r&&(r={...r,settings:t.params.settings}),x&&e.onSettingsChange&&await e.onSettingsChange(t.params.settings,x);break}case"setLocale":{r&&(r={...r,locale:t.params.locale}),x&&e.onLocaleChange&&await e.onLocaleChange(t.params.locale,x);break}case"setTheme":{r&&(r={...r,theme:t.params.theme}),x&&e.onThemeChange&&await e.onThemeChange(t.params.theme,x);break}case"cancelRequest":break}}catch(i){let b=i instanceof Error?i.message:String(i),w=i instanceof Error?i.stack:void 0;m({kind:"notification",method:"fatalError",params:{message:b,stack:w}})}}},S=g=>{o||s||(o=g,o.onmessage=t=>{M(t)},o.start(),m({kind:"notification",method:"booted"}))};if(n?.port)S(n.port);else if(typeof window<"u")if(window.__OAKS_PORT__)S(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(S),f=g=>{if(g.source!==window.parent)return;let t=g.data;!t||t.type!=="oaks:bootstrap"||t.protocolVersion!=="1"||!g.ports?.[0]||(f&&(window.removeEventListener("message",f),f=null),S(g.ports[0]))},window.addEventListener("message",f);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!s){s=!0,f&&typeof window<"u"&&(window.removeEventListener("message",f),f=null);for(let[,g]of l)g.cleanupAbort?.(),g.reject(new y({code:"CANCELLED",message:"Plugin destroyed"}));l.clear();for(let g of a){T.delete(g);try{URL.revokeObjectURL(g)}catch{}}if(a.clear(),o){try{o.close()}catch{}o=null}e.onDestroy?.()}}}}function ne(e){return!!(e instanceof y&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function q(){let e=0,n=null,o=()=>{e+=1,n?.abort(),n=null},s=()=>{n?.abort();let c=++e,r=new AbortController;return n=r,{seq:c,signal:r.signal,isCurrent:()=>c===e&&!r.signal.aborted}};return{begin:s,cancel:o,async run(c){let r=s();try{let l=await c(r);return r.isCurrent()?l:void 0}catch(l){if(!r.isCurrent()||ne(l))return;throw l}}}}function p(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function D(e,n){if(e.year&&e.month&&e.day)try{return new Intl.DateTimeFormat(n,{year:"numeric",month:"short",day:"numeric"}).format(new Date(Date.UTC(e.year,e.month-1,e.day)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}-${String(e.day).padStart(2,"0")}`}if(e.year&&e.month)try{return new Intl.DateTimeFormat(n,{year:"numeric",month:"short"}).format(new Date(Date.UTC(e.year,e.month-1,1)))}catch{return`${e.year}-${String(e.month).padStart(2,"0")}`}return e.year?String(e.year):""}function W(e,n){if(!e)return"";let o=D(e,n);if(!o)return e.raw??"";let s=n.startsWith("pl");switch(e.qualifier){case"about":return`${s?"ok.":"abt."} ${o}`;case"before":return`${s?"przed":"bef."} ${o}`;case"after":return`${s?"po":"aft."} ${o}`;case"calculated":return`${s?"obl.":"cal."} ${o}`;case"estimated":return`${s?"szac.":"est."} ${o}`;case"between":return e.end?`${s?"mi\u0119dzy":"bet."} ${o} ${s?"a":"and"} ${D(e.end,n)}`:o;case"from_to":return e.end?`${o} \u2013 ${D(e.end,n)}`:o;default:return o}}var V={en:{immediateFamily:"Immediate family",parents:"Parents",spouses:"Spouses & partners",children:"Children",siblings:"Siblings",events:"Life events",attributes:"Facts & attributes",notes:"Notes",sources:"Sources & citations",links:"External links",idLabel:"ID",setRoot:"Show chart for this person",printTitle:"Person profile",empty:"Select a person to view their biographical profile.",unknownName:"N.N.",sexM:"Male",sexF:"Female",sexX:"Non-binary",sexU:"Unknown sex",altNameTypes:{maiden:"maiden",birth:"birth",married:"married",aka:"aka",immigrant:"immigrant"},tags:{BIRT:"Birth",CHR:"Christening",BAPM:"Baptism",DEAT:"Death",BURI:"Burial",CREM:"Cremation",MARR:"Marriage",DIV:"Divorce",ENGA:"Engagement",OCCU:"Occupation",TITL:"Title",RESI:"Residence",EDUC:"Education",CENS:"Census",EMIG:"Emigration",IMMI:"Immigration",NATU:"Naturalization",EVEN:"Event",FACT:"Fact",RELI:"Religion"}},pl:{immediateFamily:"Najbli\u017Csza rodzina",parents:"Rodzice",spouses:"Ma\u0142\u017Conkowie i partnerzy",children:"Dzieci",siblings:"Rodze\u0144stwo",events:"Wydarzenia \u017Cyciowe",attributes:"Fakty i atrybuty",notes:"Notatki",sources:"\u0179r\xF3d\u0142a i cytowania",links:"Linki zewn\u0119trzne",idLabel:"ID",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",printTitle:"Profil osoby",empty:"Wybierz osob\u0119, aby zobaczy\u0107 jej szczeg\xF3\u0142owy profil.",unknownName:"N.N.",sexM:"M\u0119\u017Cczyzna",sexF:"Kobieta",sexX:"Osoba niebinarna",sexU:"P\u0142e\u0107 nieznana",altNameTypes:{maiden:"panie\u0144skie",birth:"rodowe",married:"po m\u0119\u017Cu",aka:"alias",immigrant:"imigracyjne"},tags:{BIRT:"Urodzenie",CHR:"Chrzest",BAPM:"Chrzest",DEAT:"\u015Amier\u0107",BURI:"Pogrzeb",CREM:"Kremacja",MARR:"\u015Alub",DIV:"Rozw\xF3d",ENGA:"Zar\u0119czyny",OCCU:"Zaw\xF3d",TITL:"Tytu\u0142",RESI:"Zamieszkanie",EDUC:"Wykszta\u0142cenie",CENS:"Spis ludno\u015Bci",EMIG:"Emigracja",IMMI:"Imigracja",NATU:"Naturalizacja",EVEN:"Wydarzenie",FACT:"Fakt",RELI:"Wyznanie"}}};function R(e){return e.startsWith("pl")?V.pl:V.en}var G={showIds:!0,showSources:!0,showNotes:!0,showCoordinates:!0};function z(e){return{sections:[]}}function K(e){let n=new Map(e.people.map(d=>[d.id,d])),o=new Map(e.families.map(d=>[d.id,d])),s=new Map((e.events??[]).map(d=>[d.id,d])),c=new Map((e.places??[]).map(d=>[d.id,d])),r=new Map((e.notes??[]).map(d=>[d.id,d])),l=new Map((e.sources??[]).map(d=>[d.id,d])),a=new Map((e.citations??[]).map(d=>[d.id,d]));return{peopleById:n,familiesById:o,sourcesById:l,resolveEvent:d=>typeof d=="string"?s.get(d):d,resolvePlace:d=>d.place??(d.placeId?c.get(d.placeId):void 0),resolveNote:d=>typeof d=="string"?r.get(d):d,resolveCitation:d=>typeof d=="string"?a.get(d):d}}function J(e,n){let{peopleById:o,familiesById:s}=n,c=[],r=[],l=[],a=[],f=(u,m)=>{if(!m||m===e.id)return;let h=o.get(m);h&&!u.some(d=>d.id===h.id)&&u.push(h)};for(let u of e.parentFamilyIds){let m=s.get(u);if(m){f(c,m.partner1Id),f(c,m.partner2Id);for(let h of m.childIds)f(r,h)}}for(let u of e.spouseFamilyIds){let m=s.get(u);if(m){f(l,m.partner1Id),f(l,m.partner2Id);for(let h of m.childIds)f(a,h)}}return{parents:c,spouses:l,children:a,siblings:r}}function X(e,n){let{familiesById:o,peopleById:s,resolveEvent:c}=n,r=[];for(let l of e.events){let a=c(l);a&&r.push({event:a})}for(let l of e.spouseFamilyIds){let a=o.get(l);if(!a)continue;let f=a.partner1Id===e.id?a.partner2Id:a.partner1Id,u=f?s.get(f):void 0;for(let m of a.events){let h=c(m);h&&r.push({event:h,familyPartner:u})}}return r.sort((l,a)=>{let f=l.event.date?.year??(l.event.type==="BIRT"?-9999:l.event.type==="DEAT"?9999:5e3),u=a.event.date?.year??(a.event.type==="BIRT"?-9999:a.event.type==="DEAT"?9999:5e3);return f!==u?f-u:(l.event.date?.month??0)-(a.event.date?.month??0)}),r}function Q(e,n,o){let s=[],c=new Set,r=l=>{for(let a of l??[]){let f=o.resolveCitation(a);f&&!c.has(f.id)&&(c.add(f.id),s.push(f))}};r(e.citations);for(let{event:l}of n)r(l.citations);return s}var U=`:root {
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
`;function N(e,n,o,s){if(n.length===0)return"";let c=n.map(r=>{let l=p(r.primaryName.full||o.unknownName);return s?`<span class="pi-print-chip">${l}</span>`:`<button type="button" class="family-link" data-person-id="${p(r.id)}">${l}</button>`}).join("");return`<div class="pi-family-group"><div class="pi-family-label">${p(e)}</div><div class="pi-chip-row">${c}</div></div>`}function re(e,n,o,s,c){return e.map(({event:r,familyPartner:l})=>{let a=r.label||c.tags[r.type]||r.type,f=W(r.date,o),u=n.resolvePlace(r),m=(s.showCoordinates??!0)&&u?.coordinates?` (${u.coordinates.lat.toFixed(4)}, ${u.coordinates.lng.toFixed(4)})`:"",h=s.showNotes??!0?(r.notes??[]).map(d=>n.resolveNote(d)?.text).filter(d=>!!d):[];return`<div class="pi-event">
        <div class="pi-event-head">
          <strong class="pi-event-title">${p(a)}${l?` \u2014 ${p(l.primaryName.full)}`:""}</strong>
          ${f?`<span class="pi-event-date">${p(f)}</span>`:""}
        </div>
        ${u?`<div class="pi-event-place">${p(u.name)}${p(m)}</div>`:""}
        ${r.description?`<div class="pi-event-desc">${p(r.description)}</div>`:""}
        ${h.map(d=>`<div class="pi-event-note">${p(d)}</div>`).join("")}
      </div>`}).join("")}function ie(e,n,o,s){return!(o.showSources??!0)||e.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${p(s.sources)}</h2>
    <ul class="pi-sources">
      ${e.map(c=>{let r=c.source??(c.sourceId?n.sourcesById.get(c.sourceId):void 0);return`<li>${[r?.title?`<strong>${p(r.title)}</strong>`:"",r?.author?p(r.author):"",c.page?p(c.page):"",c.text?`<em>${p(c.text)}</em>`:""].filter(Boolean).join(" \u2014 ")||p(c.id)}</li>`}).join("")}
    </ul>
  </section>`}function oe(e,n,o){return!e.externalLinks||e.externalLinks.length===0?"":`<section class="pi-section">
    <h2 class="pi-section-title">${p(n.links)}</h2>
    <div class="pi-links-row">
      ${e.externalLinks.map(s=>o?`<span class="pi-print-link">${p(s.label||s.url)}: ${p(s.url)}</span>`:`<button type="button" class="ext-link-btn" data-url="${p(s.url)}">${p(s.label||s.url)} \u2197</button>`).join("")}
    </div>
  </section>`}function F({hubData:e,mediaUrls:n,activePersonId:o,rootPersonId:s,locale:c,settings:r,forPrint:l}){let a=R(c),f=K(e),u=o?f.peopleById.get(o):void 0;if(!u)return`<div class="pi-empty">${p(a.empty)}</div>`;let m=J(u,f),h=X(u,f),d=Q(u,h,f),x=u.sex==="M"?a.sexM:u.sex==="F"?a.sexF:u.sex==="X"?a.sexX:a.sexU,M=u.mediaIds.map(i=>n.get(i)).filter(i=>!!i).map(i=>`<img class="pi-portrait" src="${p(i)}" alt="${p(u.primaryName.full)}"/>`).join(""),S=re(h,f,c,r,a),g=r.showNotes??!0?(u.notes??[]).map(i=>f.resolveNote(i)?.text).filter(i=>!!i):[],t=[N(a.parents,m.parents,a,l),N(a.spouses,m.spouses,a,l),N(a.children,m.children,a,l),N(a.siblings,m.siblings,a,l)].filter(Boolean).join("");return`<article class="pi-article">
    <header class="pi-header">
      ${M?`<div class="pi-portraits">${M}</div>`:""}
      <div class="pi-header-body">
        <h1 class="pi-name">${p(u.primaryName.full||a.unknownName)}</h1>
        ${(u.alternateNames??[]).map(i=>{let b=i.type?a.altNameTypes[i.type.toLowerCase()]??i.type:"";return`<div class="pi-alt-name">${p(i.full)}${b?` (${p(b)})`:""}</div>`}).join("")}
        <div class="pi-meta-row">
          <span class="pi-badge">${p(x)}</span>
          ${r.showIds??!0?`<span class="pi-badge pi-badge-mono">${p(a.idLabel)}: ${p(u.id)}</span>`:""}
          ${!l&&u.id!==s?`<button type="button" id="btn-set-root" class="pi-set-root">${p(a.setRoot)}</button>`:""}
        </div>
      </div>
    </header>

    ${t?`<section class="pi-section-first">
            <h2 class="pi-section-title">${p(a.immediateFamily)}</h2>
            ${t}
          </section>`:""}

    ${S?`<section class="pi-section">
            <h2 class="pi-section-title">${p(a.events)}</h2>
            ${S}
          </section>`:""}

    ${u.attributes&&u.attributes.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${p(a.attributes)}</h2>
            <dl class="pi-attr-list">
              ${u.attributes.map(i=>{let b=i.type.split(":")[0],w=a.tags[b]??i.type;return`<dt class="pi-attr-term">${p(w)}</dt><dd class="pi-attr-val">${p(i.value)}</dd>`}).join("")}
            </dl>
          </section>`:""}

    ${g.length>0?`<section class="pi-section">
            <h2 class="pi-section-title">${p(a.notes)}</h2>
            ${g.map(i=>`<p class="pi-note">${p(i)}</p>`).join("")}
          </section>`:""}

    ${ie(d,f,r,a)}
    ${oe(u,a,l)}
  </article>`}var k=null,v="en",H=null,E=null,I={...G},P={people:[],families:[]},B=new Map,Z=new Set,ee=q();function C(){return E??H}async function A(e){await ee.run(async n=>{let o=C();if(!o){P={people:[],families:[]},L();return}let s=await e.getPeople({ids:[o],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n.signal});n.isCurrent()&&(P=s.data,L(),se(e))})}function se(e){let n=C();if(!n)return;let o=P.people.find(c=>c.id===n);if(!o)return;let s=o.mediaIds.filter(c=>!B.has(c)&&!Z.has(c));s.length!==0&&Promise.all(s.map(async c=>{Z.add(c);try{let r=await e.getMediaObjectUrl(c,{maxWidth:480});return B.set(c,r),!0}catch{return!1}})).then(c=>{c.some(Boolean)&&C()===n&&L()})}function Y(e){let n=e==="dark"?"dark":"light";if(!document.getElementById("person-info-styles")){let o=document.createElement("style");o.id="person-info-styles",o.textContent=U,document.head.appendChild(o)}document.documentElement.dataset.theme=n,document.documentElement.style.colorScheme=n}function L(){let e=document.getElementById("app");if(!e)return;e.innerHTML=F({hubData:P,mediaUrls:B,activePersonId:C(),rootPersonId:H,locale:v,settings:I,forPrint:!1});let n=C(),o=e.querySelector("#btn-set-root");o&&n&&(o.onclick=()=>k?.setRootPerson(n));for(let s of Array.from(e.querySelectorAll(".family-link"))){let c=s.dataset.personId;s.onclick=()=>{E=c,k?.selectPerson(c),k&&A(k)}}for(let s of Array.from(e.querySelectorAll(".ext-link-btn"))){let c=s.dataset.url;s.onclick=()=>{n&&k?.openPersonLink(n,c)}}}j({async onInit(e,n){return k=n,v=e.locale,Y(e.theme),H=e.rootPersonId,E=e.selectedPersonId??e.rootPersonId,I={...I,...e.settings},await A(n),{settingsSchema:z(v),supportedExports:["print-html"]}},async onRootPersonChange(e,n){H=e,E||(E=e),await A(n)},async onSelectedPersonChange(e,n){E=e,await A(n)},onSettingsChange(e){I={...I,...e},L()},onLocaleChange(e,n){v=e,n.setSettingsSchema(z(v)),L()},onThemeChange(e){Y(e)},async onExport(e){if(e==="print-html"){let n=C(),o=F({hubData:P,mediaUrls:B,activePersonId:n,rootPersonId:H,locale:v,settings:I,forPrint:!0}),s=v.startsWith("pl")?"pl":"en",r=(n?P.people.find(f=>f.id===n):void 0)?.primaryName.full?.trim(),l=R(v),a=r?`${r} \u2014 ${l.printTitle}`:l.printTitle;return{mimeType:"text/html",data:`<!DOCTYPE html><html lang="${s}" data-theme="light"><head><meta charset="utf-8"><title>${p(a)}</title><style>${U}body{margin:0;background:#fff;}</style></head><body>${o}</body></html>`,filename:"person-profile.html"}}throw new Error(`Unsupported export format: ${e}`)},onDestroy(){ee.cancel(),k=null}});})();
