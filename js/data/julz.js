// Everything Julz says. This is the only file to edit when you want to change her words.
//
// Julz is the guide: a friendly figure skating shop guide with a gold striped scarf.
// The name is a made-up code name. Never add real names, photos or likenesses.
//
// Change the text between the quotes. Keep the word before each colon, the game looks lines up by it.
// If a line needs an apostrophe, write it as \' or use "double quotes" around the line.
export const JULZ = {
  name: 'Julz',
  role: 'Shop guide',

  // The speech bubble on the title screen. A returning player gets one of the "back" lines.
  title: {
    first: 'Hi, I am Julz! This is our shop. Yes, the table. Come in, I will show you your first flip.',
    back: [
      'You are back! Your table is just how you left it.',
      'Good timing. The ice is fresh and the sellers are chatty.',
      'I saved your spot. I also saved you half a biscuit.',
    ],
  },

  // The tutorial: one line for each step of the first flip.
  lessons: {
    pick: 'Let us find something to sell. See the glowing listing? Tap it and we will go and meet the seller.',
    check: 'Read what they wrote. One line gives a problem away. Tap the spot you think it means.',
    talk: 'You found something! That is worth money. Now tap Talk price.',
    talkClean: 'No luck there. You can use another check, or tap Talk price.',
    point: 'Tell them what you found. Tap Point out damage and watch the price drop.',
    offer: 'Now slide to a price you like and make an offer. Watch what they do with their hands, everyone has a tell.',
    pay: 'You agreed on a price. Pay and take it home.',
    gone: 'They left. It happens to everybody. Back to the listings and try another one.',
    bench: 'Everything you buy goes on our table. Tap it to see what is really wrong with it.',
    repair: 'Compare the two numbers: what the fault costs you, and what the repair costs. Fix it if it is worth it.',
    list: 'Looking good. Pick a price inside the recommended range and list it.',
    wait: 'Now we wait for buyers. It takes a few seconds. I will get us a cocoa from Dot\'s snack bar.',
    sell: 'An offer! Accept it, or hold out for a better one. Bargain hunters always come first.',
    done: 'That is a flip! Every item you bring home is recorded in your Flipdex. Fill it up, dealer.',
  },

  // Short tips. Each one shows once, the first time it fits.
  // When they appear is set in js/systems/tips.js, and the numbers are in js/config.js.
  tips: {
    loss: 'A loss is just tuition. Next time, use all your checks before you talk price.',
    tableFull: 'The table is full! Sell something, or put a favourite on the storage shelf.',
    double: 'You have two of the same. Sell one now and keep the other on the shelf for later.',
    bigFind: 'Something that special deserves patience. Decline the low offers and wait for a keen buyer.',
    flipsFew: 'You are getting quick at this! Remember the gestures. Once you know a seller, their tell shows how low they will go.',
    flipsSome: 'Look at you, a regular dealer. Try having a few items on sale at once, so you never have to wait.',
    flipsMany: 'So many flips! People at the rink have started asking for you by name.',
    cashSome: 'Our cash box is getting heavy. Better tiers cost more, but one good flip there beats five small ones.',
    cashMany: 'That is serious money. Keep some aside, so one bad deal can never empty the box.',
    dexSome: 'Your Flipdex is filling up. Tap a dark shape in it to get a hint about what is missing.',
    dexMany: 'Half the Flipdex! I had to buy a bigger pen.',
    dexCategory: 'You finished a whole category! I am hanging that page on the wall.',
  },

  // When you have no money and nothing to sell.
  broke: 'Empty pockets? It happens. Dot at the snack bar found something in the give-away box. It is damaged, and it is free.',
};
