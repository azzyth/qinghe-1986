---
description: Versioning and automatic GitHub release guardrails for The Scent of 1986.
---

# The Scent of 1986 - Project Rules

- **Beta Version Naming:** From v0.5 onward, always refer to *The Scent of 1986* as **Beta v0.5+** (e.g. `Beta v0.5.0`, `Beta v0.5.1`). Never label it `1.0`.
- **Automatic Version Bump & Push on Updates/Patches:** Whenever the user updates or patches the game, automatically:
  1. Bump the beta version number (`0.5.x` -> `0.5.(x+1)` for patches/tweaks; `0.5.x` -> `0.6.0` for major phases/features) in `index.html`, `package.json`, `package-lock.json`, `android/app/build.gradle` (`versionName` + incrementing `versionCode`), and `README.md`.
  2. Follow the `qinghe-release` skill (`npm run sync:android`, verification checks, commit, and `git push origin main` to `azzyth/qinghe-1986`).
- **Prose Style:** Keep `README.md` and release/repo descriptions free of AI writing patterns (follow `humanizer`).
