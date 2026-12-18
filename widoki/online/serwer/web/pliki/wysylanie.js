// Wysyłka jednego pliku kawałkami do wyslij.php, odporna na słabą sieć telefonu: zerwany kawałek ponawia z przerwami,
// a id przesyłki trzyma w localStorage, więc ten sam plik wybrany po zamknięciu strony wznawia od miejsca przerwania.
// window.wyslijPlik(plik, {projekt, opis}, naPostep(bajty, ponawia)) → Promise<{sha256, sprawdzone}>; błąd = BladWysylki z kodem HTTP.
(() => {
  const ADRES = 'wyslij.php';
  const KAWALEK = 4 * 1024 * 1024;              // serwer przyjmuje do 8 MB; mniejszy kawałek mniej traci przy zerwaniu
  const PRZERWY_MS = [2000, 5000, 10000, 20000, 30000];
  const PROB = 40;                              // ok. 20 minut bez sieci, potem błąd
  const SPRAWDZ_DO = 64 * 1024 * 1024;          // do tylu bajtów telefon liczy sha256 i porównuje z serwerem

  class BladWysylki extends Error { constructor(kod) { super(`HTTP ${kod}`); this.kod = kod; } }
  window.BladWysylki = BladWysylki;

  const klucz = (p) => `widoki-plik:${p.name}|${p.size}|${p.lastModified}`;
  const pamiec = {
    wez(k) { try { return localStorage.getItem(k); } catch { return null; } },
    daj(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* bez wznawiania */ } },
  };
  const czekaj = (ms) => new Promise((r) => setTimeout(r, ms));

  const zapytaj = async (url, opcje = {}) => {
    const r = await fetch(url, { cache: 'no-store', ...opcje });
    return { kod: r.status, dane: (r.headers.get('Content-Type') ?? '').includes('json') ? await r.json() : null };
  };
  const kawalek = (url, blob, naBajty) => new Promise((ok, zle) => {
    const x = new XMLHttpRequest();
    x.open('POST', url);
    x.setRequestHeader('Content-Type', 'application/octet-stream');
    x.timeout = 180000;
    x.upload.onprogress = (e) => naBajty(e.loaded);
    x.onload = () => { let dane = null; try { dane = JSON.parse(x.responseText); } catch { /* bez treści */ } ok({ kod: x.status, dane }); };
    x.onerror = x.ontimeout = () => zle(new Error('sieć'));
    x.send(blob);
  });

  /** Przesyłka z poprzedniej próby tego samego pliku albo nowa. */
  async function przesylka(plik, meta) {
    const stara = pamiec.wez(klucz(plik));
    if (stara) {
      const s = await zapytaj(`${ADRES}?krok=stan&id=${stara}`);
      if (s.kod === 200 && !s.dane.sha256) return { id: stara, mam: s.dane.mam };
    }
    const r = await zapytaj(`${ADRES}?krok=start`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nazwa: plik.name, rozmiar: plik.size, typ: plik.type, ...meta }) });
    if (r.kod !== 200 || !r.dane) throw new BladWysylki(r.kod);
    pamiec.daj(klucz(plik), r.dane.id);
    return { id: r.dane.id, mam: 0 };
  }

  const skrot = async (plik) => {
    if (plik.size > SPRAWDZ_DO || !crypto.subtle) return null;
    const bajty = new Uint8Array(await crypto.subtle.digest('SHA-256', await plik.arrayBuffer()));
    return [...bajty].map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  window.wyslijPlik = async (plik, meta, naPostep) => {
    let p = null, proba = 0;
    for (;;) {
      try {
        p ??= await przesylka(plik, meta);
        const od = p.mam;
        const r = await kawalek(`${ADRES}?krok=kawalek&id=${p.id}&od=${od}`, plik.slice(od, od + KAWALEK), (b) => naPostep(od + b, false));
        if (r.kod === 404) { pamiec.daj(klucz(plik), null); p = null; continue; }   // przesyłka wygasła: od nowa
        if ((r.kod !== 200 && r.kod !== 409) || !r.dane) throw r.kod >= 500 && r.kod !== 507 ? new Error('serwer') : new BladWysylki(r.kod);
        p.mam = r.dane.mam;
        proba = 0;
        naPostep(p.mam, false);
        if (!r.dane.sha256) continue;
        pamiec.daj(klucz(plik), null);
        const moj = await skrot(plik);
        if (moj && moj !== r.dane.sha256) throw new BladWysylki('sha256');
        return { sha256: r.dane.sha256, sprawdzone: !!moj };
      } catch (e) {
        if (e instanceof BladWysylki || ++proba > PROB) throw e;
        naPostep(p?.mam ?? 0, true);
        await czekaj(PRZERWY_MS[Math.min(proba, PRZERWY_MS.length) - 1]);
      }
    }
  };
})();
