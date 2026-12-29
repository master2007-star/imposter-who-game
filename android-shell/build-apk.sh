#!/usr/bin/env bash
# Build the sideload APK from www/ + android-shell/ using aapt2/d8/apksigner.
# Requires: JDK 17+, Android build-tools + platform (ANDROID_HOME or ~/workspace/android-tools).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TOOLS="${ANDROID_TOOLS:-$HOME/workspace/android-tools}"
export JAVA_HOME="${JAVA_HOME:-$TOOLS/jdk-21.0.13.1+2}"
export PATH="$JAVA_HOME/bin:$PATH"
BT="$TOOLS/sdk/build-tools/35.0.0"
ANDROID_JAR="$TOOLS/sdk/platforms/android-35/android.jar"
WORK="$(mktemp -d /tmp/imposter-apk.XXXXXX)"
KEYSTORE="${KEYSTORE:-/tmp/apkbuild/debug.keystore}"
echo "work=$WORK"

mkdir -p "$WORK/classes" "$WORK/assets"
cp -r "$ROOT/www/"* "$WORK/assets/"
cp -r "$ROOT/android-shell/res" "$WORK/res"
cp "$ROOT/android-shell/AndroidManifest.xml" "$WORK/"

"$BT/aapt2" compile --dir "$WORK/res" -o "$WORK/compiled.zip"
"$BT/aapt2" link -o "$WORK/unsigned.apk" -I "$ANDROID_JAR" \
  --manifest "$WORK/AndroidManifest.xml" --min-sdk-version 24 --target-sdk-version 35 --version-code 7 --version-name 1.0.6 -A "$WORK/assets" "$WORK/compiled.zip"

"$JAVA_HOME/bin/javac" -cp "$ANDROID_JAR" -d "$WORK/classes" \
  "$ROOT/android-shell/src/com/imposterwho/game/MainActivity.java"
"$BT/d8" --lib "$ANDROID_JAR" --output "$WORK" \
  "$WORK/classes/com/imposterwho/game/MainActivity.class"
(cd "$WORK" && zip -q unsigned.apk classes.dex)

"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
if [ ! -f "$KEYSTORE" ]; then
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KEYSTORE" -storepass android \
    -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
fi
"$BT/apksigner" sign --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android \
  --out "$ROOT/imposter-who.apk" "$WORK/aligned.apk"
"$BT/apksigner" verify "$ROOT/imposter-who.apk"
ls -lh "$ROOT/imposter-who.apk"
file "$ROOT/imposter-who.apk"
