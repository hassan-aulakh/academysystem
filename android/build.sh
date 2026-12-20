#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
BT=$(ls -d "$SDK"/build-tools/*/ 2>/dev/null | sort -V | tail -1)
PL=$(ls -d "$SDK"/platforms/android-*/ 2>/dev/null | sort -V | tail -1)
if [ -z "$BT" ] || [ -z "$PL" ]; then echo "SDK not found: $SDK"; exit 1; fi
AJ="${PL}android.jar"

rm -rf build assets res/mipmap
mkdir -p build/gen build/classes build/dex assets res/mipmap

cp "$ROOT/index.html" "$ROOT/manifest.json" "$ROOT/sw.js" assets/
cp "$ROOT/icon-192.png" "$ROOT/icon-512.png" assets/
cp "$ROOT/icon-192.png" res/mipmap/ic_launcher.png

"${BT}aapt2" compile --dir res -o build/res.zip
"${BT}aapt2" link -o build/base.apk -I "$AJ" --manifest AndroidManifest.xml -R build/res.zip -A assets --java build/gen --auto-add-overlay

find java build/gen -name '*.class' -delete 2>/dev/null || true
find java build/gen -name '*.java' > build/sources.txt
javac -source 8 -target 8 -nowarn -bootclasspath "$AJ" -classpath "$AJ" -d build/classes @build/sources.txt

"${BT}d8" --release --lib "$AJ" --min-api 24 --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -u ../unsigned.apk classes.dex)

"${BT}zipalign" -f 4 build/unsigned.apk build/aligned.apk

KS="$ROOT/android/academy.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -alias academy -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass academy123 -keypass academy123 -dname "CN=Academy, OU=App, O=Hassan, L=Layyah, C=PK"
fi

"${BT}apksigner" sign --ks "$KS" --ks-key-alias academy --ks-pass pass:academy123 --key-pass pass:academy123 \
  --out "$ROOT/academy.apk" build/aligned.apk

echo "APK: $ROOT/academy.apk"
ls -la "$ROOT/academy.apk"
