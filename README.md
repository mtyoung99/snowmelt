# Snowmelt

**Play:** https://mtyoung99.github.io/snowmelt/ (to install, use "Add to Home Screen", or in Samsung Internet "Add page to > Apps screen")

**Android app:** https://github.com/mtyoung99/snowmelt/releases/latest (download Snowmelt.apk on the phone and open it)

A brick breaker for the phone. A warm spark bounces off a driftwood paddle and breaks a wall of ice, and every brick you break lets a patch of spring show through behind it.

## Modes
- **Journey**: 48 walls through six places (Meadow, Orchard, Pond, Birch wood, High pass, Shore). Three stars for losing no sparks.
- **Daily Thaw**: the same three walls for everyone each day, with a day streak.
- **Classic**: wall after wall on three sparks, a little faster each time.
- **Avalanche**: the ice keeps coming down. Hold it above the line.
- **Volley**: aim and let go a stream of sparks at numbered bricks, one turn at a time.
- **Calm**: slow, and you can't lose.

Drag anywhere to move the paddle and lift your finger to let the spark go. On a keyboard: arrows, Space and P. Easy, Normal and Hard, eight gifts, bursting embers, sliding rows, four short lessons, saved games, high scores, trophies, results with Copy CSV and Import, four looks (Winter light, Northern lights, Wool, High contrast with a mark on every colour), shared backgrounds, sound effects and music, works offline.

The name, art, walls, sounds and music are original to this game.

## How it's organised
```
index.html          page and styles
js/engine.js        the rules: sparks, bricks, gifts, points, every mode, saving (no DOM; fixed steps, seeded)
js/levels.js        the 48 walls, written as letters
js/draw.js          canvas drawing: bricks, spring scenes, frost, paddle, gifts, effects
js/app.js           screens: home, journey, setup, game loop and touch controls, pause, end, lessons, results, style
js/coach.js         rules text and lessons
js/settings.js      saved settings and small helpers
js/sound.js         sound effects and music (generated, no audio files)
js/backdrop.js      backgrounds shared by all the games: the same file in every app
sw.js               offline support (bump CACHE with every update)
android/            the Android app: shows the web app from inside the APK
test/               node test/engine.test.js (rules, and a robot plays every wall and mode); ui.js plays the app in a headless phone (needs Playwright, serve on :8840)
tools/              icons.js draws the icons
```
