#!/usr/bin/env node
// Zakładka „Instrukcje” strony sesji (Andrzej 2026-12-17: „instrukcje łopatologiczne, krok po kroku, co wykonać, z czym […]
// żebym mógł te rzeczy zrobić i dać znać, że gotowe”). Źródła: foldery z plikami .md (projekt: Instrukcje/, wspólny:
// ~/Projekty/Instrukcje/). Plik z blokiem `---\nstan: czeka\nprojekt: …\n---` czeka na Andrzeja: każdy krok „1. …” do odhaczenia
// (pamięta przeglądarka), na końcu „Gotowe” i „Uwagi / problem”, wysyłane paskiem „Wyślij wszystko”. `stan: gotowe` albo plik bez
// bloku = zwinięte „Zrobione”. Gdy coś czeka, zakładka świeci na czerwono (meta widoki-uwaga).
// Użycie: node instrukcje.mjs <out.html> <folder>... [--wspolny <folder>] [--projekt <nazwa>]... ; kod 3 = żadnego pliku, zakładki nie ma.
// Wspólny folder: tylko instrukcje tego projektu (instrukcje-zrodla.mjs).
import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { STYL } from './sprawdzenie-styl.mjs';
import { zbierz } from './instrukcje-zrodla.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const wiersz = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, t, u) => link(u, t))
  .replace(/(^|[\s(>])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, (_, p, u) => p + link(u, u));

/** @returns {{ plik: string, stan: string, projekt: string, tytul: string, md: string }} */
export function wczytaj(plik, tekst) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(tekst);
  const pola = Object.fromEntries((m?.[1] ?? '').split('\n').map((l) => l.split(/:\s*/, 2)).filter((p) => p.length === 2));
  const md = m ? tekst.slice(m[0].length) : tekst;
  const tytul = /^#\s+(.+)$/m.exec(md)?.[1].trim() ?? basename(plik, '.md');
  return { plik, stan: m ? (pola.stan ?? 'czeka') : 'gotowe', projekt: pola.projekt ?? '', tytul, md };
}

/** Markdown instrukcji → HTML; kroki „1. …” (z wierszami wciętymi pod spodem) jako pola do odhaczenia. */
export function tresc(md, id) {
  const out = []; let krok = null; let kod = null; let akapit = [];
  const zamknijAkapit = () => { if (akapit.length) out.push(`<p>${akapit.map(wiersz).join(' ')}</p>`); akapit = []; };
  const zamknijKrok = () => {
    if (!krok) return;
    const k = `${id}-k${krok.nr}`;
    out.push(`<label class="ins-krok"><input type="checkbox" id="${k}" data-krok data-nie-wysylaj><span><b>${krok.nr}.</b> ${krok.linie.join('<br>')}</span></label>`);
    krok = null;
  };
  for (const l of md.split('\n')) {
    if (kod) { if (/^\s*```/.test(l)) { (krok ? krok.linie : out).push(`<pre>${esc(kod.join('\n'))}</pre>`); kod = null; } else kod.push(l.replace(/^ {3}/, '')); continue; }
    if (/^\s*```/.test(l)) { if (!krok) zamknijAkapit(); kod = []; continue; }
    const n = /^(\d+)\.\s+(.*)$/.exec(l);
    if (n) { zamknijAkapit(); zamknijKrok(); krok = { nr: n[1], linie: [wiersz(n[2])] }; continue; }
    if (krok && /^\s+\S/.test(l)) { krok.linie.push(wiersz(l.trim())); continue; }
    if (!l.trim()) { if (!krok) zamknijAkapit(); continue; }
    zamknijKrok();
    const h = /^(#{1,3})\s+(.*)$/.exec(l);
    if (h) { zamknijAkapit(); if (h[1].length > 1) out.push(`<h3>${wiersz(h[2])}</h3>`); continue; }
    akapit.push(l.trim().replace(/^[-*]\s+/, '• '));
  }
  zamknijAkapit(); zamknijKrok();
  return out.join('\n');
}

function karta(i, nr) {
  const id = `ins${nr}`, grupa = esc(`Instrukcja: ${i.tytul} (${basename(i.plik)})`);
  const koniec = i.stan === 'czeka' ? `<div class="ins-koniec" data-grupa="${grupa}">
<label><input type="checkbox" id="${id}-gotowe" data-etykieta="Gotowe"> Gotowe</label>
<textarea id="${id}-uwagi" rows="2" data-etykieta="Uwagi / problem" placeholder="Uwagi albo w którym kroku utknąłeś"></textarea></div>` : '';
  return `<article class="ins" data-plik="${esc(i.plik)}"><h2>${wiersz(i.tytul)}</h2>${i.projekt ? `<p class="pods">${esc(i.projekt)}</p>` : ''}
${tresc(i.md.replace(/^#\s+.+$/m, ''), id)}${koniec}</article>`;
}

const STYL_INS = `.ins{border:1px solid #ddd;border-radius:10px;padding:12px 16px;margin:14px 0;background:#fff}
.ins h3{margin:16px 0 6px;font-size:1em}.ins-krok{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid #eee}
.ins-krok input{width:22px;height:22px;flex:none;margin-top:2px}.ins-krok:has(input:checked) span{opacity:.5}
.ins pre{white-space:pre-wrap;background:#f4f4f4;padding:6px 8px;border-radius:6px}.ins-koniec{margin-top:12px;display:grid;gap:8px}
.ins-koniec label{font-weight:700;display:flex;gap:8px;align-items:center}.ins-koniec input{width:22px;height:22px}
.ins-koniec textarea{width:100%;box-sizing:border-box}details.ins-zrobione summary{cursor:pointer;font-weight:600}`;
// Odhaczone kroki pamięta przeglądarka (localStorage), żeby wrócić do instrukcji w połowie.
const SKRYPT_INS = `(()=>{const K='widoki-instrukcje';let s={};try{s=JSON.parse(localStorage.getItem(K))||{}}catch{}
for(const c of document.querySelectorAll('input[data-krok]')){const k=c.closest('[data-plik]').dataset.plik+'#'+c.id;c.checked=!!s[k];
c.addEventListener('change',()=>{if(c.checked)s[k]=1;else delete s[k];try{localStorage.setItem(K,JSON.stringify(s))}catch{}})}})();`;

export function strona(lista) {
  const czeka = lista.filter((i) => i.stan === 'czeka'), zrobione = lista.filter((i) => i.stan !== 'czeka');
  const uwaga = czeka.length ? `<meta name="widoki-uwaga" content="Instrukcje do zrobienia: ${czeka.length}"><meta name="widoki-uwaga-liczba" content="${czeka.length}">` : '';
  return `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${uwaga}
<title>Instrukcje</title><style>${STYL}${STYL_INS}</style></head><body><div class="wrap">
<h1>Instrukcje</h1>
${czeka.length ? czeka.map(karta).join('\n') : '<p class="pods">Nic nie czeka na Ciebie.</p>'}
${zrobione.length ? `<details class="ins-zrobione"><summary>Zrobione: ${zrobione.length}</summary>${zrobione.map((i, n) => karta(i, czeka.length + n)).join('\n')}</details>` : ''}
</div><script>${SKRYPT_INS}</script></body></html>`;
}

if (process.argv[1]?.endsWith('/instrukcje.mjs')) {
  const [out, ...arg] = process.argv.slice(2);
  if (!out) { console.error('Użycie: instrukcje.mjs <out.html> <folder>... [--wspolny <folder>] [--projekt <nazwa>]...'); process.exit(2); }
  const lista = zbierz(arg, wczytaj);
  if (!lista.length) process.exit(3);
  writeFileSync(out, strona(lista));
  console.log(`OK ${out}: czeka ${lista.filter((i) => i.stan === 'czeka').length}, zrobione ${lista.filter((i) => i.stan !== 'czeka').length}`);
}
