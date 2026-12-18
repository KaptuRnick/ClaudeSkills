// Zakładka „Mail”, klucz i szyfr. Klucz przychodzi raz w linku (#klucz=…, część adresu, której przeglądarka nie wysyła na
// serwer) albo wklejony jako kod i zostaje na urządzeniu. Format: base64url(iv 12 B + AES-256-GCM), jak w czujce poczty.
window.widokiMail = (() => {
  const PAMIEC = 'widoki-mail-klucz', IV = 12;
  const zBazy = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (z) => z.charCodeAt(0));
  const naBaze = (b) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const importuj = (k) => crypto.subtle.importKey('raw', zBazy(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const opcje = (iv, rola) => ({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(rola) });

  return {
    jestKlucz: () => !!localStorage.getItem(PAMIEC),
    /** Przyjmuje sam kod albo cały link. Zwraca, czy wygląda na klucz. */
    ustawKlucz(tekst) {
      const k = /(?:klucz=|^)([A-Za-z0-9_-]{43})$/.exec(tekst.trim())?.[1];
      if (k) localStorage.setItem(PAMIEC, k);
      return !!k;
    },
    zapomnijKlucz: () => localStorage.removeItem(PAMIEC),
    async odszyfruj(tekst, rola) {
      const b = zBazy(tekst);
      const jawne = await crypto.subtle.decrypt(opcje(b.slice(0, IV), rola), await importuj(localStorage.getItem(PAMIEC)), b.slice(IV));
      return JSON.parse(new TextDecoder().decode(jawne));
    },
    async zaszyfruj(dane, rola) {
      const iv = crypto.getRandomValues(new Uint8Array(IV));
      const c = await crypto.subtle.encrypt(opcje(iv, rola), await importuj(localStorage.getItem(PAMIEC)), new TextEncoder().encode(JSON.stringify(dane)));
      return naBaze(new Uint8Array([...iv, ...new Uint8Array(c)]));
    },
    zBazy,
  };
})();
