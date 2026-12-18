<?php
declare(strict_types=1);

/** Limit wysyłek z jednego adresu IP (strona przyjmuje komentarze bez hasła). W pliku tylko skróty adresów. */
final class Limit
{
    private const ILE = 40;
    private const OKNO = 3600;

    public function __construct(private readonly string $dom)
    {
    }

    public function wolno(string $adres): bool
    {
        $plik = fopen($this->dom . 'wysylki.json', 'c+');
        if ($plik === false || !flock($plik, LOCK_EX)) {
            return false;
        }
        $od = time() - self::OKNO;
        $wszystkie = json_decode((string) stream_get_contents($plik), true) ?: [];
        $wszystkie = array_filter(array_map(
            static fn (array $czasy): array => array_values(array_filter($czasy, static fn (int $t): bool => $t > $od)),
            $wszystkie,
        ));
        $kto = hash('sha256', $this->dom . $adres);
        $wolno = count($wszystkie[$kto] ?? []) < self::ILE;
        if ($wolno) {
            $wszystkie[$kto][] = time();
        }
        ftruncate($plik, 0);
        rewind($plik);
        fwrite($plik, (string) json_encode((object) $wszystkie));
        fclose($plik);
        return $wolno;
    }
}
