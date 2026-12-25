<?php
declare(strict_types=1);

/** Projekty wspólnych Widoków: katalogi projekty/<skrót>/ z meta.json {nazwa, liczba, kiedy, sprawy} (zapisuje online/wyslij.sh).
 *  sprawy = [{id, tytul, od}]: czekające na Andrzeja (online/sprawy.py); Wieża porównuje je po id i wysyła push. */
final class Projekty
{
    private const SPRAW = 50;

    public function __construct(private readonly string $dom)
    {
    }

    /** @return list<array{skrot: string, nazwa: string, liczba: int, kiedy: string, sprawy?: list<array{id: string, tytul: string, od: string}>}> Najpierw czekające, potem najświeższe. */
    public function lista(): array
    {
        $wynik = [];
        foreach (glob($this->dom . 'projekty/*/meta.json') ?: [] as $plik) {
            $m = json_decode((string) file_get_contents($plik), true);
            if (!is_array($m)) {
                continue;
            }
            $skrot = basename(dirname($plik));
            $wynik[] = ['skrot' => $skrot, 'nazwa' => (string) ($m['nazwa'] ?? $skrot), 'liczba' => max(0, (int) ($m['liczba'] ?? 0)), 'kiedy' => (string) ($m['kiedy'] ?? '')]
                + (is_array($m['sprawy'] ?? null) ? ['sprawy' => self::sprawy($m['sprawy'])] : []);   // stara meta bez pola: Wieża liczy z „liczba”
        }
        usort($wynik, static fn (array $a, array $b): int => [$b['liczba'] > 0, $b['kiedy']] <=> [$a['liczba'] > 0, $a['kiedy']]);
        return $wynik;
    }

    /** @return list<array{id: string, tytul: string, od: string}> */
    private static function sprawy(array $lista): array
    {
        $wynik = [];
        foreach (array_slice($lista, 0, self::SPRAW) as $s) {
            if (is_array($s) && is_string($s['id'] ?? null) && $s['id'] !== '') {
                $wynik[] = ['id' => $s['id'], 'tytul' => (string) ($s['tytul'] ?? ''), 'od' => (string) ($s['od'] ?? '')];
            }
        }
        return $wynik;
    }
}
