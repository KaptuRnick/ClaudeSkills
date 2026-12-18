<?php
declare(strict_types=1);

// Dawny adres aplikacji (/pythio/widoki/, „Widoki Andrzejowe”). Od 2026-12-18 aplikacja działa tylko pod /widoki/ (Andrzej,
// Głosówka 0172). Zwykła strona 200 zamiast przekierowania HTTP: stary service worker zainstalowanej aplikacji pobiera ją
// sam i przekierowania by nie podał. Część po „#” (#klucz=… z linku połączenia poczty, #mail) idzie dalej.
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('ETag: "przeniesione-1"');
?><!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Widoki</title>
<script>location.replace('/widoki/' + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=/widoki/"></noscript></head>
<body><p><a href="/widoki/">silverspice.pl/widoki</a></p></body></html>
