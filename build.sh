#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"
app="$PWD/build/Playing Now.app"
mkdir -p "$app/Contents/MacOS"
cp Info.plist "$app/Contents/Info.plist"

xcrun swiftc -swift-version 5 -O -target "$(uname -m)-apple-macosx13.0" \
    Sources/*.swift -o "$app/Contents/MacOS/PlayingNow"

codesign --force --sign - --options runtime --entitlements PlayingNow.entitlements "$app"
printf '%s\n' "$app"
