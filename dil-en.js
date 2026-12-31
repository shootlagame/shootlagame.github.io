/* English. This file is also the template for translators: same keys everywhere, comments and length limits live only here.
   RULES  Short, playful, sentence case, the way people talk on a court; translate the idea, not the words.
          {n}, {ad}... are filled in by the game: keep each one, move it freely. <b> and <br> stay as they are.
          Any entry may become {one: '...', other: '...'} (plus many/few if the language needs it); the form is chosen by {n}.
          "max N" is a hard limit in characters, counted with placeholders filled by a typical value. Checked by: node deneme/dil.js
          The font has no non-breaking space, no arrows and no dotted capital I. Use normal spaces, ' or ’, and "…" as one character.
   NAMES  Characters and rivals are nicknames: pick a natural local nickname with the same idea, keep Robo.
   TERMS  yildiz = star (common currency), elmas = gem (rare currency), seri = streak (baskets in a row), pota = hoop, temiz = swish (touches nothing),
          feyk = pump fake, kolluk = armband that shows your rank, izi = trail behind the ball. */
export default {
  sayi: {
    ondalik: '.', // decimal mark
    binlik: ',', // thousands mark
    yuzde: '{n}%',
  },
  genel: {
    oyunAd: 'Shootla', // name of the game: browser tab, home screen icon. max 14
    altAd: 'Street basketball', // subtitle, shown under the logo until there is a record. max 20
    kapat: 'Close', // button. max 12
    tamam: 'OK', // button. max 12
    anaSayfa: 'Home', // button, half width. max 14
    oyna: 'Play', // the big button. max 8
    tekrar: 'Play again', // big button on the end card. max 11
    sen: 'You', // scoreboard, when the player has no name. max 8
    ve: ' and ', // joins two prizes, keep the spaces
    rekor: 'Best {n}', // small, under the logo. max 14
    enIyin: 'Your best', // under a star, half a card wide. max 11
    yildiz: {one: '{n} star', other: '{n} stars'}, // max 14
    elmas: {one: '{n} gem', other: '{n} gems'}, // max 14
    puan: {one: '{n} point', other: '{n} points'},
    ses: 'Sound', // toggle button with icon, half width. max 10
    sessiz: 'Muted', // same button when off. max 10
    titresim: 'Vibration', // toggle button with icon. max 11
    duraklat: 'Pause game', // screen reader
    yildizlarin: 'Your stars', // screen reader
    elmaslarin: 'Your gems', // screen reader
    yer: '{saha}, with {kar}', // court and character: "Beach, with Tower"
    adinYaz: 'Enter your name', // placeholder in the name box. max 17
    sahaAd: 'Court: {saha}', // short notice. max 24
    nasil: 'How to play', // button, half width. max 16
  },
  ev: {
    saha: 'Basketball court', // screen reader
    sahaSec: 'Courts', // small picture button. max 9
    onceki: 'Previous character', // screen reader
    sonraki: 'Next character', // screen reader
    ozellik: 'Traits', // screen reader
    kodGir: 'Enter code', // button, a third of a panel. max 13
    dukkan: 'Shop', // bottom button. max 10
    gorevler: 'Goals', // bottom button and panel title: small tasks. max 10
    rank: 'Rank', // bottom button. max 10
    rankin: 'Your rank: {ad}, {n} points. Records and trophies', // screen reader
    ac: 'Unlock', // button, followed by a star and the price. max 9
    onceDene: 'Try first', // small button next to a locked character. max 14
    oynaKip: 'Play: {kip}', // screen reader
    acilir: 'Unlock {ad} for {n} stars', // screen reader
    kilitli: '{ad} is locked, {n} more stars needed', // screen reader
    kipDegistir: 'Game mode: {kip}. Change', // screen reader
    dene: 'Try {ad} in a shootaround', // screen reader
  },
  ayar: {
    baslik: 'Settings', // panel title. max 16
    dil: 'Language', // small heading over the language buttons. max 16
  },
  olcum: { // trial version only: the player reads and sends a short report
    dugme: 'Send my results', // max 26
    ne: 'Copy this and send it to whoever sent you the game. No name, nothing leaves on its own.', // max 90
    gonder: 'Copy', // max 14
    kopyalandi: 'Copied. Now paste it into a message.', // max 60
    hatirlat: 'Thanks for testing! Could you copy this and send it to whoever sent you the game?', // max 90
    gun: 'Played {n} of {hepsi} days, opened {ac} times', // max 60
    sure: '{n} minutes in total', // max 40
    oyun: '{n} games, {k} left early', // max 40
    kar: 'Played as: {ad}', // max 34
    saha: 'Courts: {ad}', // max 34
    acik: 'Characters: {n}/{hepsi}', // max 30
    mac: 'One-on-one: {n} wins in {hepsi} games', // max 56
    gunGun: 'day: games / minutes', // max 34
    kayitYok: 'This phone does not keep the save', // max 40
  },
  kip: {
    baslik: 'What to play?', // panel title, one line. max 18
    ilk: 'Start here', // tag on the first mode for a new player. max 14
    basla: 'Start', // big button. max 12
    geri: 'Back', // max 12
    rakipSec: 'Pick a rival', // button, a third of a panel. max 13
    ana: {ad: 'Last Second', ne: 'Shoot until the clock runs out', kart: 'Beat the clock. Every basket adds time.', adim: ['Pull back, aim, let go.', 'You have 24 seconds. Every basket adds time.', 'Score as much as you can before it runs out.']}, // ad max 16, ne max 40, kart max 60
    mac: {ad: 'One-on-one', ne: 'Shoot for 24 sec, block for 24', kart: 'A match against the computer. Shoot, then block.', adim: ['You shoot for 24 seconds.', 'Then your rival shoots. When their arm goes up, tap to jump and block.', 'Whoever has more points wins.']}, // ad max 16, ne max 44, kart max 60
    hafta: {ad: 'Weekly court', ne: 'This week’s hoops are the same for all', kart: 'Same hoops for everyone. Beat your friend’s score.', adim: ['You play against the clock. Every basket adds time.', 'Character, court and hoops are the same for everyone this week.', 'Then send your score and let a friend try to beat it.']}, // a new court every week. ad max 16, ne max 40, kart max 60
    cilgin: {ad: 'Crazy rules', ne: 'The rule changes every 3 baskets', kart: 'Beat the clock, but the rule changes every 3 baskets.', adim: ['You play against the clock. Every basket adds time.', 'The rule changes every 3 baskets: giant hoop, three balls, wind...', 'Score as much as you can before time runs out.'], not: 'Just for fun'}, // not: shown until there is a record. ad max 16, ne max 40, kart max 60, not max 13
    serbest: {ad: 'Shootaround', ne: 'No clock. Try the perfect shot', kart: 'No clock, no rival. Practice as long as you like.', adim: ['No clock, shoot as much as you want.', 'Pull back and let go when the ring closes on the ball.', 'Green means a perfect shot.']}, // practice without a clock. ad max 16, ne max 40, kart max 60
    galibiyet: {one: '{n} win', other: '{n} wins'}, // max 13
    enIyin: 'Best {n}', // max 13
  },
  cilgin: { // crazy mode: names of the rules, one of them is active at a time
    kural: { // on a small badge under the clock
      devpota: 'Giant hoop', // the hoop is twice as big. max 16
      devtop: 'Giant ball', // the ball is huge. max 16
      ay: 'Moonwalk', // low gravity, the player floats. max 16
      firtina: 'Wild wind', // strong side wind. max 16
      balon: 'Flying hoop', // the hoop hangs from balloons and drifts. max 16
      ikipota: 'Double hoop', // two hoops, either one counts. max 16
      uctop: 'Triple ball', // every shot throws three balls. max 16
      zipzip: 'Bouncy floor', // the ball may bounce off the floor and still go in. max 16
      minik: 'Tiny player', // the player shrinks. max 16
      gece: 'Lights out', // dark court, only the ball and the hoop are lit. max 16
    },
    ne: { // on the big card, under the name: one line that says what to do. every line max 30
      devpota: 'Huge rim. Go for it!',
      devtop: 'Huge ball, wide rim',
      ay: 'The ball floats down slowly',
      firtina: 'Aim into the wind',
      balon: 'It drifts, so time your shot',
      ikipota: 'Shoot at either one',
      uctop: 'One shot, three balls',
      zipzip: 'Off the floor counts double',
      minik: 'You shrank, so aim higher',
      gece: 'Only ball and hoop light up',
    },
    sekti: 'Off the bounce!', // comic lettering under the points: scored after a bounce, counts double. max 15
  },
  kural: {
    sokak: 'The rules you know', // max 32
    plaj: 'Windy, and sand kills the bounce', // max 34
    cati: 'Hoop moves sooner, with extra time', // max 34
    ay: 'Low gravity, the ball floats', // max 34
  },
  gorev: {
    aldin: 'Prize claimed',
    temiz: {one: 'Hit {n} swish', other: 'Hit {n} swishes'}, // task texts: one line, max 34
    temizNot: 'Nothing but net: no rim, no backboard', // max 48
    seri: 'Build a streak of {n}', // max 34
    yildiz: {one: 'Grab {n} star in the air', other: 'Grab {n} stars in the air'}, // max 34
    son: {one: 'Score at the buzzer', other: 'Score {n} times at the buzzer'}, // max 34
    super: {one: 'Use your power {n} time', other: 'Use your power {n} times'}, // max 34
    uzak: {one: 'Make {n} long shot', other: 'Make {n} long shots'}, // max 34
    basket: {one: 'Make {n} basket in one game', other: 'Make {n} baskets in one game'}, // max 34
    pano: {one: 'Make {n} bank shot', other: 'Make {n} bank shots'}, // off the backboard. max 34
    saat: {one: 'Catch {n} clock in the air', other: 'Catch {n} clocks in the air'}, // max 34
    puan: 'Score {n} points in one game', // max 34
    haftaBasket: 'Make {n} baskets this week', // max 40
    haftaTemiz: 'Hit {n} swishes this week', // max 40
    haftaUzak: 'Make {n} long shots this week', // max 40
    haftaSuper: 'Use your power {n} times this week', // max 40
    tamam: '{gorev}: done, <b>+{n} stars</b>', // corner notice; {gorev} is one of the tasks above
    haftaTamam: 'Weekly goal done: <b>+{n} gems</b>', // corner notice
  },
  oyun: {
    ipucu: 'Pull back, aim, let go', // max 34
    serbest: 'No clock', // where the clock usually is, no time limit. max 10
    super: 'Power: {ad}', // screen reader
    blok: 'Blocked!', // comic lettering on the court, for you and against you. max 9
    sonSaniye: 'Buzzer beater!', // the biggest comic lettering: scored after the buzzer. max 15
    uzaktan: 'From downtown!', // comic lettering under the points: long shot. max 15
    mukemmel: 'Perfect!', // comic text, perfect release. max 14
    halka: 'Let go when the ring closes on the ball', // toast at the start of free play. max 44
    tertemiz: 'Swish!', // comic lettering under the points: touched nothing. max 15
    yildiz: '+1 star', // comic lettering. max 11
    sn: '+{n} sec', // comic lettering, seconds won. max 9
    ikiKat: '2× ball', // comic lettering: this ball counts double. max 13
    birDaha: 'Go again!', // comic lettering: a missed ball comes back to your hands, nothing lost. max 14
    saatDondu: 'Clock froze!', // comic lettering in Crazy rules, no defenders there: Dino's roar stops the clock for 3 seconds. max 14
    seriBitti: 'Streak over', // small, under the score. max 14
    basarim: 'Trophy: <b>{ad}</b>', // corner notice
    kural: '{saha}: <b>{kural}</b>', // corner notice
  },
  dur: {
    baslik: 'Timeout', // title of the pause panel. max 16
    devam: 'Resume', // big button. max 14
    bastan: 'Start over', // button, half width. max 16
    not: 'If you leave, this score counts', // max 50
  },
  son: {
    yeniRekor: 'New record!', // max 18
    azKaldi: {one: '{n} point off your best', other: '{n} points off your best'}, // above a bar, only when at least half way there. max 32
    esit: 'You matched your best!', // same bar, score equals the record. max 26
    ozet: {one: '{n} basket, longest streak {seri}', other: '{n} baskets, longest streak {seri}'}, // max 40
    girmedi: 'No luck this time', // no basket at all. max 20
    ogut: 'Pull further to shoot further. The dots show where the ball will go.', // max 90
    kaldi: {one: '{n} star to your next character', other: '{n} stars to your next character'}, // max 48
    acabilirsin: 'You can unlock a new character on the home screen', // max 60
    toplam: {one: '{n} basket so far', other: '{n} baskets so far'}, // all time. max 44
    acilabilir: 'New character ready', // small link. max 30
    ayrinti: 'Details', // small link. max 16
  },
  hata: {
    genel: 'Error: {m}',
    mac: 'The match could not start. {m}',
  },
  ders: { // first game tips, balloon of at most two lines
    sut: 'The dots show the ball’s path. Get it over the rim', // max 56
    basket: 'That’s your clock. Every basket adds time', // max 56
    yildiz: 'Streak prize! Hit the star with your ball', // max 56
    saat: 'Hit the clock with your ball to win time', // max 56
    ikiKat: 'A ball that hits this scores double', // max 56
    savunma: 'Here’s a defender. Shoot over the top', // max 56
    super: 'Power ready, tap it', // max 40
    seri: 'Make 4 in a row to win a prize', // max 56
    carpan: 'Keep the streak going to multiply your points', // max 56
  },
  rehber: { // guide with pictures. b: heading, m: two or three short lines
    baslik: 'How to play', // max 22
    sonraki: 'Next', // big button. max 14
    basla: 'Learn by playing', // same button on the last page. max 18
    sut: {b: 'Take the shot', m: 'Pull your finger back and let go. The dots show the ball’s path.'}, // b max 24, m max 90
    sure: {b: 'Beat the clock', m: 'You have 24 seconds. Every basket buys a little more.'}, // b max 24, m max 90
    seri: {b: 'Build a streak', m: '4 in a row brings a star, 8 brings a 2× ball. Miss and your streak resets.'}, // b max 24, m max 95
    odul: {b: 'Hit the prizes', m: 'If your ball touches the star or the clock, it’s yours.'}, // b max 24, m max 90
    super: {b: 'Use your power', m: 'Baskets fill it up. When it glows yellow, tap it.'}, // b max 24, m max 90
    mac: {b: 'Go one-on-one', m: '24 seconds to shoot, 24 to block. Tap when your rival jumps.'}, // b max 24, m max 90
  },
  mac: { // one-on-one match
    baslik: 'One-on-one', // max 18
    hemenOyna: 'Play now', // max 14
    birak: 'If you leave, it counts as a loss', // max 50
    rovans: 'Rematch', // big button. max 14
    baskaRakip: 'New rival', // button, half width. max 16
    aranizda: 'You {ben}-{sen}', // your wins and theirs against this rival. max 18
    devre1: '1st half', // under the clock, very narrow: this and the next five. max 13
    devre2: '2nd half', // max 13
    lazim: '{n} to win', // points still needed. max 14
    ondesin: 'You lead', // max 13
    sonAtis: 'Last shot', // max 13
    hucum: 'Offense', // huge word when the roles change. max 11
    savunma: 'Defense', // max 11
    bekle: 'Wait', // max 11
    tekSut: 'One shot each. Outscore them to win', // the line under the huge word, for this and the next eight. max 38
    gecmen: 'Score to beat: {n}', // max 38
    farkiAc: 'Score and pull away', // max 38
    hepSen: 'You shoot until your time runs out', // max 38
    koru: 'Protect your score: {n}', // max 38
    blokla: 'When they jump, tap to block', // max 38
    blokcu: 'New defender!', // huge word: a defender steps in. max 13
    ustunden: 'Shoot over them', // max 38
    sonlar: 'Crunch time', // huge word: the last seconds. max 14
    ucSayi: 'Every basket is worth 3', // max 38
    ipucuFeyk: 'Short pull and let go: pump fake', // bottom hint. max 44
    ipucuSavun: 'Tap when they jump. Swipe to move', // bottom hint. max 44
    gec: 'Too late', // over the player's head after a jump. max 12
    erken: 'Too early', // max 12
    feykYedin: 'Faked out', // max 13
    dustu: 'Fell for it!', // the rival jumped at a fake. max 15
    uzaktan: 'Downtown', // max 12
    kazandin: 'You win!', // max 14
    berabere: 'Tie game', // max 14
    kaybettin: 'You lose', // max 14
    sozBerabere: 'We settle this in the rematch.', // the rival says so after a tie. max 40
    yuzde: 'Shooting', // shooting percentage, between two numbers. max 14
    blok: 'Blocks', // max 14
  },
  zorluk: {
    z1: 'Easy', // badge. max 9
    z2: 'Medium', // max 9
    z3: 'Hard', // max 9
    z4: 'Brutal', // very hard. max 9
  },
  rakip: { // ad: nickname on a narrow scoreboard, max 11. forma: first name on the jersey, plain letters only, max 10. oz: max 14. soz: max 34. kazan: says when they beat you, kaybet: when they lose, both max 34
    cirak: { // eager young apprentice (boy)
      ad: 'Rookie Ron',
      forma: 'Ron',
      oz: 'Beginner',
      soz: 'Brand new and very excited.',
      kazan: 'Whoa, did I just win?',
      kaybet: 'Again, again!',
    },
    boncuk: { // sweet grandmother with a high shot
      ad: 'Nana Pearl',
      oz: 'Shoots high',
      soz: 'Never hurries, always shoots high.',
      kazan: 'Have some tea and try again, dear.',
      kaybet: 'Well done, you earned a cookie.',
    },
    yayli: { // girl who bounces all the time
      ad: 'Jumpy June',
      forma: 'June',
      oz: 'Always jumping',
      soz: 'Never stops jumping. Fake her out.',
      kazan: 'Can’t catch me!',
      kaybet: 'Maybe I jumped too much.',
    },
    dev: { // huge man
      ad: 'Big Ray',
      forma: 'Ray',
      oz: 'In your face',
      soz: 'Gets in your face. Shoot over him.',
      kazan: 'Nothing gets past me.',
      kaybet: 'Respect. Nice shot over me.',
    },
    simsek: { // lightning fast boy
      ad: 'Flash Eddie',
      forma: 'Eddie',
      oz: 'Quick shot',
      soz: 'Catches it, shoots it.',
      kazan: 'Blink and you’ll miss it.',
      kaybet: 'A split second too late!',
    },
    teneke: { // robot made of tin
      ad: 'Tin Can',
      oz: 'Rarely misses',
      soz: 'Does the math, then shoots.',
      kazan: 'Result as calculated.',
      kaybet: 'Error. Recalculating.',
    },
    minare: { // very tall man
      ad: 'Tall Paul',
      forma: 'Paul',
      oz: 'Super tall',
      soz: 'Touches the ceiling, never rushes.',
      kazan: 'Nice view from up here.',
      kaybet: 'So height isn’t everything.',
    },
    usta: { // master of the pump fake (woman)
      ad: 'Slick Nikki',
      forma: 'Nikki',
      oz: 'Fake-out queen',
      soz: 'Fakes you out and never misses.',
      kazan: 'You bit on the fake, didn’t you?',
      kaybet: 'Finally, some real competition.',
    },
  },
  kar: { // characters. ad max 10, slogan max 36, arti (good side) and eksi (weak side) max 18 each and together max 32, super (name of the power) max 14, metin max 52
    yedi: { // team captain, everybody's big brother
      ad: 'Captain',
      slogan: 'Team leader, king of the court.',
      arti: 'Good at everything',
      eksi: 'Slow to charge',
      super: 'Fireball',
      metin: 'Next shot burns through defense and scores double.',
    },
    kule: { // very tall
      ad: 'Tower',
      slogan: 'Says hi to the clouds.',
      arti: 'Hard to block',
      eksi: 'Slow runner',
      super: 'Long arm',
      metin: 'Pulls the hoop down for 4 seconds.',
    },
    firtina: { // hyperactive and fast
      ad: 'Storm',
      slogan: 'Can’t sit still.',
      arti: 'Instant reload',
      eksi: 'Short aim line',
      super: 'Triple',
      metin: 'Your next shot fires three balls at once.',
    },
    keskin: { // sharp eyes, long shots
      ad: 'Deadeye',
      slogan: 'Doesn’t miss a thing.',
      arti: 'Long shot bonus',
      eksi: 'Gains less time',
      super: 'Full vision',
      metin: 'See the whole path of the ball for 6 seconds.',
    },
    nine: { // grandmother
      ad: 'Granny',
      slogan: 'No rush, the grandkids can wait.',
      arti: 'Slower clock',
      eksi: 'Slow runner',
      super: 'Tea break',
      metin: 'The clock stops for 5 seconds, you don’t.',
    },
    robo: { // robot, name stays Robo
      ad: 'Robo',
      slogan: 'Beep boop, basket.',
      arti: 'Pulls the ball in',
      eksi: 'No swish bonus',
      super: 'Magnet',
      metin: 'The rim becomes a strong magnet for 3 seconds.',
    },
    dino: { // kid in a dinosaur onesie. "Scares defenders": they keep their distance and jump lower
      ad: 'Dino',
      slogan: 'Sleeps in that onesie. Every night.',
      arti: 'Scares defenders',
      eksi: 'Slow reload',
      super: 'Mighty roar',
      metin: 'Defenders drop for 5 seconds and the hoop freezes.',
    },
    zuzu: { // small friendly alien with huge eyes. Weak side: the ball flies slowly
      ad: 'Zuzu',
      slogan: 'Came for Earth, stayed for hoops.',
      arti: 'Long aim line',
      eksi: 'Floaty ball',
      super: 'Growth ray',
      metin: 'Makes the hoop huge for 5 seconds.',
    },
    maske: { // masked wrestler with a cape
      ad: 'Masked Mo',
      slogan: 'Not even his mom knows who he is.',
      arti: 'Charges fast',
      eksi: 'Short aim line',
      super: 'Never give up',
      metin: '4 seconds: misses bounce back, streak and time safe.',
    },
  },
  saha: { // courts. ad max 11, not (one line on the card) max 29
    sokak: {ad: 'Street', not: 'Sunset in the neighborhood'},
    plaj: {ad: 'Beach', not: 'Sea, sand and palm trees'},
    cati: {ad: 'Rooftop', not: 'City night in neon lights'},
    ay: {ad: 'Moon', not: 'Crater with an Earth view'},
    kapadokya: {ad: 'Cappadocia', not: 'Balloons over fairy chimneys'},
    lunapark: {ad: 'Funfair', not: 'Ferris wheel, popcorn, lights'},
    kar: {ad: 'Snowy Park', not: 'Snowman by the frozen pond'},
  },
  takvim: {
    aylar: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    kisa: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], // each max 5
    gunAy: '{ay} {gun}', // day and short month: "Dec 28"
    sonGun: 'Last day', // max 14
    gunKaldi: {one: '{n} day left', other: '{n} days left'}, // max 14
  },
  gunluk: { // daily prize card
    baslik: 'Daily prize', // max 20
    hazir: 'Daily prize is ready', // screen reader
    bugun: 'Today', // header of a small box, this and the next three. max 9
    yarin: 'Tomorrow', // max 9
    siradaki: 'Next', // max 9
    gun: 'Day {n}', // max 7
    alindi: '{odul}, claimed', // screen reader
    yeniHafta: 'New week tomorrow: {odul}', // max 48
    surer: 'Miss a day? You keep your place', // max 48
    sende: 'Today’s prize is yours', // max 48
    donus: 'Welcome back!<br>A little gift: {odul}', // max 48
    al: 'Claim prize', // big button. max 16
    hediyeAl: 'Claim gift', // big button. max 16
    haftaTamam: 'Week complete! {m}',
    senin: '{ad} is yours!', // max 40
    esya: { // full item names under a small picture, two short lines: longest word max 10, total max 18
      top: {
        karpuz: 'Melon ball',
        sampiyon: 'Champion ball',
        buz: 'Ice ball',
        pizza: 'Pizza ball',
        gece: 'Neon ball',
        seker: 'Candy ball',
      },
      desen: {
        damali: 'Checker pattern',
        yildizli: 'Starry pattern',
      },
      kuyruk: {
        gokkusagi: 'Rainbow trail',
        kalp: 'Heart trail',
        yildiz: 'Stardust trail',
      },
      renk: {
        safak: 'Sunrise color',
      },
    },
  },
  meydan: { // challenge a friend
    baslik: 'Challenge', // max 20
    kodGeldi: 'Got a code from a friend?', // max 34
    yapistir: 'Paste it here', // placeholder. max 20
    ac: 'Open', // small button. max 8
    nasil: 'After a game, tap "Challenge" to send your own score.', // the word in quotes = meydanOku below. max 80
    meydanOku: 'Challenge', // button on the end card. max 16
    meydanMaci: 'Challenge match', // same button when the last game cannot be sent. max 16
    enIyi: {one: 'Your best: {puan}, {n} try', other: 'Your best: {puan}, {n} tries'}, // max 36
    ayniSira: 'Same hoops for everyone this week', // max 44
    rakibin: 'Your rival', // when a friend has no name. max 11
    arkadasin: 'Your friend', // starts "{ad} challenges you" when there is no name. max 12
    hedef: 'Target', // score to beat, small label. max 9
    bitti: 'done', // after the rival's final score, tiny. max 7
  },
  kodHata: { // max 70
    bos: 'Paste the code first.',
    bozuk: 'This code is broken or incomplete. Try copying it again.',
    surum: 'This code is from another version of the game.',
    olmaz: 'This score doesn’t follow the rules, so it can’t be opened.',
  },
  davet: { // the friend's invitation
    okuyor: '{ad} challenges you', // max 30
    karsilik: '{ad} hit back', // max 30
    kabul: 'Accept', // big button. max 14
    simdiDegil: 'Not now', // max 18
    kisa: 'Same court, same hoops. Beat this score.', // max 90
    uzun: 'Same court, same hoops. Their score runs along while you play.', // max 90
    gecildi: '{ad} had {puan}, beaten by {n}. Try again on the same court.', // {ad} is a name or genel.sen ("You"): must read well with both. max 90
    onde: '{ad} had {puan}, still ahead by {n}. Try again on the same court.', // max 90
    esit: '{ad} had {puan} too. Try again on the same court.', // max 90
  },
  sonuc: { // result of a challenge or the weekly court
    haftaEnIyi: 'Your weekly best!', // title. max 18
    haftaBasla: 'On the board!', // first score of the week. max 18
    buOyun: 'This game', // max 11
    gectin: {one: '{n} point over your old best', other: '{n} points over your old best'}, // max 40
    kaldi: {one: '{n} point short of your best', other: '{n} points short of your best'}, // max 40
    kazandin: 'You win!', // max 14
    kaybettin: 'You lose', // max 14
    berabere: 'Tie game!', // max 14
    fark: {one: 'By {n} point', other: 'By {n} points'}, // max 24
    esit: 'Same score', // max 24
    karsilik: 'Hit back', // big button: send your score back. max 15
    birDaha: 'Once more', // max 15
  },
  gonder: { // sending a challenge
    adin: 'Your name', // screen reader
    kod: 'Challenge code', // screen reader
    kopyala: 'Copy link', // big button. max 20
    yalniz: 'Copy code only', // max 26
    kopyalandi: 'Copied', // max 20
    sozle: 'To say it out loud', // before a short code. max 30
    not: 'Copy it and send it to a friend. If the link won’t open, they can paste the message under "Enter code".', // the words in quotes = ev.kodGir. max 120
    notKod: 'Copy it and send it to a friend.', // max 60
    simdi: 'Now send it to your friend.', // max 60
    izinYok: 'Your phone said no. The text is selected: hold it and tap Copy.', // max 80
    yanEkran: 'Scores made on a wide screen can’t be sent. Play a match on the court everyone shares and send that.', // max 110
    basla: 'Start match', // big button. max 18
  },
  mesaj: { // the message a friend receives, always two sentences: one of the first four, then one of the next two, then the link
    ilk: {one: 'I scored {n} point in Shootla.', other: 'I scored {n} points in Shootla.'},
    gectim: 'I beat you: {ben} - {sen}.',
    berabere: 'We’re tied: {ben} - {sen}.',
    yetmedi: 'I got {ben}, you got {sen}.',
    gecebilir: 'Can you beat it?',
    rovans: 'Up for a rematch?',
    yapistir: 'Paste this in the game: {kod}',
  },
  rank: { // ladder. ad max 9 (tiny labels), terfi: big moment, max 22
    mahalle: {ad: 'Rookie', terfi: 'You made Rookie!'}, // the lowest rank, where everybody starts
    bronz: {ad: 'Bronze', terfi: 'You made Bronze!'},
    gumus: {ad: 'Silver', terfi: 'You made Silver!'},
    altin: {ad: 'Gold', terfi: 'You made Gold!'},
    platin: {ad: 'Platinum', terfi: 'You made Platinum!'},
    yildiz: {ad: 'Star', terfi: 'You’re a Star!'},
    efsane: {ad: 'Legend', terfi: 'You’re a Legend!'},
  },
  rankSatir: { // the rank row on the end card, one line. {ad} is a rank with its step: "Silver 2"
    hedef: 'Target {n}', // under the score during play, beside the clock. max 11 with two digits
    terfiMaci: 'Rank-up {n}', // same place: this game decides a promotion. The clock is right beside it and hides anything longer. max 11 with two digits
    gectin: 'Target hit!', // same place: target passed. max 14
    oldun: 'You’re {ad} now', // max 34
    seriBasla: 'Promotion matches are next', // max 34
    seriKayip: 'No promotion this time', // max 34
    koruma: {one: 'Shield held, {n} left', other: 'Shield held, {n} left'}, // max 34
    dustu: 'Down to {ad}, go get it back', // max 38
    sayilmaz: 'Too short to count', // max 34
    birDaha: 'One more win will do it', // max 34
    seriSuruyor: 'Lost that one, still alive', // max 34
    macBerabere: 'Tie game, points stay the same', // max 34
    macRank: 'Your one-on-one rank', // max 34
    macKayip: 'Get it back in the rematch', // max 34
    macKayipYok: 'No points lost', // max 34
    hedefTamam: 'Target {n} reached', // max 34
    hedefEksik: {one: 'Target {hedef}, {n} point short', other: 'Target {hedef}, {n} points short'}, // max 38
    adPuan: '{ad}, {n} pts', // only for the top rank: "Legend, 248 pts". max 18
    seriDurum: 'Promotion matches: {g} won, {k} lost', // screen reader
    basarim: {one: 'New trophy: {ad}', other: '{n} new trophies: {ad}'},
  },
  rankSayfa: { // rank, records and achievements panel
    sekmeRank: 'Rank', // three tabs in a row: together max 32
    sekmeRekor: 'Records', // max 11
    sekmeBasarim: 'Trophies', // achievements. max 14
    yalniz: 'Rankings live on this phone only for now. You’re racing your own records.', // max 100
    sezonBitti: '{ay} season is over', // {ay} = full month name. max 30
    sezonEnIyi: 'Your best rank was {ad}.', // max 44
    kollukHazir: 'Your armband is ready.', // max 34
    sezonYeni: 'You start the new season a bit lower.', // max 60
    tek: 'Solo', // switch, half width. max 15
    mac: 'One-on-one', // max 15
    terfi: {one: 'Promotion: {n} more win', other: 'Promotion: {n} more wins'}, // max 38
    puan100: '{n} / 100 points', // max 22
    hedefin: 'Your target {n}', // max 24
    hedefNe: '{kar}, {saha}. Reach it to earn points: the more you beat it by, the more you get.', // max 95
    macBas: 'Win and climb', // max 24
    macNe: 'Beating a stronger rival earns more points.', // max 80
    sezon: '{ay} season', // max 22
    sonGun: 'last day', // next to the season name. max 14
    ayEnIyi: 'Best this month: {ad}', // max 40
    ayYok: 'You haven’t played this month', // max 40
    kolluk: '{ad} armband', // {ad} = rank name. max 28
    odulSenin: 'Yours for good at month’s end: {odul}', // max 60
    odulOyna: {one: 'Play {n} more game', other: 'Play {n} more games'}, // max 34
    odulBronz: 'Reach Bronze for a month-end prize: {odul}', // max 70
    rekorYok: 'No records yet', // max 24
    rekorYokNe: 'Play a game and your first score goes here.', // max 60
    enIyiSkor: 'Your best score', // max 20
    eskiRekor: 'your old record', // max 22
    eskiRekorB: 'Your old record', // same, starting a line
    buAy: 'Best this month', // max 20
    oynamadin: 'not played yet', // max 22
    enUzunSeri: 'longest streak', // under a number. max 20
    sonBasket: 'buzzer beaters', // under a number. max 24
    birOyunda: 'most in one game', // max 24
    enIyi10: 'Top 10 games', // max 24
    basketli: {one: '{n} basket', other: '{n} baskets'}, // max 14
    karaktere: 'By character', // max 24
    sahaya: 'By court', // max 24
    toplam: 'All time', // max 24
    tOyun: 'games', // under a number, a third of the panel: this and the next five. max 13
    tBasket: 'baskets', // max 13
    tTemiz: 'swishes', // max 13
    tUzak: 'long shots', // max 13
    tSon: 'at the buzzer', // max 13
    tPuan: 'points', // max 13
    basarimSay: '<b>{n}</b> of {hepsi} trophies', // max 36
  },
  basarim: { // achievements. ad max 20, metin (what to do) max 42
    'basket-1': {ad: 'First bucket', metin: 'Make a basket'},
    'basket-100': {ad: 'Hundred club', metin: 'Make {n} baskets in total'},
    'basket-250': {ad: 'Warmed up', metin: 'Make {n} baskets in total'},
    'basket-500': {ad: 'High five hundred', metin: 'Make {n} baskets in total'},
    'basket-2000': {ad: 'Net ripper', metin: 'Make {n} baskets in total'},
    'seri-5': {ad: 'Heating up', metin: 'Make {n} in a row'},
    'seri-10': {ad: 'Unstoppable', metin: 'Make {n} in a row'},
    'seri-25': {ad: 'Can’t miss', metin: 'Make {n} in a row'},
    'son-1': {ad: 'Saved by the bell', metin: 'Score at the buzzer'},
    'son-3': {ad: 'Never say die', metin: '{n} buzzer beaters in one game'},
    'son-10': {ad: 'Ice in your veins', metin: '{n} buzzer beaters in total'},
    'temiz-50': {ad: 'Nothing but net', metin: 'Hit {n} swishes'},
    'temiz-150': {ad: 'Silky touch', metin: 'Hit {n} swishes'},
    'uzak-100': {ad: 'Remote control', metin: 'Make {n} long shots'},
    'puan-100': {ad: 'Triple digits', metin: 'Score {n} points in one game'},
    'puan-300': {ad: 'Heavyweight', metin: 'Score {n} points in one game'},
    'super-40': {ad: 'Power player', metin: 'Use your power {n} times'},
    'oyun-100': {ad: 'Part of the court', metin: 'Play {n} games'},
    'kadro': {ad: 'Full roster', metin: 'Play as six different characters'},
    'gezgin': {ad: 'Globetrotter', metin: 'Play on four different courts'},
    'gunluk-28': {ad: 'Daily habit', metin: 'Claim {n} daily prizes'},
    'sezon-3': {ad: 'Regular', metin: 'Play ranked in three different months'},
    'rank-bronz': {ad: 'Rookie no more', metin: 'Reach Bronze'},
    'rank-gumus': {ad: 'Starting to shine', metin: 'Reach Silver'},
    'rank-altin': {ad: 'Golden child', metin: 'Reach Gold'},
    'rank-platin': {ad: 'Solid as a rock', metin: 'Reach Platinum'},
    'rank-yildiz': {ad: 'A star is born', metin: 'Reach Star'},
    'rank-efsane': {ad: 'Living legend', metin: 'Reach Legend'},
    'mac-1': {ad: 'Bring it on', metin: 'Win a one-on-one'},
    'mac-25': {ad: 'Public enemy', metin: 'Win {n} one-on-ones'},
  },
  dukkan: { // the shop: every look in the game
    baslik: 'Shop', // max 10
    geri: 'Back to home', // screen reader
    takimlar: 'Saved outfits', // screen reader
    takim: 'Outfit {n}', // screen reader
    rastgeleAd: 'Random outfit', // max 24
    rastgele: 'Shuffle', // tiny button under a die. max 10
    rastgeleNe: 'Made from things you own', // max 44
    geriAl: 'Undo', // button. max 10
    onay: 'Confirm purchase', // screen reader
    vazgec: 'Cancel', // button, half width. max 12
    onaySoru: 'Unlock for {n} gems? You have {var}.', // max 60
    kar: 'Players', // five tabs in a row, this and the next four. max 9
    saha: 'Courts', // max 9
    forma: 'Outfit', // max 9
    top: 'Balls', // max 9
    efekt: 'Effects', // max 9
    no: 'Number', // three tabs in a row. max 11
    renk: 'Colors', // colours of the clothes. max 11
    desen: 'Pattern', // max 11
    kuyruk: 'Ball trail', // three tabs in a row. max 11
    file: 'Net', // max 11
    kutlama: 'Celebrate', // what bursts when you score. max 10
    formadaAd: 'Name on the jersey', // screen reader
    kendiNo: 'Original number', // button: the character's own number. max 18
    sil: 'Delete', // button. max 10
    kendi: 'Base', // tiny label on a colour: the character's own colour. max 6
    kendiRengi: 'Original color', // max 20
    ilkHali: 'The original look', // max 36
    ustunde: 'Equipped', // right side of the info line: you have it on. max 9
    secili: 'Selected', // max 9
    adNo: 'Name and number', // max 26
    adYok: 'Put your name on it', // max 26
    adNe: 'Name up to {n} letters, number 0 to 99', // max 48
    eksikElmas: {one: '{n} gem short. Earn them: weekly goal, day 7 prize, rank', other: '{n} gems short. Earn them: weekly goal, day 7 prize, rank'}, // max 58
    eksikYildiz: {one: '{n} star short. Play to earn more', other: '{n} stars short. Play to earn more'}, // max 48
    eksikYildizKisa: {one: '{n} star short', other: '{n} stars short'}, // max 20
    deniyorsun: 'Trying it on. Like it? Unlock it', // max 40
    ac: 'Get', // button, followed by the price. max 8
    deneme: 'Open in the test version. Later: {yol}',
    bronzaCik: 'Shows on your arm from Bronze up', // max 44
    rankla: 'Changes with your rank', // max 44
    kolBos: 'Nothing on your arm', // max 44
    kazandigin: 'An armband you earned', // max 44
    yalnizGorunus: '{not}. Only the look changes', // {not} = saha.*.not. max 62
    desenSec: 'Pick a pattern to see it', // max 40
    herParca: 'Use it on any piece', // max 40
    senin: 'Yours', // max 20
    ayiBitir: 'Best rank of the month: {ad}', // max 46
    ayiBitirMac: 'Best one-on-one rank of the month: {ad}', // max 46
  },
  parca: { // pieces of the outfit, six tiny buttons in a row. each max 9, all six of a character together about 36
    f: 'Jersey', // max 9
    f2: 'Stripe', // max 9
    s: 'Shorts', // max 9
    a: 'Shoes', // max 9
    b: 'Band', // headband. max 9
    r: 'Arm', // rank armband. max 9
    bileklik: 'Wrist', // wristband, instead of b. max 9
    kolluk: 'Sleeve', // arm sleeve, instead of b. max 9
    gozluk: 'Glasses', // instead of b. max 9
    miknatis: 'Magnet', // instead of b. max 9
    etek: 'Skirt', // instead of s. max 9
    hirka: 'Cardigan', // instead of f2. max 9
    eklem: 'Hinges', // robot joints, instead of f2. max 9
    diken: 'Spikes', // spikes of the dinosaur onesie, instead of b. max 9
    tulum: 'Onesie', // dinosaur onesie, instead of f2. max 9
    anten: 'Antennae', // alien antennae, instead of b. max 9
    halka: 'Ring', // glowing ring the alien hovers on, instead of f2. max 9
    maske: 'Mask', // wrestling mask, instead of b. max 9
    pelerin: 'Cape', // cape, instead of f2. max 9
  },
  yeni: { // corner notice when an item is won
    renk: 'New color: <b>{ad}</b>',
    desen: 'New pattern: <b>{ad}</b>',
    top: 'New ball: <b>{ad}</b>',
    kuyruk: 'New ball trail: <b>{ad}</b>',
    file: 'New net: <b>{ad}</b>',
    kutlama: 'New celebration: <b>{ad}</b>',
    kolluk: 'New armband: <b>{ad}</b>',
  },
  nadir: { // rarity badge
    n0: 'Common', // max 10
    n1: 'Rare', // max 10
    n2: 'Epic', // max 10
    n3: 'Legendary', // max 10
  },
  odulEsya: { // prize written next to an achievement, right column. each max 20
    desen: {
      retro: 'Retro pattern', // max 20
      alev: 'Flame pattern', // max 20
    },
    renk: {
      altin: 'Gold color', // max 20
      safak: 'Sunrise color', // max 20
    },
    top: {
      lav: 'Lava ball', // max 20
      altin: 'Golden ball', // max 20
      gezegen: 'Planet ball', // max 20
    },
    file: {
      altin: 'Golden net', // max 20
    },
    kuyruk: {
      neon: 'Neon swirl trail', // max 20
    },
    kutlama: {
      para: 'Coin rain', // max 22
    },
  },
  esya: { // item names on small shop cards: longest word max 11, total max 16
    renk: {
      kirmizi: 'Red',
      mavi: 'Blue',
      yesil: 'Green',
      sari: 'Yellow',
      mor: 'Purple',
      krem: 'Cream',
      turuncu: 'Orange',
      turkuaz: 'Turquoise',
      pembe: 'Pink',
      gok: 'Sky blue',
      bordo: 'Burgundy',
      lacivert: 'Navy',
      duman: 'Smoke',
      lavanta: 'Lavender',
      nane: 'Mint',
      limon: 'Neon yellow',
      fusya: 'Neon pink',
      gumus: 'Silver',
      safak: 'Sunrise',
      altin: 'Gold',
    },
    desen: {
      duz: 'Plain',
      cizgili: 'Striped',
      bant: 'Wide band',
      capraz: 'Diagonal',
      damali: 'Checkered',
      yildizli: 'Starry',
      degrade: 'Fade',
      simsek: 'Lightning',
      retro: 'Retro',
      alev: 'Flames',
    },
    top: {
      klasik: 'Classic',
      sampiyon: 'Champion',
      sut: 'Spotty', // white with cow-like spots
      karpuz: 'Melon',
      pizza: 'Pizza',
      yildizli: 'Starry',
      seker: 'Candy',
      buz: 'Ice',
      gece: 'Neon night',
      disko: 'Disco',
      lav: 'Lava',
      gezegen: 'Planet',
      altin: 'Golden ball',
    },
    kuyruk: {
      klasik: 'Classic',
      duman: 'Smoke',
      kar: 'Snow',
      yildiz: 'Stardust',
      baloncuk: 'Bubbles',
      kalp: 'Hearts',
      gokkusagi: 'Rainbow',
      simsek: 'Electric',
      neon: 'Neon swirl',
    },
    file: {
      klasik: 'Classic',
      iki: 'Red and blue',
      seker: 'Cotton candy',
      zincir: 'Chain',
      neon: 'Neon',
      gokkusagi: 'Rainbow',
      altin: 'Golden net',
    },
    kutlama: {
      klasik: 'Classic',
      konfeti: 'Confetti',
      yildiz: 'Star shower',
      kalp: 'Hearts',
      baloncuk: 'Bubbles',
      simsek: 'Lightning',
      fisek: 'Fireworks',
      para: 'Coin rain',
    },
    kolluk: {
      oto: 'My rank', // armband that follows your rank
      yok: 'None', // no armband
      mac: '1-on-1 {ad}', // armband won in one-on-one, {ad} = rank name
    },
  },
};
