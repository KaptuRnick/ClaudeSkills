// Powiadomienie push na telefon Andrzeja z aplikacji Widoki (Wieża: nowe i długo czekające sprawy; ntfy zostaje zapasem).
// Użycie: push.sh "<tytuł>" "<treść>" "<adres>" [tag]. Adres tylko z https://silverspice.pl/widoki/ (stuknięcie go otwiera, sw.js);
// ten sam tag zastępuje poprzednie powiadomienie na telefonie. Kod 0 = doręczone co najmniej jednej subskrypcji, inaczej jedna linia powodu.
// Subskrypcje i klucze VAPID są te same co dla zakładki Mail (czujka poczty, ~/.local/state/czujka-poczty, poza repo): aplikacja ma
// na telefonie jedną subskrypcję, więc druga para kluczy zerwałaby powiadomienia Maila. Plik stanu czujki tylko czytamy.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const CZUJKA = process.env.WIDOKI_PUSH_CZUJKA ?? `${homedir()}/Projekty/czujka-poczty`;
const DANE = process.env.CZUJKA_DANE ?? `${homedir()}/.local/state/czujka-poczty`;
const BAZA = 'https://silverspice.pl/widoki/';
const KONTAKT = 'https://silverspice.pl/';   // podpis nadawcy wymagany przez usługi push; celowo bez adresu e-mail
const OPCJE = { TTL: 24 * 3600, urgency: 'high' };
const DLUGOSC = { tytul: 120, tresc: 300, tag: 64 };

const koniec = (kod, linia) => { (kod ? console.error : console.log)(linia); process.exit(kod); };
const czytaj = (plik) => JSON.parse(readFileSync(`${DANE}/${plik}`, 'utf8'));

const [tytul, tresc, adres, tag] = process.argv.slice(2);
if (!tytul || !tresc || !adres) koniec(2, 'użycie: push.sh "tytuł" "treść" "adres" [tag]');
if (!adres.startsWith(BAZA)) koniec(2, `adres spoza Widoków (${BAZA}): ${adres}`);
let vapid, abonenci;
try { vapid = czytaj('klucze.json').vapid; abonenci = czytaj('stan.json').abonenci ?? []; } catch (e) { koniec(3, `brak kluczy albo stanu czujki poczty (${DANE}): ${e.code ?? e.message}`); }
if (!abonenci.length) koniec(4, 'brak subskrypcji: na telefonie Widoki → Mail → „Włącz powiadomienia”');

const webpush = await import(pathToFileURL(createRequire(`${CZUJKA}/package.json`).resolve('web-push')).href);
const dane = JSON.stringify({ tytul: tytul.slice(0, DLUGOSC.tytul), tresc: tresc.slice(0, DLUGOSC.tresc), adres, ...(tag ? { tag: tag.slice(0, DLUGOSC.tag) } : {}) });
const wyniki = await Promise.allSettled(abonenci.map((a) => webpush.sendNotification(a, dane, { ...OPCJE, vapidDetails: { subject: KONTAKT, ...vapid } })));
const ok = wyniki.filter((w) => w.status === 'fulfilled').length;
if (ok) koniec(0, `wysłane: ${ok}/${abonenci.length}`);
koniec(5, 'nie doręczono: ' + wyniki.map((w) => w.reason?.statusCode ?? w.reason?.message).join(', '));
