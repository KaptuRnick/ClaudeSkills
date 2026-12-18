<?php
declare(strict_types=1);

// Skrytka zakładki „Mail”. Serwer widzi tylko szyfrogramy: klucz mają Deck i połączony telefon (~/Projekty/czujka-poczty).
// GET ?wersja=… → {sprawdzono, wersja, dane?} (dane tylko, gdy się zmieniły) · POST {dane} → zgłoszenie telefonu do powiadomień.
// Pliki czujki leżą poza public_html w pythio-widoki/ (tam pisze i czyta czujka, src/konfiguracja.mjs: KATALOG_SERWERA);
// limit zgłoszeń liczy się we wspólnych Widokach. Nie kasować mail.dat ani mail-zgloszenia.jsonl.
$dom = __DIR__ . '/../../../pythio-widoki/';
const LIMIT_ZGLOSZENIA = 4096;
const LIMIT_PLIKU = 204800;
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $plik = $dom . 'mail.dat';
    header('Content-Type: application/json');
    if (!is_file($plik)) {
        exit('{"sprawdzono":0,"wersja":""}');
    }
    $dane = (string) file_get_contents($plik);
    $wersja = substr(hash('sha256', $dane), 0, 16);
    $bezZmian = ($_GET['wersja'] ?? '') === $wersja;
    exit((string) json_encode(['sprawdzono' => filemtime($plik), 'wersja' => $wersja] + ($bezZmian ? [] : ['dane' => $dane])));
}

require __DIR__ . '/../../../widoki/Limit.php';
$koniec = static function (int $kod): never {
    http_response_code($kod);
    exit;
};
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
    $koniec(405);
}
$tresc = json_decode((string) file_get_contents('php://input', false, null, 0, LIMIT_ZGLOSZENIA), true);
$dane = is_array($tresc) ? ($tresc['dane'] ?? null) : null;
if (!is_string($dane) || preg_match('/^[A-Za-z0-9_-]{40,}$/D', $dane) !== 1) {
    $koniec(400);
}
if (!(new Limit(__DIR__ . '/../../../widoki/'))->wolno($_SERVER['REMOTE_ADDR'] ?? '')) {
    $koniec(429);
}
$plik = $dom . 'mail-zgloszenia.jsonl';
if (is_file($plik) && filesize($plik) > LIMIT_PLIKU) {
    $koniec(503);
}
$koniec(file_put_contents($plik, $dane . "\n", FILE_APPEND | LOCK_EX) === false ? 503 : 204);
