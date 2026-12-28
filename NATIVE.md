# SetFlow native preview (v2.2 preview 2)

This is a source preview, not a published app or a signed installer. The existing web app stays independent and continues to support its optional cloud profile. The packaged native app is deliberately guest-only, with no server configuration, analytics or ads added.

## What has been implemented

- Capacitor 9 Android and iOS projects, pinned npm dependencies and lockfile.
- Offline web assets bundled inside each app. No hosted web URL is loaded.
- A single SQLite snapshot for routines, logs, preferences, favorites and active workouts. A small WebView journal holds the most recent pending snapshot until SQLite commits. On restart, reconcile by revision; never replace the newer copy with a stale one. An initialization error stops the app from opening a blank profile. A failed write retains the journal and displays a warning; a later save/relaunch retries. The journal is a full snapshot and remains subject to WebView storage quotas. SQLite uses the app sandbox, not app-level encryption.
- Settings → Export backup invokes the native share sheet (save to Files or another safe destination); Settings → Import backup uses the existing validated JSON file input and confirmation. An import replaces the entire current local history, so export first.
- Reused original SetFlow icon, native splash, provisional bundle identifier `com.setflow.workout`, build number 22002. Confirm bundle ID and app name before registering them. Android automatic backup and iOS SQLite backup are disabled for this preview; use explicit exports.
- Filesystem required-reason privacy manifest included for iOS; App Store privacy and export-compliance questions still need owner review. SQLite dependency includes SQLCipher, even though database encryption is disabled in this app.

## First build — no personal Mac needed

1. Extract the archive in a clean copy of the repository. Review changes and create a branch named `native-preview`. Do not overwrite a production `config.js` with the sample configuration. No change to Supabase is needed.
2. After owner approval, push the branch (not `main`). The included `.github/workflows/native-preview.yml` starts the verification and native-preview builds on a push to that branch. It only builds; it does not change GitHub Pages, create releases or submit to stores. Manual dispatch also works once that workflow is present on the default branch.
3. In GitHub → Actions → **Build SetFlow native previews**, open the run. With successful builds, download **SetFlow-android-debug** (debug APK) and **SetFlow-ios-simulator-unsigned** (simulator-only .app in an archive). The latter cannot be installed on an iPhone.
4. Install the debug APK on a test Android device where permitted; avoid using real workouts until storage and backup tests pass. Debug signing generated on a new runner is not stable across builds. Do not uninstall a previous build with important data just to install a new test build. Use backups and configure persistent release signing before sharing broadly.
5. For actual iPhone distribution, enroll the owner in the Apple Developer Program, confirm the app identifier, create the App Store Connect record and configure signing and TestFlight. The cloud `xcode-27` runner can perform the Xcode build; no personal Mac is required for that workflow. A signed physical-device build, Apple signing credentials, and App Store Connect upload have not been created. Never commit signing keys, certificates, provisioning profiles or App Store Connect API keys.

## Local development (Node 24+, Java 21, Android SDK 37; iOS Xcode 27 on macOS)

```sh
node test.mjs
cd native
npm ci
npm test
npm run prepare:assets
npx cap sync
cd android
./gradlew assembleDebug
```

On a Mac, after `npx cap sync ios`, open `native/ios/App/App.xcodeproj`. The CI workflow builds unsigned for an iOS Simulator using Xcode 27 and Swift Package Manager. The generated public asset directories, native plugin output directories and node_modules are excluded from the archive; `npm ci`, `npm run prepare:assets`, and `npx cap sync` rebuild them. The Xcode package dependency symlink is created during sync.

## Test gates before distributing

- First launch in airplane mode, build routine, log reps/weights and a timed set, finish workout, relaunch, restart device, check all records. Confirm exercise content loads without network.
- Force-close after several rapid saves, reopen, check last completed set. Exercise SQLite error handling, quota failures and backup recovery if possible. Native SQLite, share sheet and file picker must be verified on real Android and iOS (current tests use a simulated plugin adapter and actual temporary Node SQLite database).
- Export to Files/Drive; use a fresh test install, import the JSON, verify all saved routines, history, favorites, active session and preferences. Do not overwrite an existing device without backup.
- Verify safe areas, keyboard, orientation, app icon, dark mode, share cancel and external reference links. Use real hardware, not just browser phone widths.
- Review all exercise movement/primary muscle/difficulty classifications and visual form, complete the other 97 movement diagrams, and review native privacy disclosures before release.
- Decide a persistent Android release signing key strategy and Apple signing approach. No release signing or distribution actions are automated in this preview.

## Privacy draft — review before publishing

The native preview stores workout logs, routines and settings inside the app's local sandbox. No account is required and the app contains no added advertising, tracking or analytics SDK. Data is not synchronized with a server in this preview. The user can choose to share a JSON backup via the system share sheet; that destination may retain the file under its own terms. Optional exercise reference links can open third-party sites; those sites are outside SetFlow's control. Deleting the app or clearing app storage can remove workouts. App-level encryption is not enabled, and OS/device behavior and explicit backups still matter. This is a preliminary description of the implementation, not a finalized published privacy policy or store declaration. Verify native SDK data behavior and owner contact information before submission.

## Technical references

- https://capacitorjs.com/docs/getting-started/environment-setup
- https://capacitorjs.com/docs/updating/9-0
- https://github.com/capacitor-community/sqlite/releases
- https://capacitorjs.com/docs/apis/filesystem
- https://blog.github.com/changelog/2026-10-15-xcode-27-runner-image-generally-available/
