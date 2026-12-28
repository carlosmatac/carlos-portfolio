# Carlos Mata: portfolio

A home page that happens on one screen, made of a single drop of soft plastic
(or metal, or jelly, or whatever is chosen), and `/journey`: his story told
backwards on a black page. "I'm a data engineer at Booking.com." "Why?" Every
answer brings another why, down to the day he left home at fifteen, through

**Madrid → Munich → Brno → Granada → St. Louis → next.**

Every little figure is one day since he left home. They live in the objects,
take them apart and build the next one as the page scrolls, forwards and back.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. This does not publish the site.

## The home page

It never scrolls: the wheel, a drag, the arrows or the menu move a row with a
"hi" (the dot of the i is him), five projects as apps and his own profile in
plastic around the words about him. An app that opens turns into a screen where its film plays,
silent or with its sound. A few little balls wander about, behind everything
and away from the words.

Inside a project, and only there, the page does scroll: the screen stays where
it is and what is on it changes, part by part, to show how it was made. The
arrow in the corner goes back to the same place in the row.

What can be heard is a round light with a gradient inside, like the one of a
voice call. The gradient runs with the real sound, and each part of the sound
comes in from its own side of the edge. Its colours are those of the project or
of the material that is chosen. It is the button of every film and, in Dust, it
is in the middle of the screen with the dust going round it.

The drop in the corner opens a box with nine materials: soft plastic (the one of
the beginning, with the covers in their own colours), metal, jelly, lava, water,
glass, cake, foil and fur. From the one that is chosen a wave turns everything
into it. In all of them the drawing of a cover is told apart from what it is
drawn on. `?made-of=lava` opens the page in one of them.

One notch more and the figure jumps into the head. There he becomes a drawing,
the colour gets loose and what is inside is the journey: the page goes in after
him, and one notch up at the beginning of the journey comes back out.

- `src/content/apps.ts`: the five projects, their words, films and links, and
  the parts that tell how each one was made.
- `src/components/metal/MetalHome.tsx`: the page and its words, which are real
  text. Without WebGL or JavaScript they make an ordinary page.
- `src/components/metal/MetalProject.tsx`: a project that is open: the scroll,
  the words of each part and the places where the canvas draws the balls and the
  arrow (`.mt-ball`).
- `src/components/metal/reel.js`: what can be on the screen (a film, a picture,
  two halves to compare, something to turn round, a long page) and `live.js`,
  the drawings that are done while they are watched.
- `src/components/metal/voice.js`: everything that sounds goes through here, and
  it says how much there is of each part of the sound at every moment. `orb.js`
  is the light that shows it.
- `src/components/metal/stage.js`: what happens when: the row, the drop, the
  figure, the project that opens and the fall into the journey (`dive`).
- `src/components/metal/shaders.js`: the metal, the glass of the edges, the
  heat and the hole. `figure.js` poses the figure, `word.js` blows up names and
  `outline.js` is the line of his profile, traced from a photo.
- `src/components/metal/matter.js`: the materials. Each one is a function that
  paints a point of any piece; to add or remove one, change `MATTERS`.
- `public/images/apps/`: every icon rendered three times in Blender (colour,
  silver and the direction of its surface, so that the metal reacts to light),
  and a map of its parts (`*-parts.webp`: on the left the drawing that matters,
  what is around it and its dark details; on the right the hole, the lights and
  how far the nearest contour is).

In development `window.metal.step(seconds)` moves the time by hand.

### A new project

1. Its icon, in `public/images/apps/`, and a short silent loop in
   `public/videos/apps/`.
2. Its entry in `src/content/apps.ts`, with three to five `parts`. Each part is a
   short title, two or three sentences that anybody understands and something to
   see: the plan next to the result, the model that turns round, the page, a
   demo. If Blender was used, Blender is shown.
3. What the parts show goes in `public/images/made/` and `public/videos/made/`.
   The two halves of a comparison are one file, the plan on top of the result, so
   that they are always at the same moment.
4. `npm test` checks that every file is there and that the words fit.

## The journey

Next.js 16, React 19, TypeScript, and a small WebGL2 renderer of its own. All
the drawings are made in code: there are no models, textures or videos.

- `src/components/journey/story.ts`: the thirteen steps, their words, their
  length on the scroll, and `LEFT_HOME`, the date every day is counted from.
- `src/components/journey/Journey.tsx`: the page, its words for people and
  search engines without the drawing, and the lifecycle of the scene.
- `src/components/journey/JourneyHost.tsx`: keeps the journey on, from the
  layout, while the address goes from the home page to it and back. `lend.ts`
  is how the home page borrows its pictures during the fall.
- `src/components/journey/scene/scene.js`: what the figures and the camera do
  at every step.
- `src/components/journey/scene/toon.js`: the renderer (flat colours, ink
  lines, one draw call per object).
- `src/components/journey/scene/toy.js`: the kit the objects are built with;
  each object has its own file next to it.
- `src/components/journey/scene/people.js`: the figures and how they move.
- `src/content/places.ts`: the cities the header lists.

The scene loads separately, pixel ratio is capped and lowered when the browser
struggles. Without WebGL or JavaScript the whole story can still be read.
The coastline in `coast.js` is from [Natural Earth](https://www.naturalearthdata.com/)
(public domain). The previous machine code remains in `src/components/machine`,
unloaded.

## Checks and builds

```sh
npm test -- --run
npx tsc --noEmit
npx eslint src/components/journey src/content
npm run build
```

`npm start` serves a production build. The previous Sites configuration is
preserved; `SITES_EXPORT=1 npm run build` produces the optional static export.
