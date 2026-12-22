# Changelog — The Scent of 1986

All notable updates and beta releases for **The Scent of 1986** (`qinghe-1986`).

## [Beta v1.1.1] - 2026-12-22
- **Minimap MC Dot Fix & Smart Mission Pinpoints**: Fixed `max.map` never updating in `go()`, which caused Max's white minimap dot to disappear outside Qinghe Village. Added a pulsing gold/red diamond mission pinpoint (`missionTarget()` / `resolvePin()`) on every outdoor minimap with short labels, HUD slip hint, automatic door/trailhead/bus routing when the objective is indoors or on another map, and a softer cyan secondary dot for active scent clues.
- **Dad & Kang Day 4 Mission Clarity**: Added explicit Day 4 morning card and HUD `goal()` text pointing to Dad & Kang outside Max's house, kept them waiting in the yard until the bicycle chain repair finishes, and pinned `Dad & Kang` directly on the minimap.
- **MAGGIE'S TAYLOR Happy Gift Fix & Summer Dress**: Fixed the `stare at the back` portrait regex bug in `inferExpr()` that made Rine look sad when receiving the Silk Hair Ribbon, added explicit happy/shy/surprised portrait moods, added an embroidered **Summer Dress** (`10 mao`) gift at `MAGGIE'S TAYLOR`, and added 3 joyful reaction variants each for the Dress & Ribbon (plus 2 for the Bouquet) with follow-up callbacks.
- **66 Interactive Rine Mini-Chats**: Replaced Rine's 3-line static `RINE_LINES` pool with 66 non-repeating interactive mini-chats (6 per location across all 11 locations) featuring rotating MC reply choices, happy/shy expressions, `+1` voice, and a daily `+2` attention bonus per spot.

## [Beta v1.1.0] - 2026-12-17
- **Companion Walk-Along & 46+ Two-Person Object Dialogues**: Invite Rine (or Ling) to walk beside you across Qinghe Village, 1986 Town shops, interiors, and all 4 nature trails. Inspecting props (school bulletin board, flagpole, bike rack, Postman Chen's mailbox, drying laundry, radio mast, shrine bell, shops, and more) switches narration into responsive two-person banter tracked in your Scent Diary.
- **4 Multi-Day Villager Micro-Arcs**: Evolving Act I → Act III neighborhood stories for the Stray Calico Cat (earning trust to napping on Rine's stoop), Uncle Zhao's Static Radio, Xiao Yu's Creek Treasures (lucky 7-skip stone), and Grandma Su's Drying Herbs (dried osmanthus sachet), complete with a dedicated `NEIGHBORHOOD STORIES & WALK-ALONGS` Scent Diary section.
- **4 New Cozy Mini-Moments**: Added **Tea & Herb Sorting** (Grandma Su Day 4+ & drying shed), **Stone Skipping** (Lotus Creek dock & Xiao Yu), **Shortwave Radio Tuning** (Uncle Zhao Day 10+ & courtyard radio mast), and **Dusk Fireflies & Cicadas** (Hillside Shrine Day 13 & twilight overlook), each with pixel-art activity guide cards and full desktop + touch controls.
- **PC & Android Release Sync**: Upgraded to Beta `1.1.0` (Android `versionCode 19`, `versionName "1.1.0"`) while keeping `1.0.x` saves and walkable village river tiles compatible.

## [Beta v1.0.1] - 2026-12-16
- **Compact Android / Phone HUD & Perfume Craft Modal**: Shrunk mobile HUD elements (tear-off calendar, time/goal slip, minimap, D-pad, and ACT button), enabled the compact inventory summary in portrait mode too (centered between controls with no clipped text), widened portrait camera framing so rooms and streets aren't over-zoomed, and converted `#craft` (`MIX A PERFUME`) into a bounded 2-column scrollable panel so all 11 scents and buttons fit cleanly on phone screens.

## [Beta v1.0.0] - 2026-12-15
- **Graphics Update Stage 1 + Stage 2 (Full Qinghe Village)**: Merged procedural Jiangnan pixel-art ground/trees/houses/characters/portraits (`art/core.js`, `art/people.js`, `art/world.js`), warm lamp/window/TV glow lighting, integer-pixel camera zoom, live village title screen, and 1986 notebook diary + tear-off calendar UI.
- **Village-Wide 1986 Set Dressing**: Added schoolyard blackboard (`黑板报`), flagpole, bicycle rack, flower beds, and chalk hopscotch; South & East neighborhood yard props (China Post mailbox, bamboo antenna mast, washbasin, well bucket, bamboo piles, drying trays, lanterns); orchard harvest ladders & wooden fencing; and hillside shrine stele (`清音`) + traditional Chinese stone garden lanterns.
- **Smoothed Lavender Fields**: Refined lavender row density and organic blossom clusters so the field reads cleanly at all zoom levels.
- **PC & Android Release Sync**: Upgraded to Beta `1.0.0` (Android `versionCode 17`, `versionName "1.0.0"`), bundling `art/` into `www/`, `android/app/src/main/assets/public/`, PC zip, and GitHub Pages while preserving existing `0.9.4` saves and walkable village river tiles.

## [Beta v0.9.4] - 2026-12-13
- **Illustrated Picture + Text Guides (`#guide`)**: Added pixel-art picture + text guide cards when entering a new map, trying a new activity (mixing perfume, fishing, sniff test, tofu balance, bicycle chain, photo studio, lanterns, fireflies, sitting), or starting a new day, plus a `GUIDES: ON/OFF` toggle in Settings and `? GUIDE` button in the Diary (`G` shortcut on desktop).
- **Hourly Perfume Notes & Boosted Spawn Rates**: Jasmine and all other botanicals now bloom fresh every new game hour (in addition to new days) and have significantly more spawn points across Qinghe Village, Qinghe Town park/alley, and the 4 nature trails.
- **Compact Horizontal Mobile Inventory HUD**: Condensed `#inv` into a compact single/two-line bottom bar in mobile landscape viewports so a full bag fits neatly without overlapping the D-pad or ACT button.

## [Beta v0.9.3] - 2026-12-12
- **Direct `file://` loading fix**: Switched `index.html` to a classic local `vendor/three.global.js` bundle so double-clicking `index.html` works directly in Chrome/Edge without `file://` ES-module CORS blocks.
- **Title loading progress bar**: Added a pixel-art progress bar (`#loadWrap` / `#loadFill`) and chunked async world initialization so players see live loading stages up to 100%.

## [Beta v0.9.2] - 2026-12-12
- **Local PC launcher sync (`play.bat` / `play.sh`)**: Stops any stale server still bound to port `8086`, adds `Cache-Control: no-store`, and opens `?v=0.9.2` so browsers always load the latest local `index.html`.

## [Beta v0.9.1] - 2026-12-12
- **Upgrade-safe save restoration**: Legacy saves with coordinates inside newly expanded building footprints safely fall back to the map's open entry tile while keeping all inventory, story flags, and progress intact.

## [Beta v0.9.0] - 2026-12-12
- **Qinghe Town expansion (`78×54`)**: Added 3 connected districts and 10 enterable 1986 Chinese nostalgia shops (including `MAGGIE'S TAYLOR`, `Qinghe Flower Shop`, `Red Star Barber Shop`, `Silver Sound Cassettes`, `Qinghe Post Office`, `Spring Breeze Teahouse`, `New China Bookstore`, `People's Department Store`, `Cinema`, and `Photo Studio`) plus 4 street stalls and ~22 NPCs.
- **Atmospheric overhaul & village work**: Added gusting wind ribbons, tumbling leaves, ginkgo trees, tree/lantern sway, glowing streetlamps, and 4 repeatable village jobs to earn `mao`.

## [Beta v0.8.2] - 2026-12-09
- **Android in-place upgrades**: Added persistent Android APK signing in `android/app/build.gradle` and `.github/workflows/build.yml` so new beta builds can be installed over existing ones without losing local app data.

## [Beta v0.8.1] - 2026-12-09
- **Unified settings**: Consolidated audio and UI preferences into a single settings flow.
- **Portable manual saves**: Added export/import save support (`qinghe-1986-save.json` and clipboard backup) for moving progress between builds and devices.
- **20-day attention scaling**: Tuned pacing and attention scaling across the 20-day story arc.

## [Beta v0.8.0] - 2026-12-09
- **Stage B story expansion**: Expanded the narrative to a 20-day story arc (`STORY.md`, `index.html`).
- **Memory hints & scents**: Added memory hints and expanded the scent crafting system to 9 scents.

## [Beta v0.7.1] - 2026-12-09
- **Movement modes**: Added Walk and Run modes for Max.

## [Beta v0.7.0] - 2026-12-09
- **Map expansion (Stage A)**: Expanded the village and surrounding map with 4 nature zones.
- **Visual refresh**: Added revised pixel sprites across characters and scenes.

## [Beta v0.6.0] - 2026-12-09
- **Phase 5 UX**: Added HUD minimize/restore toggle (`H` / HUD button), Scent Diary (`J` / DIARY button), and desk/bed rest interactions.

## [Beta v0.5.0] - 2026-12-09
- **Baseline & cross-platform release**: Established Beta v0.5.0 baseline with GitHub Pages web build, offline PC launcher (`play.bat` / `play.sh`), and Capacitor 9 Android APK build automation.
