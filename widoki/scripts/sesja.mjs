#!/usr/bin/env node
// Strona sesji: jedna strona z zakładkami, każda zakładka to wygenerowany wcześniej widok HTML.
// Użycie: node sesja.mjs <out.html> --tab "Sesja=raport.html" --tab "Backlog=backlog.html" --tab "Plan=nowy.html,starszy.html" [--title T]
// Kilka plików w zakładce (po przecinku) = wybór u góry zakładki (plany: data, tytuł, status; sesja-plany.mjs).
// Widoki leżą w jednym dokumencie (sekcje, bez iframe), bo Lavish przypina komentarze tylko do elementów głównego
// dokumentu. Izolację stylów, identyfikatorów i skryptów robi sesja-widok.mjs. Po zmianie widoku uruchom ponownie.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { stylKomentarzy } from './sesja-komentarze.mjs';
import { bezPaska, bezPrzywracania, zPaskiem } from './pasek.mjs';
import { etykietaPlanu } from './sesja-plany.mjs';
import { uwagaWidoku, STYL_UWAGI, SKRYPT_UWAGI } from './sesja-uwaga.mjs';
import { skladajWidok, SKRYPT_ZAKRESU } from './sesja-widok.mjs';
import { bezWPracy, widokWPracy, liniaWPracy, STYL_W_PRACY } from './w-pracy.mjs';

const args = process.argv.slice(2);
const tabs = []; let title = 'Sesja';
for (let i = 0; i < args.length;) {
  if (args[i] === '--tab') { const [n, ...f] = args[i + 1].split('='); tabs.push([n, f.join('=')]); args.splice(i, 2); }
  else if (args[i] === '--title') { title = args[i + 1]; args.splice(i, 2); } else i++;
}
const [out] = args;
if (!out || !tabs.length) { console.error('Użycie: sesja.mjs <out.html> --tab "Nazwa=plik.html" … [--title T]'); process.exit(2); }

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let k = 0; const wPracy = [];   // rzeczy w pracy nie trafiają na stronę, zostaje jedna linia (w-pracy.mjs, Andrzej 0209/0210)
const zakladki = tabs.map(([n, f]) => {
  const pliki = f.split(',').filter(Boolean).map((plik) => ({ plik, html: bezPaska(readFileSync(plik, 'utf8')) }))
    .filter((p) => { const w = widokWPracy(p.html); if (w) wPracy.push(w); return !w; }).map((p) => { const b = bezWPracy(p.html); wPracy.push(...b.opisy); return { ...p, html: b.html }; });
  const widoki = pliki.map(({ plik, html }) => {
    const uwaga = uwagaWidoku(html, plik, pliki);
    return { uwaga, etykieta: `${uwaga ? `● (${uwaga.liczba}) ` : ''}${etykietaPlanu(html, plik)}`, ...skladajWidok(html, k++) };
  });
  const czeka = widoki.filter((w) => w.uwaga);
  // Na starcie widać pierwszy widok, który czeka: czerwona zakładka nie może pokazywać czegoś zatwierdzonego (2026-12-17).
  return { n, widoki, start: Math.max(0, widoki.findIndex((w) => w.uwaga)), liczba: czeka.reduce((a, w) => a + w.uwaga.liczba, 0), powody: [...new Set(czeka.map((w) => w.uwaga.powod))] };
}).filter((z) => z.widoki.length);
const panels = zakladki.flatMap((z) => z.widoki);
const glowa = [...new Set(panels.flatMap((p) => p.glowa.split('\n')).filter(Boolean))].join('\n');
const widok = (p, i, ukryty) => `<div data-widok="${i}"${p.uwaga ? ` data-liczba="${p.uwaga.liczba}"` : ''}${p.klasa ? ` class="${esc(p.klasa)}"` : ''}${ukryty ? ' hidden' : ''}>\n${p.body}\n</div>`;
let nr = 0;
const tresc = bezPrzywracania(zakladki.map((z, n) => {
  const od = nr; nr += z.widoki.length;
  const wybor = z.widoki.length > 1 ? `<div class="sesja-wybor"><select data-wybor="${n}" aria-label="${esc(z.n)}">${z.widoki.map((p, j) => `<option value="${od + j}"${j === z.start ? ' selected' : ''}>${esc(p.etykieta)}</option>`).join('')}</select></div>` : '';
  return `<section data-zakladka="${n}" aria-label="${esc(z.n)}" hidden>${wybor}\n${z.widoki.map((p, j) => widok(p, od + j, j !== z.start)).join('\n')}\n</section>`;
}).join('\n'));   // bez przywracania starych wyborów po F5
const html = `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${glowa}
<style>
html,body{margin:0;background:#FAF9F5;color:#141413}
nav.sesja-zakladki{position:sticky;top:0;z-index:1000;display:flex;align-items:center;overflow-x:auto;gap:4px;padding:8px 14px;background:#141413;font:15px system-ui,-apple-system,"Segoe UI",sans-serif}
nav.sesja-zakladki b{color:#FAF9F5;margin-right:14px;font-size:14px}
nav.sesja-zakladki button{font:inherit;font-size:14px;color:#cfcac0;background:none;border:0;border-radius:6px;padding:6px 14px;cursor:pointer}
nav.sesja-zakladki button:hover{background:#2b2a27}
nav.sesja-zakladki button[aria-selected=true]{background:#D97757;color:#fff;font-weight:600}
${STYL_UWAGI}
${STYL_W_PRACY}
section[data-zakladka]{display:block;min-height:calc(100vh - 48px)}
section[data-zakladka][hidden],div[data-widok][hidden]{display:none!important}
.sesja-wybor{position:sticky;top:48px;z-index:999;padding:8px 14px;background:#2b2a27;font:14px system-ui,sans-serif}
.sesja-wybor select{font:inherit;max-width:100%;padding:4px 8px;border-radius:6px}
/* Komentarz w kolejce Lavisha (jeszcze niewysłany): ta sama niebieska ramka co komentarz czekający na poprawkę. */
[data-lavish-w-kolejce]{outline:3px solid #2f80ed!important;outline-offset:3px;border-radius:6px}
</style>
${panels.map((p) => `<style>\n${p.css}\n</style>`).join('\n')}
<style>
/* Komentarze z Lavisha czekające na poprawkę (sesja-komentarze.mjs) */
${stylKomentarzy(dirname(resolve(out)))}
</style>
</head><body>
<nav class="sesja-zakladki" role="tablist"><b>${esc(title)}</b>${zakladki.map((z, i) => `<button role="tab" data-i="${i}" data-n="${esc(z.n)}" aria-selected="false"${z.liczba ? ` class="uwaga" title="${esc(z.powody.join(', '))}"` : ''}>${esc(z.n)}${z.liczba ? ` (${z.liczba})` : ''}</button>`).join('')}</nav>
${liniaWPracy(wPracy)}
${tresc}
<script>
${SKRYPT_ZAKRESU}
const bs=[...document.querySelectorAll('nav.sesja-zakladki button')],ss=[...document.querySelectorAll('section[data-zakladka]')];
document.querySelectorAll('[data-wybor]').forEach((w)=>w.onchange=()=>w.closest('section').querySelectorAll(':scope > [data-widok]').forEach((d)=>{d.hidden=d.dataset.widok!==w.value}));
function show(i){bs.forEach((b,n)=>b.setAttribute('aria-selected',n===i));ss.forEach((s,n)=>{s.hidden=n!==i});try{history.replaceState(null,'','#'+encodeURIComponent(bs[i].dataset.n))}catch(e){}}
bs.forEach((b,n)=>b.onclick=()=>show(n));
// Odsyłacz do innej zakładki (<a href="#Decyzje" data-do-zakladki="Decyzje">): plan odsyła do decyzji, zamiast ją powtarzać.
document.addEventListener('click',(e)=>{const a=e.target.closest?.('[data-do-zakladki]');if(!a)return;e.preventDefault();
const n=bs.findIndex(b=>b.dataset.n===a.dataset.doZakladki);if(n>=0){show(n);scrollTo(0,0)}});
// Lavish podaje stronie selektory komentarzy w kolejce (lavish:queuedAnchors): ramka od razu po dodaniu komentarza.
addEventListener('message',(e)=>{const m=e.data;if(!m||m.type!=='lavish:queuedAnchors')return;
document.querySelectorAll('[data-lavish-w-kolejce]').forEach((el)=>el.removeAttribute('data-lavish-w-kolejce'));
for(const s of Array.isArray(m.selectors)?m.selectors:[]){try{document.querySelectorAll(String(s)).forEach((el)=>el.setAttribute('data-lavish-w-kolejce',''))}catch(_){}}});
const h=decodeURIComponent(location.hash.slice(1)),k=bs.findIndex(b=>b.dataset.n===h);show(k>=0?k:0);
${SKRYPT_UWAGI}
${panels.map((p) => p.js).join('\n')}
window.lavish?.setDocumentMeta?.({title:${JSON.stringify(title)}});
</script></body></html>`;
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, zPaskiem(html, { wymus: true }));   // jeden pasek „Wyślij wszystko” na całą stronę (Andrzej 2026-12-14: standard, nie tylko z formularzem)
console.log(`OK ${out}: ${panels.length} zakładek (${zakladki.map((z) => z.n).join(', ')})`);
