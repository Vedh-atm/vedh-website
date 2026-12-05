/* ==========================================================================
   content.js — every piece of editable text and data on the site lives here.

   HOW PLACEHOLDERS WORK
   - Any text written inside [square brackets] shows up on the page as a
     highlighted, dashed "[placeholder]" chip, so you can spot what's missing.
     Replace the whole thing, brackets included, with your real text.
   - Any link or image path left as '' (empty) shows a placeholder instead.
   - Image paths are relative to the folder named in each section.
   ========================================================================== */

window.CONTENT = {

  /* ---------- you ---------- */
  person: {
    name: 'vedh atmakuri',
    email: 'vedhatmakuri@berkeley.edu',
    linkedin: 'https://linkedin.com/in/vedh-atmakuri',
    linkedinLabel: 'linkedin.com/in/vedh-atmakuri',
    github: 'https://github.com/Vedh-atm',
    githubLabel: 'github.com/Vedh-atm',
    resume: 'assets/resume.pdf',      // replace the file; keep the same name
    resumeIsPlaceholder: false,       // true shows a [placeholder pdf] note
    lastUpdated: '12.04.26'
  },

  /* ---------- hero ---------- */
  hero: {
    hello: "hi, i'm vedh —",
    photo: 'assets/me/hero.jpg',      // small polaroid under the "open to" pill
    photoAlt: 'black and white photo of vedh smiling, sitting between two pillars at night',
    photoCaption: "that's me ✈",
    tags: 'uc berkeley',
    intro: 'applied math at uc berkeley, building toward product design and physical ai: software that understands and moves through the real world. published computer vision researcher.',
    boarding: 'now boarding: freshman year, class of\u00a0\'30',
    openTo: 'open to: product design · physical ai',
    planeCaption: 'hover the plane · peek through the windows ↓',
    currently: 'my first semester at berkeley: cs 61a, math 52, and figuring out college life (plus the best matcha near campus)'
  },

  /* ---------- drink ticker ----------
     top = upper layer colour, bot = lower layer colour,
     straw = straw colour, pearls = draw boba pearls in the cup */
  drinks: [
    { name: 'iced matcha latte', top: '#7F9A63', bot: '#F4F1E6', straw: '#9CC3D9', pearls: false, note: 'the usual' },
    { name: 'strawberry matcha', top: '#7F9A63', bot: '#E8A6A1', straw: '#E8A6A1', pearls: false, note: 'pink + green' },
    { name: 'brown sugar boba',  top: '#8A5A3B', bot: '#D9B48C', straw: '#8A5A3B', pearls: true,  note: 'tiger stripes' },
    { name: 'taro milk tea',     top: '#B9A3D6', bot: '#E5DFF0', straw: '#B9A3D6', pearls: true,  note: 'very purple' },
    { name: 'hojicha latte',     top: '#A9744F', bot: '#EAD9C2', straw: '#9CC3D9', pearls: false, note: 'roasty' },
    { name: 'mango fruit tea',   top: '#F2B84B', bot: '#F7DB8A', straw: '#F2B84B', pearls: false, note: 'summer in a cup' },
    { name: 'jasmine milk tea',  top: '#E8DDB0', bot: '#FFFDF8', straw: '#9CC3D9', pearls: true,  note: 'floral' },
    { name: 'thai tea',          top: '#E59A5C', bot: '#F4E2C8', straw: '#9CC3D9', pearls: true,  note: 'extra orange' },
    { name: 'matcha einspänner', top: '#F7F4EC', bot: '#7F9A63', straw: '#9CC3D9', pearls: false, note: 'cream on top' }
  ],

  /* ---------- stop 01 · the menu (work) ----------
     tag = colour of the status pill. link/linkLabel = the little link after
     "win"; leave link '' to show the [placeholder]. */
  menu: {
    nowBrewing: '',                   // one line about your current project; '' hides it
    items: [
      {
        id: 'plant', year: '2025',
        title: 'plant disease detection',
        short: 'compared CNNs, DenseNet and Vision Transformers for spotting plant disease.',
        win: 'published · UC Irvine × GATI journal',
        link: 'https://scienceyouth.org/web/viewer.php?id=318', linkLabel: 'read the paper', linkPlaceholder: '[link to paper]',
        status: 'published', tag: '#C5DCE8'
      },
      {
        id: 'ev', year: '2025',
        title: 'EV manufacturing forecast',
        short: 'forecasting models for ev production growth and adoption at Diffract Technology.',
        win: 'findings on Substack',
        link: 'https://substack.com/home/post/p-172451379', linkLabel: 'read on substack', linkPlaceholder: '[link]',
        status: 'research', tag: '#F4E2A8'
      },
      {
        id: 'sentiment', year: '2023–24',
        title: 'headline sentiment model',
        short: 'a python ml model that reads the mood of news headlines.',
        win: 'Oxford AI internship',
        status: 'ml model', tag: '#DCEAF2'
      },
      {
        id: 'fin-lit', year: '2025',
        title: 'teen financial-literacy app',
        short: 'prototyped and pitched a money app for teens, idea to market plan.',
        win: 'Stanford Pre-Collegiate',
        status: 'product', tag: '#E5DFF0'
      },
      {
        id: 'ikitchens', year: '2024–now',
        title: 'iKitchens growth',
        short: '20+ social campaigns, ads and flyers for a cloud-kitchen startup.',
        win: '+30% customers',
        status: 'marketing', tag: '#9CC3D9'
      },
      {
        id: 'leadership', year: '2022–26',
        title: 'leadership sampler',
        short: 'debate captain, k-pop dance treasurer, math + english ta.',
        win: '$3K budget · 26 shows',
        status: 'leadership', tag: '#EAF2F6'
      }
    ]
  },

  /* ---------- stop 02 · about ---------- */
  about: {
    photo: 'assets/me/about.jpg',
    photoAlt: 'vedh standing in front of a purple and pink mural',
    caption: 'that\'s me!',
    bio: "i study applied math at berkeley and want to build products where ai meets the real world. when i'm not doing that, i'm café hopping with my camera or learning k-pop choreo.",
    interests: ['physical ai', 'product design', 'applied math', 'robotics', 'matcha + boba', 'café hopping', 'digital cameras', 'k-pop dance'],
    education: [
      { school: 'University of California, Berkeley', detail: 'applied mathematics · 2026–2030' },
      { school: 'Leland High School', detail: 'graduated 2026' }
    ],
    // the list under EDUCATION (title in bold, detail in small type)
    highlightsLabel: 'LEADERSHIP',
    highlights: [
      { title: 'debate captain', detail: '40+ members · 60+ rounds' },
      { title: '4K Dance treasurer', detail: '70-member k-pop team · $3K budget · 26 shows' },
      { title: 'TA · pre-calc + AP English Language', detail: '30+ students' }
    ]
  },

  /* ---------- stop 03 · wrapped (your year in drinks) ----------
     Update these numbers as the year goes. Every drink = one cup on the grid.
     The heading, the nav tab and the receipt all follow `year` + `drinks`.
     Optional: fill `log` with one entry per drink, in order, like
       { drink: 'iced matcha latte', cafe: 'café name', type: 'matcha' }
     (type: 'matcha' | 'boba' | 'other') to colour + label each cup.

     for the record, 2025 was: 172 drinks · 172 cafés · 66 matcha / 106 boba ·
     #1 order guava green grape at heytea */
  wrapped: {
    year: 2025,
    drinks: 172,
    cafes: 0,              // not shown for 2025
    matcha: 66,
    boba: 106,
    topOrder: 'guava green grape',
    topOrderCafe: 'heytea',
    next: { year: 2027, beat: 172 },
    log: []
  },

  /* ---------- stop 04 · café passport ----------
     One page per city. photo is a file in assets/cafes/ (e.g. 'blue-bottle.jpg').
     pearls = rating out of 5 (0 = not rated yet → shows a placeholder; 6 = off the charts). */
  passport: {
    usual: 'double matcha latte',
    photo: 'assets/me/passport.jpg',
    cities: [
      { city: 'berkeley', cafes: [
        { name: '8 Grams Matcha', date: '09.26', order: '8 Grams Einspänner (Haku Blend)', vibe: 'the vibe', note: 'super cute interior!', pearls: 4, photo: '8-grams-matcha.jpg' },
        { name: 'Binge Coffee House', date: '08.26', order: 'Kyoto Fog', vibe: 'a berkeley classic', note: 'so many flavors and all of them are so good', pearls: 5, photo: 'binge-coffee-house.jpg' },
        { name: 'Yume Mori', date: '09.26', order: 'Strawberry Matcha', vibe: 'high quality matcha', note: "there's a reason it's so popular and known", pearls: 5, photo: 'yume-mori.jpg' },
        { name: 'De Matcha', date: '08.26', order: 'Strawberry Duo', vibe: 'real strawberries', note: 'very underrated', pearls: 5, photo: 'de-matcha.jpg' }
      ] },
      { city: 'san jose', cafes: [
        { name: 'heytea', date: '05.25', order: 'Green Grape Boom', vibe: 'amazing fruity drinks', note: "if i could pick one place forever, it's heytea", pearls: 6, photo: 'heytea.jpg' },
        { name: 'Molly Tea', date: '11.25', order: 'Jasmine Milk Tea', vibe: 'amazing floral milk tea', note: 'even your parents would approve', pearls: 5, photo: 'molly-tea.jpg' },
        { name: 'Arisan', date: '01.26', order: 'Strawberry Matcha Einspänner', vibe: 'amazing matcha', note: 'such pretty drinks and so good', pearls: 5, photo: 'arisan.jpg' },
        { name: 'Ume Tea', date: '01.25', order: 'Coco Mango Jasmine Bloom', vibe: 'a mix of good milk tea and fruit tea', note: 'a bay area classic with good variety', pearls: 4, photo: 'ume-tea.jpg' }
      ] },
      { city: 'san francisco', cafes: [
        { name: 'Tadaima', date: '09.26', order: 'Strawberry Matcha', vibe: 'nice aesthetic', note: 'maybe not the best matcha in sf but good', pearls: 4, photo: 'tadaima.jpg' }
      ] },
      { city: 'new york', cafes: [
        { name: 'Blank Street', date: '04.26', order: 'Strawberry Shortcake Matcha', vibe: 'dessert matcha', note: 'popular on the east coast but not for me', pearls: 3, photo: 'blank-street.jpg' }
      ] },
      { city: 'hyderabad', cafes: [
        { name: 'CUPP', date: '07.26', order: 'Strawberry Matcha', vibe: 'cute interior', note: 'the best matcha and boba in HYD by far', pearls: 3, photo: 'cupp.jpg' }
      ] }
    ]
  },

  /* ---------- stop 05 · the shelf ----------
     note = the little tag that floats up on hover.
     photo = a cut-out photo in assets/collectibles/ (transparent png is best).
     h = how tall it stands on the shelf, in px; ratio = photo width ÷ height. */
  shelf: [
    { name: 'smiski',      note: 'so cute, my fav is the sing-along smiski from the sunday series', photo: 'smiski.png', bg: '#EAF2F6', h: 112, ratio: 0.514 },
    { name: 'hirono',      note: 'such a vibe, i only have the candle holder from the shelter series but want more', photo: 'hirono.png', bg: '#DCEAF2', h: 124, ratio: 0.448 },
    { name: 'pokémon',     note: "i've loved pokémon since i was a kid, and i love arcanine", photo: 'pokemon.png', bg: '#F4E2A8', h: 96, ratio: 1.061 },
    { name: 'matcha tin',  note: 'i love making matcha at home and this is one of my favs', photo: 'matcha-tin.png', bg: '#C5DCE8', h: 78, ratio: 1.132 },
    { name: 'hot cheetos', note: 'my favorite snack', photo: 'hot-cheetos.png', bg: '#F4E2A8', h: 116, ratio: 0.807 },
    { name: 'rubber duck', note: 'i really like ducks, just so cute', photo: 'rubber-duck.png', bg: '#F4E2A8', h: 76, ratio: 0.914 },
    { name: 'digital camera', note: 'i own two digital cameras, my canon sx610 hs and a canon elph 190 from my grandpa', photo: 'film-cam.png', bg: '#E5DFF0', h: 58, ratio: 1.373 }
  ],

  /* ---------- stop 05 · the blind box ----------
     type: 'fact' | 'song' | 'drink' | 'secret'  (secret cards are rarer + shiny)
     title = big text, body = paragraph, eyebrow = small line above the title,
     extra = small line at the bottom, link = optional url (e.g. a song link). */
  blindBox: [
    { type: 'fact',   title: 'fun fact #1', body: 'i have a scar on my right eyebrow.' },
    { type: 'fact',   title: 'fun fact #2', body: "i'm scared of butterflies." },
    { type: 'fact',   title: 'fun fact #3', body: 'i made a hand heart with RICKY from ZEROBASEONE.' },
    { type: 'fact',   title: 'fun fact #4', body: "i've been learning k-pop choreography for 4 years and counting." },
    { type: 'song',   title: 'constantly', eyebrow: 'tiffany day', body: 'energizing.', link: 'https://open.spotify.com/track/15vg0v6tZ1y8aZfpdz2KRY', linkLabel: '▶ listen' },
    { type: 'song',   title: 'never let go', eyebrow: 'lngshot', body: 'nostalgia.', link: 'https://open.spotify.com/track/37xebnhvUyM8VyyDDeo65d', linkLabel: '▶ listen' },
    { type: 'song',   title: 'i spy', eyebrow: 'nct wish', body: 'just fun.', link: 'https://open.spotify.com/track/3kcGkOmFXtaFjVdz7ge1WL', linkLabel: '▶ listen' },
    { type: 'drink',  title: 'green grape boom', eyebrow: 'try this today', body: 'order it like me: less sweet.', extra: 'best at heytea' },
    { type: 'drink',  title: 'strawberry matcha einspänner', eyebrow: 'try this today', body: 'order it like me: extra strawberry.', extra: 'best at arisan' },
    { type: 'drink',  title: 'thai tea', eyebrow: 'try this today', body: 'order it like me: with boba.', extra: 'best at teaspoon' },
    { type: 'secret', title: 'you found a rare one', eyebrow: 'only a few of these exist', body: 'i used to fence….. just not very well.', extra: '✦ shiny' },
    { type: 'secret', title: 'meet my son', eyebrow: 'rare pull', body: 'i bought my camera at the end of senior year and made vlogs during the last week of school to look back on.', extra: '✦ shiny' }
  ],

  /* ---------- stop 06 · camera roll ----------
     Put photos in assets/photos/<id>/ and list them here, newest first:
       { file: '01.jpg', alt: 'matcha on a sunny table' }
     Optional pos: 'center 60%' picks which part of a tall photo shows in the 4:3 screen.
     Optional caption: 'text' shows a little label on the camera screen (used for concerts).
     Empty categories show coloured placeholders. */
  camera: {
    photo: 'assets/camera/camera.jpg',
    photoAlt: 'vedh at night, looking down at his digital camera',
    model: 'canon sx610 hs',
    quote: 'i carry him everywhere, and he records all my memories.',
    intervalMs: 3000
  },
  photos: [
    // concerts: add a caption to each photo, e.g. caption: 'zerobaseone · 08.14.26'
    { id: 'concerts',     label: 'concerts',     placeholders: ['#EAF2F6', '#C5DCE8', '#EEF0E4', '#9CC3D9'], placeholderCaption: '[concert · date]', items: [
      { file: 'concert-1.jpg', caption: 'BTS · 05.16.26', alt: 'vedh and friends at the BTS stadium concert', pos: 'center 78%' },
      { file: 'concert-2.jpg', caption: 'LE SSERAFIM · 09.03.26', alt: 'LE SSERAFIM on stage under purple lights', pos: 'center 58%' },
      { file: 'concert-3.jpg', caption: 'KCON 2025', alt: 'the crowd filling the arena at KCON LA 2025', pos: 'center 45%' },
      { file: 'concert-4.jpg', caption: 'ninajirachi · 11.18.26', alt: 'a heart made with hands in front of green stage lasers at the ninajirachi show', pos: 'center 58%' }
    ] },
    { id: 'travel',       label: 'travel',       placeholders: ['#9CC3D9', '#DCEAF2', '#EAD9C2', '#C5DCE8'], items: [
      { file: 'statue-of-liberty.jpg', alt: 'vedh with his arms spread wide in front of the statue of liberty' },
      { file: 'adiyogi.jpg', alt: 'vedh and his dad sitting on steps in front of the adiyogi statue', pos: 'center 30%' },
      { file: 'elephant.jpg', alt: 'vedh standing next to an elephant', pos: 'center 66%' },
      { file: 'resort-sunset.jpg', alt: 'sunset over the ocean, palm trees and pools from a balcony' }
    ] },
    { id: 'friends',      label: 'friends',      placeholders: ['#E5DFF0', '#DCEAF2', '#F4E2A8', '#EAF2F6'], items: [
      { file: 'friends-1.jpg', alt: 'vedh and friends sitting on picnic blankets on a field' },
      { file: 'friends-2.jpg', alt: 'photobooth shot of vedh and three friends posing' },
      { file: 'friends-3.jpg', alt: 'photobooth shot of vedh and friends in cat ears and crab headbands' },
      { file: 'friends-4.jpg', alt: 'photobooth shot of vedh and three friends in animal-ear headbands' },
      { file: 'friends-5.jpg', alt: 'vedh with four friends in a school gym' },
      { file: 'friends-6.jpg', alt: 'vedh in a suit with friends in front of a GQ backdrop' }
    ] },
    { id: 'summer',       label: 'summer',       placeholders: ['#F4E2A8', '#DCEAF2', '#F7DB8A', '#9CC3D9'], items: [
      { file: 'summer-1.jpg', alt: 'vedh and three friends on the grass by the ocean at sunset' },
      { file: 'summer-2.jpg', alt: 'a group selfie in life jackets on a boat ride', pos: 'center 40%' },
      { file: 'summer-3.jpg', alt: 'fishing boats resting on the sand under palm trees', pos: 'center 62%' },
      { file: 'summer-4.jpg', alt: 'vedh and friends reflected in a round mirror at a street market', pos: 'center 52%' }
    ] },
    { id: 'dance',        label: 'dance',        placeholders: ['#EAD9C2', '#EAF2F6', '#E5DFF0', '#F4E2A8'], items: [
      { file: 'dance-1.jpg', alt: 'vedh dancing center stage in a light blue shirt under purple lights' },
      { file: 'dance-2.jpg', alt: 'vedh and dance teammates holding flowers in front of a fence' },
      { file: 'dance-3.jpg', alt: 'the whole dance team posing with flowers and signs after a show' },
      { file: 'dance-4.jpg', alt: 'the dance team on stage holding up four fingers, vedh holding a sign with his name' },
      { file: 'dance-5.jpg', alt: 'vedh in a pink tie dancing center stage with six teammates' },
      { file: 'dance-6.jpg', alt: 'five dancers in silhouette against a blue backdrop' },
      { file: 'dance-7.jpg', alt: 'vedh and five teammates making crown poses outside' },
      { file: 'dance-8.jpg', alt: 'the dance team on stage in front of a purple backdrop, holding up four fingers' }
    ] }
  ],

  /* ---------- stop 07 · photobooth ---------- */
  booth: {
    stamp: "vedh's café booth",
    frames: [
      { name: 'paper',  color: '#FFFDF8', ink: '#23241F' },
      { name: 'matcha', color: '#7F9A63', ink: '#FFFDF8' },
      { name: 'sky',    color: '#9CC3D9', ink: '#23241F' },
      { name: 'butter', color: '#F4E2A8', ink: '#23241F' }
    ]
  },

  /* ---------- final stop · the receipt ---------- */
  receipt: {
    title: "vedh's café",
    subtitle: 'a little visit with vedh · uc berkeley',
    order: ['applied mathematics', 'physical ai', 'product design', 'matcha latte', 'brown sugar boba', 'café hopping', 'digital cameras', 'k-pop dance', 'collectibles'],
    baristaNote: 'always curious, usually caffeinated.',
    thanks: 'THANKS FOR STOPPING BY!'
  }
};
