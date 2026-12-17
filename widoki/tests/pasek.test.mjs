import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zPaskiem, bezPaska, bezPrzywracania, PASEK } from '../scripts/pasek.mjs';

const ile = (h) => h.split('id="wyslij-wszystko"').length - 1;
const strona = (b, g = '') => '<!doctype html><html><head>' + g + '</head><body>' + b + '</body></html>';

test('widok bez formularza dostaje jeden pasek, ponowne wstawienie nic nie zmienia', () => {
  const raz = zPaskiem(strona('<textarea id="a"></textarea>'));
  assert.equal(ile(raz), 1); assert.equal(zPaskiem(raz), raz); assert.equal(ile(bezPaska(raz)), 0);
});
test('pasek nie ma w sobie „</body>” (błąd 2026-12-11: wstawka Studio lądowała w komentarzu)', () => assert.ok(!PASEK.includes('</body>')));
test('wyłączenie metą i własny pasek widoku', () => {
  assert.equal(ile(zPaskiem(strona('x', '<meta name="widoki-pasek" content="nie">'))), 0);
  assert.equal(ile(zPaskiem(strona('<form id="studio-wyslij"></form>'))), 0);
  assert.equal(ile(zPaskiem(strona('<button type="button">Wyślij wszystko</button>'))), 0);
});
test('sam tekst „Wyślij wszystko” w treści nie wyłącza paska', () => assert.equal(ile(zPaskiem(strona('<p>Wyślij wszystko to przycisk</p>'))), 1));
test('autocomplete tylko poza skryptami i bez dublowania', () => {
  assert.equal(bezPrzywracania('<input id="a"><script>const h="<input id=b>"</script><textarea autocomplete="on">'),
    '<input autocomplete="off" id="a"><script>const h="<input id=b>"</script><textarea autocomplete="on">');
});
