// Mail w aplikacji Widoki: lista ważnych maili z czujki na Decku (~/Projekty/czujka-poczty) przez mail/dane.php.
// Jedno źródło dla zakładki Mail (mail/mail.js) i licznika w pasku (pasek.js): każda zmiana idzie zdarzeniem „widoki-mail”
// z detail {stan: 'bez-klucza' | 'zly-klucz' | 'ok' | 'bez-sieci', maile, vapid, sprawdzono, czeka}.
// Kopia ostatniej listy (szyfrogram) zostaje na urządzeniu, więc bez sieci widać ostatni stan. Ładuje się po mail-klucz.js.
(() => {
  const M = window.widokiMail, BAZA = window.widokiBaza ?? '/widoki/';
  const KOPIA = 'widoki-mail-kopia', GOTOWE = 'widoki-mail-gotowe', ILE_GOTOWYCH = 500, CO_ILE_MS = 60_000;
  const czytaj = (k, brak) => { try { return JSON.parse(localStorage.getItem(k)) ?? brak; } catch { return brak; } };
  let wersja = '', stanTeraz = 'bez-klucza', ostatni = { maile: [], vapid: '', sprawdzono: 0 };

  M.gotowe = () => new Set(czytaj(GOTOWE, []));
  const czeka = (maile) => { const g = M.gotowe(); return maile.filter((m) => m.wazne && !g.has(m.id)).length; };
  const oglos = (stan) => { stanTeraz = stan; dispatchEvent(new CustomEvent('widoki-mail', { detail: { ...ostatni, stan, czeka: czeka(ostatni.maile) } })); };

  /** Odhacza albo przywraca mail na tym urządzeniu. */
  M.przelacz = (id) => {
    const g = M.gotowe();
    if (!g.delete(id)) g.add(id);
    localStorage.setItem(GOTOWE, JSON.stringify([...g].slice(-ILE_GOTOWYCH)));
    oglos(stanTeraz);
  };

  async function przyjmij(odp) {
    let dane;
    try { dane = await M.odszyfruj(odp.dane, 'lista'); } catch {
      M.zapomnijKlucz(); localStorage.removeItem(KOPIA); wersja = ''; ostatni = { maile: [], vapid: '', sprawdzono: 0 };
      oglos('zly-klucz');
      return false;
    }
    ostatni = { maile: dane.maile, vapid: dane.vapid, sprawdzono: odp.sprawdzono ?? ostatni.sprawdzono };
    wersja = odp.wersja;
    return true;
  }

  M.odswiez = async () => {
    if (!M.jestKlucz()) { oglos('bez-klucza'); return; }
    const kopia = czytaj(KOPIA, null);
    if (!wersja && kopia && !await przyjmij(kopia)) return;
    try {
      const r = await fetch(`${BAZA}mail/dane.php?wersja=${wersja}`, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const odp = await r.json();
      if (odp.dane) { if (!await przyjmij(odp)) return; localStorage.setItem(KOPIA, JSON.stringify(odp)); }
      ostatni.sprawdzono = odp.sprawdzono;
      oglos('ok');
    } catch { oglos('bez-sieci'); }
  };

  /** Nowy klucz (link połączenia albo wklejony kod): stara kopia nie pasuje. */
  M.polacz = (tekst) => {
    if (!M.ustawKlucz(tekst)) return false;
    wersja = ''; localStorage.removeItem(KOPIA);
    M.odswiez();
    return true;
  };

  const coJakis = () => { if (document.visibilityState === 'visible') M.odswiez(); };
  document.addEventListener('visibilitychange', coJakis);
  setInterval(coJakis, CO_ILE_MS);
  // Pierwsze pobranie dopiero po wszystkich skryptach strony, żeby zakładka i pasek słuchały już pierwszego zdarzenia.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', coJakis); else setTimeout(coJakis, 0);
})();
