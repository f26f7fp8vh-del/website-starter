#!/usr/bin/env bash
# Erstellt hochladbare ZIP-Dateien für WordPress (Design → Themes → Hochladen, Plugins → Hochladen).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
rm -f dist/*.zip
for t in starter starter-2 tvfh tvfh-2 tvfh-3; do
	(cd themes && zip -qr "../dist/$t.zip" "$t" -x '*.DS_Store')
done
(cd plugins && zip -qr ../dist/starter-mitgliedsanmeldung.zip starter-mitgliedsanmeldung -x '*.DS_Store')
ls -lh dist
