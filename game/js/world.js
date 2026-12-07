// world.js — the whole world of Gull Rock: scenes, hotspots, items, clues and lines.
// One clear job: data only. No rendering, no input, no logic lives here.

var GAME_TITLE = 'The Last Light of Gull Rock';

var ITEMS = {
  teapot:  { name: 'Warm Teapot',   glyph: '\u{1FAD6}', desc: 'A dented copper teapot, still warm from the stove.' },
  brassKey:{ name: 'Brass Key',     glyph: '\u{1F5DD}', desc: 'Heavy, cold, and stamped with a tiny lighthouse.' },
  rag:     { name: 'Clean Rag',     glyph: '\u{1F9F9}', desc: 'A soft rag, good for wiping soot off glass.' },
  oilCan:  { name: 'Oil Can',       glyph: '\u{1F6E2}', desc: 'Sloshes when you shake it. Lamp oil, sharp and clean.' },
  matches: { name: 'Dry Matches',   glyph: '\u{1F9E8}', desc: 'Bram\u2019s matches, kept dry in a waxed tin.' }
};

// Every hotspot: where it is, what verb it answers, where Mira stands to use it.
var SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    floorY: 428,
    spawn: { x: 640, y: 428 },
    hotspots: [
      { id: 'bram',       kind: 'talk', verb: 'Talk to', label: 'Bram, the old keeper',
        x: 940, y: 250, w: 120, h: 180, stand: { x: 880, y: 428 } },
      { id: 'teapot',     kind: 'take', verb: 'Take', label: 'Warm teapot',
        x: 470, y: 330, w: 70, h: 60, stand: { x: 500, y: 428 } },
      { id: 'rag',        kind: 'take', verb: 'Take', label: 'Clean rag',
        x: 560, y: 350, w: 60, h: 40, stand: { x: 580, y: 428 } },
      { id: 'drawer',     kind: 'take', verb: 'Open', label: 'Drawer',
        x: 700, y: 320, w: 90, h: 90, stand: { x: 740, y: 428 } },
      { id: 'fireplace',  kind: 'look', verb: 'Look at', label: 'Fireplace',
        x: 1050, y: 240, w: 130, h: 190, stand: { x: 1010, y: 428 } },
      { id: 'window',     kind: 'look', verb: 'Look at', label: 'Storm window',
        x: 90, y: 130, w: 150, h: 170, stand: { x: 170, y: 428 } },
      { id: 'doorGarden', kind: 'exit', verb: 'Go to', label: 'Door to the cliff garden',
        x: 1190, y: 220, w: 80, h: 210, stand: { x: 1160, y: 428 }, target: 'garden' }
    ]
  },
  garden: {
    name: 'Cliff Garden',
    floorY: 436,
    spawn: { x: 180, y: 436 },
    hotspots: [
      { id: 'shed',       kind: 'take', verb: 'Search', label: 'Tool shed',
        x: 90, y: 210, w: 170, h: 210, stand: { x: 190, y: 436 } },
      { id: 'well',       kind: 'look', verb: 'Look at', label: 'Old well',
        x: 520, y: 300, w: 120, h: 130, stand: { x: 580, y: 436 } },
      { id: 'lampPost',   kind: 'look', verb: 'Look at', label: 'Garden lamp',
        x: 800, y: 230, w: 80, h: 200, stand: { x: 830, y: 436 } },
      { id: 'lighthouse', kind: 'exit', verb: 'Enter', label: 'Lighthouse door',
        x: 1080, y: 120, w: 150, h: 310, stand: { x: 1120, y: 436 }, target: 'lantern' },
      { id: 'gateBack',   kind: 'exit', verb: 'Go to', label: 'Gate back to the cottage',
        x: 10, y: 260, w: 70, h: 170, stand: { x: 90, y: 436 }, target: 'cottage' }
    ]
  },
  lantern: {
    name: 'Lantern Room',
    floorY: 430,
    spawn: { x: 1120, y: 430 },
    hotspots: [
      { id: 'lamp',    kind: 'use', verb: 'Use', label: 'The great lamp',
        x: 560, y: 210, w: 160, h: 170, stand: { x: 640, y: 430 } },
      { id: 'lens',    kind: 'use', verb: 'Use', label: 'Sooty lens glass',
        x: 580, y: 120, w: 120, h: 90, stand: { x: 640, y: 430 } },
      { id: 'logbook', kind: 'look', verb: 'Read', label: "Keeper's logbook",
        x: 210, y: 300, w: 110, h: 110, stand: { x: 270, y: 430 } },
      { id: 'window',  kind: 'look', verb: 'Look at', label: 'Storm window',
        x: 900, y: 90, w: 170, h: 190, stand: { x: 960, y: 430 } },
      { id: 'stairs',  kind: 'exit', verb: 'Go down', label: 'Stairs to the garden',
        x: 1150, y: 230, w: 90, h: 200, stand: { x: 1150, y: 430 }, target: 'garden' }
    ]
  }
};

// Dialogue and narration. Bram remembers: his lines change once Mira warms him with tea.
var DIALOG = {
  intro: [
    { who: 'Narrator', text: 'Gull Rock, 23:40. The storm has killed the great lamp, and a ship is out there in the dark. You are Mira, the keeper\u2019s apprentice. Light the lamp before dawn.' },
    { who: 'Mira', text: 'The lamp is out. Bram will know what to do \u2014 he always does.' }
  ],
  bramCold: [
    { who: 'Bram', text: 'Mira? That you, girl? My bones are colder than the sea tonight. I can\u2019t think straight, let alone climb those stairs.' },
    { who: 'Mira', text: 'You\u2019re shivering, Bram. Let me warm you up first.' },
    { who: 'Bram', text: 'There\u2019s a warm teapot on the table. A cup of tea and I\u2019ll tell you everything \u2014 where the matches are, and the oil.' }
  ],
  bramTea: [
    { who: 'Mira', text: 'Here \u2014 hot tea, two sugars, just how you like it.' },
    { who: 'Bram', text: 'Ahh. That\u2019s the stuff. You\u2019re a good soul, Mira. Listen now, because I won\u2019t say it twice.' },
    { who: 'Bram', text: 'Take my matches \u2014 dry tin, coat pocket. The oil can is in the tool shed, outside. And the drawer by the fire holds the brass key to the lantern room.' },
    { who: 'Bram', text: 'Remember the keeper\u2019s order: oil before flame, and wipe that sooty lens clean before you strike a match. A dirty lens swallows light.' }
  ],
  bramAfter: [
    { who: 'Bram', text: 'Oil before flame, Mira. Clean lens before the match. Now go \u2014 the sea won\u2019t wait for us.' }
  ],
  noTeaYet: [
    { who: 'Mira', text: 'Bram is too cold to think. He keeps glancing at the teapot on the table.' }
  ],
  drawerLocked: [
    { who: 'Mira', text: 'The drawer sticks. One good tug \u2014 there. A heavy brass key, stamped with a tiny lighthouse.' }
  ],
  teapotTaken: [
    { who: 'Mira', text: 'The teapot is still warm. Bram will love this.' }
  ],
  ragTaken: [
    { who: 'Mira', text: 'A clean rag. Good for wiping soot off the lens glass.' }
  ],
  shedNote: [
    { who: 'Mira', text: 'Inside the shed: an oil can, still half full. And a note in Bram\u2019s hand: \u201cMatches \u2014 ask Bram. He never lets them out of his pocket.\u201d' }
  ],
  shedEmpty: [
    { who: 'Mira', text: 'The shed is empty now, except for cobwebs and the smell of rain.' }
  ],
  wellLook: [
    { who: 'Mira', text: 'The old well. Bram says it was dug before the lighthouse was built. The rope creaks in the wind.' }
  ],
  lampPostLook: [
    { who: 'Mira', text: 'The garden lamp is dark too. Everything on Gull Rock waits for the great lamp.' }
  ],
  fireplaceLook: [
    { who: 'Mira', text: 'The fire is low but alive. Bram stares into it like it owes him answers.' }
  ],
  windowCottage: [
    { who: 'Mira', text: 'Rain hammers the glass. Somewhere out there, a ship is looking for our light.' }
  ],
  windowLantern: [
    { who: 'Mira', text: 'From up here the whole black sea is visible \u2014 and no light anywhere on it. Not yet.' }
  ],
  logbook: [
    { who: 'Narrator', text: 'The logbook, in Bram\u2019s shaky hand: \u201cRule of the lamp: OIL before FLAME. A dry wick drinks nothing. Clean the lens first \u2014 soot eats light.\u201d' },
    { who: 'Mira', text: 'Oil before flame. Clean lens before the match. Got it.' }
  ],
  lampDark: [
    { who: 'Mira', text: 'The great lamp is cold and dark. The wick is dry, and the lens is black with soot.' }
  ],
  lampOiled: [
    { who: 'Mira', text: 'Oil glugs into the lamp. The wick darkens as it drinks. Now the lens \u2014 it\u2019s filthy with soot.' }
  ],
  lensCleaned: [
    { who: 'Mira', text: 'The rag comes away black, but the lens shines again. One strike of a match and the light returns.' }
  ],
  lampLit: [
    { who: 'Mira', text: 'The match catches \u2014 the wick blooms \u2014 and the great lamp wakes up, throwing its beam across the storm!' },
    { who: 'Narrator', text: 'Across the black water, a ship turns toward the light. Gull Rock keeps its promise for one more night.' }
  ],
  needOil: [
    { who: 'Mira', text: 'The wick is bone dry. A match would only scorch it. The lamp needs oil first.' }
  ],
  needClean: [
    { who: 'Mira', text: 'The lens is black with soot \u2014 a flame behind it would be swallowed. Clean it first.' }
  ],
  wrongItem: [
    { who: 'Mira', text: 'That won\u2019t help here. Think, Mira \u2014 what does this actually need?' }
  ],
  doorLocked: [
    { who: 'Mira', text: 'Locked. The brass key from the cottage drawer should open it.' }
  ],
  doorUnlocked: [
    { who: 'Mira', text: 'The brass key turns with a heavy clunk. The lantern room is open.' }
  ],
  shotLate: [
    { who: 'Mira', text: 'The lamp is oiled and the lens is clean. One strike of a match and the light returns.' }
  ]
};
