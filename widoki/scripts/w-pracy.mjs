// W Widokach tylko to, co gotowe do pokazania Andrzejowi (Andrzej 2026-12-23, Głosówka 0209 i 0210: „Ta zasada, żeby pokazywać wyłącznie
// rzeczy, które są gotowe do zaprezentowania mi, powinna dotyczyć dosłownie wszystkiego, co trafia do widoków”). Rzecz w pracy albo w poprawce
// nie trafia na stronę: nie obciąża urządzenia (odtwarzacze, animacje z kodu) i nie liczy się do czerwonych zakładek.
// Znaczniki: <meta name="widoki-w-pracy" content="powód"> = cały widok pominięty (zakładka bez widoków znika); atrybut data-w-pracy="powód"
// na elemencie = element wycięty z widoku razem z treścią; punkt do-sprawdzenia.json z "w_pracy": "powód" = bez karty.
// Zamiast nich strona sesji ma jedną lekką linię „W pracy, pokażę, gdy gotowe: …”. Wycina strona sesji (sesja.mjs), więc kopia online też.
const PUSTE = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const ZNACZNIK = /<([a-zA-Z][\w-]*)\b[^>]*?\sdata-w-pracy="([^"]*)"[^>]*>/;
const odEsc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Powód z meta widoki-w-pracy (cały widok w pracy) albo null. */
export const widokWPracy = (html) => { const m = /<meta name="widoki-w-pracy" content="([^"]*)"\s*\/?>/i.exec(html); return m ? odEsc(m[1]) || 'w pracy' : null; };

/** Wycina elementy z data-w-pracy (z całą treścią): { html, opisy }. */
export function bezWPracy(html) {
  const opisy = []; let m;
  while ((m = ZNACZNIK.exec(html))) {
    const tag = m[1].toLowerCase(), poOtw = m.index + m[0].length; let koniec = poOtw;
    if (!PUSTE.has(tag) && !m[0].endsWith('/>')) {
      const re = new RegExp('<(/?)' + tag + '(?=[\\s>/])[^>]*>', 'gi'); re.lastIndex = poOtw; let d = 1, t;
      while (d && (t = re.exec(html))) d += t[1] ? -1 : t[0].endsWith('/>') ? 0 : 1;
      koniec = t ? re.lastIndex : html.length;
    }
    opisy.push(odEsc(m[2]) || 'w pracy'); html = html.slice(0, m.index) + html.slice(koniec);
  }
  return { html, opisy };
}
/** Jedna lekka linia zamiast wyciętych rzeczy ('' gdy nic). */
export const liniaWPracy = (opisy) => (opisy.length ? '<p class="w-pracy">W pracy, pokażę, gdy gotowe: ' + [...new Set(opisy)].map(esc).join(' · ') + '</p>' : '');
export const STYL_W_PRACY = '.w-pracy{margin:0;padding:6px 14px;background:#efece4;color:#5e5d59;font:13px system-ui,sans-serif}';
