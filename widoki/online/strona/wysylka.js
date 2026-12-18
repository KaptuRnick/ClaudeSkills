// Kopia online bez Lavisha: `window.lavish` o tym samym kontrakcie, więc „Wyślij wszystko” działa bez zmian, a treść idzie do
// odbior.php projektu (/widoki/<skrót>/odbior.php). Bez hasła (decyzja Andrzeja D24); serwer ma limit wysyłek z adresu.
(() => {
  const BLEDY = { 413: 'Za dużo treści naraz.', 429: 'Za dużo wysyłek naraz. Spróbuj za godzinę.', 503: 'Serwer nie przyjmuje teraz komentarzy.' };
  const TEKSTY = { nic: 'Nic nowego do wysłania.', nieWyslano: (b) => `Nie wysłano: ${b} Wpisy zostają na stronie.`, wyslano: (n) => `Wysłane do Claude (${n}).` };
  const doSerwera = async (wiadomosci) => {
    const kod = (await fetch('odbior.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wiadomosci }) })).status;
    if (kod !== 204) throw new Error(BLEDY[kod] ?? `Błąd ${kod}.`);
  };

  /** Selektor od najbliższego elementu z id, w formacie Lavisha. */
  const selektor = (el) => {
    const czesci = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (e.id) { czesci.unshift(`${e.localName}#${e.id}`); break; }
      const te = [...e.parentElement.children].filter((b) => b.localName === e.localName);
      czesci.unshift(te.length > 1 ? `${e.localName}:nth-of-type(${te.indexOf(e) + 1})` : e.localName);
    }
    return czesci.join(' > ');
  };

  let kolejka = [];
  const status = (t) => setTimeout(() => { const s = document.querySelector('#wyslij-wszystko [role=status], form[data-cala-strona] [role=status]'); if (s) s.textContent = t; });
  window.widokiOnline = { selektor, wlasne: () => [], poWysylce: () => {} };   // komentarze.js podmienia obie funkcje
  window.lavish = {
    queuePrompt(tekst, o = {}) { kolejka.push({ tekst, tag: o.tag ?? '', opis: o.text ?? '', selektor: o.element ? selektor(o.element) : '' }); },
    async sendQueuedPrompts() {
      const wszystko = [...window.widokiOnline.wlasne(), ...kolejka];
      kolejka = [];   // przy błędzie pola zostają na stronie i wrócą przy następnej próbie
      if (!wszystko.length) { status(TEKSTY.nic); return; }
      try { await doSerwera(wszystko); } catch (e) { status(TEKSTY.nieWyslano(e.message)); throw e; }
      window.widokiOnline.poWysylce();
      status(TEKSTY.wyslano(wszystko.length));
    },
  };
})();
