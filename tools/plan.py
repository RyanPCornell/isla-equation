#!/usr/bin/env python3
"""Assign every one of the 450 bee words to exactly one place in the game:
a story beat (one word spelled inside a scene) or a challenge (about 11-12 words).
Writes js/plan.js. Prints any word that is missing or used twice."""
import json, re, subprocess, sys, collections

root = sys.argv[1]
words = json.loads(subprocess.check_output(["node", "-e", "global.window={};require('./js/words.js');console.log(JSON.stringify(window.WORDS))"], cwd=root))

# story beats: [chapter id, word, where]
BEATS = {
  "home": ["invite", "thimble", "december"],
  "gate": ["bifocals", "basement", "disappointment"],
  "selection": ["fictitious", "integrity", "rendezvous"],
  "meet": ["staccato", "cuddle"],
  "board": ["concentrate", "singularity"],
  "lunch": ["lullaby"],
  "wetlands": ["reservoir"],
  "admiral": ["insurrection", "precedent", "compromise"],
  "moon": ["indigo", "regolith"],
  "cosmo": ["cosmodrome", "sputnik"],
  "sun": ["elliptical", "relief"],
  "party": ["polaroid", "duende", "predecessor"],
}

C = collections.OrderedDict()
def ch(key, s): C[key] = s.split("|")

# ---- 1 HOME: Scottsdale, December morning
ch("home:0", "meticulous|granola|tissues|paper|sweater|cloak|knit|yarn|crocheted|buttons|puffy|pennies")          # packing the backpack
ch("home:1", "fundraiser|money|total|result|half|seventy|apple|peach|ginger|pancake|mustard|chips")               # the bake-sale cookies, kitchen
ch("home:2", "morning|breeze|spray|mist|winter|frozen|shivering|truck|holiday|safety|distance|cul-de-sac")         # forty percent chance of rain: loading the car
# ---- 2 THE GATE: Pasadena, JPL, rain
ch("gate:0", "awning|glaucoma|optometrist|examine|woven|cataract|pulmonary|neurological|hospital|nurse|illness|influenza")   # the guard's bifocals
ch("gate:1", "tiptoed|steps|down|darkness|shadows|narrow|echolocation|auditory|whistle|groan|voice|sound")       # down the echoing stairwell
ch("gate:2", "stragglers|lounge|late|always|wrong|afraid|fear|shy|alive|still|peer|remember")                   # twenty empty chairs
# ---- 3 THE SECRET SELECTION: the briefing room and the perimeter
ch("selection:0", "organism|elite|halloween|investment|salary|business|truant|adrenaline|stars|earth|alphabetical|source")   # the dimming sun file
ch("selection:1", "beneath|perimeter|permit|property|territory|civilian|sentinels|authority|legation|consulate|protectorate|dominion")   # the perimeter doors
ch("selection:2", "boycotting|prejudice|segregation|solidarity|integrity2|generosity|humble|truth|friend|heart|company|guide")   # the history report
# ---- 4 MEETING GRACE AND ROCKY: the big lab, the tank
ch("meet:0", "jovial|laughter|hello|speak|frequency|saxophone|a cappella|thrummed|vibrometer|sensilla|trichobothria|ototoxic")   # hello, small human (Rocky's chords)
ch("meet:1", "atmosphere|hypothermia|rigid|thermotaxis|endothermy|butane|kerosene|glycerin|electrolytes|generator|fire|heart2")   # xenonite and the ammonia tank
ch("meet:2", "compliment|clever|chitinous|claws|shell|body|leg|wings|tusk|inanimate|asymmetric|vibrissae")       # Rocky's workshop and his body
# ---- 5 THE PROBLEM ON THE WHITEBOARD
ch("board:0", "versus|persnickety|fickle|rebuttal|snarkiness|opposite|irascibility|trenchant|diffidence|grumpily|silly|riddle")   # Grace versus Rocky
ch("board:1", "incident|tractor|fertilizer|crack|dirt|barge|bush|pump|rod|crunch|trouble|frazzled")              # the incident (the farm model)
ch("board:2", "aeolus|iridium|magnesium|molten|duration|carefully|approximation|increments|calibrate|hypothesis|perpendicular|eureka")   # find the mistake
# ---- 6 LUNCH BREAK ON PLANET EARTH
ch("lunch:0", "tortillas|haddock|bratwurst|cutlery|glamorous|beans|quiche|arugula|prosciutto|mayonnaise|éclair|cuisine")     # the lunch tray
ch("lunch:1", "dictionary|calico|quail|pheasants|salamanders|chimpanzees|marlin|kelp|carrion|dachshund|albino|ridiculous")   # Grace's dictionary of Earth animals
ch("lunch:2", "schnauzer|caesar|arthritis|romerillo|arnica|senegal|japanese|amharic|krio|matrilineal|grandfather|gentle")    # family stories and lullabies
# ---- 7 THE OREGON WETLANDS (new)
ch("wetlands:0", "wetlands|oregon|newt|chickadee|mossy|sprout|juniper|forsythia|foliage|annelids|lemmings|flock")   # the boardwalk walk
ch("wetlands:1", "torrential|embankment|mortar|burlap|unrelenting|wind|sharp|easy|hurt|sick|wallowing|thirsty")     # the storm and the sandbag wall
ch("wetlands:2", "bioluminescence|lactobacillus|phenomenon|undulating|cerulean|stomatopods|porpoises|mysticetes|whale|seal|dive|drink")   # harvesting the glowing Taumoeba
# ---- 8 THE ADMIRAL
ch("admiral:0", "interruption|convertible|battalion|buttons2|lapels|gauntlets|imperial|parade|procession|annoyance|bellowed|beware")   # the battalion of aides
ch("admiral:1", "custody|suspension|reinstate|inferior|warrior|fascism|proclaim|desperate|preconception|irrelevant|psychological|euphemism")   # precedent (the argument)
ch("admiral:2", "collateral|diplomatically|apologetic|reassurance|alleviate|reluctance|decisively|prospective|tenuous|affinities|seminal|suggested")   # the compromise
# ---- 9 THE LUNAR RESEARCH BASE (new)
ch("moon:0", "lunar|monorail|panoramic|hemisphere|alabaster|cerulean2|palazzo|tallest|cliffs|footprints|soared|swift")   # the monorail stations
ch("moon:1", "geologist|chisel|exploratory|enigmatic|phantasmal|conspicuous|carve|dirt2|path|hiking|cabin|lovely")   # painting the crater indigo
ch("moon:2", "helium|synthetic|cartridge|megahertz|propeller|burnished|feed|lead|total2|medium|finish|relax")      # fueling the probes
ch("moon:3", "cemetery|hurdler|pentathlete|mascara|sniffling|piteously|bunny|rabbit|hopped|ran|shoot|return")      # the bullseye
# ---- 10 THE COSMODROME, KAZAKHSTAN (new)
ch("cosmo:0", "pamphlet|curriculum|eponymous|bildungsroman|predecessor2|tripoli|eritrea|addis ababa|sierra leone|delaware|pennsylvania|gloucester")   # the Sputnik museum (the map of the world)
ch("cosmo:1", "assemblage|self-sufficient|subscription|credenza|settee|stout|bamboo|dangle|smoothly|shift|inside|market")   # loading Aeolus
ch("cosmo:2", "inaugurate|conflagration|censers|frankincense|brazier|arsonists|presbyterian|cappadocia|aphrodite|acolyte|embodiment|charming")   # countdown and the launch
# ---- 11 AEOLUS AND THE SUN (new)
ch("sun:0", "ampulla|frequency2|panoramic2|seventy2|swift2|sparkle|shine|yellow|wind2|stars2|even|most")   # the long ellipse
ch("sun:1", "molten2|despondent|persistent|unrelenting2|finesse|modish|blithely|sauntered|canter|beasts|doberman|shar-pei")   # the heat shield
ch("sun:2", "arachnid|spiders|lizard|sloth|bogong moth|solenodon|leprosy|sputum|pathologically|innocuous|salicylic acid|spes phthisica")   # the Astrophage swarm
ch("sun:3", "disappear|materialize|conscious|unconscious|odorant|appetizing|quizzically|comprehensible|tangy|pearls|good|fine")   # the sun comes back
# ---- 12 THE PARTY
ch("party:0", "piñata|initiation|apprentice|sorceress|fierce|butterflies|mewling|sound2|come|cottage|hello2|year")   # the piñata
ch("party:1", "yakuza|chickadee2|alive2|library|indoors|rich|house|mouth|footprints2|entire|foolish|spray2")       # the initiation bee (plus every word never spelled)

listed = []
for k, v in C.items():
    for w in v:
        w2 = re.sub(r"\d+$", "", w)
        listed.append((k, w2, w))
beatw = [w for b in BEATS.values() for w in b]
used = collections.Counter([w for _, w, raw in listed if raw == w] + beatw)
wordset = set(words)
bad = [w for w in used if w not in wordset]
print("not on list:", bad)
dups = [w for w, n in used.items() if n > 1]
print("used twice:", dups)
missing = [w for w in words if w not in used]
print("missing (%d):" % len(missing), missing)

plan = collections.OrderedDict()
for k, v in C.items():
    plan[k] = [w for w in v if w in wordset and not re.search(r"\d$", w)]
tot = sum(len(v) for v in plan.values()) + len(beatw)
print("total", tot, "challenges", len(plan), "sizes", sorted(collections.Counter(len(v) for v in plan.values()).items()))
out = "// Generated by plan.py: every one of the 450 bee words has exactly one home in the game.\n"
out += "// BEATS are spelled inside story scenes; PLAN lists each challenge's own words.\n"
out += "window.PLAN = " + json.dumps(plan, ensure_ascii=False, indent=0).replace("\n", "") + ";\n"
out += "window.BEATS = " + json.dumps(BEATS, ensure_ascii=False) + ";\n"
open(root + "/js/plan.js", "w").write(out)
