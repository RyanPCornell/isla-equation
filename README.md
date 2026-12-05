# Isla and the Equation That Saved the World

The fourth Isla game, after *Isla and the Five Worlds*, *Isla and the Tangled Times* and *Isla and the Great Jumble*. It's a 3D spelling adventure built on the same engine, based on Ryan's story *Isla and the Equation That Saved the World* and expanded a great deal. It's a static site with no build step, so open `index.html` through any web server.

```bash
python3 -m http.server 7870
```

## Story
The sun is dimming. A tiny microbe called Astrophage is eating its light. A JPL envelope arrives in Scottsdale, and Isla is driven to Pasadena for a "math camp" that turns out to be a secret mission run by Eva Stratt. In the basement she meets Dr. Grace and Rocky, an alien engineer who talks in musical chords.

Together they find the Taumoeba, a microbe that eats Astrophage, in the Oregon wetlands. They also find a tiny mistake in the equation on the whiteboard, stand up to Admiral Voss, and aim test probes at the Moon. Finally they launch the ship *Aeolus* from the Kazakh steppe to seed the sun. Week by week the sun grows bright again, and everyone throws a party.

## Chapters (41 challenges)
| # | Chapter | Challenges |
|---|---------|-----------|
| 1 | The Invitation | Packing with Meticulous Care · The Bake-Sale Ledger · Cookies for the Road · Forty Percent Chance of Rain |
| 2 | Building 264 | The Guard's Bifocals · Down the Echoing Stairwell · Twenty Empty Chairs |
| 3 | The Secret Selection | The Dimming Sun · One Person Choosing to Help · The Perimeter |
| 4 | Meeting Grace and Rocky | Hello, Small Human · Xenonite · Rocky's Workshop |
| 5 | The Problem on the Whiteboard | Grace versus Rocky · The Incident · Base Six · Find the Mistake |
| 6 | Lunch Break on Planet Earth | The Lunch Tray · Grace's Dictionary · Two Lullabies |
| 7 | The Taumoeba Wetlands | The Wetland Walk · The Sandbag Wall · The Glowing Harvest |
| 8 | The Admiral | The Interruption · Every Precedent Starts Somewhere · The Compromise |
| 9 | The Lunar Research Base | The Monorail · Paint the Crater Indigo · Fuel the Probes · Countdown Check · The Bullseye |
| 10 | The Cosmodrome | The Sputnik Museum · Loading Aeolus · Countdown |
| 11 | Aeolus | The Long Ellipse · The Solar Flare · Molten Heat · The Astrophage Swarm · The Sun Comes Back |
| 12 | The Sun Comes Back | The Piñata · The Initiation |

The challenges cover the whole 450-word spelling bee list, and the 📖 Word Tracker shows progress. Twenty-three helpers give five side quests, and souvenir hats are hidden along the way.

## Cutscenes
Eleven full cutscenes (`js/scenes.js`): the intro, the drive to Pasadena, Stratt, Rocky, the storm, Voss, the shuttle to the Moon, the bullseye, the launch, the sunrise and the finale. They use smoke, lightning, rain, camera shake, flashes and a Polaroid that develops on screen. The captions are in `js/story.js` (`CINE`).

## Testing
Add `?test` to the URL to load the helpers in `js/dev-test.js`. `__peek(world, stage)` jumps to a challenge, and `__cine(name)` plays a cutscene.
