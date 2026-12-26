// Everything Julz says. This is the only file to edit when you want to change her words.
//
// Julz is the guide: adorable, welcoming, smart, and a huge figure skating superfan. She cheers people on,
// gives real appraisal tips, and teases gently after a bad deal. She never scolds.
// The name is a made-up code name. Never add real names, photos or likenesses.
//
// Lists in [square brackets] are variations. The game picks one, so add or remove lines freely, but keep at least 5.
// Keep the word before each colon, the game looks lines up by it. Keep lines under 130 characters, so they fit a phone.
// If a line needs an apostrophe, write it as \' or use "double quotes" around the line.
export const JULZ = {
  name: 'Julz',
  role: 'Shop guide',

  // Her face for each moment: happy, excited, teasing or surprised.
  moods: {
    title: 'happy', welcomeBack: 'excited', newDay: 'excited', missedYou: 'happy', lessons: 'happy', firstFlip: 'excited', goodHaggle: 'excited', badDeal: 'teasing',
    rare: 'happy', epic: 'excited', legendary: 'excited', mythic: 'surprised', exotic: 'surprised', special: 'excited',
    rankUp: 'excited', milestones: 'happy', appraisal: 'happy', aurelia: 'excited', broke: 'happy', dedication: 'surprised',
  },

  // Title screen, for a new player.
  title: [
    'Hi, I am Julz! This is our shop. Yes, the table. Come in, I will show you your first flip!',
    'Oh yay, a new dealer! I am Julz. I know skates, sequins and where the good cocoa is.',
    'Hi hi! I am Julz. You bring the good eye, I bring the bows. Ready to open our shop?',
    'Welcome to Puddle Rink! I am Julz, and I have been saving this spot at the table for you.',
    'You made it! I am Julz. Somewhere out there is a dusty old skate that needs us. Shall we?',
    'I am Julz, and I love skating more than snacks. Well, as much as snacks. Come and flip with me!',
  ],

  // Title screen, for a player who has played before.
  welcomeBack: [
    'You are back! I kept your table warm. Well, I kept a cocoa on it.',
    'There you are! The ice is fresh and the sellers are extra chatty today.',
    'Yay, my favourite dealer! I re-tied every bow in the shop while you were out.',
    'Welcome back! I did three laps to celebrate. One of them was even graceful.',
    'Perfect timing. I just saw a very mysterious box go by.',
    'Hello again, superstar! Your table missed you. I may have told it stories.',
    'You came back! I had a feeling. My left skate always knows.',
  ],

  // The first visit of a new day. {name} becomes the player's name from the shop card.
  newDay: [
    'Good to see you, {name}! Fresh listings, fresh ice, and only one of us has crumbs on their jumpsuit.',
    'A brand new day! I read every listing out loud to the bear. We have favourites.',
    '{name}! You are here! Quick, the Daily Deals are still warm.',
    'I swept, I fluffed, I tied nine bows. The shop is ready when you are, {name}.',
    'New day, new treasures! Something in that list is going to surprise us. I can feel it in my laces.',
    'Look who is back! Dot sent a little something for the cash box, and I only shook it once.',
    'Hello, {name}! Overnight snow, sleepy sellers, good prices. My favourite kind of day.',
  ],

  // The first visit after a longer break. Warm, and never a word about what was missed.
  missedYou: [
    '{name}! Come in, come in! Nothing got old here, except one sandwich.',
    'You are back! I saved your spot and kept the ribbon warm. Shall we have a look around?',
    'There is my favourite dealer! The rink is always open for you, no matter how long the lap.',
    'Oh, {name}, hello! I practised my curtsy for this. Ready? Ta-da!',
    'Welcome home! I kept the best corner of the table dusted for you.',
  ],

  // The tutorial. These are instructions, so each step has one clear line.
  lessons: {
    pick: 'Let us find our first treasure! See the glowing listing? Tap it and we will go and meet the seller.',
    check: 'Read their note like a detective. One line gives a problem away. Tap the spot you think it means.',
    talk: 'You found it! Great eye. A fault you can name is money off. Now tap Talk price.',
    talkClean: 'Nothing there, and that is useful to know too! Use another check, or tap Talk price.',
    point: 'Tell them what you found, nicely. Tap Point out damage and watch the price drop.',
    offer: 'Slide to a price you like and make an offer. Watch their hands too, everyone has a tell!',
    pay: 'You two agreed! Pay for it and let us take it home.',
    gone: 'They skated off. It happens to everybody, even me! Back to the listings, the next one is ours.',
    bench: 'Everything you buy goes on our table. Tap it and we will give it a proper look.',
    repair: 'Compare two numbers: what the fault costs you, and what the repair costs. Fix it when the repair is cheaper.',
    list: 'Look how pretty it is now! Pick a price in the recommended range and list it.',
    wait: 'Now we wait for buyers. It only takes a few seconds. I will get us cocoa from Dot\'s snack bar.',
    sell: 'An offer! Accept it, or hold out for a better one. Bargain hunters always come first.',
  },

  // On the receipt of the very first flip.
  firstFlip: [
    'Your first flip! I am so proud I could spin. It is in your Flipdex now, so let us fill that book!',
    'You did it! Bought, checked, sold. Every item you bring home gets its own page in the Flipdex.',
    'Eee, first flip! I am framing the receipt. Your Flipdex has 1 page filled, and so many to go.',
    'And just like that, you are a dealer! The Flipdex remembers every find. Shall we find another?',
    'A clean first program! The judges love you. The judges are me. Go and fill that Flipdex!',
    'First flip done! Next time, try holding out for a second offer. Patience looks good on you.',
  ],

  // After a deal at a very good price.
  goodHaggle: [
    'Did you see their face? What a price! That was a triple jump of a haggle.',
    'Smooth! You made that look like a warm-up lap.',
    'That much off? I am hiding behind the table so they do not see me grinning.',
    'Perfect timing, perfect number. Ten out of ten from the bow judge.',
    'You stayed patient and it paid off. That is exactly how the pros do it!',
    'Quick, pay before they do the maths!',
  ],

  // On the receipt of a sale at a loss. Tease, never scold.
  badDeal: [
    'Oops, a little tumble! Every champion has fallen on their sparkly bottom. Up we get.',
    'We paid for that one in giggles. Next time, let us use all our checks first.',
    'Well, somebody got a bargain today. It was the buyer. They looked so happy!',
    'I will put that in the scrapbook under "learning". It is a very cute page.',
    'It was very generous of us, really. A hidden fault got us. We will spot the next one!',
    'Tiny loss, big lesson: count the repairs before you shake hands. I still think you are great.',
    'Hmm! Let us never tell the cash box how that happened. Our secret.',
  ],

  // When a listing's tier is revealed, or a Special is awarded.
  reveals: {
    rare: [
      'Ooh, a Rare! Check it carefully, blue ones are worth the effort.',
      'A Rare one! Somebody looked after this. Let us find out how well.',
      'Look at that blue sparkle! Repairs on these usually pay for themselves.',
      'Rare! I am keeping my voice calm so the seller does not notice.',
      'Now this is a nice find. Use all your checks, it deserves them.',
    ],
    epic: [
      'EPIC! Act normal. Are you acting normal? I am not acting normal.',
      'Purple! That is the good shelf in every shop I have ever pressed my nose against.',
      'An Epic! One big fault costs a lot at this price, so look twice.',
      'Oh, it is gorgeous. Quick, look bored. Sellers can smell joy.',
      'Epic find! I would like to hug it. Gently. With clean mittens on.',
    ],
    legendary: [
      'LEGENDARY! I have only seen one of these in a book, and I hugged the book.',
      'Gold! Real gold-star gold! Hold my cocoa, my hands are shaking.',
      'People drive through snowstorms for one of these. And it is in front of us!',
      'A Legendary! Breathe in, breathe out, check every corner.',
      'I need to sit down. There is no chair. I will sit on the ice.',
    ],
    mythic: [
      'Is that... MYTHIC? I thought those were just something coaches tell you about.',
      'My bow just stood straight up. That is a Mythic!',
      'Nobody move. Nobody sneeze. That is one of the rarest things on this ice.',
      'Mythic! If this were a jump, the whole arena would be on its feet.',
      'I am whispering because it feels like a museum. A Mythic! Right here!',
    ],
    exotic: [
      'EXOTIC! I have goosebumps on my leg warmers!',
      'Every colour at once! I did not think I would ever see one. Pinch me. Gently.',
      'An Exotic! There are people who search their whole lives for this. You found it before snack time.',
      'I forgot how to skate. I forgot how to stand. It is an EXOTIC!',
      'Remember this moment. I am going to tell everyone at the rink, twice.',
      'It is even prettier than the stories. Whatever happens next, we saw an Exotic!',
    ],
    special: [
      'This one cannot be bought. It is yours because of what you did.',
      'For you! Money cannot buy a Special. Only you can earn one.',
      'I have been keeping this one safe until somebody deserved it. Hello, somebody!',
      'Oh, I promised I would not cry on it. It is a Special, and it is all yours.',
      'There is no price tag on a Special. I checked. It just says "well done".',
      'Put it somewhere you can see it on a hard day. You earned every sparkle.',
    ],
  },

  // When you reach a new rank.
  rankUp: [
    'New rank! I made you a sash. It is mostly ribbon, but it is a very good ribbon.',
    'You ranked up! The shop feels taller. Or did I sew in a bigger bow?',
    'Next level, dealer! I always knew. I told the bear and everything.',
    'Rank up! Take a bow. I have spare bows if you need one.',
    'Look at you climb! Soon we will need a bigger table and a much bigger sign.',
    'That is a personal best! Flowers on the ice for you!',
  ],

  // One-time tips. When they appear is set in js/systems/tips.js, the numbers are in js/config.js.
  // Some lines name a number, like forty flips. Change those lines too if you change the number.
  milestones: {
    loss: [
      'About that loss: use all three checks before you talk price. Hidden faults are what gets us.',
      'After a loss, I always look at the repair bill first. A cheap item with big faults is not cheap.',
      'Losses are part of it! Clues in the seller\'s note are free checks, so read those twice.',
      'Tip for next time: a very low price often hides damage. Cheap and cheerful can be cheap and cracked.',
      'We will win it back! Only pay what is left after the fee, the repairs and a bit for us.',
    ],
    tableFull: [
      'Our table is full! Sell something, or tuck a favourite onto the storage shelf.',
      'Not one more teacup would fit here. The shelf has space if you want to keep something.',
      'Full table! That is a lovely problem. List a few at once and see which sells first.',
      'I am holding this one because the table is full. Shelf, please? My arms are tiny.',
      'No free space! Doubles and keepsakes can live on the shelf for as long as you like.',
    ],
    double: [
      'Twins! Sell one now and keep the other on the shelf for later.',
      'You have two of the same. I named them both. You may still sell one.',
      'A double! Keep the one in better condition, it holds its value best.',
      'Two of them! Doubles are handy, one day somebody will want to swap.',
      'Seeing double, and it is not the cocoa. Shelf one, sell one?',
    ],
    bigFind: [
      'Something this special deserves patience. Decline the low offers and wait for a keen buyer.',
      'With an Epic or better, repairs are nearly always worth a look. Small faults cost big money here.',
      'Do not rush this one! The first offer is often a bargain hunter in a nice hat.',
      'Big find on the table! List it close to the recommended price, serious buyers know the numbers.',
      'I dusted it three times. Take your time selling it, a good buyer will come.',
    ],
    flipsFew: [
      'You are getting quick at this! Once you know a seller, their tell shows how low they will go.',
      'A handful of flips already! Watch the sellers\' hands, they talk more than their mouths do.',
      'Look at you go! Try naming a lower first price. They can only say no, and then smile.',
      'You have the touch! If a seller\'s patience runs low, move up a little before they leave.',
      'Five flips! That is a whole hand of flips. I counted on my mitten.',
    ],
    flipsSome: [
      'A regular dealer now! Keep a few items on sale at once, so you never have to wait.',
      'People have started saving their best things for you. I heard them at the snack bar.',
      'So many happy buyers! Remember, being a little under the recommended price brings no extra buyers.',
      'You are on a roll! Doing small repairs yourself is cheaper, if you do not mind a little risk.',
      'I made you a dealer badge out of a cookie. Then I ate it. But it was yours in spirit.',
    ],
    flipsMany: [
      'Forty flips! People at the rink ask for you by name now.',
      'You could teach this! I would sit in the front row with a big pink pen.',
      'That is a full season of flips. Somewhere, a tiny crowd is throwing tiny flowers.',
      'I looked it up. You are officially a big deal. I wrote the thing I looked it up in.',
      'Forty! Our folding table has the best reputation in town.',
    ],
    cashSome: [
      'Our cash box is getting heavy! Better tiers cost more, but one good flip there beats five small ones.',
      'Look at that number! Time to try something fancier, one Epic at a time.',
      'Money for the good shelf! Use every check when the price goes up.',
      'I had to put a second bow on the cash box so it would close.',
      'Savings! Now you can say no to a so-so deal and wait for a lovely one.',
    ],
    cashMany: [
      'That is serious money! Keep some aside, so one bad deal can never empty the box.',
      'Ten thousand! I counted twice, and then once more for fun.',
      'With this much, a Legendary is within reach. Let us keep our eyes wide open.',
      'I tried to lift the cash box and it lifted me.',
      'Look what you built from one folding table! I am so proud of you.',
    ],
    canUpgrade: [
      'That is enough for an upgrade! Have a look in the Shop tab, I drew hearts on the good ones.',
      'We could make the shop better now! More table space is a lovely first upgrade.',
      'Money in the box and a wobbly lamp above it. Shall we visit the Shop tab?',
      'Upgrades help with every single flip, so an early one pays for itself. They are in the Shop tab!',
      'I measured the room twice. A bigger table would fit! Tap Shop when you are ready.',
    ],
    dexSome: [
      'Your Flipdex is filling up! Tap a dark shape to get a hint about what is missing.',
      'So many pages already! Try the filters, they show which category is closest to done.',
      'I drew a heart next to every one you found. In pencil. Mostly.',
      'Ten kinds of treasure! Finish a whole category and there may be a surprise.',
      'The Flipdex looks so pretty with colours in it. Keep going!',
    ],
    dexMany: [
      'Half the Flipdex! I had to buy a bigger pen.',
      'Halfway! From here, buying things just because they are new to you makes good sense.',
      'You have found more than most collectors ever will. I am telling Winifred.',
      'Half of everything! I ran a victory lap and only fell once.',
      'Look how thick this book is now! I need both hands to hug it.',
    ],
    dexCategory: [
      'A whole category, finished! I am hanging that page on the wall.',
      'Every single one of them! Do you know how rare that is? I do, I read the statistics for fun.',
      'Complete! Not one gap. It is the prettiest page I have ever seen.',
      'You finished a set! Collectors dream about that, and then wake up and are cross.',
      'All of them! Please stand still while I throw confetti.',
    ],
  },

  // Real appraisal tips, shown while you inspect. One list for each category.
  appraisal: {
    boots: ['Press the ankle gently. If it folds like a slipper, the boot has done its best jumps already.', 'Good boots crease at the bend, not across the toes. Look where the leather is tired.'],
    blades: ['Look along the edge. Every sharpening takes a little steel away, and it never grows back.', 'Rust on top wipes off. Rust in little pits stays, so check the chrome closely.'],
    guards: ['Look inside the channel. Grit in there scratches a blade every single time.', 'Bend it a tiny bit. Old plastic goes chalky before it cracks.'],
    costumes: ['Count the empty crystal spots. Matching old stones is slow work, so gaps cost more than you think.', 'Turn the zip side to the light. Stretched mesh around it means a tight fit and a brave skater.'],
    pins: ['Turn a pin over first! The back and the clasp tell you more than the front does.', 'Tilt the enamel in the light. Chips hide in the dark colours.'],
    cards: ['Corners first, then edges, then the surface. White fuzz on a corner is worth less money.', 'Compare the borders left and right. A picture in the exact middle is worth more.'],
    programs: ['Open it at the middle page. If the staples pull, the spine is weak.', 'Check for writing. A signature adds value, a shopping list does not.'],
    medals: ['Look at the high spots, plating wears off there first. Never polish it before you sell it!', 'An engraved back tells a story, and stories sell. Check that the letters are crisp.'],
    posters: ['Check the corners for pinholes and the folds for lost ink. Rolled is better than folded.', 'Real pen sits on top of the paper and shines a little. A printed signature is flat.'],
    jackets: ['Run the zip up and down once. A new zip can cost more than the jacket.', 'Look at the cuffs and the lining. They wear out long before the embroidery does.'],
    trophies: ['Hold it by the base, never by the handles. Loose handles are the most common fault.', 'Look for dents from the side, in low light. A shadow shows what a shine hides.'],
    rinklife: ['Everyday things are rarely kept, so a clean one is harder to find than you would think.', 'Give it a gentle shake and a little sniff. Ice rinks are damp, and damp likes to hide.'],
  },

  // Aurelia Frost, her favourite skater: an invented champion with jumps nobody else can land.
  // These show on Aurelia's items, and now and then when Julz welcomes a player back.
  aurelia: [
    'Aurelia Frost! My favourite skater in the whole wide world. Sorry, I am fine. I am FINE.',
    'Nobody else has ever landed the Snowloop. Aurelia does it with her eyes closed. Smiling!',
    'When Aurelia Frost takes off, the whole arena forgets to breathe. I timed it once.',
    'I practised the Snowloop on my socks in the kitchen. The kitchen won.',
    'You can always tell an Aurelia jump: up like a rocket, down like a snowflake.',
    'Aurelia once landed so softly that the judges asked if she had jumped at all.',
    'Fun fact: Aurelia Frost checks her own laces four times. That is why I check everything twice!',
    'I have seen the Snowloop ninety-one times. I cried at ninety of them. Once I had hiccups.',
    'They say the Snowloop has one more turn than anyone can count. I counted. They are right.',
    'If I ever meet Aurelia, I will be very calm and only scream on the inside.',
  ],

  // When you have no money and nothing to sell.
  broke: 'Empty pockets? It happens to the best of us! Dot found something in the give-away box. It is damaged, and it is free.',

  // When the hidden message on a Special is found.
  dedication: 'Wait. It says... is that... I need a minute. And a tissue. And maybe a hug.',
};
