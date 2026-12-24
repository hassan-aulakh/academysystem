#!/usr/bin/env bash
# Quick sanity check: files exist + JS syntax valid
cd "$(dirname "$0")/.."
ok=1
for f in www/index.html www/css/app.css www/js/core.js www/js/ui.js www/js/charts.js www/js/pdf.js www/js/docs.js www/js/v1.js www/js/v2.js www/js/v3.js www/js/v4.js www/js/i18n.js www/js/boot.js www/js/logo.js www/js/docstyle.js www/js/v5.js www/css/fonts.css android/AndroidManifest.xml android/build.sh android/make-icons.js android/java/com/merit/academy/MainActivity.java android/java/com/merit/academy/ShareProvider.java .github/workflows/apk.yml; do
  if [ ! -s "$f" ]; then echo "MISSING/EMPTY: $f"; ok=0; fi
done
if command -v node >/dev/null 2>&1; then
  for f in www/js/*.js android/make-icons.js; do node --check "$f" 2>/dev/null || { echo "JS SYNTAX ERROR: $f"; ok=0; }; done
else echo "(node not installed - syntax check skipped)"; fi
[ $ok = 1 ] && echo "ALL OK" || { echo "PROBLEMS FOUND"; exit 1; }
