// Pasek „Zainstaluj” nad stroną: okno instalacji Chrome/Edge, a tam, gdzie przeglądarka go nie daje (iPhone, Firefox),
// instrukcja. W zainstalowanej aplikacji i po zamknięciu krzyżykiem paska nie ma.
(() => {
  const KLUCZ = 'widoki-online-bez-instalacji';
  const TEKSTY = {
    opis: 'Widoki projektów jako aplikacja', zainstaluj: 'Zainstaluj', zamknij: 'Ukryj pasek instalacji',
    ios: 'W Safari stuknij „Udostępnij”, potem „Do ekranu początkowego”.',
    inne: 'Otwórz menu przeglądarki i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”.',
  };
  const zainstalowana = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ukryty = () => { try { return localStorage.getItem(KLUCZ) === '1'; } catch { return false; } };
  if (zainstalowana || ukryty()) return;

  let okno = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); okno = e; });

  const guzik = (tekst, klik) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = tekst; b.addEventListener('click', klik);
    return b;
  };
  const pasek = document.createElement('div'), opis = document.createElement('span');
  pasek.className = 'wo-pasek'; opis.textContent = TEKSTY.opis; opis.setAttribute('role', 'status');
  const instaluj = guzik(TEKSTY.zainstaluj, async () => {
    if (!okno) { opis.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent) ? TEKSTY.ios : TEKSTY.inne; return; }
    const zdarzenie = okno;
    okno = null;   // zdarzenia można użyć tylko raz
    await zdarzenie.prompt();
  });
  const zamknij = guzik('×', () => { try { localStorage.setItem(KLUCZ, '1'); } catch { /* wróci przy następnym wejściu */ } pasek.remove(); });
  zamknij.setAttribute('aria-label', TEKSTY.zamknij);
  addEventListener('appinstalled', () => pasek.remove());
  pasek.append(opis, instaluj, zamknij);
  document.body.prepend(pasek);
})();
