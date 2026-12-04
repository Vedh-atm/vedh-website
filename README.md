# vedh atmakuri · personal site

A plain HTML + CSS + vanilla JS site. No frameworks, no build step. It deploys as-is.

```
index.html            the page
css/styles.css        all styles (colours are CSS variables at the top)
js/content.js         ALL editable text + data  ← you'll mostly edit this
js/utils.js           small helpers
js/main.js            nav, ticker, menu, about, wrapped, passport, shelf, camera roll
js/blindbox.js        blind box + collection sheet
js/booth.js           photobooth
js/receipt.js         receipt, copy email, receipt PNG, print
assets/me/            photos of you
assets/camera/        photo of your camera ("meet my son.")
assets/photos/<category>/   camera roll photos
assets/collectibles/  shelf photos
assets/cafes/         café photos for the passport visas
assets/fonts/         Bootzy goes here
assets/resume.pdf     placeholder pdf: replace it
```

## Run it locally

Any static server works. From this folder:

```bash
python3 -m http.server 8172
```

Then open http://localhost:8172. (Opening `index.html` directly mostly works too, but the
photobooth camera needs `localhost` or `https`.)

## Placeholders

Anything in `js/content.js` written in `[square brackets]` shows on the page as a dashed
`[placeholder]` chip. Empty strings (`''`) for links or photos also show a placeholder.
Replace them and they disappear. Things still waiting on you:

- `about.photo`, `camera.photo`, `passport.photo`, shelf `photo`s, café `photo`s, camera roll `items`
- song `link`s in `blindBox`
- optional: `menu.nowBrewing` (hidden while empty), `wrapped.log`

**Wrapped:** update `wrapped` in `content.js` as the year goes (`drinks`, `cafes`, `matcha`, `boba`,
`topOrder`, `topOrderCafe`). Each drink adds a cup. The heading, nav tab and receipt follow
`year` + `drinks`; next year, change `year` and reset the numbers. 2025's numbers are kept in a
comment there.
- `assets/resume.pdf` → then set `person.resumeIsPlaceholder: false`

## Add your photos

**Camera roll.** Drop images in `assets/photos/<category>/` (folders: `concerts`,
`travel`, `friends`, `summer`, `dance`), then list them in `content.js`:

```js
{ id: 'summer', label: 'summer', placeholders: [...], items: [
  { file: '01.jpg', alt: 'sunset at the pier' },
  { file: '02.jpg', alt: 'mango fruit tea on a bench' }
] }
```

Once a category has `items`, its coloured placeholders are no longer used. To add a new
category, add an object to `photos` and create a folder with the same `id`. The plane's four
windows link to the first four categories.

Tip: export photos at about 1600px on the long side (jpg or webp, under ~400 KB).

**You / camera / passport ID:** put the file in `assets/me/` or `assets/camera/` and set
`about.photo: 'assets/me/about.jpg'`, `camera.photo: 'assets/camera/camera.jpg'`,
`passport.photo: 'assets/me/passport.jpg'`.

**Shelf:** each item's `note` is the tag that floats up on hover. Cut-out photos (transparent PNGs look best) go in `assets/collectibles/`, then
set `photo: 'smiski.png'` on that shelf item. `h` is how tall it stands on the shelf.

## Add blind-box cards

Edit `blindBox` in `content.js`. Each card:

```js
{ type: 'song', title: 'song name', eyebrow: 'artist', body: 'why it is on repeat',
  link: 'https://open.spotify.com/track/...', linkLabel: '▶ listen' }
```

`type` is `fact`, `song`, `drink` or `secret`. Secret cards get the shiny border and are
pulled less often (`SECRET_WEIGHT` in `js/blindbox.js`). You can add more than 12. The sheet,
counts and progress bar update on their own. Pulls never repeat until every card is collected,
and progress is saved in the visitor's browser (localStorage).

## Add cafés

Each city in `passport.cities` is one page in the booklet:

```js
{ city: 'berkeley', cafes: [
  { name: 'café name', date: '04.26', order: 'iced matcha, oat', vibe: 'window seats',
    note: 'one line about it', pearls: 4, photo: 'cafe-name.jpg' }
] }
```

`pearls` is the rating out of 5 (`0` shows "[rating]", `6` = off the charts: 5 pearls + ✦). `photo` lives in `assets/cafes/`.
Every second stamp on a page (2nd, 5th, …) is rectangular; the rest are round. The café and
city counts at the top fill in automatically.

## Add Bootzy TM

1. Put the web font in `assets/fonts/bootzy.woff2`.
2. In `css/styles.css`, uncomment the single `@font-face` line at the very top.

That's it: every display/caption spot (and the photobooth + receipt PNGs) already asks for
`'Bootzy TM'` first and falls back to Archivo 800 with the roughen filter. If Bootzy already
looks inked enough, you can drop the roughen by removing `filter:url(#rough)` from `.bz`.

## Colours

The palette lives in `:root` at the top of `css/styles.css`. The accent is sky blue
(`--sky: #9CC3D9`, with `--sky-deep: #3F7396` for readable text). Pink only appears in the
strawberry matcha cup in the ticker.

## Deploy

**GitHub Pages**

1. Create a repo and push this folder to it (the `.claude/` folder can be left out).
2. Repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site goes live at `https://<username>.github.io/<repo>/`. Name the repo
   `<username>.github.io` to serve it at the root.

**Vercel**

1. vercel.com → Add New → Project → import the repo.
2. Framework preset "Other", no build command, output directory `.`.
3. Deploy. Or from this folder: `npx vercel` (and `npx vercel --prod`).

**Netlify:** drag this folder onto app.netlify.com/drop, or connect the repo with no build
command and publish directory `.`.

All paths are relative, so it works from a sub-path (GitHub Pages project sites) too.

## What's built in

- Boarding-pass nav highlights the current stop as you scroll and scrolls sideways on phones.
- Menu "+ add to order" toggles are remembered (localStorage) and show up on the receipt.
- Camera roll auto-advances every ~3s and pauses on hover, when off-screen, when the tab is
  hidden, with the pause button, or with reduced motion. Arrow keys work on the screen.
- Photobooth asks for the camera only after "use my camera" is clicked, shoots 4 frames with a
  3-2-1 countdown + flash, and builds the strip on a `<canvas>`, stamped with the time the
  photos were taken (for uploads: the photo's EXIF date, falling back to the file date).
  Nothing is uploaded or stored.
- Receipt: copy email, download as PNG (drawn on a canvas), print (the print stylesheet
  shows only the receipt).
- `prefers-reduced-motion` turns off the ticker, the plane bob, the shine and other motion.
