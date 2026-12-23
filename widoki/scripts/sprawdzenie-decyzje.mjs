// Karty decyzji dla Andrzeja. Od 2026-12-16 stoją w osobnej zakładce „Decyzje” (decyzje.mjs) i nigdzie indziej; widoki spoza
// strony sesji (np. zakladka-*.html z własnym JSON) dalej dostają je nad swoimi kartami przez sprawdzenie.mjs.
// [{ "id": "D1", "pytanie": "…", "kontekst": "…", "opcje": ["…" | { "tekst": "…", "skutek": "…", "grupa": "…" }], "rekomendacja": 0,
//    "dlaczego": "…", "ostrzezenie": "…", "szkice": ["<svg…>"], "zwiniete": ["nazwa grupy"] }]
// Długa lista (Andrzej 2026-12-23, P1 Marki osobistej): kolejne opcje z tym samym "grupa" stoją pod nagłówkiem z liczbą,
// grupa z "zwiniete" startuje zwinięta (nie ta z rekomendacją); numeracja i rekomendacja liczą się po całej liście.
// Szkic przy opcji o tym samym indeksie (zasada 6: wybór między wyglądami łatwiej narysować).
// Karta: pytanie, kontekst, ostrzeżenie, wybór jednej opcji (rekomendowana podpisana, nic nie jest zaznaczone z góry) i pole
// „Inaczej?”. Wybory i wpisy wysyła formularz strony (sprawdzenie-skrypt.mjs).
import { esc, inline } from './sprawdzenie-md.mjs';

function opcja(d, o, i) {
  const { tekst, skutek } = typeof o === 'string' ? { tekst: o } : o;
  return `<label class="opcja"><input type="radio" name="dec-${esc(d.id)}" value="${i + 1}" data-tekst="${esc(tekst)}"><span>${inline(tekst)}${i === d.rekomendacja ? ' <b class="rek">rekomenduję</b>' : ''}${skutek ? `<small class="skutek">${inline(skutek)}</small>` : ''}${d.szkice?.[i] ? `<span class="szkic">${d.szkice[i]}</span>` : ''}</span></label>`;
}

function grupy(d) {
  const bloki = [];
  (d.opcje ?? []).forEach((o, i) => {
    const g = typeof o === 'string' ? '' : o.grupa ?? '';
    if (bloki.at(-1)?.g !== g) bloki.push({ g, opcje: [], rek: false });
    const b = bloki.at(-1);
    b.opcje.push(opcja(d, o, i));
    if (i === d.rekomendacja) b.rek = true;
  });
  return bloki.map(({ g, opcje, rek }) => {
    if (!g) return opcje.join('');
    const otwarta = rek || !(d.zwiniete ?? []).includes(g);
    return `<details class="grupa-op"${otwarta ? ' open' : ''}><summary>${inline(g)} <span class="ile">(${opcje.length})</span></summary><div class="opcje">${opcje.join('')}</div></details>`;
  }).join('');
}

function karta(d) {
  const opcje = grupy(d);
  const akapit = (klasa, w) => (w ? `<p${klasa ? ` class="${klasa}"` : ''}>${inline(w)}</p>` : '');
  const opis = akapit('', d.kontekst) + akapit('ostrzezenie', d.ostrzezenie);
  return `<article class="karta decyzja" id="decyzja-${esc(d.id)}" data-decyzja="${esc(d.id)}"><header><span class="nr">${esc(d.id)}</span><span class="akcja">${inline(d.pytanie)}</span></header>${opis ? `<div class="opis">${opis}</div>` : ''}<div class="odp"><div class="opcje">${opcje}</div>${akapit('dlaczego', d.dlaczego && `**Dlaczego tak radzę:** ${d.dlaczego}`)}<div class="nie-ok"><textarea rows="2" placeholder="Inaczej? Napisz" aria-label="Decyzja ${esc(d.id)}: inaczej"></textarea></div></div></article>`;
}

export const kartyDecyzji = (decyzje) => `<div class="karty">${decyzje.map(karta).join('\n')}</div>`;

export function decyzjeHtml(decyzje) {
  if (!decyzje?.length) return '';
  return `<section class="decyzje" aria-labelledby="decyzje-h"><h2 id="decyzje-h">Do Twojej decyzji</h2>${kartyDecyzji(decyzje)}</section>`;
}

export const STYL_DECYZJI = `
.decyzje{margin:8px 0 26px}.decyzje h2{margin:0 0 10px}
.karta.decyzja{border-color:#e6c27a}.karta.decyzja .nr{background:#c7962c;width:auto;min-width:32px;padding:0 8px;border-radius:16px}
.opcje{display:grid;gap:8px;margin:8px 0 12px}
.opcja{display:flex;gap:10px;align-items:flex-start;padding:8px 12px;border:1px solid var(--oat);border-radius:8px;cursor:pointer}
.opcja input{margin-top:4px;accent-color:var(--ok)}.opcja:has(input:checked){border-color:var(--ok);background:#f1f7ef}
.rek{font-size:12px;color:#fff;background:var(--ok);padding:1px 7px;border-radius:10px;margin-left:6px}
.karta.decyzja .nie-ok{border:0;padding:0}.karta.decyzja .nie-ok textarea{width:100%;font:inherit;color:inherit;background:#fff;border:1px solid var(--oat);border-radius:8px;padding:8px 10px}
.grupa-op{margin:4px 0}.grupa-op>summary{font-weight:600;cursor:pointer;padding:6px 2px}.grupa-op .ile{font-weight:400;color:#5d5a52}.grupa-op>.opcje{margin:4px 0 8px}
.skutek{display:block;margin-top:2px;color:#5d5a52;font-size:14px}.dlaczego{margin:0 0 12px}
.ostrzezenie{border-left:4px solid var(--nie);background:#fbecea;padding:8px 12px;border-radius:6px}
.opcja .szkic{display:block;margin-top:8px;max-width:100%}.opcja .szkic svg{display:block;max-width:100%;height:auto}
`;
