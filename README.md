# Carlos Mata: portfolio

An editorial home page with the projects, and `/journey`: his story told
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

## The journey

Next.js 16, React 19, TypeScript, and a small WebGL2 renderer of its own. All
the drawings are made in code: there are no models, textures or videos.

- `src/components/journey/story.ts`: the thirteen steps, their words, their
  length on the scroll, and `LEFT_HOME`, the date every day is counted from.
- `src/components/journey/Journey.tsx`: the page, its words for people and
  search engines without the drawing, and the lifecycle of the scene.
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
