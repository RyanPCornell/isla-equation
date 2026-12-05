# Isla and the Great Jumble — design notes (game 3)

Sequel to *Isla and the Five Worlds* and *Isla and the Tangled Times*, with an original story.
The engine is copied from Tangled Times (kit, cast, cinema, spell, game, audio). The first game's
world builders are in `js/legacy.js` (module `LEGACY`), wrapped and improved in `w_*.js`.
Port 7869. localStorage prefix `isla7-`. Word mix One 0 / Two 50 / Three 50.

## Story (light-hearted action, everything around Isla positive)
Spring after the Bee. Pip the paper bird brings an invitation: the first **Festival of Words**.
Every world will host one round of a Grand Spelling Tour, ending at Thrum Park (the Space Between,
home of Ottoline, the Zero and the Weaver), with a Grand Bee and the Golden Quill.
Ottoline sends a chest of festival decorations. In it George finds a little box marked
"DO NOT OPEN. VERY EVIL." ("FINALLY! Something EVIL!") Out swirl the **Jumblies**: giggly little sprites that
mix up whole worlds (milk in the oven, signs spun upside down, a pink bow on Kuromi's hood) and zip off through every door.
**Rule (Ryan, Dec 2): the worlds get jumbled, never the words.** No scrambled or misspelled text anywhere.
Through the chapters a small gray sprite in a crooked crown of letter-blocks, the **Jumble King**, is
glimpsed. He only says nonsense ("Blorf! Snizzle-wump!"). The Star Lab telescope shows him alone on
a tiny moon. Reveal: he is the very first Jumbly, and nobody ever gave him a name. He mixes up the worlds so somebody will notice him. Finale: at the Grand Bee he whips up
a Jumble Storm. Isla chooses to ask his name instead of chasing him. Every friend gives one letter and he
becomes **ZIGGY** (Z from the Zero, I from Isla, G from George, G from Grace, Y from "you"... from Kuromi:
"Y? Because I said so"). Then the Grand Bee, and everyone celebrates. Isla gets the Golden Quill,
for spelling and for kindness.

## Chapters (9 x 3 challenges + the Grand Bee = 28 challenges)
| # | id | Place (reused, improved) | Festival word | Challenges |
|---|----|------|------|-----------|
| 1 | home | Isla's house + cul-de-sac (TT house) | SPRING | The Box Marked Evil (battle: jar the Jumblies) · Mixed-Up Breakfast (labels) · The Topsy-Turvy Street (signs) |
| 2 | school | BASIS Scottsdale + playground (TT school) | RECESS | The Library Shuffle · Recess Rumble (whack) · The Six Doors |
| 3 | hogwarts | Hogwarts courtyard in spring (FW) | WANDS | Spells Gone Silly · Bludger Bonanza (whack) · The Talking Portraits (catch) |
| 4 | ravenskill | Ravenskill market day (FW) | BREAD | The Bakery Muddle · The Moon Clock Runs Silly (knot) · The Toad Parade |
| 5 | forest | Forest of the Clans, the Gathering (FW) | CLANS | The Gathering Stones · The Fresh-Kill Frenzy (whack) · The Night at Fourtrees (chase, first King sighting) |
| 6 | starlab | The Star Laboratory (FW) | ORBIT | Eridian Music · Zero-G Jumblies (battle) · The Big Telescope (knot; sees the lonely King) |
| 7 | sea | The Seventh Sea beach games (FW) | WAVES | Pokémon Beach Games (catch) · Team Rocket's Jumble Machine (battle) · The Lighthouse Square |
| 8 | mariland | Mariland (new: Kuromi's home, My Melody) | PRANK | My Melody's Garden · Kuromi's Castle Chaos (whack) · The Nice Prank War |
| 9 | park | Thrum Park, the Festival of Words (new Space Between) | QUILL | Festival Gates · The Jumble Storm (battle, choice) · A Name for the King · The Grand Bee |

## New systems
- **NPCs** wander, face Isla, and talk when tapped (💬 above them; ❗ for quest givers).
- **Side quests** (2 per chapter): find lost things in the world, return to the giver, and get a reward
  (a hat for the Wardrobe and/or a 5-word Favor Spell). Quest log button on the HUD.
- **Whack challenges**: Jumblies zip around; tap the one carrying a glowing word, then spell it.
- Knots, catches, story choices, stars, helper power, clues and review words carry over from Tangled Times.
- **Festival letters**: each chapter's letters fill in, in order, and spell its Festival word.

## Graphics
Bloom and grade (TT), plus instanced flowers, fluttering butterflies, birds, drifting clouds,
light shafts, wandering NPCs, and more props in every reused area.
