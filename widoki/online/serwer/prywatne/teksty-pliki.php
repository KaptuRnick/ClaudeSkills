<?php
// Teksty strony „Pliki dla koordynatora” (public_html/widoki/pliki/). Część 'js' idzie do skryptu strony jako JSON;
// %s w szablonach: nazwa pliku, rozmiar, procent.
return [
    'tytul' => 'Pliki dla koordynatora',
    'wroc' => '← Projekty',
    'opis' => 'Plik trafia do koordynatora w oryginale, bez zmniejszania. Do 200 MB na plik. Zerwana wysyłka wznawia się sama.',
    'projekt' => 'Dla projektu',
    'bez_projektu' => '— ogólne —',
    'uwagi' => 'Opis (opcjonalnie)',
    'uwagi_podpowiedz' => 'Co to jest i co z tym zrobić',
    'wybierz' => 'Wybierz pliki',
    'zdjecie' => 'Zrób zdjęcie',
    'js' => [
        'czeka' => 'czeka w kolejce',
        'wysyla' => 'wysyłam: %s z %s (%s%%)',
        'ponawia' => 'brak połączenia, ponawiam za chwilę (wysłane %s z %s)',
        'gotowe' => 'wysłane: %s, zgodne co do bajtu z plikiem w telefonie. Koordynator dostanie go w ciągu minuty.',
        'gotowe_bez' => 'wysłane: %s. Koordynator dostanie plik w ciągu minuty.',
        'niezgodne' => 'plik dotarł uszkodzony, wybierz go jeszcze raz',
        'za_duzy' => 'za duży: %s (limit 200 MB)',
        'pelno' => 'serwer ma teraz pełną poczekalnię, spróbuj za kilka minut',
        'za_czesto' => 'za dużo wysyłek z tego urządzenia w ostatniej godzinie, spróbuj później',
        'blad' => 'nie wysłane (błąd %s), wybierz plik jeszcze raz',
        'opusc' => 'Wysyłka jeszcze trwa. Zamknięcie strony ją przerwie (wznowi się po ponownym wybraniu pliku).',
    ],
];
