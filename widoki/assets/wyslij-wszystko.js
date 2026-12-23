// Zachowanie paska „Wyślij wszystko”. Kontrakt dla widoków: SKILL.md, „Wyślij wszystko”.
(() => {
  const pasek = document.getElementById('wyslij-wszystko'), status = pasek.querySelector('[role=status]');
  const POLA = 'input,textarea,select,[contenteditable]';
  const POMIN = '[data-nie-wysylaj],[data-wybor],nav,.bar,#wyslij-wszystko';   // nawigacja i filtry to nie odpowiedzi
  const TYPY = /^(search|password|hidden|button|submit|reset|file|image)$/;
  const widoki = () => { const w = [...document.querySelectorAll('[data-widok]')]; return w.length ? w : [document.body]; };
  const widokPola = (p) => p.closest('[data-widok]') ?? document.body;
  const nasze = (p) => !!p?.matches?.(POLA) && p.contentEditable !== 'false' && !TYPY.test(p.type ?? '') && !p.readOnly && !p.disabled && !p.closest(POMIN);
  const przelacznik = (p) => p.type === 'checkbox' || p.type === 'radio';
  const stan = (p) => (przelacznik(p) ? String(p.checked) : p.value ?? p.innerText).trim();
  const czysty = (t) => (t ?? '').replace(/\s+/g, ' ').trim();
  const id = (el) => (el?.id ?? '').replace(/^w\d+-/, '');   // przedrostek strony sesji zależy od kolejności zakładek

  // Zmiana = pole ruszone ręką użytkownika i inne niż na starcie (albo przy ostatniej wysyłce). Pól wypełnianych skryptem to nie łapie, poza wpisami
  // Andrzeja przywróconymi po ponownym otwarciu aplikacji (zdarzenie z widokiPrzywrocone; 2026-12-23: tekst wracał do pola, ale „Nic nowego do wysłania”).
  const start = new Map(), ruszone = new Set();
  const wszystkie = () => [...document.querySelectorAll(POLA)].filter(nasze);
  wszystkie().forEach((p) => start.set(p, stan(p)));
  const zmienione = () => [...ruszone].filter((p) => p.isConnected && stan(p) !== (start.get(p) ?? ''));

  // Widok z formularzem, który sam obsługuje submit, wysyła się sam; zbieramy z niego tylko pola z data-wyslij.
  const maFormularz = (w) => !!w.querySelector('form');
  const calaStrona = () => !!document.querySelector('form[data-cala-strona]');

  const nazwaWidoku = (w) => czysty(w.closest('[data-zakladka]')?.getAttribute('aria-label')) || document.title || 'Widok';
  const grupa = (p) => { const b = p.closest('[data-grupa],fieldset,article,section,tr');
    return czysty(b?.dataset.grupa || b?.querySelector('legend,h2,h3,h4')?.textContent) || id(b); };
  const etykieta = (p) => czysty(p.dataset.etykieta || p.dataset.label || p.dataset.tekst || p.getAttribute('aria-label')
    || p.labels?.[0]?.textContent || p.getAttribute('placeholder') || p.name || id(p) || 'pole');
  const wartosc = (p) => p.type === 'checkbox' ? (p.checked ? 'TAK' : 'NIE (odznaczone)')
    : p.tagName === 'SELECT' ? [...p.selectedOptions].map((o) => czysty(o.textContent)).join(', ') : stan(p) || '(puste)';
  const opis = (p) => p.type === 'radio'
    ? { id: p.name, grupa: grupa(p), etykieta: 'wybór', wartosc: p.value && p.value !== 'on' ? p.value + '. ' + etykieta(p) : etykieta(p) }
    : { id: id(p) || p.name || '', grupa: grupa(p), etykieta: etykieta(p), wartosc: wartosc(p) };
  const linia = (o) => '- ' + [o.grupa, o.etykieta].filter(Boolean).join(' · ') + (o.id ? ' [' + o.id + ']' : '') + ': ' + (o.wartosc.includes('\n') ? '\n' : '') + o.wartosc;

  // Niewysłane zmiany przeżywają przeładowanie (Lavish odświeża stronę po każdym zapisie pliku). Po wysyłce znikają.
  const KLUCZ = 'widoki-niewyslane:' + location.pathname;
  const adres = (p) => { const w = widokPola(p), k = [w === document.body ? '' : nazwaWidoku(w), p.tagName, id(p) || p.name || grupa(p), przelacznik(p) ? p.value : ''].join('|');
    return k + (id(p) ? '' : '|' + [...w.querySelectorAll(POLA)].indexOf(p)); };
  const pamiec = { wez() { try { return JSON.parse(sessionStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } },
    zapisz(d) { try { sessionStorage.setItem(KLUCZ, JSON.stringify(d)); } catch { /* bez pamięci pasek działa dalej */ } } };
  // Ten sam numer pola przy innym pytaniu to inne pole: stary wybór do niego nie wraca (Andrzej 2026-12-11: „Potwierdzone”).
  const pytanie = (p) => grupa(p) + '|' + etykieta(p);
  let zgubione = [];
  const zapamietaj = () => { const d = {}; for (const p of zmienione()) d[adres(p)] = { bylo: start.get(p) ?? '', jest: stan(p), pytanie: pytanie(p), opis: linia(opis(p)) };
    for (const [k, v] of zgubione) d[k] ??= v; pamiec.zapisz(d); };
  const przywroc = () => { const d = pamiec.wez(); let n = 0;
    for (const p of wszystkie()) { const z = d[adres(p)];
      if (!z) continue;
      delete d[adres(p)];
      if (maFormularz(widokPola(p)) && !p.closest('[data-pamietaj]')) continue;   // formularz ma własną pamięć i kontrakt; data-pamietaj (formularz albo samo pole): pamięta pasek
      if (z.jest === stan(p)) continue;                       // agent już to wpisał
      if (z.bylo !== start.get(p) || z.pytanie !== pytanie(p)) { zgubione.push([adres(p), z]); continue; }
      if (przelacznik(p)) p.checked = z.jest === 'true'; else if ('value' in p) p.value = z.jest; else p.innerText = z.jest;
      ruszone.add(p); n++; p.dispatchEvent(new Event('input', { bubbles: true })); p.dispatchEvent(new Event('change', { bubbles: true })); }
    zgubione.push(...Object.entries(d).filter(([, z]) => z?.opis)); zgubione = zgubione.filter(([, z]) => z.jest !== 'false'); return n; };

  const ile = (n) => n + (n === 1 ? ' zmiana' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? ' zmiany' : ' zmian');
  const licznik = (n) => { if (n === undefined) n = zmienione().filter((p) => p.type !== 'radio' || p.checked).length;
    status.textContent = n ? 'Do wysłania: ' + ile(n) + ' i komentarze z Lavisha.' : 'Wybory, zmienione teksty i komentarze z Lavisha wyślesz jednym przyciskiem.'; };
  document.addEventListener('focusin', (e) => { if (nasze(e.target) && !ruszone.has(e.target)) start.set(e.target, stan(e.target)); });
  for (const z of ['input', 'change']) document.addEventListener(z, (e) => {
    const p = e.target.closest?.(POLA); if (!(e.isTrusted || e.widokiPrzywrocone) || !nasze(p)) return;   // przywrócone: zaznaczenia.js kopii online
    if (p.type === 'radio') document.querySelectorAll('input[type=radio]').forEach((r) => { if (r.name === p.name && widokPola(r) === widokPola(p)) ruszone.add(r); });
    ruszone.add(p); zapamietaj(); licznik(); });
  const n0 = przywroc(); licznik();
  if (n0 || zgubione.length) status.textContent = (n0 ? 'Przywrócono niewysłane: ' + ile(n0) + '. ' : '')
    + (zgubione.length ? 'Te pola zmieniły się w nowej wersji, Twoje wpisy dołączę do wysyłki: ' + ile(zgubione.length) + '.' : '');

  const zbierz = (L, obsluzone) => {
    if (zgubione.length) L.queuePrompt('Niewysłane wpisy do pól, które zmieniły się w nowej wersji widoku:\n' + zgubione.map(([, z]) => z.opis).join('\n'),
      { tag: 'wyslij-wszystko-stare', text: 'Wpisy z poprzedniej wersji: ' + zgubione.length, element: pasek });
    if (calaStrona()) return;
    const lista = zmienione().filter((p) => p.type !== 'radio' || p.checked);
    for (const w of widoki()) {
      const pola = lista.filter((p) => widokPola(p) === w && (!obsluzone.has(w) || p.matches('[data-wyslij]')));
      if (!pola.length) continue;
      const dane = pola.map(opis), nazwa = nazwaWidoku(w);
      L.queuePrompt('Odpowiedzi z widoku „' + nazwa + '”:\n' + dane.map(linia).join('\n'),
        { tag: 'wyslij-wszystko', text: nazwa + ': ' + ile(dane.length), element: pola[0], data: { widok: nazwa, pola: dane } }); } };

  pasek.querySelector('button').addEventListener('click', async () => {
    const prawdziwy = window.lavish?.queuePrompt ? window.lavish : null, co = [], teksty = [];
    const L = prawdziwy ?? (window.lavish = {});   // bez Lavisha (plik, kopia online): ta sama treść idzie do schowka
    const { queuePrompt: kolejkuj, sendQueuedPrompts: wyslij } = L;
    L.queuePrompt = (tekst, o) => { co.push(o?.text ?? o?.tag ?? 'odpowiedź'); teksty.push(tekst); return kolejkuj?.call(L, tekst, o); };
    L.sendQueuedPrompts = () => {};
    // Sztuczny submit: formularze widoków kolejkują swoje, strona się nie przeładowuje. preventDefault = widok obsłużył się sam.
    try { const obsluzone = new Set();
      for (const f of document.querySelectorAll('form')) if (!f.dispatchEvent(new Event('submit', { cancelable: true }))) obsluzone.add(f.closest('[data-widok]') ?? document.body);
      zbierz(L, obsluzone);
    } finally { L.queuePrompt = kolejkuj; L.sendQueuedPrompts = wyslij; if (!prawdziwy) delete window.lavish; }
    try { if (prawdziwy) await wyslij?.call(L); else if (teksty.length) await navigator.clipboard.writeText(teksty.join('\n\n')); }
    catch { status.textContent = 'Nie udało się wysłać. Twoje zmiany zostają na stronie, spróbuj ponownie.'; return; }
    for (const p of [...ruszone]) start.set(p, stan(p));
    ruszone.clear(); zgubione = []; pamiec.zapisz({});
    if (prawdziwy) document.dispatchEvent(new CustomEvent('widoki:wyslane'));   // widok może schować to, na co już jest odpowiedź
    status.textContent = !prawdziwy ? (co.length ? 'Bez Lavisha: skopiowano do schowka, wklej w czat.' : 'Nic się nie zmieniło.')
      : 'Wysłane: ' + (co.length ? co.join(', ') + ' oraz komentarze.' : 'tylko komentarze z Lavisha (bez zmian w polach).');
  });
})();
