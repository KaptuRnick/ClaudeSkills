// Świeżość otwartej strony: po powrocie do niej i co minutę pyta przez /widoki/sw.js, czy jest nowsza wersja tej strony.
// Nietknięta przeładowuje się sama; gdy Andrzej już coś na niej robi, dostaje przycisk, żeby nic nie zniknęło mu spod palca.
(() => {
  if (!('serviceWorker' in navigator)) return;
  const TEKSTY = { nowa: 'Jest nowsza wersja. Pokaż' };
  const CO_ILE_MS = 60_000, BAZA = window.widokiBaza ?? '/widoki/';
  let ruszona = false;
  for (const z of ['pointerdown', 'keydown', 'input']) addEventListener(z, () => { ruszona = true; }, { capture: true, passive: true });

  const pokazPrzycisk = () => {
    if (document.querySelector('.wo-nowa')) return;
    const p = document.createElement('button');
    p.type = 'button'; p.className = 'wo-nowa'; p.textContent = TEKSTY.nowa;
    p.addEventListener('click', () => location.reload());
    document.body.append(p);
  };
  const sprawdz = () => {
    if (document.visibilityState === 'visible') navigator.serviceWorker.controller?.postMessage({ sprawdz: location.pathname });
  };

  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.nowaWersja !== location.pathname) return;
    if (ruszona) pokazPrzycisk(); else location.reload();
  });
  navigator.serviceWorker.startMessages();
  navigator.serviceWorker.register(`${BAZA}sw.js`, { scope: BAZA }).catch(() => { /* bez niego strona działa jak zwykła */ });
  document.addEventListener('visibilitychange', sprawdz);
  setInterval(sprawdz, CO_ILE_MS);
})();
