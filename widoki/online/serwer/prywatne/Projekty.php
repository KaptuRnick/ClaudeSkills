<?php
declare(strict_types=1);

/** Projekty wspólnych Widoków: katalogi projekty/<skrót>/ z meta.json {nazwa, liczba, kiedy} (zapisuje online/wyslij.sh). */
final class Projekty
{
    public function __construct(private readonly string $dom)
    {
    }

    /** @return list<array{skrot: string, nazwa: string, liczba: int, kiedy: string}> Najpierw czekające, potem najświeższe. */
    public function lista(): array
    {
        $wynik = [];
        foreach (glob($this->dom . 'projekty/*/meta.json') ?: [] as $plik) {
            $m = json_decode((string) file_get_contents($plik), true);
            if (!is_array($m)) {
                continue;
            }
            $skrot = basename(dirname($plik));
            $wynik[] = ['skrot' => $skrot, 'nazwa' => (string) ($m['nazwa'] ?? $skrot), 'liczba' => max(0, (int) ($m['liczba'] ?? 0)), 'kiedy' => (string) ($m['kiedy'] ?? '')];
        }
        usort($wynik, static fn (array $a, array $b): int => [$b['liczba'] > 0, $b['kiedy']] <=> [$a['liczba'] > 0, $a['kiedy']]);
        return $wynik;
    }
}
