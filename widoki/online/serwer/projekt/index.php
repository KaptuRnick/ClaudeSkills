<?php
declare(strict_types=1);

// Strona sesji jednego projektu wspólnych Widoków; skrót = nazwa katalogu, plik poza public_html (online/wyslij.sh).
$plik = __DIR__ . '/../../../widoki/projekty/' . basename(__DIR__) . '/strona.html';
if (!is_file($plik)) {
    http_response_code(404);
    exit;
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: private, no-cache, must-revalidate');
$etag = '"strona-' . filemtime($plik) . '-' . filesize($plik) . '"';
header('ETag: ' . $etag);
// Apache dopisuje do ETag końcówkę kompresji (-gzip, -br), stąd porównanie początku.
if (str_contains($_SERVER['HTTP_IF_NONE_MATCH'] ?? '', rtrim($etag, '"'))) {
    http_response_code(304);
    exit;
}
readfile($plik);
