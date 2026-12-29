#!/bin/bash
# APK de Mi rutina (sin Gradle). Uso: KS=ruta/al/keystore ./build.sh [versionCode] [versionName]
# Requiere el SDK en /tmp/sdk/root (build-tools 34.0.0 y android-34) y la clave de firma (alias mirutina).
set -e; cd "$(dirname "$0")"; ROOT=$(cd .. && pwd)
BT=/tmp/sdk/root/build-tools/34.0.0; AJ=/tmp/sdk/root/platforms/android-34/android.jar
VC=${1:-1}; VN=${2:-1.0}; W=/tmp/apkb; OUT=${OUT:-/mnt/project-files/mi-rutina/apk/mi-rutina-v$VN.apk}
: "${KS:?Falta KS=ruta del keystore}"; : "${KSPASS:=mirutina123}"
rm -rf $W && mkdir -p $W/x/assets $W/cls
# archivos de la app = los mismos de la PWA (sin sw.js; el APK ya trae todo adentro)
(cd $ROOT && cp -r index.html *.js *.css *.png manifest.webmanifest fonts $W/x/assets/ && rm -f $W/x/assets/sw.js)
cp android-shim.js $W/x/assets/
sed -i '0,/<script>window.LL_CONF/s//<script src="android-shim.js"><\/script><script>window.LL_CONF/' $W/x/assets/index.html
grep -q android-shim $W/x/assets/index.html
javac -g:none -nowarn -source 8 -target 8 -bootclasspath $AJ:$BT/core-lambda-stubs.jar -d $W/cls src/cl/cluimi/mirutina/*.java 2>&1 | grep -v "^Note\|warning" || true
$BT/d8 --lib $AJ --min-api 26 --output $W $(find $W/cls -name '*.class')
$BT/aapt2 compile --dir res -o $W/res.zip
$BT/aapt2 link -o $W/base.apk -I $AJ --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 --version-code $VC --version-name $VN --compile-sdk-version-code 34 $W/res.zip
(cd $W/x && unzip -q ../base.apk && cp ../classes.dex . && zip -q -X -0 ../u.apk resources.arsc && zip -q -X -r ../u.apk AndroidManifest.xml res classes.dex assets)
$BT/zipalign -f -p 4 $W/u.apk $W/a.apk
mkdir -p "$(dirname "$OUT")"
$BT/apksigner sign --ks "$KS" --ks-pass pass:$KSPASS --key-pass pass:$KSPASS --ks-key-alias mirutina --out "$OUT" $W/a.apk
$BT/apksigner verify --print-certs "$OUT" | head -3; ls -l "$OUT"
