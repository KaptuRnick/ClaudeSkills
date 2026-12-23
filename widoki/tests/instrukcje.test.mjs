import assert from 'node:assert/strict';
import { test } from 'node:test';
import { strona, tresc, wczytaj } from '../scripts/instrukcje.mjs';
import { dlaProjektu } from '../scripts/instrukcje-zrodla.mjs';

test('wspólna instrukcja tylko w projekcie z pola projekt (0210)', () => {
  const i = wczytaj('w/stripe.md', MD.replace('Ideo Studio', 'Sklep ideo.studio, Pythio'));
  assert.ok(dlaProjektu(i, ['Sklep', 'sklep  IDEO.studio']));
  assert.ok(dlaProjektu(i, ['pythio']));
  assert.ok(!dlaProjektu(i, ['Marka osobista', 'Marka osobista', '']));
  assert.ok(!dlaProjektu(wczytaj('x.md', '---\nstan: czeka\n---\n# Bez projektu'), ['', 'Sklep']), 'bez pola projekt: nigdzie');
});

const MD = `---
stan: czeka
projekt: Ideo Studio
---
# Stripe: klucze API

Do czego: płatności w sklepie.

## Część 1. Konto

1. Wejdź na **https://dashboard.stripe.com** i kliknij **Sign in**.
   Zaloguj się kontem firmy.

2. Skopiuj \`pk_live_…\`.
   \`\`\`
   STRIPE=tu
   \`\`\`
`;

test('blok stanu, tytuł i projekt', () => {
  const i = wczytaj('Instrukcje/stripe.md', MD);
  assert.equal(i.stan, 'czeka');
  assert.equal(i.projekt, 'Ideo Studio');
  assert.equal(i.tytul, 'Stripe: klucze API');
  assert.equal(wczytaj('x.md', '# Stara\n\n1. krok').stan, 'gotowe', 'plik bez bloku to archiwum');
});

test('kroki do odhaczenia z wierszami pod spodem i kodem', () => {
  const h = tresc(wczytaj('s.md', MD).md, 'ins0');
  assert.match(h, /<h3>Część 1\. Konto<\/h3>/);
  assert.match(h, /id="ins0-k1" data-krok data-nie-wysylaj><span><b>1\.<\/b> Wejdź na <b><a href="https:\/\/dashboard\.stripe\.com"[^>]*>https:\/\/dashboard\.stripe\.com<\/a><\/b> i kliknij <b>Sign in<\/b>\.<br>Zaloguj się kontem firmy\./);
  assert.match(h, /ins0-k2[\s\S]*<pre>STRIPE=tu<\/pre>/);
});

test('czeka: czerwona zakładka, Gotowe i Uwagi; zrobione zwinięte', () => {
  const h = strona([wczytaj('a.md', MD), wczytaj('b.md', '# Stara\n\n1. krok')]);
  assert.match(h, /<meta name="widoki-uwaga" content="Instrukcje do zrobienia: 1">/);
  assert.match(h, /id="ins0-gotowe" data-etykieta="Gotowe"/);
  assert.match(h, /data-grupa="Instrukcja: Stripe: klucze API \(a\.md\)"/);
  assert.match(h, /<summary>Zrobione: 1<\/summary>/);
  assert.doesNotMatch(strona([wczytaj('b.md', '# Stara')]), /widoki-uwaga/);
});
