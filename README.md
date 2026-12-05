# Isla and the Great Jumble

The third Isla game, after *Isla and the Five Worlds* and *Isla and the Tangled Times*. It's a 3D spelling adventure focused on Two Bee and Three Bee words. It's a static site with no build step, so open `index.html` through any web server.

```bash
python3 -m http.server 7869
```

## Story
It's spring in Scottsdale, and Pip the paper bird brings an invitation to the first-ever **Festival of Words**. Every world will host one round of a Grand Spelling Tour, ending with the Grand Bee at Thrum Park.

Grandma Ottoline sends a chest of decorations. George finds a little box at the bottom marked "DO NOT OPEN. VERY EVIL," and opens it. Out swirl the **Jumblies**, giggly little sprites that mix up whole worlds: milk in the oven, signs knocked crooked, a pink bow on Kuromi's hood.

Behind them is a lonely little king in a crooked crown of toy blocks who only says "Blorf." In the finale, Isla kneels down and asks his name. Every friend gives him one letter, and he becomes **Ziggy**.

The worlds get jumbled, but the words never do: no scrambled or misspelled text appears anywhere.

## Chapters (28 challenges)
| # | Chapter | Challenges |
|---|---------|-----------|
| 1 | Home Sweet Scottsdale (the two-story house) | The Box Marked Evil · Mixed-Up Breakfast · The Topsy-Turvy Street |
| 2 | BASIS Scottsdale (now with a playground) | The Library Shuffle · Recess Rumble · The Six Doors |
| 3 | Hogwarts in Spring | Spells Gone Silly · Bludger Bonanza · The Talking Portraits |
| 4 | Ravenskill | The Bakery Muddle · The Moon Clock Runs Silly · The Toad Parade |
| 5 | The Gathering (Silver Forest) | The Gathering Stones · The Fresh-Kill Frenzy · The Night at Fourtrees |
| 6 | The Star Laboratory | Eridian Music · Zero-G Jumblies · The Big Telescope |
| 7 | The Seventh Sea | Pokémon Beach Games · Team Rocket's Jumble Machine · The Lighthouse Square |
| 8 | Mariland (Kuromi's home, new) | My Melody's Garden · Kuromi's Castle Chaos · The Nice Prank War |
| 9 | The Festival of Words (Thrum Park, new) | The Festival Gates · The Jumble Storm · A Name for the King · The Grand Bee |

There are 11 cutscenes, one between every pair of chapters, all skippable and replayable from **Chapters**: The Invitation, The Pink Bow, One Word at a Time, The Basement Doors, The Little Crown, A Trail of Toy Blocks, Blorf, A Tiny Moon, Across the Seventh Sea, Come Home All of You, and Everybody Was There. Cutscene captions use spelling-bee words, which light up automatically.

## What's new
- **NPCs who walk around and talk.** Tap anyone with a 💬. Every world has 3 to 5 of them, and ❗ means they have a side quest.
- **18 side quests**, such as Bilbo's cakes, Neville's toad, Jayfeather's herbs and Mrs. Johnson's lanterns. Every lost item asks for one spelled word before Isla can pick it up (71 words in all), and each quest ends with a quest hat or a 5-word "favor" spelling round. Mom introduces quests after the Mixed-Up Breakfast in Chapter 1. Open the log with the **!** button.
- **Challenge variety:** spelling puzzles, whack-the-glowing-Jumbly battles, clue hunts (portraits and Pokémon give hints), and last-in-first-out knots.
- The team grows chapter by chapter, and only current team members cheer.
- Brighter, more detailed worlds: flowers, butterflies, birds, clouds, and bloom lighting.
- Graphics pass (Dec 2026): smooth edges through the glow pass, glow only on things that shine, world-space surface detail on every big surface, cobblestones (Ravenskill, Hogwarts walks), a spring lawn in the Hogwarts courtyard, steel deck plating in the Star Lab, golden sand and surf foam at the Seventh Sea, painted clouds in daytime skies, pollen and fireflies, a twilight festival with strings of lights, and a camera that slides in when scenery would hide Isla.

## Testing
Open `?test` for the fake clock and helpers. `__isla.watch('finale')` replays a cutscene, and `__step(n)` advances n quarter-seconds. Set `window.__autoSpell = true` to auto-answer.
