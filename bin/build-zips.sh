#!/usr/bin/env bash
# Erstellt hochladbare ZIP-Dateien für WordPress (Design → Themes → Hochladen, Plugins → Hochladen).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
rm -f dist/*.zip
(cd themes && zip -qr ../dist/starter.zip starter -x '*.DS_Store')
(cd themes && zip -qr ../dist/tvfh.zip tvfh -x '*.DS_Store')
(cd plugins && zip -qr ../dist/starter-mitgliedsanmeldung.zip starter-mitgliedsanmeldung -x '*.DS_Store')
ls -lh dist
