#!/usr/bin/env bash
# Builds academy.apk without Gradle (aapt2 + javac + d8 + apksigner)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -d "$SDK" ] || { echo "ANDROID_HOME not set"; exit 1; }
BT="$SDK/build-tools/34.0.0"; [ -d "$BT" ] || BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
PL="$SDK/platforms/android-34"; [ -d "$PL" ] || PL="$(ls -d "$SDK"/platforms/android-* | sort -V | tail -1)"
AJAR="$PL/android.jar"
echo "build-tools: $BT"; echo "platform: $PL"
VC="${VERSION_CODE:-1}"; VN="1.0.$VC"
rm -rf build && mkdir -p build/gen build/classes build/dex build/icons
node android/make-icons.js build/icons
"$BT/aapt2" compile --dir build/icons -o build/icons.zip
"$BT/aapt2" link -o build/base.apk -I "$AJAR" --manifest android/AndroidManifest.xml \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VC" --version-name "$VN" \
  -A www build/icons.zip
find android/java -name '*.java' > build/src.txt
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$AJAR" -d build/classes @build/src.txt
"$BT/d8" --release --min-api 24 --lib "$AJAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q -u ../base.apk classes.dex)
"$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk
mkdir -p keystore
if [ ! -f keystore/merit.jks ]; then
  keytool -genkeypair -keystore keystore/merit.jks -alias merit -keyalg RSA -keysize 2048 -validity 36500 \
    -storepass meritacademy -keypass meritacademy -dname "CN=Merit Academy, O=Merit, C=PK"
fi
"$BT/apksigner" sign --ks keystore/merit.jks --ks-pass pass:meritacademy --key-pass pass:meritacademy --ks-key-alias merit --out academy.apk build/aligned.apk
"$BT/apksigner" verify academy.apk
ls -l academy.apk
