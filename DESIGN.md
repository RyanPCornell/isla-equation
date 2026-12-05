# Isla and the Equation: design notes (game 4)

Based on Ryan's story PDF *Isla and the Equation That Saved the World*, expanded into 12 chapters with 41 challenges.
The engine is copied from *Isla and the Great Jumble* (kit, cast, cinema, spell, game, audio). Port 7870. localStorage prefix `isla8-`.

## Files
- `js/story.js`: chapters (`WORLDS`), speaker names, cheers, helpers (`NPCS`), side quests (`QUESTS`), cutscene captions (`CINE`) and the `SCENES` list.
- `js/w_home.js`, `w_jpl.js`, `w_lab.js`, `w_wetlands.js`, `w_moon.js`, `w_cosmo.js`, `w_control.js`: the playable worlds. `w_space.js` is only used in cutscenes.
- `js/cast3.js`: the new cast (Grace, Rocky in his tank, Stratt, Voss, Mom and Dad) and the souvenir hat for each chapter.
- `js/math.js`: the math challenges (ledger, base six, perimeter, find the mistake).
- `js/scenes.js`: the 11 cutscenes plus the FX kit (`FX.puff/emit/flash/shake/fov`), the desert road world, and props (helicopter, folder, envelope, Polaroid snapshot).
- The other `w_*.js` files and `legacy.js` are leftovers from earlier games and are not loaded.

## Rules
- Every significant story moment has a word challenge, and the challenges together cover the full 450-word bee list.
- No em dashes in player-facing text.
- Bump `?v=` in `index.html` on every change.
- Clicking a cutscene's Skip button runs the same end callbacks as finishing it, so world state is always restored.
