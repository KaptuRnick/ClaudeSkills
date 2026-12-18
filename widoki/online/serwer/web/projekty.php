<?php
declare(strict_types=1);

// Lista projektów dla paska wyboru (strona/projekty.js): [{skrot, nazwa, liczba, kiedy}].
require __DIR__ . '/../../widoki/Projekty.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode((new Projekty(__DIR__ . '/../../widoki/'))->lista(), JSON_UNESCAPED_UNICODE);
