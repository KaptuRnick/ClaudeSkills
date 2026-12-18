<?php
declare(strict_types=1);

/** Komentarze czekające na odbiór: jedna wysyłka = jedna linia JSON w `kolejka.jsonl`. Zabiera je usługa widoki-odbior (online/odbior.sh). */
final class Kolejka
{
    public const LIMIT_WYSYLKI = 102400;
    private const LIMIT_PLIKU = 4194304;
    private const POLA = ['tekst' => 60000, 'tag' => 60, 'opis' => 1000, 'selektor' => 500, 'karta' => 500];

    public function __construct(private readonly string $dom)
    {
    }

    /** @return list<array<string, string>> */
    public static function oczysc(mixed $wiadomosci): array
    {
        $wynik = [];
        foreach (is_array($wiadomosci) ? array_slice($wiadomosci, 0, 200) : [] as $w) {
            if (!is_array($w) || !is_string($w['tekst'] ?? null) || trim($w['tekst']) === '') {
                continue;
            }
            $czysta = [];
            foreach (self::POLA as $pole => $limit) {
                $czysta[$pole] = mb_substr(is_string($w[$pole] ?? null) ? $w[$pole] : '', 0, $limit);
            }
            $wynik[] = $czysta;
        }
        return $wynik;
    }

    /** @param list<array<string, string>> $wiadomosci */
    public function dopisz(array $wiadomosci): bool
    {
        $plik = $this->dom . 'kolejka.jsonl';
        if (is_file($plik) && filesize($plik) > self::LIMIT_PLIKU) {
            return false;
        }
        $linia = json_encode(['kiedy' => gmdate('c'), 'wiadomosci' => $wiadomosci], JSON_UNESCAPED_UNICODE) . "\n";
        return file_put_contents($plik, $linia, FILE_APPEND | LOCK_EX) === strlen($linia);
    }
}
