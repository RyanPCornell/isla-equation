// ============================================================================
//  ISLA AND THE EQUATION THAT SAVED THE WORLD — THE STORY (game 4)
//  Based on Ryan's story, and expanded: an invitation to a math camp that
//  doesn't exist, a secret lab under the Jet Propulsion Laboratory, Dr. Grace
//  and Rocky, one tiny base-six mistake, a storm over the Taumoeba wetlands in
//  Oregon, a very loud Admiral, a bullseye on the Moon, a launch from the
//  cosmodrome in Kazakhstan, and the day the sun came back.
//  Lines that start with "!" are story beats: one word, spelled right there.
// ============================================================================
window.STORY = (function () {
  var NAMES = {
    isla: "Isla", grace: "Dr. Grace", rocky: "Rocky", stratt: "Eva Stratt", voss: "Admiral Voss", mom: "Mom", dad: "Dad",
    gus: "Officer Gus", narrator: "", flight: "Flight Director Hale", okafor: "Dr. Okafor", aigerim: "Aigerim", abuela: "Abuela",
  };
  var COLORS = { grace: "#6ab0ff", rocky: "#ffb060", stratt: "#c8d0e0", voss: "#e8c040" };
  var CHEERS = {
    grace: ["Eureka!", "Fascinating!", "Science!", "That's my apprentice!"], rocky: ["Amaze! Amaze!", "Good, good, good!", "Fist my bump!", "Small human correct!"],
    stratt: ["Acceptable.", "Good.", "Efficient.", "Correct. Obviously."], voss: ["Outstanding!", "Bravo, young lady!", "Textbook!", "Carry on!"],
  };
  var CLUES = {};
  var QUEST_INTRO = [["gus", "Before you go down, kiddo... could you do me a favor? The wind blew four visitor umbrellas right out of the stand. I can't see well enough to find them."], ["isla", "Of course! See the gold mark over his head? That means somebody needs help."], ["isla", "I'll look for them after I find the stairwell. Helping is the best part of any adventure."]];
  var POOLS = {};

  // ------------------------------------------------------------------ people you can talk to (by chapter)
  var MOM = { hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a", scale: 1.2 }, DAD = { hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a", scale: 1.25 };
  var GUS = { hair: "messy", hairColor: "#9a9aa0", top: "#2a3a5a", cap: "#2a3a5a", glasses: "#1a1a1a", skin: "#b88a62", eyes: "#3a2a1a", scale: 1.25 };
  var NPCS = {
    home: [
      { id: "mom", name: "Mom", model: MOM, at: [6.5, 2], wander: 1.5,
        lines: [["mom", "Isla, you've read that invitation so many times the paper's gone soft as cloth."], ["mom", "It's cold for Scottsdale, isn't it? The weather people keep saying the sun looks a little pale this year."], ["mom", "Whatever happens at camp, we're proud of you. You know that, right?"]] },
      { id: "dad", name: "Dad", model: DAD, at: [-1, 3], wander: 2,
        lines: [["dad", "Two umbrellas in the back seat. You said forty percent, so I brought two. That's... forty percent of five umbrellas. Roughly."], ["dad", "Math camp at the Jet Propulsion Laboratory! When I was your age I went to Pudding Camp. It was mostly pudding."], ["dad", "Got your thimble, champ?"]] },
    ],
    gate: [
      { id: "gus", name: "Officer Gus", model: GUS, at: [-4.5, 13.5], wander: 1, quest: "umbrellas",
        lines: [["gus", "Thirty-one years I've guarded this gate. Never once let in a third grader. You're my first, kiddo."], ["gus", "My optometrist says I need new bifocals. I say my old ones are fine. They're not fine."]] },
      { id: "mom", name: "Mom", model: MOM, at: [-15, 14], wander: 1.5,
        lines: [["mom", "We'll be right here in the visitor lounge. There's a coffee machine. Your father has already broken it."], ["mom", "Go on, sweetheart. Have fun. Learn something we can't understand."]] },
      { id: "dad", name: "Dad", model: DAD, at: [-13, 16], wander: 1.5,
        lines: [["dad", "I asked the guard where the rockets are. He said 'classified.' I said 'cool.' He said 'also classified.'"], ["dad", "Building 264. Down in the basement. You've got this, champ."]] },
      { id: "patel", name: "Dr. Patel", model: { hair: "long", hairColor: "#1a1210", top: "#e8e8ec", labcoat: true, skin: "#a8704a", eyes: "#3a2a1a", scale: 1.2 }, at: [8, 16], wander: 3,
        lines: [["patel", "Morning! Rainy day for a field trip. In Pasadena that's like snow."], ["patel", "I build the little cameras that go on rovers. Do you like rovers? Everybody likes rovers."]] },
    ],
    selection: [
      { id: "lopez", name: "Agent Lopez", model: { hair: "messy", hairColor: "#1a1210", top: "#1a1a22", skin: "#c89a6a", glasses: "#0a0a0a", eyes: "#2a1a10", scale: 1.3 }, at: [-20, 10], wander: 1,
        lines: [["lopez", "I guard the perimeter. Nobody gets in without a permit. Not even the cafeteria cook. Especially not the cafeteria cook."], ["lopez", "Ms. Stratt doesn't smile much. But she smiled about you. I saw it. It was very small."]] },
      { id: "kim", name: "Dr. Kim", model: { hair: "bun", hairColor: "#1a1418", top: "#e8e8ec", labcoat: true, skin: "#f0d0b0", eyes: "#2a1a10", scale: 1.15 }, at: [-6, 9], wander: 2,
        lines: [["kim", "Every photo of the sun in that folder is a little dimmer than the one before. I took most of them. I didn't sleep much."], ["kim", "We tried every elite mathematician on the planet. Then somebody remembered a girl with a Halloween coloring sheet."]] },
    ],
    meet: [
      { id: "kim", name: "Dr. Kim", model: { hair: "bun", hairColor: "#1a1418", top: "#e8e8ec", labcoat: true, skin: "#f0d0b0", eyes: "#2a1a10", scale: 1.15 }, at: [4, 6], wander: 2,
        lines: [["kim", "Rocky taps out hello to everybody who walks in. Then he tells them they're doing it wrong."], ["kim", "Xenonite is the strongest stuff we've ever tested. And Rocky made it in a kitchen pot."]] },
    ],
    board: [
      { id: "kim", name: "Dr. Kim", model: { hair: "bun", hairColor: "#1a1418", top: "#e8e8ec", labcoat: true, skin: "#f0d0b0", eyes: "#2a1a10", scale: 1.15 }, at: [4, 6], wander: 2,
        lines: [["kim", "They've been arguing for three weeks. I bought earplugs. Rocky can hear through earplugs. Rocky can hear through walls."], ["kim", "Base six, base ten... I just count on my fingers and hope."]] },
    ],
    lunch: [
      { id: "rosa", name: "Chef Rosa", model: { hair: "curls", hairColor: "#2a1a14", top: "#ffffff", apron: true, skin: "#c8946a", eyes: "#3a2a1a", scale: 1.2 }, at: [12, 17], wander: 1.5, quest: "spoons",
        lines: [["rosa", "Tortillas warm, haddock crispy, bratwurst for the doctor. And for the rock? Something that smells like burning tires. I don't ask."], ["rosa", "Eat, mija. Saving the world is hungry work."]] },
    ],
    wetlands: [
      { id: "hollis", name: "Ranger Hollis", model: { hair: "messy", hairColor: "#8a5a2a", top: "#4a6a3a", cap: "#3a5a2a", skin: "#e8c0a0", eyes: "#3a5a3a", scale: 1.25 }, at: [-8, 14], wander: 2,
        lines: [["hollis", "Forty years in these wetlands. Never seen a storm come in this fast. The cold's all wrong. The sun's all wrong."], ["hollis", "Watch your step on the boardwalk. The newts like to sunbathe on it. Well. They used to."]] },
      { id: "moss", name: "Dr. Moss", model: { hair: "poofy", hairColor: "#2a1a14", top: "#3a8a7a", skin: "#8a5a3a", glasses: "#2a2a2a", eyes: "#2a1a10", scale: 1.15 }, at: [10, -4], wander: 2, quest: "jars",
        lines: [["moss", "One whole year to breed enough Taumoeba. A whole year! And one storm could wash it into the river."], ["moss", "They glow when they're hungry. Right now they are VERY hungry. Good. The sun needs them hungry."]] },
    ],
    admiral: [
      { id: "park", name: "Ensign Park", model: { hair: "long", hairColor: "#1a1210", top: "#1c2a4a", skin: "#f0d0b0", eyes: "#2a1a10", scale: 1.15 }, at: [8, 6], wander: 2,
        lines: [["park", "The Admiral isn't mean. He's just very, very sure about everything. All the time. Since 1987."], ["park", "Between us? I think he's scared. Everybody's scared. The sun is the sun."]] },
    ],
    moon: [
      { id: "okafor", name: "Dr. Okafor", model: { hair: "messy", hairColor: "#1a1210", top: "#e8e8f0", skin: "#6a4228", eyes: "#2a1a10", glasses: "#c8a040", scale: 1.25 }, at: [6, 6], wander: 2, quest: "rocks",
        lines: [["okafor", "I'm the base geologist. Regolith, craters, moon rocks. Mostly I chip at things with a chisel and say 'ooh.'"], ["okafor", "Up here you weigh one sixth as much. Try jumping. Go on. Everybody does it."]] },
      { id: "reyes", name: "Commander Reyes", model: { hair: "bun", hairColor: "#2a1a14", top: "#3a5a9a", skin: "#c8946a", eyes: "#2a1a10", scale: 1.22 }, at: [-8, -4], wander: 2,
        lines: [["reyes", "Welcome to the lunar research base. Six domes, one monorail, and the best view of Earth in the whole solar system."], ["reyes", "We painted the target crater indigo so the cameras can find it. Well. We will. That's your job."]] },
    ],
    cosmo: [
      { id: "aigerim", name: "Aigerim", model: { hair: "long", hairColor: "#1a1210", top: "#c83a3a", skin: "#e8c0a0", eyes: "#2a1a10", scarf: ["#ffd84a", "#3a6ac8"], scale: 1.15 }, at: [-14, 8], wander: 2, quest: "medals",
        lines: [["aigerim", "Welcome to Kazakhstan! Sputnik left from right over there in 1957. My grandfather heard it beep on his radio."], ["aigerim", "It is minus twenty today. In summer it is plus forty. The steppe does not do 'medium.'"]] },
      { id: "bek", name: "Engineer Bek", model: { hair: "messy", hairColor: "#2a2a2a", top: "#e8803a", cap: "#e8803a", skin: "#d8a47a", eyes: "#2a1a10", scale: 1.25 }, at: [10, -6], wander: 2,
        lines: [["bek", "Aeolus is the most beautiful rocket I have ever built. Do not tell the other rockets."], ["bek", "Your numbers are already in the flight computer. Base ten. I checked twice. Then Rocky checked in base six."]] },
    ],
    sun: [
      { id: "hale", name: "Flight Director Hale", model: { hair: "messy", hairColor: "#c8783a", top: "#2a2a3a", skin: "#f0d0b0", eyes: "#3a5a8a", scale: 1.25 }, at: [-10, 8], wander: 1.5,
        lines: [["hale", "Mission control never sleeps. Well. Jenkins sleeps. But mission control doesn't."], ["hale", "Every number on these screens is yours, Isla. No pressure. Okay, some pressure. Mostly the sun's."]] },
    ],
    party: [
      { id: "mom", name: "Mom", model: MOM, at: [-16, 20], wander: 2, lines: [["mom", "Look at that sun! It's warm again! I'm going to wear sandals in December and nobody can stop me."], ["mom", "Math camp, huh? You'll have to tell us the real story someday. Maybe when you're thirty."]] },
      { id: "dad", name: "Dad", model: DAD, at: [-12, 22], wander: 2, lines: [["dad", "That piñata is shaped like the sun. I'm not saying I'm going to hit it. I'm saying I'm emotionally ready."], ["dad", "Your lab coat is so big you could camp in it. I love it."]] },
      { id: "gus", name: "Officer Gus", model: GUS, at: [-24, 14], wander: 1.5, lines: [["gus", "Got my new bifocals, kiddo! I can read everything now. Turns out the JPL sign has always said JPL. Who knew."]] },
      { id: "rosa", name: "Chef Rosa", model: { hair: "curls", hairColor: "#2a1a14", top: "#ffffff", apron: true, skin: "#c8946a", eyes: "#3a2a1a", scale: 1.2 }, at: [-20, 24], wander: 1.5, lines: [["rosa", "I made a cake shaped like a probe. It's mostly frosting. Like all the best probes."]] },
    ],
  };

  // ------------------------------------------------------------------ side quests (every lost thing asks for one spelled word)
  var QUESTS = {
    umbrellas: { world: "gate", giver: "gus", title: "Four Runaway Umbrellas", item: "umbrella",
      ask: [["gus", "The wind blew four visitor umbrellas right out of the stand. Red, blue, yellow and one with ducks on it. I can't see well enough to find them."]],
      remind: [["gus", "Any luck with the umbrellas? The one with ducks is my favorite."]],
      thanks: [["gus", "All four! Even the ducks! You've got sharp eyes, kiddo. Sharper than mine, anyway."]],
      spots: [[12, 20], [-10, 22], [16, 8], [-18, 6]], reward: { favor: true } },
    spoons: { world: "lunch", giver: "rosa", title: "Chef Rosa's Spoons", item: "spoon",
      ask: [["rosa", "Mija! Somebody's been borrowing my serving spoons to stir experiments. Four of them! Find them before they get used for something that glows."]],
      remind: [["rosa", "Still missing spoons. If you find one that's glowing, just bring it to me. Carefully."]],
      thanks: [["rosa", "My spoons! Only one is a little bit radioactive. I'm kidding. Probably."]],
      spots: [[4, 20], [20, 22], [24, 10], [6, 13]], reward: { favor: true } },
    jars: { world: "wetlands", giver: "moss", title: "Dr. Moss's Sample Jars", item: "jar",
      ask: [["moss", "The wind knocked my sample jars all over the marsh! Four of them, full of Taumoeba. Could you bring them back before the rain washes them away?"]],
      remind: [["moss", "Still some jars out there. They glow, so look for little green lights."]],
      thanks: [["moss", "Every jar! You're a natural scientist, Isla. Wet, but a natural."]],
      spots: [[-16, 2], [14, 12], [-4, -14], [18, -10]], reward: { favor: true } },
    rocks: { world: "moon", giver: "okafor", title: "Four Moon Rocks", item: "rock",
      ask: [["okafor", "I set four moon rocks out to photograph, and then somebody's moon-jumping knocked them all over the dome. Help an old geologist?"]],
      remind: [["okafor", "Moon rocks look a lot like... other moon rocks. That's the hard part."]],
      thanks: [["okafor", "All four! These go in the museum with your name on the card. 'Found by Isla, Math Sorceress.'"]],
      spots: [[-14, 10], [12, -12], [-10, -14], [16, 10]], reward: { favor: true } },
    medals: { world: "cosmo", giver: "aigerim", title: "The Museum's Lost Medals", item: "medal",
      ask: [["aigerim", "The wind blew open the museum door and four space medals rolled out into the snow! They were given to the first cosmonauts. Please help!"]],
      remind: [["aigerim", "The medals are gold. Gold on white snow. That should help, yes?"]],
      thanks: [["aigerim", "All four! My grandfather would be so happy. He always said children would be the ones to save the sky."]],
      spots: [[-22, 16], [6, 18], [-6, -16], [20, 14]], reward: { favor: true } },
  };

  // ------------------------------------------------------------------ the chapters
  // plan: the challenge's words in js/plan.js. Story beats: ["!", word, who, line, goal].
  var WORLDS = [
    // ================================================================= 1. HOME
    { id: "home", num: 1, part: "December", name: "The Invitation", blurb: "A thick envelope, a backpack packed with meticulous care, and a pale December sun.",
      letters: "CURIOUS", color: "#ffd36b", music: "home",
      arrive: [
        ["isla", "Congratulations! You have been selected for the JPL Math Camp for Third Graders."],
        ["!", "invite", "isla", "I've read this invite so many times the paper's gone soft as cloth.", "Spell the word on the envelope!"],
        ["isla", "The Jet Propulsion Laboratory. In Pasadena. Where they build ROCKETS. And I get to do MATH there."],
        ["!", "december", "mom", "It's the first week of December, sweetheart, and it's cold enough for mittens. In Scottsdale!", "Spell the month!"],
        ["isla", "The sun looks a little pale lately, doesn't it, Mom? Like a lamp with a tired bulb."],
        ["mom", "The weather people say it's nothing. Go get packed. Dad wants to leave early, before the traffic."],
      ],
      gotAll: [["isla", "C-U-R-I-O-U-S! My teacher calls me clever. My friends call me a genius. I just call myself curious."], ["isla", "Now, let's get going!"]],
      notYet: [["isla", "Not yet! I want to find all seven letters first. That's how curious people do things."]],
      stages: [
        { team: [], enc: { plan: "home:0", type: "puzzle", title: "Packing with Meticulous Care", goal: "Every word packs one thing into Isla's backpack!", done: "The backpack is packed!", music: "home" },
          start: [["isla", "Three sharpened pencils. A graphing notebook. A bag of granola. A box of tissues."], ["!", "thimble", "isla", "And my silver thimble, for luck. It went from my great-grandmother, to my grandmother, to Mom, to me.", "Spell the lucky charm!"], ["isla", "I never go anywhere important without it. Now: everything else!"]],
          after: [["isla", "Everything's packed. Meticulously. Even the tissues are in alphabetical order. Don't ask how."], ["mom", "Isla! Come help me box up the cookies for the drive!"]] },
        { team: [], enc: { type: "math", title: "The Bake-Sale Ledger", goal: "Isla checks the numbers from her animal-shelter bake sale.", done: "Four hundred dollars, exactly!", music: "soup",
            problems: [
              { q: "Isla baked <b>4</b> trays with <b>12</b> cookies on each tray. How many cookies?", a: 48, hint: "4 groups of 12: 12 + 12 + 12 + 12." },
              { q: "She sold every cookie for <b>2</b> dollars. How many dollars is that?", a: 96, hint: "48 cookies times 2 dollars." },
              { q: "The flour, sugar and chocolate chips cost <b>16</b> dollars. What was the profit?", a: 80, hint: "Profit = money in minus money spent: 96 - 16." },
              { q: "She held <b>5</b> bake sales just like that one. How much did the animal shelter get?", a: 400, hint: "5 times 80. Think 5 times 8, then add a zero." },
            ] },
          start: [["mom", "Remember your bake-sale fundraiser? You calculated the profit on every single cookie."], ["isla", "Four hundred dollars for the animal shelter! Let me show you how I did it."]],
          after: [["mom", "Four hundred dollars. And you still had cookies left for the drive."], ["dad", "Car's warming up! Forty percent chance of rain in Pasadena, so I've got two umbrellas!"]] },
        { team: [], gate: true, enc: { plan: "home:1", type: "puzzle", title: "Cookies for the Road", goal: "Every word frosts one cookie for the people at camp!", done: "A whole box of cookies!", music: "home" },
          start: [["isla", "Leftover bake-sale cookies! I'll frost one for every kid at camp. There'll be twenty kids, probably."], ["mom", "Frost carefully. You get frosting on everything."]],
          after: [["isla", "Done! One last thing: help Dad load the car."]] },
        { team: [], enc: { plan: "home:2", type: "puzzle", title: "Forty Percent Chance of Rain", goal: "Every word loads one thing into the car for the drive to Pasadena!", done: "The car is loaded!", music: "home" },
          start: [["dad", "Umbrellas, snacks, a blanket, the cookies, and my lucky road-trip hat."], ["isla", "Forty percent chance of rain means it probably won't rain. But it might. So we bring umbrellas anyway."]],
          after: [["dad", "Everybody in! Next stop: the Jet Propulsion Laboratory!"], ["isla", "I'm not nervous. I'm full of butterflies. That's different."]] },
      ],
      end: ["drive"], hat: "baker",
    },
    // ================================================================= 2. THE GATE
    { id: "gate", world: "jpl", set: "gate", num: 2, part: "Pasadena", name: "Building 264", blurb: "A guard who can't read badges, an echoing stairwell, and twenty empty chairs.",
      letters: "BADGE", color: "#9ad8ff", music: "school",
      arrive: [
        ["isla", "The Jet Propulsion Laboratory! It's even bigger than the pamphlet."],
        ["gus", "Hold up there, kiddo. Badge, please. My eyes aren't what they used to be. Glaucoma."],
        ["!", "bifocals", "gus", "My optometrist keeps telling me I need new bifocals. I keep telling her I'm busy.", "Spell what Gus wears on his nose!"],
        ["isla", "I can read it to you! I'm very good at reading. And at reading out loud. And at reading upside down."],
      ],
      gotAll: [["isla", "B-A-D-G-E! Now I'm official."]],
      notYet: [["isla", "Five letters first! A badge has five letters, and so does this one."]],
      stages: [
        { team: [], enc: { plan: "gate:0", type: "puzzle", title: "The Guard's Bifocals", goal: "Gus can't read Isla's badge. Every word reads him one line, in big letters!", done: "Badge approved!", music: "school" },
          start: [["gus", "Squint as I might, it's all fuzzy. You read it, I'll check it."], ["isla", "One line at a time. Ready?"]],
          after: [["gus", "Math Camp, huh? Building 264, down in the basement. Your folks can wait in the visitor lounge. Lanyard's woven in red and blue. Nice, huh?"], ["mom", "We'll be right over there, sweetheart. Go!"]] },
        { team: [], enc: { plan: "gate:1", type: "puzzle", title: "Down the Echoing Stairwell", goal: "The stairwell lights are out. Every word lights one landing on the way down!", done: "All the way to the basement!", music: "tangled" },
          start: [["!", "basement", "isla", "Down, down, down. The camp is in the basement. Every step echoes!", "Spell where camp is!"], ["isla", "It's dark down here. Good thing words make light."]],
          after: [["isla", "The bottom! And there's the room. It has a whiteboard. I love it already."]] },
        { team: [], gate: true, enc: { plan: "gate:2", type: "puzzle", title: "Twenty Empty Chairs", goal: "No kids, no name tags. Every word sets out one name tag while Isla waits.", done: "Twenty name tags, and still nobody...", music: "web" },
          start: [["isla", "Twenty chairs. No kids. No name tags. No puffy paint banners. Maybe the others are stragglers, stuck in traffic."], ["isla", "I'll set out name tags. That way it's ready when they come."]],
          after: [["!", "disappointment", "isla", "Five minutes. Ten minutes. Twenty. Nobody's coming. A heavy feeling sits in my stomach.", "Spell the heavy feeling."], ["isla", "Wait. Footsteps."]] },
      ],
      end: ["stratt"], hat: "goggles",
    },
    // ================================================================= 3. THE SECRET SELECTION
    { id: "selection", world: "lab", set: "selection", num: 3, part: "The Secret", name: "The Secret Selection", blurb: "A folder of sun photos, each one dimmer than the last, and a door guarded by a perimeter of glass.",
      letters: "SECRET", color: "#c8d0e0", music: "web",
      arrive: [
        ["stratt", "Isla. My name is Eva Stratt. I owe you an apology. There is no math camp."],
        ["!", "fictitious", "stratt", "It's fictitious. We made it up. The pamphlet, the invitation, all of it.", "Spell the word for 'made up'!"],
        ["stratt", "We needed you here, and we couldn't exactly send an eight-year-old a letter that said 'Please come save the world.'"],
        ["isla", "Save the world? From what?"],
      ],
      gotAll: [["isla", "S-E-C-R-E-T. I'm part of a secret. A real one!"], ["stratt", "Don't tell anyone that you're part of a secret. That's the main rule of secrets."]],
      notYet: [["stratt", "Six letters. Find them, and we'll talk about the rest."]],
      stages: [
        { team: ["stratt"], enc: { plan: "selection:0", type: "puzzle", title: "The Dimming Sun", goal: "Stratt's folder: every word lights up one photo of the sun. Each one is dimmer than the last.", done: "The whole folder, in order.", music: "web" },
          start: [["stratt", "You've heard of Astrophage?"], ["isla", "The microbes that eat sunlight! Dr. Grace and his friend from space stopped them with the Taumoeba."], ["stratt", "A new strain has appeared. It's eating the sun again, faster than before. Look."]],
          after: [["stratt", "Six months ago you solved a problem that stumped an elite team of mathematicians. On the back of a Halloween coloring sheet. Then you gave the prize money to a food bank."], ["isla", "They needed it more than I did."], ["!", "integrity", "stratt", "Exactly. We don't just need someone smart. We need someone with integrity.", "Spell what Stratt says Isla has!"]] },
        { team: ["stratt"], enc: { plan: "selection:2", type: "puzzle", title: "One Person Choosing to Help", goal: "Isla's history report: every word puts one page of it back up on the wall.", done: "The whole report!", music: "home" },
          start: [["isla", "For my history report, I wrote about the bus boycott in Montgomery. People stood up to prejudice and segregation by refusing to ride."], ["isla", "One person choosing to help can change everything. Especially when other people join in."], ["stratt", "Show me."]],
          after: [["stratt", "Your parents agreed to all of this weeks ago. You'll get a security permit, a salary for your college fund, and your own desk."], ["isla", "What about school?"], ["stratt", "Your teacher knows you're not truant. You're on official government business."]] },
        { team: ["stratt"], gate: true, enc: { plan: "selection:1", type: "puzzle", title: "The Perimeter", goal: "A guarded perimeter of glass doors. Every word unlocks one panel!", done: "Every door is open!", music: "tangled" },
          start: [["!", "rendezvous", "stratt", "Now, your rendezvous. Follow me. And whatever you see in the next room, please don't scream.", "Spell the planned meeting!"], ["isla", "I don't scream. I gasp. Gasping is more scientific."]],
          after: [["stratt", "Through here. Beneath the main building."], ["isla", "My heart is pounding. That's adrenaline. I read about it."]] },
      ],
      end: ["rocky"], hat: "antenna",
    },
    // ================================================================= 4. GRACE AND ROCKY
    { id: "meet", world: "lab", set: "meet", num: 4, part: "Erid", name: "Meeting Grace and Rocky", blurb: "A giant clear box of xenonite, a scientist in a coffee-stained lab coat, and a friend from Erid.",
      letters: "ROCKY", color: "#ffb060", music: "web",
      arrive: [
        ["rocky", "♪ ♫ ♪ (Hello, small human. You are the math one, question?)"],
        ["isla", "You're Rocky! From Erid! And yes, I'm the math one."],
        ["grace", "She's not scared of you, buddy. That's a first."],
        ["rocky", "Rocky not scary. Rocky is engineer."],
      ],
      gotAll: [["rocky", "R-O-C-K-Y. Small human spell Rocky! Good, good, good!"]],
      notYet: [["grace", "Find the five letters first. Rocky wants to hear you spell his name."]],
      stages: [
        { team: ["stratt", "grace"], enc: { plan: "meet:0", type: "puzzle", title: "Hello, Small Human", goal: "Rocky talks in chords. Every word answers him with one chord of your own!", done: "A whole conversation, in music!", music: "web" },
          start: [["!", "staccato", "isla", "His voice is like a tiny flute choir, all short sharp notes.", "Spell the word for short, sharp notes!"], ["grace", "The computer translates. You talk, he plays. Go ahead. Say hello."]],
          after: [["rocky", "Small human talk good. Better than Grace. Grace talk like broken tuba."], ["grace", "I talk like a perfectly normal tuba, thank you."]] },
        { team: ["stratt", "grace"], enc: { plan: "meet:1", type: "puzzle", title: "Xenonite", goal: "Rocky's tank holds hot, high-pressure ammonia. Every word tests one xenonite panel!", done: "Every panel holds!", music: "tangled" },
          start: [["grace", "If he came out here, our cold air would give him hypothermia. If I went in there, I'd be cooked like a burrito."], ["rocky", "Xenonite. Rocky make. Very good. Test every panel. Rocky not want to cook Grace. Mostly."]],
          after: [["rocky", "All panels good. Grace stay uncooked."], ["grace", "That's the nicest thing he's ever said to me."]] },
        { team: ["stratt", "grace"], gate: true, enc: { plan: "meet:2", type: "puzzle", title: "Rocky's Workshop", goal: "Rocky is building a model of the Aeolus probe. Every word hands him one part!", done: "The model is built!", music: "home" },
          start: [["isla", "Can I help? I'm good with small parts. And big numbers."], ["rocky", "Small human help Rocky build. Rocky has five hands. Small human has two. Fair trade."]],
          after: [["!", "cuddle", "isla", "I press my hand on the glass, and Rocky taps the other side, right where my hand is. It's the closest thing to a hug you can get through a wall.", "Spell the cozy word!"], ["grace", "Stratt says you're the smartest one yet."], ["isla", "That's a big compliment."], ["grace", "Not a compliment. Just data. Now, here's our problem."]] },
      ],
      end: [], hat: "wizard",
    },
    // ================================================================= 5. THE WHITEBOARD
    { id: "board", world: "lab", set: "board", num: 5, part: "Base Six", name: "The Problem on the Whiteboard", blurb: "Grace versus Rocky, base ten versus base six, and one tiny mistake.",
      letters: "SIXES", color: "#ff9a7a", music: "mischief",
      arrive: [
        ["grace", "We're building a probe called Aeolus. It'll carry fresh Taumoeba toward the sun to gobble up the new Astrophage."],
        ["rocky", "Probe made of iridium and magnesium. Strong. Light. But near sun, metal get very hot. Almost molten. Probe must follow perfect path."],
        ["isla", "So what's wrong?"],
        ["grace", "His numbers are wrong."], ["rocky", "Grace numbers wrong."],
        ["stratt", "This is why you're here."],
      ],
      gotAll: [["isla", "S-I-X-E-S. Rocky counts in sixes. That's the whole secret."]],
      notYet: [["isla", "Letters first! A good scientist collects all the data."]],
      stages: [
        { team: ["stratt", "grace"], enc: { plan: "board:0", type: "puzzle", title: "Grace versus Rocky", goal: "Every word pops one argument bubble. There are a LOT of argument bubbles.", done: "Quiet. Finally.", music: "mischief" },
          start: [["rocky", "Grace is persnickety. Change mind every day. Very fickle."], ["grace", "I'm not fickle. I'm careful. There's a difference."], ["rocky", "Rocky rebuttal: no difference."], ["isla", "Everybody, please. I need it quiet."]],
          after: [["!", "concentrate", "isla", "Thank you. Now I can concentrate.", "Spell what Isla needs to do!"]] },
        { team: ["stratt", "grace"], enc: { plan: "board:1", type: "puzzle", title: "The Incident", goal: "Last month a test rocket missed by three hundred miles and landed on a farm. Every word fixes one thing on the farm model.", done: "The farm is fixed (in model form).", music: "soup" },
          start: [["grace", "Last month, a test rocket guided by our combined numbers missed its target by three hundred miles. It flattened a tractor and a shed full of fertilizer."], ["rocky", "Everyone call it the Incident. Rocky call it the Embarrassing."]],
          after: [["isla", "Okay. Let's find out exactly where it went wrong."]] },
        { team: ["stratt", "grace"], enc: { type: "math", title: "Base Six", goal: "Rocky writes in base six. Isla converts to base ten.", done: "Every number, converted!", music: "web",
            problems: [
              { q: "In base six, each place is worth six times the one before. Rocky writes <b>12</b>. That's one six and two ones. What is it in base ten?", a: 8, hint: "One six is 6. Plus two ones: 6 + 2." },
              { q: "Rocky writes <b>20</b> in base six. Two sixes, no ones. Base ten?", a: 12, hint: "2 times 6, plus 0." },
              { q: "Rocky writes <b>35</b> in base six. Base ten?", a: 23, hint: "3 sixes is 18. Add 5 ones." },
              { q: "Rocky writes <b>100</b> in base six. That's one 'six times six.' Base ten?", a: 36, hint: "The third place is worth 6 x 6." },
              { q: "Here it is. Rocky wrote the probe's speed as <b>54</b> in base six. Base ten?", a: 34, hint: "5 sixes is 30. Add 4 ones." },
              { q: "Somebody copied <b>54</b> as if it were already base ten. How far off was the speed?", a: 20, hint: "54 - 34." },
            ] },
          start: [["isla", "Wait. Rocky counts in sixes. Grace counts in tens. What if somebody copied a number without converting it?"], ["isla", "Let me check every base-six number on the board. One by one."]],
          after: [["isla", "Rocky wrote fifty-four. In base six that's five sixes and four ones: thirty-four. Somebody copied it as if it were already base ten. The speed is off by twenty."], ["isla", "That's tiny on paper. But over the whole duration of the flight, it adds up to a lot."], ["rocky", "AMAZE! Small human find mistake! Grace wrong AND Rocky wrong!"]] },
        { team: ["stratt", "grace"], gate: true, enc: { plan: "board:2", type: "puzzle", title: "Find the Mistake", goal: "Every word turns one line of the whiteboard green: checked, fixed, correct!", done: "The whole board is green!", music: "home" },
          start: [["grace", "Weeks. We argued for weeks over one conversion."], ["!", "singularity", "rocky", "One tiny error at start, and by end, probe fall into sun like falling into singularity.", "Spell where everything gets squeezed together!"], ["isla", "It's an easy mistake. When you're sure about something, it's hard to look at the opposite. Let's fix the whole board."]],
          after: [["stratt", "Eleven minutes. It took you eleven minutes."], ["grace", "And we took three weeks. I'm ordering lunch. I need a bratwurst."]] },
      ],
      end: [], hat: "cowboy",
    },
    // ================================================================= 6. LUNCH
    { id: "lunch", world: "lab", set: "lunch", num: 6, part: "Lunch", name: "Lunch Break on Planet Earth", blurb: "Tortillas and haddock, Grace's homemade dictionary of Earth animals, and two lullabies.",
      letters: "LUNCH", color: "#ffe14a", music: "feast",
      arrive: [
        ["grace", "Lunch! Warm tortillas with beans, crispy haddock, a bratwurst for me, and a pile of plastic cutlery."],
        ["rocky", "Rocky food come through special airlock. Smell like... Grace, what Rocky food smell like?"], ["grace", "Burning tires, buddy."], ["rocky", "Delicious."],
        ["isla", "I always thought working at JPL would be glamorous. Rocket launches and shiny lab coats."],
        ["grace", "Yeah. About that. (He looks at the coffee stain on his coat.)"],
      ],
      gotAll: [["isla", "L-U-N-C-H. My favorite subject."]],
      notYet: [["grace", "Letters first, then lunch. Wait. That's backwards. Lunch first. No. Letters. Fine."]],
      stages: [
        { team: ["stratt", "grace"], enc: { plan: "lunch:0", type: "puzzle", title: "The Lunch Tray", goal: "Every word puts one dish on the lunch tray!", done: "Lunch is served!", music: "feast" },
          start: [["rosa", "Grab a tray, mija! Spell me what you want and it's yours."]],
          after: [["grace", "Here. Look at this. I've been making Rocky a dictionary of Earth animals."]] },
        { team: ["stratt", "grace"], enc: { plan: "lunch:1", type: "puzzle", title: "Grace's Dictionary", goal: "Every word lights up one page of Grace's dictionary, with a hologram of the animal!", done: "The whole dictionary!", music: "forest" },
          start: [["grace", "Each page has a photo and a description in English and in Eridian notes."], ["rocky", "Rocky favorite: dachshund. Long dog. Efficient design."], ["rocky", "Also albino alligator. Why lizard have no color, question?"], ["isla", "Technically, alligators aren't lizards."], ["rocky", "Small human correct Rocky! Good! Grace never correct Rocky."], ["grace", "I correct you all the time."], ["rocky", "Grace wrong all the time. Different."]],
          after: [["rocky", "Vulture eat carrion. No waste. Smart bird."], ["grace", "My neighbor's taking care of my schnauzer, Caesar. He's got arthritis now, so he mostly naps on the couch. Kind of like me."], ["isla", "Can I tell you about my family?"]] },
        { team: ["stratt", "grace"], gate: true, enc: { plan: "lunch:2", type: "puzzle", title: "Two Lullabies", goal: "Every word adds one note to the song, Isla's and then Rocky's.", done: "Two songs, from two worlds.", music: "goodbye" },
          start: [["isla", "My abuela brews tea from romerillo leaves whenever anybody's sick, and puts arnica cream on every bruise. My cousin in Senegal is learning Japanese."], ["!", "lullaby", "isla", "And there's a song my grandmother sang to my mom, and my mom sings to me.", "Spell the sleepy song!"]],
          after: [["rocky", "Eridians have this also."], ["isla", "(Rocky plays a lullaby of his own: long, gentle notes rising and falling like water. Grace closes his eyes. Even Stratt stops typing.)"], ["isla", "For a few minutes, nobody was saving the world. We were just three humans and one Eridian, sharing songs in a basement lab."]] },
      ],
      end: ["storm"], hat: "chef",
    },
    // ================================================================= 7. THE WETLANDS (new)
    { id: "wetlands", world: "wetlands", num: 7, part: "Oregon", name: "The Taumoeba Wetlands", blurb: "A whole year of Taumoeba in a reservoir in Oregon, and a storm coming in fast.",
      letters: "MARSH", color: "#7ae0a0", music: "forest",
      arrive: [
        ["stratt", "Oregon. Two hours by jet. The Taumoeba reservoir is out in those wetlands, and the storm will be here by dark."],
        ["!", "reservoir", "grace", "It took a whole year to breed enough Taumoeba. Every last one is in that reservoir.", "Spell the giant pool!"],
        ["rocky", "Rocky come too. Rocky bubble has wheels. Rocky very fast on boardwalk."],
        ["isla", "If the storm floods the reservoir, the Taumoeba wash into the river. Then there's nothing to send to the sun."],
      ],
      gotAll: [["isla", "M-A-R-S-H! Got them all. Now, the reservoir!"]],
      notYet: [["isla", "The five marsh letters first. They're scattered all along the boardwalk."]],
      stages: [
        { team: ["stratt", "grace", "rocky"], enc: { plan: "wetlands:0", type: "puzzle", title: "The Wetland Walk", goal: "Every word lights one lantern along the boardwalk, and wakes up whatever lives there!", done: "The whole boardwalk is lit!", music: "forest" },
          start: [["hollis", "Boardwalk goes all the way to the reservoir. Lantern at every post. Lights went out in the wind."], ["grace", "Newts, salamanders, chickadees... the whole marsh is cold and confused. It's the sun."]],
          after: [["rocky", "Rocky hear thunder. Big thunder. Coming fast."]] },
        { team: ["stratt", "grace", "rocky"], enc: { plan: "wetlands:1", type: "battle", foe: "The Torrential Storm", title: "The Sandbag Wall", goal: "The water's rising! Every word stacks one sandbag on the embankment!", done: "The wall holds!", music: "guards" },
          start: [["hollis", "Water's coming over the north bank! We need sandbags, now!"], ["isla", "I'll spell, you stack! Rocky, can you lift?"], ["rocky", "Rocky lift. Rocky lift VERY much. Five hands!"]],
          after: [["stratt", "The wall held. The reservoir is safe."], ["grace", "Now we get the Taumoeba out of there and into canisters, before the next storm."]] },
        { team: ["stratt", "grace", "rocky"], gate: true, enc: { plan: "wetlands:2", type: "puzzle", title: "The Glowing Harvest", goal: "The Taumoeba glow green when they're hungry. Every word fills one canister!", done: "Every canister, full and glowing!", music: "woven" },
          start: [["moss", "Here's the trick. They glow when they're hungry. And right now they're VERY hungry. Fill a canister, seal it, next!"]],
          after: [["moss", "Twelve canisters of the hungriest Taumoeba on Earth. That's enough to save a sun."], ["isla", "Now we just need a probe to carry them. And a path that doesn't miss."]] },
      ],
      end: ["voss"], hat: "leafcrown",
    },
    // ================================================================= 8. THE ADMIRAL
    { id: "admiral", world: "lab", set: "admiral", num: 8, part: "The Admiral", name: "The Admiral", blurb: "A black convertible, a battalion of aides, and a fight about who's allowed to be right.",
      letters: "BRAVE", color: "#e8c040", music: "guards",
      arrive: [
        ["voss", "Stratt. I'm told you've put a CHILD in charge of the most important mission in human history."],
        ["stratt", "Not in charge. Consulting."], ["voss", "She's EIGHT!"], ["isla", "Eight and three-quarters."],
        ["voss", "I'm taking custody of this project, effective immediately. Dr. Grace, you're on suspension. And we will reinstate the original flight plan."],
        ["!", "insurrection", "rocky", "Admiral want to take project away, question? This is insurrection!", "Spell what Rocky proclaims it is!"],
        ["grace", "It's not technically an insurrection..."], ["rocky", "Is insurrection. Rocky proclaim it."],
      ],
      gotAll: [["isla", "B-R-A-V-E. My knees are wobbling. But I can be brave with wobbly knees."]],
      notYet: [["isla", "I need all five letters before I talk to the Admiral. Brave people prepare."]],
      stages: [
        { team: ["stratt", "grace"], enc: { plan: "admiral:0", type: "battle", kind: "whack", foe: "The Battalion of Aides", title: "The Interruption", goal: "The Admiral's aides are scattering papers everywhere! Tap the glowing page, then spell its word to catch it.", done: "Every page caught and stacked!", music: "guards" },
          start: [["voss", "Aides! Collect every flight plan in this lab! The new ones, the old ones, the ones on napkins!"], ["isla", "Those are OUR papers! Grace, catch them!"]],
          after: [["voss", "That plan was checked by the most experienced minds in the agency."], ["isla", "It was also checked by me. Being experienced doesn't make math right. Being right makes math right."]] },
        { team: ["stratt", "grace"], enc: { plan: "admiral:1", type: "puzzle", title: "Every Precedent Starts Somewhere", goal: "Isla builds her case. Every word adds one block to her argument!", done: "Her case is complete.", music: "tangled" },
          start: [["!", "precedent", "voss", "I will not be lectured by a rock. There is no precedent for letting a child work on a mission like this.", "Spell the word the Admiral uses!"], ["isla", "There wasn't a precedent for a middle school teacher saving the world either. Or for humans and Eridians working together."]],
          after: [["isla", "Kids aren't inferior just because we're small. My teacher says when one person makes all the rules and nobody's allowed to disagree, that's how fascism starts."], ["isla", "Science is supposed to work the other way. Anybody can be right. You just have to check the math."], ["voss", "..."]] },
        { team: ["stratt", "grace"], gate: true, enc: { plan: "admiral:2", type: "puzzle", title: "The Compromise", goal: "Two test probes, one for each plan. Every word builds one part!", done: "Probe A and Probe B, side by side.", music: "home" },
          start: [["!", "compromise", "stratt", "I propose a compromise. Two small test probes at the lunar research base. One follows your numbers, Admiral. One follows Isla's.", "Spell Stratt's idea!"], ["stratt", "If hers misses, she goes home, and I resign. My job is the collateral."], ["voss", "...Deal."]],
          after: [["isla", "Ms. Stratt. You'd really give up your job for my numbers?"], ["stratt", "No. I'd give it up for correct numbers. Yours happen to be correct."]] },
      ],
      end: ["shuttle"], hat: "pilgrim",
    },
    // ================================================================= 9. THE MOON (new)
    { id: "moon", world: "moon", num: 9, part: "The Moon", name: "The Lunar Research Base", blurb: "White domes, a little monorail, a crater to paint indigo, and the bullseye.",
      letters: "ORBIT", color: "#b8c8ff", music: "web",
      arrive: [
        ["reyes", "Welcome to the lunar research base! Six domes, one monorail, and a planet in the window."],
        ["isla", "That's EARTH. That's my whole planet. It's so small. And so blue."],
        ["rocky", "Moon gravity very little. Rocky bubble go BOING."],
        ["voss", "Two days. Then we see whose numbers land in the crater."],
      ],
      gotAll: [["isla", "O-R-B-I-T! That's exactly what Probe B has to do. Well, an arc. Close enough."]],
      notYet: [["isla", "Five letters first! They float a bit up here. Moon gravity."]],
      stages: [
        { team: ["stratt", "grace", "rocky"], enc: { plan: "moon:0", type: "puzzle", title: "The Monorail", goal: "Every word powers up one monorail station, all the way around the base!", done: "The monorail is running!", music: "web" },
          start: [["reyes", "The monorail links all six domes. The power's been flickering. Spell it back on!"]],
          after: [["reyes", "Next stop: the target crater. It's out on the plain. You'll paint it with the rover."]] },
        { team: ["stratt", "grace", "rocky"], enc: { plan: "moon:1", type: "puzzle", title: "Paint the Crater Indigo", goal: "Drive the rover around the crater. Every word paints one stripe!", done: "A bright indigo bullseye!", music: "home" },
          start: [["!", "indigo", "okafor", "We're painting the target crater a deep blue-purple, so the cameras can spot it from orbit.", "Spell the color!"], ["isla", "I get to drive a MOON ROVER?"]],
          after: [["okafor", "Beautiful. You can see it from the dome. You could probably see it from Earth with a really good telescope."]] },
        { team: ["stratt", "grace", "rocky"], enc: { plan: "moon:2", type: "puzzle", title: "Fuel the Probes", goal: "Every word loads one helium tank or fuel cartridge into Probe A and Probe B.", done: "Both probes fueled and ready!", music: "tangled" },
          start: [["grace", "Two exploratory probes, each the size of a microwave. Synthetic fuel cartridges, pressurized with helium."], ["voss", "Probe A. My numbers."], ["isla", "Probe B. Our numbers."], ["rocky", "♪ (together)"]],
          after: [["reyes", "Signals from the base reach Earth at eight thousand four hundred megahertz. Mission control is watching."]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { type: "math", title: "Countdown Check", goal: "One last check of Probe B's numbers before launch.", done: "Probe B is go!", music: "web",
            problems: [
              { q: "Probe B fires <b>3</b> burns of <b>15</b> seconds each. How many seconds of burning in all?", a: 45, hint: "15 + 15 + 15." },
              { q: "The indigo crater is <b>120</b> meters across. The bullseye in the middle is one quarter of that. How many meters?", a: 30, hint: "Half of 120 is 60. Half of 60 is..." },
              { q: "Rocky writes the launch minute as <b>10</b> in base six. What minute is that in base ten?", a: 6, hint: "One six, zero ones." },
              { q: "The countdown starts at <b>60</b> and goes down by sixes. How many steps to reach zero?", a: 10, hint: "60 divided by 6." },
            ] },
          start: [["isla", "Before anything flies, I check the numbers one more time. That's what scientists do."]],
          after: [["voss", "Satisfied?"], ["isla", "Satisfied. Probe B is go."]] },
        { team: ["stratt", "grace", "rocky", "voss"], gate: true, enc: { plan: "moon:3", type: "puzzle", title: "The Bullseye", goal: "Probe B is flying! Every word fires one course correction along Isla's arc.", done: "BULLSEYE!", music: "show" },
          start: [["reyes", "Probes launching in three, two, one..."], ["isla", "(She squeezes her grandmother's thimble so tightly it leaves a mark on her palm.)"]],
          after: [["!", "regolith", "okafor", "Right in the middle of the indigo crater! Look at that puff of moon dust!", "Spell the moon dust!"], ["voss", "I was wrong. The math was right. You were right."], ["isla", "It's okay. Everybody's wrong sometimes. That's how you find out what's right."]] },
      ],
      end: ["bullseye"], hat: "space",
    },
    // ================================================================= 10. THE COSMODROME (new)
    { id: "cosmo", world: "cosmo", num: 10, part: "Kazakhstan", name: "The Cosmodrome", blurb: "Snow on the steppe, the place where Sputnik began, and the Aeolus rocket on the pad.",
      letters: "LAUNCH", color: "#ff8a5a", music: "snow",
      arrive: [
        ["!", "cosmodrome", "stratt", "Kazakhstan. The cosmodrome. Aeolus launches in two days.", "Spell the launch site!"],
        ["aigerim", "Welcome! It is minus twenty. You will love it. Everybody loves it eventually."],
        ["voss", "I'm here to help. My aides can carry things. That's mostly what they do."],
        ["isla", "The Admiral's on our team now?"], ["grace", "Turns out bullseyes are very persuasive."],
      ],
      gotAll: [["isla", "L-A-U-N-C-H! Every letter, found in the snow."]],
      notYet: [["isla", "Six letters first! They're hiding all over the cosmodrome."]],
      stages: [
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "cosmo:0", type: "puzzle", title: "The Sputnik Museum", goal: "Every word lights up one country on the museum's great map of everyone who helped.", done: "The whole world, lit up!", music: "snow" },
          start: [["!", "sputnik", "aigerim", "This is where Sputnik began, in 1957. The very first satellite. It just went 'beep, beep, beep' and the whole world listened.", "Spell the first satellite!"], ["aigerim", "This map shows every country helping with Aeolus. Light them up, one by one."]],
          after: [["isla", "It's not one country saving the sun. It's everybody."], ["aigerim", "Solidarity. Yes. Now, the rocket."]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "cosmo:1", type: "puzzle", title: "Loading Aeolus", goal: "The crane lowers the Taumoeba canisters into the Aeolus probe. Every word loads one!", done: "Aeolus is loaded!", music: "tangled" },
          start: [["bek", "Canisters from Oregon! Careful, careful. These are the most important germs in the world."], ["rocky", "Rocky check every seal. Rocky very careful. Rocky also cold. Very cold. Rocky bubble heater on high."]],
          after: [["bek", "All loaded. Tomorrow, we fly."]] },
        { team: ["stratt", "grace", "rocky", "voss"], gate: true, enc: { plan: "cosmo:2", type: "puzzle", title: "Countdown", goal: "Every word is one 'GO' from one station. When they all say go, Aeolus flies!", done: "ALL STATIONS GO!", music: "show" },
          start: [["bek", "Launch control: poll the stations. Fuel?"], ["isla", "I'll spell each station's GO!"]],
          after: [["voss", "Ignition."], ["isla", "Go, Aeolus. Follow the path. Exactly."]] },
      ],
      end: ["launch"], hat: "lion",
    },
    // ================================================================= 11. THE SUN (new)
    { id: "sun", world: "control", num: 11, part: "The Sun", name: "Aeolus", blurb: "A long elliptical orbit, molten heat, a swarm of Astrophage, and a sun that's starting to dim.",
      letters: "SUNRISE", color: "#ffb84a", music: "show",
      arrive: [
        ["hale", "Welcome to mission control, Isla. That hologram in the middle is the real sun, live, right now. And that little gold dot is Aeolus."],
        ["!", "elliptical", "grace", "A long elliptical orbit. Too close and it melts. Too far and the Taumoeba never reach the Astrophage.", "Spell the shape of the orbit!"],
        ["rocky", "One shot. Only one."],
        ["isla", "Then we make it a good one."],
      ],
      gotAll: [["isla", "S-U-N-R-I-S-E. That's what we're bringing back."]],
      notYet: [["isla", "Seven letters first! A sunrise has seven letters. I checked."]],
      stages: [
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "sun:0", type: "puzzle", title: "The Long Ellipse", goal: "Aeolus swings around toward the sun. Every word fires one steering burn!", done: "Right on Isla's path!", music: "web" },
          start: [["hale", "Aeolus is approaching the first burn window."], ["isla", "Exactly on the numbers. Here we go."]],
          after: [["hale", "Wait. Solar flare! A big one. It's pushing Aeolus off course!"]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { type: "math", title: "The Solar Flare", goal: "Rocky measures the push in base six. Isla converts and fixes the path!", done: "Course corrected!", music: "guards",
            problems: [
              { q: "Rocky measures the flare's push: <b>13</b> in base six. How much is that in base ten?", a: 9, hint: "One six, three ones." },
              { q: "Isla fixes it with <b>3</b> equal burns. How much does each burn fix?", a: 3, hint: "9 split into 3 equal parts." },
              { q: "Aeolus is <b>42</b> days from the sun. The burn must happen after one sixth of the trip. On which day?", a: 7, hint: "42 divided by 6." },
              { q: "Rocky's final check: <b>55</b> in base six. Base ten?", a: 35, hint: "5 sixes is 30, plus 5." },
            ] },
          start: [["rocky", "Rocky measure push. Rocky say number in sixes. Small human say number in tens. Together!"], ["isla", "Together."]],
          after: [["hale", "Burns complete. Aeolus is back on the ellipse. That was beautiful."]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "sun:1", type: "puzzle", title: "Molten Heat", goal: "Closer to the sun than anything we've ever sent. Every word cools one panel of the heat shield!", done: "The shield holds!", music: "tangled" },
          start: [["grace", "Iridium and magnesium, almost molten. Rocky, the heat shield!"], ["rocky", "Rocky design shield. Shield good. But help shield anyway. Rocky nervous."]],
          after: [["hale", "Aeolus is in position. Opening the Taumoeba tanks... now."]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "sun:2", type: "battle", kind: "whack", foe: "The New Astrophage", title: "The Astrophage Swarm", goal: "Dark swarms of Astrophage on the sun! Tap the glowing cluster and spell its word to send the Taumoeba after it.", done: "The Taumoeba are spreading!", music: "guards" },
          start: [["grace", "There! Dark patches. That's the new strain. Point the Taumoeba at them!"]],
          after: [["hale", "The Taumoeba are multiplying. They're eating the Astrophage. They're... it's working."]] },
        { team: ["stratt", "grace", "rocky", "voss"], gate: true, enc: { plan: "sun:3", type: "puzzle", title: "The Sun Comes Back", goal: "Over months, the sun grows bright again. Every word is one week of light coming back!", done: "The sun is shining!", music: "home" },
          start: [["stratt", "It will take months. One week at a time. Watch."]],
          after: [["!", "relief", "isla", "If we'd waited even one more year, its warmth might have started to disappear for good. Mostly, I just feel...", "Spell the feeling!"], ["stratt", "I believe this calls for a party."], ["grace", "That's the first fun thing Stratt has ever suggested."]] },
      ],
      end: ["sunrise"], hat: "goldcrown",
    },
    // ================================================================= 12. THE PARTY (finale)
    { id: "party", world: "jpl", set: "party", num: 12, part: "Finale", finale: true, name: "The Sun Comes Back", blurb: "Cake, a piñata shaped like the sun, an initiation, and a Polaroid.",
      letters: "TEAM", color: "#ff7ab8", music: "feast",
      arrive: [
        ["isla", "The sun is warm again! It's December, and it's warm!"],
        ["grace", "Cake, a piñata shaped like the sun, and an official initiation ceremony. Stratt planned it. With a spreadsheet."],
        ["stratt", "Parties are just logistics with balloons."],
      ],
      gotAll: [["isla", "T-E-A-M. That's the whole equation, really."]],
      notYet: [["isla", "Four letters first! T, E, A, M."]],
      stages: [
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "party:0", type: "battle", foe: "The Sun Piñata", title: "The Piñata", goal: "Every word is one whack at the sun piñata!", done: "Candy everywhere!", music: "feast" },
          start: [["voss", "As the senior officer present, I will hold the stick. No. I'll let the young lady hold the stick. That's called growth."]],
          after: [["grace", "Okay. Everybody in a circle. It's time."]] },
        { team: ["stratt", "grace", "rocky", "voss"], enc: { plan: "party:1", unseen: 16, type: "puzzle", title: "The Initiation", goal: "The team's initiation bee: every word you haven't spelled yet, plus a few of the team's favorites!", done: "Isla is an honorary member of the team!", music: "show" },
          start: [["stratt", "The official initiation ceremony begins now. The candidate will spell."], ["grace", "It's the words you haven't spelled yet on this whole adventure. Rocky's idea."], ["rocky", "Every word. Rocky like complete data."]],
          after: [["grace", "A lab coat with your name stitched on the pocket. It's much too big. Every good scientist needs an apprentice."], ["rocky", "Isla not apprentice. Isla is math sorceress."], ["!", "duende", "isla", "In my abuela's stories there's a tiny magical trickster who shows up out of nowhere and changes everything.", "Spell the trickster!"], ["grace", "Then you're a duende. A duende with a graphing notebook."], ["!", "predecessor", "isla", "Someday I might be the one who came before some other kid with a notebook full of numbers.", "Spell the word for someone who came before!"], ["!", "polaroid", "stratt", "One more thing. A photograph. The kind that prints right away.", "Spell the camera!"]] },
      ],
      end: ["finale"], hat: "flowercrown",
    },
  ];

  // ------------------------------------------------------------------ cutscene captions
  var CINE = {
    intro: [
      "It was December in Scottsdale, and something was wrong with the sun. It rose a little paler every morning, like a lamp with a tired bulb.",
      "Far away, ninety-three million miles away, a new kind of Astrophage was eating sunlight. Nobody on Earth knew yet. Almost nobody.",
      "Isla was the kind of third grader who did long division for fun and kept her bookshelf in alphabetical order. She called herself curious.",
      "And one morning, a thick envelope arrived, with the Jet Propulsion Laboratory logo on the front, and her name in very official letters.",
    ],
    drive: [
      "They left Scottsdale before sunrise, with two umbrellas in the back seat and a box of frosted cookies on Isla's lap.",
      "Across the desert, the saguaros stood tall in the cold, pale light. Isla counted them in her head. Then in sixes, just for fun.",
      "By the time they reached Pasadena, a soft rain was falling. Forty percent, she thought. I was right to bring umbrellas.",
      "Ahead, under a striped awning, stood the gate of the Jet Propulsion Laboratory.",
    ],
    stratt: [
      "Then the door opened, and a tall woman with rigid posture and absolutely no smile walked in.",
      "She carried a gray folder marked TOP SECRET, and she looked at Isla the way a scientist looks at something important.",
      "\"Isla,\" she said. \"My name is Eva Stratt.\"",
    ],
    rocky: [
      "They walked down a long hallway beneath the main building, past a guarded perimeter of glass doors, into an enormous laboratory.",
      "In the middle stood a giant clear box with walls thicker than Isla's arm. Something inside it moved.",
      "A creature the size of a big dog, with a stony shell, five jointed legs, and no face at all. It tapped two legs together, and the air filled with music.",
      "Isla did not scream. She was much too busy being amazed.",
    ],
    storm: [
      "That afternoon, a phone rang in the basement lab. Stratt listened, said \"Understood,\" and hung up.",
      "\"A storm is heading for the Oregon wetlands. Fast. If it floods the Taumoeba reservoir, we lose a whole year of work.\"",
      "Grace grabbed his coat. Rocky rolled his bubble to the door. And Isla zipped up her backpack, with the thimble safe inside.",
      "Two hours later, they flew over a sea of dark firs, under clouds the color of bruises.",
    ],
    voss: [
      "Back at the lab, the peace ended with a loud interruption. A shiny black convertible roared into the parking lot.",
      "Out stepped Admiral Harlan Voss. Two rows of gleaming buttons. A frown that could curdle milk.",
      "Behind him hurried a whole battalion of aides, carrying binders, clipboards, and one very nervous coffee.",
    ],
    shuttle: [
      "Two days later, a small white shuttle stood on the pad, steaming in the cold. Grace had named it after Isla's lucky charm: the Thimble.",
      "\"I've never been to space,\" said Isla. \"I've been to space twice,\" said Grace. \"I don't recommend the first time.\"",
      "The engines thrummed. The ground shook. And then Earth fell away below them, blue and white and very, very small.",
      "Three days later, the Moon filled the window: gray, silent, and dotted with the white domes of the lunar research base.",
    ],
    bullseye: [
      "Probe A drifted wider and wider, and finally thudded down miles away in a dusty field the astronauts called the cemetery.",
      "Probe B arced across the black sky in a perfect curve, and landed right in the middle of the indigo crater.",
      "For one second, nobody breathed. Then the base exploded with cheering. Rocky clacked and whistled and spun in a circle.",
      "Stratt was sniffling. \"Moon dust,\" she said, even though they were inside a dome. Nobody argued with her.",
    ],
    launch: [
      "Before dawn on the steppe, the Aeolus rocket stood on the pad in a cloud of frozen breath, lit up like a lighthouse.",
      "\"Ignition,\" said Engineer Bek. And the world shook.",
      "Fire bloomed beneath it, brighter than anything Isla had ever seen. Slowly, then faster, then faster still, Aeolus climbed.",
      "Up through the clouds, up past the blue, up into the black, carrying the hungriest Taumoeba on Earth toward a tired sun.",
    ],
    sunrise: [
      "Out past Venus, Aeolus spread its golden shield and opened its tanks. The Taumoeba drifted out like green sparks.",
      "Over the next few months, they spread through the new Astrophage, eating it patch by patch.",
      "And slowly, one week at a time, the sun grew bright again.",
      "In Scottsdale, the frost melted off the cactus. In Pasadena, the rain stopped. Everywhere on Earth, people turned their faces up and felt warm.",
    ],
    finale: [
      "Before she left, they took a Polaroid: Isla in her giant lab coat, Grace with his arm around her shoulders, Rocky's leg pressed against the glass right next to her head.",
      "Isla taped it to the cover of her math notebook. Then her parents seemed to materialize in the lab doorway, grinning from ear to ear.",
      "\"So,\" said Dad. \"How was math camp?\"",
      "Isla thought about the sun, and Rocky, and the Moon, and one tiny mistake that almost cost the world everything. Someday she might be the predecessor for some other kid with a notebook full of numbers. The thought made her feel fierce and proud.",
      "\"It was okay,\" she said, grinning back. \"There was a lot of math.\"",
    ],
  };
  var SCENES = [["intro", "A Pale December Sun"], ["drive", "The Road to Pasadena"], ["stratt", "There Is No Math Camp"], ["rocky", "Meeting Rocky"], ["storm", "The Storm Warning"], ["voss", "The Admiral Arrives"],
    ["shuttle", "The Thimble"], ["bullseye", "The Bullseye"], ["launch", "Aeolus Launches"], ["sunrise", "The Sun Comes Back"], ["finale", "How Was Math Camp?"]];
  var CATCH = {};

  // everyone you can talk to gets a name for the dialog box
  Object.keys(NPCS).forEach(function (w) { NPCS[w].forEach(function (n) { if (!NAMES[n.id]) NAMES[n.id] = n.name; }); });
  return { WORLDS: WORLDS, NAMES: NAMES, COLORS: COLORS, CHEERS: CHEERS, CLUES: CLUES, POOLS: POOLS, NPCS: NPCS, QUESTS: QUESTS, QUEST_INTRO: QUEST_INTRO, CINE: CINE, SCENES: SCENES, CATCH: CATCH };
})();

// Spelling-bee words, wherever they turn up in the story, are shown bigger, bold and in colour.
window.beeHTML = (function () {
  var one = {}, multi = [];
  [].concat(TIERS.one, TIERS.two, TIERS.three).forEach(function (w) { w = w.toLowerCase().trim(); if (/\s/.test(w)) multi.push(w); else one[w] = true; });
  multi.sort(function (a, b) { return b.length - a.length; });
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  return function (text) {
    var s = esc(String(text)), marks = [];
    multi.forEach(function (ph) { var re = new RegExp("(^|[^A-Za-zÀ-ÿ])(" + ph.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![A-Za-zÀ-ÿ])", "gi"); s = s.replace(re, function (m, pre, w) { marks.push(w); return pre + "\u0001" + (marks.length - 1) + "\u0002"; }); });
    s = s.replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'\-]*/g, function (w) { var k = w.toLowerCase(); if (one[k]) return '<span class="bee">' + w + "</span>"; if (/'s$/.test(k) && one[k.slice(0, -2)]) return '<span class="bee">' + w.slice(0, -2) + "</span>" + w.slice(-2); return w; });
    return s.replace(/\u0001(\d+)\u0002/g, function (m, i) { return '<span class="bee">' + marks[+i] + "</span>"; });
  };
})();
