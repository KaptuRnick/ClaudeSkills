<?php
declare(strict_types=1);

// Zakładka „Mail” aplikacji Widoki (Andrzej 2026-12-18, Głosówka 0171–0172: cała aplikacja pod /widoki/). Strona jest stała;
// listę maili pobiera i odszyfrowuje przeglądarka (aplikacja/mail-dane.js), serwer widzi tylko szyfrogram (dane.php).
$teksty = require __DIR__ . '/../../../widoki/teksty.php';
$e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
?><!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title><?= $e($teksty['mail_tytul']) ?></title>
<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../ikony/ikona-192.png">
<link rel="apple-touch-icon" href="../ikony/apple-touch-icon.png"><meta name="theme-color" content="#141413">
<link rel="stylesheet" href="../aplikacja/pasek.css"><link rel="stylesheet" href="mail.css">
<script>window.widokiZakladka = 'mail';</script></head>
<body>
<main class="wm-panel"><h1><?= $e($teksty['mail_tytul']) ?></h1>
<p class="status" id="wm-status" role="status"></p><div id="wm-komunikat"></div><div class="lista" id="wm-lista"></div></main>
<script src="../aplikacja/mail-klucz.js"></script>
<script src="../aplikacja/mail-dane.js"></script>
<script src="../aplikacja/pasek.js"></script>
<script src="mail-lista.js"></script>
<script src="mail-push.js"></script>
<script src="mail.js"></script>
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});</script>
</body></html>
