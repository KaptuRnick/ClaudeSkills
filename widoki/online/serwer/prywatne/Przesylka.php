<?php
declare(strict_types=1);

/**
 * Jedna przesyłka „Pliki dla koordynatora”: katalog pliki/<id>/ z dane (bajty), meta.json (opis) i gotowe.json
 * (po ostatnim kawałku, z sha256). Kawałki przychodzą po kolei; zerwana wysyłka wznawia od stanu 'mam'.
 */
final class Przesylka
{
    public const KAWALEK = 8 * 1024 * 1024;

    private function __construct(private readonly string $kat)
    {
    }

    public static function otworz(string $pliki, string $id): ?self
    {
        return preg_match('/^[0-9a-f]{32}$/', $id) && is_file($pliki . $id . '/meta.json') ? new self($pliki . $id . '/') : null;
    }

    /** Zapis atomowy (plik tymczasowy + rename): odbiór nigdy nie czyta połowy JSON-a. */
    public static function zapiszJson(string $sciezka, array $dane): void
    {
        $tmp = dirname($sciezka) . '/.' . basename($sciezka) . '.tmp';
        file_put_contents($tmp, json_encode($dane, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        rename($tmp, $sciezka);
    }

    /** ['mam' => bajty na serwerze, 'rozmiar' => zapowiedziany, 'sha256' => tylko gdy gotowa]. */
    public function stan(): array
    {
        clearstatcache();
        $gotowe = $this->json('gotowe.json');
        return ['mam' => (int) filesize($this->kat . 'dane'), 'rozmiar' => (int) $this->json('meta.json')['rozmiar']]
            + ($gotowe ? ['sha256' => $gotowe['sha256']] : []);
    }

    /**
     * Dopisuje kawałek od bajtu $od. Kawałek nie z końca danych albo równoległy zapis → 409 ze stanem (klient wznawia
     * od 'mam'). Ostatni kawałek zamyka przesyłkę: sha256 i gotowe.json. Zwraca [kod HTTP, stan].
     */
    public function dopisz(int $od, string $bajty): array
    {
        $stan = $this->stan();
        if (isset($stan['sha256']) || $od !== $stan['mam']) {
            return [409, $stan];
        }
        if ($bajty === '' || $od + strlen($bajty) > $stan['rozmiar']) {
            return [400, $stan];
        }
        $plik = fopen($this->kat . 'dane', 'c');
        if ($plik === false || !flock($plik, LOCK_EX | LOCK_NB)) {
            return [409, $stan];
        }
        fseek($plik, $od);
        $zapisane = (int) fwrite($plik, $bajty);
        fflush($plik);
        ftruncate($plik, $od + $zapisane);
        fclose($plik);
        if ($zapisane !== strlen($bajty)) {
            return [507, $this->stan()];
        }
        if ($od + $zapisane === $stan['rozmiar']) {
            self::zapiszJson($this->kat . 'gotowe.json', $this->json('meta.json')
                + ['sha256' => hash_file('sha256', $this->kat . 'dane'), 'koniec' => date(DATE_ATOM)]);
        }
        return [200, $this->stan()];
    }

    private function json(string $nazwa): ?array
    {
        return is_file($this->kat . $nazwa) ? json_decode((string) file_get_contents($this->kat . $nazwa), true) : null;
    }
}
