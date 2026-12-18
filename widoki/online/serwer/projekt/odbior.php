<?php
declare(strict_types=1);

// Odbiór odpowiedzi ze strony projektu: POST JSON {wiadomosci: [{tekst, tag, opis, selektor, karta}]} → kolejka projektu, którą
// zabiera usługa widoki-odbior (online/odbior.sh) do koordynatora. Bez hasła (D24), z limitem wysyłek z jednego adresu.
// 204 przyjęte · 400 zła treść · 405 zła metoda · 413 za duże · 429 za dużo wysyłek · 503 kolejka pełna.
$dom = __DIR__ . '/../../../widoki/';
require $dom . 'Kolejka.php';
require $dom . 'Limit.php';

$koniec = static function (int $kod): never {
    http_response_code($kod);
    exit;
};
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
    $koniec(405);
}
$tresc = (string) file_get_contents('php://input', false, null, 0, Kolejka::LIMIT_WYSYLKI + 1);
if (strlen($tresc) > Kolejka::LIMIT_WYSYLKI) {
    $koniec(413);
}
$dane = json_decode($tresc, true);
if (!is_array($dane)) {
    $koniec(400);
}
if (!(new Limit($dom))->wolno($_SERVER['REMOTE_ADDR'] ?? '')) {
    $koniec(429);
}
$projekt = $dom . 'projekty/' . basename(__DIR__) . '/';
$wiadomosci = Kolejka::oczysc($dane['wiadomosci'] ?? []);
$koniec($wiadomosci === [] || (is_dir($projekt) && (new Kolejka($projekt))->dopisz($wiadomosci)) ? 204 : 503);
