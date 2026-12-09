---
name: qinghe-release
description: >-
  Bump the beta version (v0.5+), sync Capacitor Android assets, verify desktop and mobile
  suites, and push updates to GitHub (azzyth/qinghe-1986) after any game update or patch.
---

# Qinghe 1986 Beta Release Runbook

Use this skill after any update or patch to *The Scent of 1986*.

## 1. Choose the Next Beta Version
- Baseline: `0.5.0` (`versionCode 5`).
- Small patch, bugfix, or tuning: increment patch (`0.5.1`, `0.5.2`, ...).
- New phase or major feature set: increment minor (`0.6.0`, `0.7.0`, ...).
- Increment Android `versionCode` by `1` on every release so APK upgrades install over older beta builds.

## 2. Update Version Metadata Consistently
Update all five places to the same version:
1. `index.html`: title-screen version badge (`Beta v0.5.x`).
2. `package.json`: `"version": "0.5.x"`.
3. `package-lock.json`: root `"version"` and `packages[""].version`.
4. `android/app/build.gradle`: `versionCode <int>` and `versionName "0.5.x"`.
5. `README.md`: current beta version note (keep prose plain and human).

## 3. Sync & Verify
1. Build the web bundle and sync Capacitor Android assets:
   ```powershell
   npm run sync:android
   ```
2. Verify SHA-256 parity between `index.html` and `android/app/src/main/assets/public/index.html`.
3. Run the Playwright verification suites (`BypassSandbox: true` when Chrome requires it) and confirm all checks pass after the final edit.

## 4. Commit, Push & Confirm CI
1. Commit and push to `origin main` (`azzyth/qinghe-1986`), which triggers `.github/workflows/build.yml` (Android APK, PC zip, `beta-latest` release, GitHub Pages).
2. Watch the GitHub Actions run (`gh run watch <id> --repo azzyth/qinghe-1986 --exit-status`) with `BypassSandbox: true` until it passes.
