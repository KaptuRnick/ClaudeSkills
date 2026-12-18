<?php
declare(strict_types=1);

// Strona „Pliki dla koordynatora” we wspólnych Widokach (Andrzej 2026-12-18, Głosówka 0151): wybór pliku albo zdjęcie
// z aparatu, projekt i opis, wysyłka kawałkami do wyslij.php. Zakładka „📎 Pliki” paska aplikacji (aplikacja/pasek.js).
require __DIR__ . '/../../../widoki/Projekty.php';
require __DIR__ . '/../../../widoki/Poczekalnia.php';
$teksty = require __DIR__ . '/../../../widoki/teksty-pliki.php';
$projekty = (new Projekty(__DIR__ . '/../../../widoki/'))->lista();
$e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
?><!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title><?= $e($teksty['tytul']) ?></title>
<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../ikony/ikona-192.png">
<link rel="apple-touch-icon" href="../ikony/apple-touch-icon.png"><meta name="theme-color" content="#141413">
<link rel="stylesheet" href="../aplikacja/pasek.css"><link rel="stylesheet" href="pliki.css">
<script>window.widokiZakladka = 'pliki';</script></head>
<body>
<main>
<h1><?= $e($teksty['tytul']) ?></h1>
<p class="opis"><?= $e($teksty['opis']) ?></p>
<label><?= $e($teksty['projekt']) ?>
<select id="projekt"><option value=""><?= $e($teksty['bez_projektu']) ?></option>
<?php foreach ($projekty as $p): ?><option value="<?= $e($p['nazwa']) ?>" data-skrot="<?= $e($p['skrot']) ?>"><?= $e($p['nazwa']) ?></option>
<?php endforeach ?></select></label>
<label><?= $e($teksty['uwagi']) ?>
<textarea id="uwagi" rows="3" placeholder="<?= $e($teksty['uwagi_podpowiedz']) ?>"></textarea></label>
<div class="wybor">
<label class="przycisk"><?= $e($teksty['wybierz']) ?><input type="file" id="pliki" multiple hidden></label>
<label class="przycisk drugi"><?= $e($teksty['zdjecie']) ?><input type="file" id="aparat" accept="image/*" capture="environment" hidden></label>
</div>
<ol id="lista" aria-live="polite" data-max="<?= Poczekalnia::MAX_PLIK ?>"></ol>
</main>
<script type="application/json" id="teksty"><?= json_encode($teksty['js'], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) ?></script>
<script src="../aplikacja/mail-klucz.js"></script>
<script src="../aplikacja/mail-dane.js"></script>
<script src="../aplikacja/pasek.js"></script>
<script src="wysylanie.js"></script>
<script src="pliki.js"></script>
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});</script>
</body></html>
