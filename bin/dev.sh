#!/usr/bin/env bash
# Startet eine lokale Test-Website (WordPress Playground). Benötigt nur Node.js 20+.
# Aufruf: bin/dev.sh   →   http://127.0.0.1:9400   (Login: admin / password)
set -euo pipefail
cd "$(dirname "$0")/.."
npx --yes @wp-playground/cli@latest server \
	--mount "$PWD/themes/starter:/wordpress/wp-content/themes/starter" \
	--mount "$PWD/themes/starter-2:/wordpress/wp-content/themes/starter-2" \
	--mount "$PWD/themes/tvfh-3:/wordpress/wp-content/themes/tvfh-3" \
	--mount "$PWD/themes/tvfh-2:/wordpress/wp-content/themes/tvfh-2" \
	--mount "$PWD/themes/tvfh:/wordpress/wp-content/themes/tvfh" \
	--mount "$PWD/plugins/starter-mitgliedsanmeldung:/wordpress/wp-content/plugins/starter-mitgliedsanmeldung" \
	--blueprint "$PWD/blueprint.json" \
	--login
