# Offline handover, 29 December 2026

No UI, deployments, remote calculation service or production keys were added. The [storage design](../architecture/offline-data-protection.md) explains exactly what an explicit save protects. See the [verification matrix](calculation-and-security-checklist.md) for Q01–Q09 and [dated lunar residuals](../research/native-vakya.md) for the remaining edition checks.

## Web and package verification

- `pnpm check` passed formatting, lint, spelling, content, type checks, 274 unit tests and a 234-page production build. The core suite passed 197 tests in each of Asia/Kolkata and America/Los_Angeles. The workspace dependency audit reported zero known advisories across 1,202 dependencies.
- `pnpm test:e2e --workers=3` passed 62 desktop and phone-emulation tests in Chrome. For cold startup each project closed a persistent Chromium profile after service worker installation, then launched another browser process offline. It checked a Tamil date sheet, English New York week, numerology, root routing, cache isolation and eviction. Other tests block service workers to isolate network and privacy assertions.
- The browser storage test bundles the actual adapter in the test harness. It reads after reopening a tab, inspects the non-extractable key, substitutes a row, alters ciphertext and deletes the damaged record. The shared suite also rejects gaps, ambiguous times without folds, malformed data and unknown versions. No public test hook is needed.
- Serve `public/sw.js` from the corresponding production build. Do not ship a development worker. Validate a real upgrade, quota exhaustion, recovery after eviction and cold Safari on supported devices before rollout.

## Native verification

The release build passed on a disposable Android 17 Pixel 10 Pro emulator using its native x86_64 ABI. The installed and host APK both hashed to `40c710b49ecae2db5d0fd60182322e5c76862c21ceb3c8ded8ed13adea3eb6bc` (SHA-256). Package inspection showed no internet permission. Android reported COLD for both launches. Process 3566 logged `Naazhi probe saved`. After a force-stop, process 4473 logged `Naazhi probe restored and removed`. Both computed the current day and the Tamil new-year fixture. The read-only emulator was stopped after testing.

The ARM64 build also compiled. Translation on this x86 emulator failed in the native library loader before JavaScript startup. Retest ARM64 on real hardware. The generated build uses local debug signing and emits Gradle deprecation warnings. The verification package is for local tests only. The two ordinary Hermes exports were checked for absence of probe markers.

Run `pnpm --filter @naazhi/mobile bundle` to produce Android and iOS Hermes bytecode. The native root computes the current Chennai day locally and deliberately draws nothing. The caller can pass another place to the startup function. Android internet permission is blocked in this offline configuration. Use an embedded release bundle for verification. Remote JavaScript development requires a separate development configuration.

Use an isolated test install. Set `EXPO_PUBLIC_VERIFY_OFFLINE=1` only for the synthetic test build. From apps/mobile run the following in PowerShell with the Android SDK configured.

```powershell
$env:NODE_ENV='production'
$env:EXPO_PUBLIC_VERIFY_OFFLINE='1'
pnpm exec expo prebuild --platform android --no-install
Set-Location android
./gradlew.bat -I ../short-paths.gradle :app:createBundleReleaseJsAndAssets --rerun :app:assembleRelease -PreactNativeArchitectures=x86_64 --max-workers=3
```

Match the ABI to the test device. The optional Windows init script shortens CMake staging paths under scratch. Regenerate the embedded asset when changing verification mode. Verify the installed package lacks internet permission. On the first launch the probe checks the local April 14 boundary and saves a synthetic New York fold. Terminate the process and launch again to check retrieval and deletion. Look only for the probe markers. Never distribute a probe build or the local debug signing key. Clear the flag before a normal build.

An Apple build host and an iOS device are still required for Keychain and cold launch validation. Exercise migration, reinstall, locked storage and deletion on both platforms. Review the provisional identifier, app signing and privacy declarations before distribution. The app contains no saved-record browser or recovery workflow.
