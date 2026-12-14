#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Android SDK path required}"
: "${JAVA_HOME:?JDK 17 path required}"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/35.0.0:$PATH"
jar="$ANDROID_HOME/platforms/android-35/android.jar"
dest="${OUTPUT:-$PWD/build}"
mkdir -p "$dest"
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
mkdir "$temp/classes"
aapt2 compile --dir res -o "$temp/resources.zip"
aapt2 link -o "$temp/base.apk" -I "$jar" --manifest AndroidManifest.xml -A assets -0 ogg "$temp/resources.zip"
javac -source 8 -target 8 -bootclasspath "$jar" -d "$temp/classes" MainActivity.java
d8 --lib "$jar" --min-api 26 --output "$temp" "$temp"/classes/com/mrallneo/yesimvadisi2/*.class
(cd "$temp"; zip -q base.apk classes.dex)
zipalign -p -f 4 "$temp/base.apk" "$temp/aligned.apk"
if [[ ! -f "$dest/valley.p12" ]]; then
 openssl rand -hex 24 > "$dest/password.txt"
 chmod 600 "$dest/password.txt"
 keytool -genkeypair -alias valley -keyalg RSA -keysize 3072 -validity 10000 -keystore "$dest/valley.p12" -storepass:file "$dest/password.txt" -dname "CN=Yesim Vadisi" -storetype PKCS12
fi
file="$dest/Yesim-Vadisi-2.1.apk"
apksigner sign --ks "$dest/valley.p12" --ks-pass "file:$dest/password.txt" --out "$file" "$temp/aligned.apk"
apksigner verify --verbose "$file"
zipalign -c 4 "$file"
aapt dump badging "$file" | head -10
