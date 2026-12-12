#!/usr/bin/env bash
# Dominion v5.0 — turn the Capacitor-generated ios/ project into the release project.
# Idempotent. Runs on GitHub's macOS runners and on the creator's Mac:
#   npm install && npm run ios:prepare
# Source of truth for everything native is native/ios/ (committed); ios/ is generated.
set -euo pipefail
cd "$(dirname "$0")/../.."
APP=ios/App/App
test -d "$APP" || { echo "ios/ project missing: run 'npx cap add ios' first"; exit 1; }

# 1. Our Swift plugins, privacy manifest, StoreKit test file, icon and launch art.
cp native/ios/App/App/*.swift "$APP/"
cp native/ios/App/App/PrivacyInfo.xcprivacy "$APP/"
cp native/ios/App/App/Dominion.storekit "$APP/"
rm -rf "$APP/Assets.xcassets/Splash.imageset"
cp -R native/ios/App/App/Assets.xcassets/Splash.imageset "$APP/Assets.xcassets/"
cp art/AppIcon-1024.png "$APP/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"

# 2. Use our view controller so the plugins register.
sed -i '' 's/customClass="CAPBridgeViewController" customModule="Capacitor"/customClass="MainViewController" customModule="App" customModuleProvider="target"/' "$APP/Base.lproj/Main.storyboard"
grep -q 'customClass="MainViewController"' "$APP/Base.lproj/Main.storyboard"

# 3. Info.plist: name, portrait only, export compliance, ads ids (Google TEST ids until the creator's own are entered).
PL="$APP/Info.plist"
pb(){ /usr/libexec/PlistBuddy -c "$1" "$PL" 2>/dev/null || true; }
pb "Delete :CFBundleDisplayName"; pb "Add :CFBundleDisplayName string Dominion"
pb "Delete :ITSAppUsesNonExemptEncryption"; pb "Add :ITSAppUsesNonExemptEncryption bool false"
pb "Delete :UIRequiresFullScreen"; pb "Add :UIRequiresFullScreen bool true"
pb "Delete :UISupportedInterfaceOrientations"; pb "Add :UISupportedInterfaceOrientations array"; pb "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationPortrait"
pb "Delete :UISupportedInterfaceOrientations~ipad"
pb "Delete :GADApplicationIdentifier"; pb "Add :GADApplicationIdentifier string ${DOMINION_ADMOB_APP_ID:-ca-app-pub-3940256099942544~1458002511}"
pb "Delete :DominionRewardedAdUnitID"; pb "Add :DominionRewardedAdUnitID string ${DOMINION_ADMOB_REWARDED_UNIT:-}"
pb "Delete :SKAdNetworkItems"; pb "Add :SKAdNetworkItems array"
# Google's own SKAdNetwork id. Before release, add the full list Google publishes for AdMob
# (developers.google.com/admob/ios/privacy/skadnetwork) — see OWNER_ACTIONS.md.
i=0; for id in cstr6suwn9; do
  pb "Add :SKAdNetworkItems:$i dict"; pb "Add :SKAdNetworkItems:$i:SKAdNetworkIdentifier string ${id}.skadnetwork"; i=$((i+1)); done
plutil -lint "$PL"

# 4. Google Mobile Ads SDK (11.x API used by DominionAdsPlugin.swift) and deployment target.
POD=ios/App/Podfile
if [ -f "$POD" ]; then
  grep -q "Google-Mobile-Ads-SDK" "$POD" || sed -i '' "s/^  capacitor_pods$/  capacitor_pods\\
  pod 'Google-Mobile-Ads-SDK', '~> 11.13'/" "$POD"
  grep -q "Google-Mobile-Ads-SDK" "$POD"
  sed -i '' "s/^platform :ios, .*/platform :ios, '15.0'/" "$POD"
fi

# 5. Add files to the Xcode target and set release build settings.
ruby tools/ios/patch_project.rb

# 6. Install pods.
if [ -f "$POD" ]; then (cd ios/App && pod install --repo-update); fi
echo "ios project prepared"
