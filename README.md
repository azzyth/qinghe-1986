# The Scent of 1986

![Version](https://img.shields.io/badge/Version-Beta%20v1.1.1-brightgreen)
[![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Capacitor](https://img.shields.io/badge/Capacitor-Android-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
[![Play Live](https://img.shields.io/badge/Play-Browser%20%2F%20Android-orange)](https://azzyth.github.io/qinghe-1986/)

Current version: Beta v1.1.1

this is for my girlfriend, I love her so much!!. In the summer of 1986, Qinghe Village gets its first colour television, and jasmine blooms along the school wall. You play as Max, a quiet boy who sits behind Rine in Class 2. Ten days before she leaves for the city, he tries to make her a perfume that smells like home, and to say what he has kept to himself all year.

You spend those ten days walking around the village and the nearby town, talking to neighbours, running errands, picking flowers and leaves, and bottling scents at your desk before the Harvest Festival. There is also a second summer in 1987 that picks up from the ending you reached.

## Play in your browser

Open the live page on desktop or mobile (no download or install needed):

<https://azzyth.github.io/qinghe-1986/>

On a phone, you can use your browser's "Add to Home screen" option to keep it on your home screen like a standalone app.

## Play on PC

1. Download `Qinghe-1986-pc.zip` from the [latest beta release](https://github.com/azzyth/qinghe-1986/releases/tag/beta-latest), or clone this repository.
2. Extract the folder and either double-click `play.bat` on Windows (`./play.sh` on Mac or Linux), or open `index.html` directly in your browser (v0.9.3+ works directly via `file://` as well as on localhost).

The game ships a local classic Three.js bundle (`./vendor/three.global.js`) and procedural pixel-art scripts (`./art/*.js`), so it runs completely offline once downloaded — either via `play.bat` / `./play.sh` or by opening `index.html` directly from `file://`.

## Install on Android

1. Download `Qinghe-1986-android-beta.apk` from the [latest beta release](https://github.com/azzyth/qinghe-1986/releases/tag/beta-latest) onto your phone.
2. Open the file and allow installing from unknown sources if Android asks.

If you want to compile the APK yourself with Node.js 20+, JDK 21, and the Android SDK installed:

```powershell
npm install
npm run sync:android
cd android
.\gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. You can also play over local Wi-Fi from a PC without building an APK by running `python -m http.server 8080 --bind 0.0.0.0` in the folder and opening `http://<your-PC-IP>:8080` on your phone.

## Controls

| Action | Keyboard | Touch (mobile) |
|---|---|---|
| Walk and steer | WASD or arrow keys | Virtual D-pad |
| Talk, pick, sit, or act | E, Enter, or Space | ACT button (or tap choices) |
| Pick dialog or perfume items | 1 to 9, W/S, or mouse | Tap choice or item |
| Fast-forward dialog text | Hold E or Space | Press and hold dialog box |
| Open Scent Diary and goals | J | DIARY button at top right |
| Show/hide picture guide | G | ? GUIDE in Diary / GOT IT |
| Minimize or restore HUD | H | HUD button at top right |
| Mute or unmute sound | M | Music button at top right |
| Sound settings and volume sliders | Gear button | Gear button at top right |
| Switch desktop and mobile UI | Mode button | Mode button at top right |

## Saves and beta backups

Your progress autosaves to local storage after every conversation, pickup, and doorway. Before uninstalling or replacing an older Android beta APK, tap EXPORT SAVE on the title screen to save `qinghe-1986-save.json` (and copy it to your clipboard), then use IMPORT SAVE on the new build.

## Update Log

See [`CHANGELOG.md`](CHANGELOG.md) for the full version history.

- **Beta v1.1.1**: Beta tester patch — fixed the missing white MC dot on the minimap outside Qinghe Village, added a pulsing gold mission pinpoint system with cross-map door/trailhead/bus routing and secondary clue dots across every day, fixed the sad-portrait bug on MAGGIE'S TAYLOR gifts and added an embroidered **Summer Dress** gift (with 3 joyful reaction variants each for Dress & Silk Ribbon), expanded Rine's conversations into 66 interactive mini-chats (6 per location with MC choices and non-repeating rotation), and clarified Day 4 Dad & Kang's bicycle-repair yard mission.
- **Beta v1.1.0**: Stage C story & worldbuilding expansion — Rine and Ling walk-along companion follower AI across all maps, 46 two-person object banter dialogues across Qinghe Village, shops, and nature trails, 4 multi-day villager micro-arcs (Stray Calico Cat, Uncle Zhao's Static Radio, Xiao Yu's Creek Treasures, Grandma Su's Drying Herbs) tracked in the Scent Diary, and 4 new cozy mini-moments (Tea & Herb Sorting, Lotus Creek Stone Skipping, Shortwave Radio Tuning, Dusk Shrine Fireflies & Cicadas).
- **Beta v1.0.1**: Compact Android/mobile HUD across both portrait and landscape (smaller tear-off calendar, status slip, minimap, D-pad, ACT button, compact bottom-center inventory pill, wider portrait camera framing, and a 2-column scrollable perfume mixing panel that stays cleanly on-screen).
- **Beta v1.0.0**: Full Qinghe Village graphics overhaul (Stage 1 + Stage 2): procedural 1986 Jiangnan architecture & Hanzi signs, time-of-day warm lighting, integer-pixel zoom camera, 1986 diary & tear-off calendar UI, schoolyard (flagpole, blackboard `黑板报`, bicycle rack, flower beds), South & East neighborhood yards, smoother two-row lavender fields, orange orchard ladders & fencing, and hillside shrine trail with Chinese stone lanterns. Preserves all stories, quests, river walkability, and `0.9.4` saves across PC & Android.
- **Beta v0.9.4**: Added illustrated picture + text guides for new maps, new activities, and new days; hourly botanical & jasmine respawning with higher spawn rates across Qinghe; and a compact horizontal mobile inventory HUD.
- **Beta v0.9.3**: Fixed direct `file://` opening of `index.html` (classic `vendor/three.global.js` bundle instead of CORS-blocked ES modules) and added an animated loading progress bar while Qinghe Village and Qinghe Town load.
- **Beta v0.9.2**: Updated `play.bat` / `play.sh` to clear stale local servers, disable browser caching (`no-store`), and match the live game version.
- **Beta v0.9.1**: Upgrade-safe save position fallback across map expansions.
- **Beta v0.9.0**: Expanded `78×54` Qinghe Town, 10 enterable 1986 nostalgia shops (including `MAGGIE'S TAYLOR` and `Qinghe Flower Shop`), gusting wind & tumbling leaves atmosphere, ~22 town NPCs, and 4 repeatable village jobs.
- **Beta v0.8.2**: Persistent Android APK signing for in-place upgrades without losing saves.
- **Beta v0.8.1**: Unified settings, manual/portable save export & import, and 20-day attention scaling.
- **Beta v0.8.0**: Stage B 20-day story expansion, memory hints, and 9 scents.
- **Beta v0.7.1**: Added Walk and Run modes for Max.
- **Beta v0.7.0**: Stage A map expansion, 4 nature zones, and revised pixel sprites.
- **Beta v0.6.0**: Phase 5 UX (HUD toggle, Scent Diary, desk/bed rest).
- **Beta v0.5.0**: Initial Beta v0.5.0 baseline for Web, PC, and Android.
