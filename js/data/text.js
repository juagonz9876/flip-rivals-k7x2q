// Every line the game says. Clues are written so a careful reader can match them to a spot.
const s = (label, minor, major, critical, ...clues) => ({ label, faults: { minor, major, critical }, clues });

export const SPOTS = {
  corners: s('Corners', 'Soft corner', 'Bent corner', 'Corner torn off', 'Lived in a pocket for a week or so.', 'One tip is not as sharp as the others.'),
  edges: s('Edges', 'Light whitening', 'Chipped edge', 'Trimmed edge', 'Got shuffled a lot without a sleeve.', 'A little white showing around the outside.'),
  surface: s('Surface', 'Fine scratches', 'Deep scratch', 'Water damage', 'Looks best if you do not tilt it to the light.', 'Something may have been spilled near it once.'),
  centering: s('Centering', 'Slightly off center', 'Badly off center', 'Miscut', 'The border looks thicker on one side to me.', 'The print sits a bit to the left.'),
  back: s('Back', 'Small print line', 'Crease on the back', 'Glue on the back', 'It was in an album, the sticky kind.', 'I only took a photo of the front, sorry.'),

  screen: s('Screen', 'Scratched glass', 'Dead pixels', 'Cracked panel', 'You stop noticing the line after a day.', 'Always used it without a protector.'),
  battery: s('Battery', 'Tired battery', 'Will not hold a charge', 'Swollen battery', 'Works great while it is plugged in.', 'Best to keep a charger close.'),
  port: s('Charge port', 'Dusty port', 'Loose port', 'Burnt port', 'The cable has to sit at the right angle.', 'Wiggle the plug and it charges fine.'),
  buttons: s('Buttons', 'Sticky button', 'Dead button', 'Shorted controls', 'Press firmly and it responds.', 'One of the controls has a mind of its own.'),
  casing: s('Casing', 'Scuffed shell', 'Dented housing', 'Cracked housing', 'It took one small tumble, nothing serious.', 'Some marks on the outside from storage.'),
  speaker: s('Speaker', 'Slight buzz', 'One side is quiet', 'Blown driver', 'Sounds good at low volume.', 'There is a buzz on bass, probably the song.'),
  lens: s('Lens', 'Light haze', 'Scratched lens', 'Cracked lens', 'A wipe should clear up the foggy bit.', 'The glass has seen some weather.'),
  hinge: s('Hinge', 'Squeaky hinge', 'Loose hinge', 'Snapped hinge', 'Does not stay where you put it, but it opens.', 'Creaks a little when it moves.'),
  strap: s('Strap', 'Worn strap', 'Split strap', 'Broken strap pin', 'Fits best if you are gentle putting it on.', 'I wore it to the gym every day.'),
  sensor: s('Sensor', 'Needs calibrating', 'Reads wrong', 'Dead sensor', 'The readings are a bit creative.', 'It gets confused in low light.'),
  earpads: s('Ear pads', 'Flattened pads', 'Peeling pads', 'Torn pad mount', 'You may find small black flakes, just brush them off.', 'Very broken in, very comfy.'),
  motor: s('Motor', 'Noisy motor', 'Weak motor', 'Seized motor', 'It leans a little to one side when it starts.', 'Met a tree once. The tree won.'),
  gimbal: s('Gimbal', 'Slight wobble', 'Jittery gimbal', 'Broken gimbal', 'Footage has a handmade feel.', 'The picture shakes until it warms up.'),

  bearing: s('Bearing', 'Dry bearing', 'Worn bearing', 'Seized bearing', 'There is a hum, but only when it spins.', 'Turns fine once you get it going.'),
  wiring: s('Wiring', 'Frayed wire', 'Bad connector', 'Burnt harness', 'My cousin did the electrical side.', 'Some tape on the leads, it is neat tape.'),
  mounts: s('Mounts', 'Stripped bolt hole', 'Bent bracket', 'Broken bracket', 'Missing a bolt, any hardware store has them.', 'Took some persuasion to get it off.'),
  seals: s('Seals', 'Dry seal', 'Leaking seal', 'Blown seal', 'Leaves a small mark on the bench overnight.', 'Wipe it down first, it gets a bit damp.'),
  bulb: s('Bulb', 'Dim bulb', 'Flickering bulb', 'Dead projector', 'Fine for daytime driving.', 'Takes a moment to reach full brightness.'),
  fins: s('Fins', 'A few bent fins', 'Crushed fins', 'Fins rotted away', 'A few stones hit the front of it.', 'Someone pressure washed it a little too close.'),
  core: s('Core', 'Partly blocked', 'Heavily blocked', 'Burst core', 'Flow is a bit slow, a flush should do it.', 'It rattles when you shake it.'),
  tank: s('End tank', 'Hairline mark', 'Slow leak', 'Split tank', 'I topped it up now and then.', 'There is a pink stain down one side.'),
  welds: s('Welds', 'Rough weld', 'Cracked weld', 'Separated joint', 'A friend with a welder touched it up.', 'It ticks at idle, gives it character.'),
  rust: s('Metal', 'Surface rust', 'Deep rust', 'Rusted through', 'Came off a car that lived by the sea.', 'The orange color is mostly dust.'),
  spring: s('Spring', 'Faded coating', 'Sagging spring', 'Cracked spring', 'One corner sat lower than the rest.', 'Has carried some heavy loads.'),
  threads: s('Threads', 'Dirty threads', 'Damaged threads', 'Seized collar', 'I never changed the height, it did not want to.', 'Bring some penetrating oil.'),
  rotor: s('Rotor', 'Light scoring', 'Warped rotor', 'Cracked rotor', 'The pedal shakes a tiny bit at speed.', 'Did two track days, that is all.'),
  piston: s('Piston', 'Sticky piston', 'Uneven piston', 'Seized piston', 'One pad wore faster than the other.', 'It pulls left, but so do most cars.'),
  fabric: s('Fabric', 'Stained fabric', 'Torn bolster', 'Rotten fabric', 'The dog liked it too.', 'Seat cover included, best to leave it on.'),
  foam: s('Foam', 'Flat foam', 'Collapsed foam', 'Foam falling out', 'You sit nice and low in it.', 'Has taken the shape of its last owner.'),
  rails: s('Rails', 'Stiff rails', 'One rail stuck', 'Bent rails', 'I had it set to my height and never moved it.', 'Slides if you lean into it.'),
  blades: s('Blades', 'Dusty blades', 'Chipped blade', 'Shattered wheel', 'The air filter was off for a while.', 'It makes a new sound at the top end.'),
  shaft: s('Shaft', 'Slight play', 'Too much play', 'Snapped shaft', 'It has a little wiggle, they all do.', 'Smoked a bit on cold mornings.'),
};

export const SELLERS = {
  casual: {
    intro: ['Clearing out the spare room.', 'Do not use this any more.', 'Bought it, liked it, moved on.'],
    outro: ['Open to sensible offers.', 'Pick up any evening.', 'Message me if you have questions.'],
    hello: ['Hi! Take a look, no rush.', 'Hey, come in. It is on the table.'],
  },
  rush: {
    intro: ['Moving on Saturday, this has to go.', 'Need it gone today.', 'Flight tomorrow, cannot take it.'],
    outro: ['First one here gets it.', 'Priced to sell fast.', 'Please be quick.'],
    hello: ['Great, you are here. I have ten minutes.', 'Hi, the van is outside. Shall we?'],
  },
  collector: {
    intro: ['From my personal collection.', 'Looked after with care for years.', 'One owner, and I have the notes to prove it.'],
    outro: ['I know what it is worth.', 'Only for someone who will appreciate it.', 'No silly offers, please.'],
    hello: ['Please hold it by the sides.', 'Take your time. Details matter.'],
  },
  reseller: {
    intro: ['One of several in stock.', 'Clean unit, tested by us.', 'Popular item, going fast.'],
    outro: ['Deals on two or more.', 'Price is close to market.', 'More on my page.'],
    hello: ['Welcome. Yes, that is the one from the ad.', 'Hey boss, good choice.'],
  },
  sketchy: {
    intro: ['works 100% trust me', 'no box no papers no questions', 'selling for a friend'],
    outro: ['cash only', 'no returns!!', 'meet behind the car wash'],
    hello: ['You came alone? Good. Here it is.', 'Quick look, yeah? I am parked badly.'],
  },
};

export const NAMES = ['Ash', 'Bexley', 'Cato', 'Dune', 'Ember', 'Fenn', 'Gale', 'Harlow', 'Indigo', 'Juno', 'Kit', 'Lux', 'Marlow', 'Nico', 'Onyx', 'Pax', 'Quill', 'Remy', 'Sage', 'Tate', 'Umber', 'Vale', 'Wren', 'Zephyr'];

export const VARIANTS = {
  cards: { common: '', uncommon: 'Foil', rare: 'Gold foil' },
  electronics: { common: '', uncommon: 'Plus', rare: 'Limited edition' },
  parts: { common: '', uncommon: 'Sport', rare: 'Race spec' },
};

export const REPLIES = {
  accepted: ['Deal. It is yours.', 'Alright, you have got it.', 'Fine by me. Deal.'],
  refused: ['Close, but not quite. I could do {ask}.', 'Hmm. Meet me at {ask}?', 'You are nearly there. {ask}.'],
  low: ['That is too low for me. {ask}.', 'I cannot do that. {ask} is fair.', 'No, sorry. {ask}.'],
  insult: ['Are you serious? {ask}.', 'Come on, that is an insult. {ask}.'],
  left: ['I am done here. Good luck.', 'You are wasting my time. Bye.'],
  pointOut: ['Oh. I did not know about that. {ask}, then.', 'Really? I never noticed. I can do {ask}.'],
  pointOutAware: ['Yeah, I was hoping you would miss that. {ask}.', 'Alright, you got me. {ask}.'],
  cashNow: ['Cash in hand? I am listening.'],
  callback: ['Wait! {ask}, final price.', 'Hold on. {ask}, and that is it.'],
  letGo: ['Suit yourself. Someone else will take it.'],
};
