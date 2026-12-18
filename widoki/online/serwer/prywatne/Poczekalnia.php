<?php
declare(strict_types=1);

require_once __DIR__ . '/Przesylka.php';

/**
 * Poczekalnia plików dla koordynatora (Andrzej 2026-12-18, Głosówka 0151), poza public_html: nic stąd nie da się pobrać
 * przez WWW. Limity: plik do MAX_PLIK, wszystkie nieodebrane razem do MAX_RAZEM; porzucone kasuje start następnego.
 * Odbiór (online/odbior-plikow.sh) zabiera gotowe przesyłki i kasuje ich katalogi.
 */
final class Poczekalnia
{
    public const MAX_PLIK = 200 * 1024 * 1024;
    private const MAX_RAZEM = 1024 * 1024 * 1024;
    private const PORZUCONE_S = 2 * 86400;
    private const DLUGOSC = ['nazwa' => 120, 'typ' => 100, 'projekt' => 60, 'opis' => 2000];

    public readonly string $kat;

    public function __construct(string $dom)
    {
        $this->kat = $dom . 'pliki/';
        if (!is_dir($this->kat)) {
            mkdir($this->kat, 0700, true);
        }
    }

    /** Nowa przesyłka. Zwraca id albo kod błędu HTTP (400 zła, 413 za duża, 507 poczekalnia pełna). */
    public function zacznij(array $dane): string|int
    {
        $rozmiar = $dane['rozmiar'] ?? null;
        if (!is_int($rozmiar) || $rozmiar < 1) {
            return 400;
        }
        if ($rozmiar > self::MAX_PLIK) {
            return 413;
        }
        $this->sprzatnij();
        if ($this->zajete() + $rozmiar > self::MAX_RAZEM) {
            return 507;
        }
        $meta = ['rozmiar' => $rozmiar, 'kiedy' => date(DATE_ATOM)];
        foreach (self::DLUGOSC as $pole => $ile) {
            $meta[$pole] = mb_substr(trim((string) ($dane[$pole] ?? '')), 0, $ile);
        }
        $meta['nazwa'] = basename(str_replace('\\', '/', $meta['nazwa'])) ?: 'plik';
        $id = bin2hex(random_bytes(16));
        mkdir($this->kat . $id, 0700);
        touch($this->kat . $id . '/dane');
        Przesylka::zapiszJson($this->kat . $id . '/meta.json', $meta);
        return $id;
    }

    private function zajete(): int
    {
        return array_sum(array_map(static fn (string $p): int => (int) filesize($p), glob($this->kat . '*/dane') ?: []));
    }

    private function sprzatnij(): void
    {
        foreach (glob($this->kat . '*', GLOB_ONLYDIR) ?: [] as $kat) {
            if (is_file($kat . '/gotowe.json') || filemtime($kat . '/dane') >= time() - self::PORZUCONE_S) {
                continue;
            }
            array_map('unlink', array_merge(glob($kat . '/*') ?: [], glob($kat . '/.*.tmp') ?: []));
            rmdir($kat);
        }
    }
}
