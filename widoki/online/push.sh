#!/usr/bin/env bash
# Powiadomienie push z aplikacji Widoki na telefon (interfejs dla Wieży): push.sh "tytuł" "treść" "adres" [tag]. Opis: push.mjs.
exec node "$(dirname "$(readlink -f "$0")")/push.mjs" "$@"
