<?php
declare(strict_types=1);

// Przyjmowanie plików dla koordynatora (strona pliki/, skrypt wysylanie.js). Bez hasła (D24); zabezpieczenia: pliki poza
// public_html, losowe id, limit rozmiaru i poczekalni (Poczekalnia.php), limit startów z jednego adresu (Limit.php).
//   POST ?krok=start            JSON {nazwa, rozmiar, typ, projekt, opis} → {id, kawalek}
//   POST ?krok=kawalek&id&od    surowe bajty kawałka                   → stan {mam, rozmiar, sha256?}
//   GET  ?krok=stan&id                                                 → stan
// Kody: 400 zła treść · 404 brak przesyłki · 405 zła metoda · 409 inne miejsce (stan w odpowiedzi) · 413 za duże
// · 429 za dużo startów · 507 poczekalnia pełna.
$dom = __DIR__ . '/../../../widoki/';
require $dom . 'Poczekalnia.php';
require $dom . 'Limit.php';

$odpowiedz = static function (int $kod, ?array $dane = null): never {
    http_response_code($kod);
    if ($dane !== null) {
        header('Content-Type: application/json');
        echo json_encode($dane);
    }
    exit;
};
header('Cache-Control: no-store');
date_default_timezone_set('Europe/Warsaw');
$metoda = $_SERVER['REQUEST_METHOD'] ?? '';
$krok = (string) ($_GET['krok'] ?? '');
$poczekalnia = new Poczekalnia($dom);

if ($krok === 'start' && $metoda === 'POST') {
    $dane = json_decode((string) file_get_contents('php://input', false, null, 0, 8192), true);
    if (!is_array($dane)) {
        $odpowiedz(400);
    }
    if (!(new Limit($dom))->wolno($_SERVER['REMOTE_ADDR'] ?? '')) {
        $odpowiedz(429);
    }
    $id = $poczekalnia->zacznij($dane);
    is_int($id) ? $odpowiedz($id) : $odpowiedz(200, ['id' => $id, 'kawalek' => Przesylka::KAWALEK]);
}
if ($krok !== 'kawalek' && $krok !== 'stan') {
    $odpowiedz(405);
}
$przesylka = Przesylka::otworz($poczekalnia->kat, (string) ($_GET['id'] ?? ''));
if ($przesylka === null) {
    $odpowiedz(404);
}
if ($krok === 'stan') {
    $odpowiedz(200, $przesylka->stan());
}
if ($metoda !== 'POST' || !preg_match('/^\d{1,12}$/', (string) ($_GET['od'] ?? ''))) {
    $odpowiedz(400);
}
$bajty = (string) file_get_contents('php://input', false, null, 0, Przesylka::KAWALEK + 1);
if (strlen($bajty) > Przesylka::KAWALEK) {
    $odpowiedz(413);
}
[$kod, $stan] = $przesylka->dopisz((int) $_GET['od'], $bajty);
$odpowiedz($kod, $stan);
