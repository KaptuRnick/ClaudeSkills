<?php
declare(strict_types=1);

// Strona startowa wspólnych Widoków: wszystkie projekty, czerwień i „(N)” tylko przy sprawach czekających na Andrzeja.
require __DIR__ . '/../../widoki/Projekty.php';
$teksty = require __DIR__ . '/../../widoki/teksty.php';
$projekty = (new Projekty(__DIR__ . '/../../widoki/'))->lista();
date_default_timezone_set('Europe/Warsaw');
$e = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
?><!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title><?= $e($teksty['tytul']) ?></title>
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="ikony/ikona-192.png">
<link rel="apple-touch-icon" href="ikony/apple-touch-icon.png"><meta name="theme-color" content="#141413">
<link rel="stylesheet" href="start.css"></head>
<body><header><h1><?= $e($teksty['tytul']) ?></h1><p><?= $e($teksty['opis']) ?></p></header>
<main>
<a class="pliki" href="pliki/"><?= $e($teksty['pliki']) ?></a>
<?php if ($projekty === []): ?><p class="pusto"><?= $e($teksty['pusto']) ?></p><?php endif ?>
<?php foreach ($projekty as $p): ?>
<a class="projekt<?= $p['liczba'] > 0 ? ' uwaga' : '' ?>" href="<?= $e(rawurlencode($p['skrot'])) ?>/">
<b><?= $e($p['nazwa']) ?><?= $p['liczba'] > 0 ? ' (' . $p['liczba'] . ')' : '' ?></b>
<span><?= $p['liczba'] > 0 ? $e(sprintf($teksty['czeka'], $p['liczba'])) : $e($teksty['nic']) ?><?= $p['kiedy'] !== '' ? ' · ' . $e(sprintf($teksty['kiedy'], date('d.m H:i', strtotime($p['kiedy'])))) : '' ?></span>
</a>
<?php endforeach ?>
</main>
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});</script>
</body></html>
