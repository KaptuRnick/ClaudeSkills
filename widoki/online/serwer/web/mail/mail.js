// Zakładka „Mail” aplikacji Widoki (/widoki/mail/): ważne maile z czujki na Decku. Dane i odświeżanie: aplikacja/mail-dane.js
// (zdarzenie „widoki-mail”), wygląd listy: mail-lista.js, powiadomienia: mail-push.js. Treść maili wyłącznie jako tekst.
(() => {
  const M = window.widokiMail, NIESWIEZE_S = 900;
  const TEKSTY = { wczytuje: 'Wczytuję…', bezSieci: 'Brak połączenia, pokazuję ostatnią listę.',
    sprawdzono: (t) => `Sprawdzono ${t}.`, stoi: (t) => `Ostatnie sprawdzenie ${t}. Deck śpi albo Thunderbird jest zamknięty.`,
    polacz: 'Ten telefon nie jest jeszcze połączony z Twoją pocztą. Otwórz link połączenia od Claude albo wklej kod.', kod: 'Kod połączenia', polaczPrzycisk: 'Połącz',
    zlyKod: 'To nie jest kod połączenia.', niePasuje: 'Kod nie pasuje do czujki. Poproś Claude o nowy link.' };
  const el = (z, w = {}) => Object.assign(document.createElement(z), w);
  const status = document.querySelector('#wm-status'), komunikat = document.querySelector('#wm-komunikat'), lista = document.querySelector('#wm-lista');
  status.textContent = TEKSTY.wczytuje;

  function prosOKod(blad = '') {
    if (komunikat.querySelector('#kod') && !blad) return;
    const pole = el('input', { id: 'kod', autocomplete: 'off', autocapitalize: 'off', spellcheck: false }), alarm = el('p', { textContent: blad });
    alarm.setAttribute('role', 'alert');
    const b = el('button', { type: 'button', textContent: TEKSTY.polaczPrzycisk, onclick: () => { if (!M.polacz(pole.value)) alarm.textContent = TEKSTY.zlyKod; } });
    status.textContent = TEKSTY.polacz; lista.replaceChildren();
    komunikat.replaceChildren(el('label', { htmlFor: 'kod', textContent: TEKSTY.kod }), pole, b, alarm);
  }
  const kiedy = (s) => {
    const t = new Date(s * 1000), dzis = t.toDateString() === new Date().toDateString();
    return t.toLocaleString('pl-PL', { ...(dzis ? {} : { day: 'numeric', month: 'numeric' }), hour: '2-digit', minute: '2-digit' });
  };

  addEventListener('widoki-mail', ({ detail: d }) => {
    if (d.stan === 'bez-klucza') return prosOKod();
    if (d.stan === 'zly-klucz') return prosOKod(TEKSTY.niePasuje);
    if (komunikat.querySelector('#kod') || !komunikat.firstChild) komunikat.replaceChildren(...[M.przyciskPowiadomien(d.vapid)].filter(Boolean));
    lista.replaceChildren(...M.lista(d.maile, M.gotowe(), M.przelacz));
    if (d.stan === 'bez-sieci') status.textContent = TEKSTY.bezSieci;
    else if (d.sprawdzono) status.textContent = (Date.now() / 1000 - d.sprawdzono > NIESWIEZE_S ? TEKSTY.stoi : TEKSTY.sprawdzono)(kiedy(d.sprawdzono));
  });

  // #klucz=… z linku połączenia (część adresu, której przeglądarka nie wysyła na serwer).
  const zAdresu = () => {
    if (!location.hash.startsWith('#klucz=')) return;
    M.polacz(location.hash);
    history.replaceState(null, '', location.pathname);
  };
  addEventListener('hashchange', zAdresu);
  zAdresu();
})();
