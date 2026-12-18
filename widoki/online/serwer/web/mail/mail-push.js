// Zakładka „Mail”, powiadomienia na telefon. Zgłoszenie idzie zaszyfrowane kluczem pary, więc cudzego czujka nie przyjmie.
// Pamięć z „@/widoki/”: zgłoszenie dawnej aplikacji (/pythio/widoki/) dotyczyło innego service workera.
(() => {
  const M = window.widokiMail, PAMIEC = 'widoki-mail-push@/widoki/';
  const TEKSTY = { wlacz: 'Włącz powiadomienia', czekam: 'Włączam…', gotowe: 'Za chwilę przyjdzie powiadomienie próbne.',
    zablokowane: 'Powiadomienia są zablokowane w ustawieniach telefonu dla tej aplikacji.', blad: 'Nie udało się włączyć powiadomień. Spróbuj ponownie.' };
  const mozliwe = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  async function wlacz(vapid) {
    if (await Notification.requestPermission() !== 'granted') return TEKSTY.zablokowane;
    const sw = await navigator.serviceWorker.ready, stary = await sw.pushManager.getSubscription();
    await stary?.unsubscribe();
    const abonent = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: M.zBazy(vapid) });
    const odp = await fetch(`${window.widokiBaza ?? '/widoki/'}mail/dane.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dane: await M.zaszyfruj(abonent.toJSON(), 'zgloszenie') }) });
    if (!odp.ok) throw new Error(`dane.php ${odp.status}`);
    localStorage.setItem(PAMIEC, vapid);
    return TEKSTY.gotowe;
  }

  /** Przycisk z komunikatem albo null, gdy powiadomienia już działają lub telefon ich nie umie. */
  M.przyciskPowiadomien = (vapid) => {
    if (!mozliwe || (Notification.permission === 'granted' && localStorage.getItem(PAMIEC) === vapid)) return null;
    const p = document.createElement('div'), b = document.createElement('button'), opis = document.createElement('span');
    p.className = 'powiadomienia'; b.type = 'button'; b.textContent = TEKSTY.wlacz; opis.setAttribute('role', 'status');
    b.addEventListener('click', async () => {
      b.disabled = true; opis.textContent = TEKSTY.czekam;
      try { opis.textContent = await wlacz(vapid); b.hidden = opis.textContent === TEKSTY.gotowe; } catch (e) { console.error(e); opis.textContent = TEKSTY.blad; }
      b.disabled = false;
    });
    p.append(b, opis);
    return p;
  };
})();
