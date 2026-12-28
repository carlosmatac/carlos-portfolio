/**
 * The projects of the home page, each one an app. This file is all it takes to add one or to explain it better.
 *
 * Opened, they all have the same shape: the screen stays and, scrolling down, each part says one thing and shows it on that screen.
 * The first part is the film with what the project is. The others are in `parts`, best in this order: what it is, how it was made,
 * something to try and how it ended. Between three and five, one or two short sentences each.
 */

/** What the screen shows in a part. Only one of these at a time. */
export type Show = {
  /** The name under its little ball, when a part has several to choose from. */
  label?: string;
  /** How wide it is for its height. The screen takes that shape. 16 / 9 if nothing is said. */
  shape?: number;
} & (
  | { /** A film without sound, over and over. */ clip: string }
  | { /** A picture. */ still: string }
  | { /** A film or a picture with two halves, one on top of the other: the plan above, the result below. The screen compares them. */ pair: string }
  | { /** Pictures of something from all around it, in a grid, row by row: it can be turned by hand. `pace`: how many a second when nobody touches it. */ turn: string; grid: [columns: number, rows: number, pictures: number]; pace?: number }
  | { /** A long picture of a page, which goes up and down. */ roll: string }
  | { /** One of the drawings of components/metal/live.js, done while it is watched. */ live: string; from?: number; to?: number }
);

export type Part = {
  /** Cut into lines for the big letters: each one of eleven letters or so. */
  title: string[];
  text: string;
  show: Show | Show[];
  /** If the whole film can be heard from here too. */
  sound?: boolean;
  link?: { label: string; href: string };
};

export type App = {
  id: string;
  /** As written under the icon. */
  name: string;
  /** The same, cut into lines for the big letters. */
  word: string[];
  kind: string;
  line: string;
  /** When it is of plastic: the colour of its screen and the one of its big letters. */
  dyes: [screen: string, word: string];
  /** Silent loop that plays in the screen when it opens. */
  loop: string;
  /** The whole film, with sound. Those of algoreto.com are read through /films (next.config.ts). */
  film?: string;
  link?: { label: string; href: string };
  /** What there is behind it, for whoever scrolls down. */
  parts: Part[];
};

const STUDIO = "https://www.algoreto.com";
const film = (name: string) => `/videos/made/${name}.mp4`, image = (name: string) => `/images/made/${name}.webp`;
const PHONE = 9 / 17;

export const apps: App[] = [
  {
    id: "convexity", name: "Convexity", word: ["Convexity"], kind: "Christmas film",
    dyes: ["#dfe9f6", "#4f9bf5"],
    line: "Their mascot spends Christmas Eve alone in the warehouse. First we planned it in grey, then we made it real.",
    loop: "/videos/apps/convexity.mp4", film: `${STUDIO}/portfolio/convexity/merry-christmas.mp4`,
    parts: [
      {
        title: ["The mascot"],
        text: "Convexity makes software that counts what is in a warehouse. Their mascot is a blue ball with a hard hat. First it looked like clay, then we gave it the shine of a plastic toy.",
        show: [{ label: "First version", still: image("mascot-first"), shape: 1 }, { label: "Final one", still: image("mascot-final"), shape: 1 }],
      },
      {
        title: ["Its sheet"],
        text: "Front, side and back, all in one place. Everything we make starts from this sheet, so the mascot looks the same every time.",
        show: { still: image("mascot-views") },
      },
      {
        title: ["In Blender"],
        text: "Then we built it in 3D, measure by measure, so that it could hold a tablet, push a box or jump for joy. Turn it round.",
        show: [
          { label: "Grey", turn: image("mascot-grey"), grid: [6, 6, 36], shape: 1 }, { label: "Finished", turn: image("mascot-turn"), grid: [6, 6, 36], shape: 1 },
          { label: "Its poses", turn: image("mascot-poses"), grid: [4, 2, 8], pace: 1.4, shape: 1 },
        ],
      },
      {
        title: ["First,", "in grey"],
        text: "Before anything looked real, the whole film was planned in grey: where the camera goes, what moves and when. Move across the screen to see the plan become the film.",
        show: [{ label: "First shot", pair: film("gift-1") }, { label: "Second shot", pair: film("gift-2") }],
      },
      {
        title: ["Merry", "Christmas"],
        text: "Two long shots and a present with its own drawing on the box. Iván, from Convexity, shared it on Christmas Day.",
        show: { clip: "/videos/apps/convexity.mp4" }, sound: true,
        link: { label: "See his post on X", href: "https://x.com/bivaann/status/2136572528956993950" },
      },
    ],
  },
  {
    id: "aksum", name: "Aksum", word: ["Aksum"], kind: "Our own product, 2026",
    dyes: ["#12352b", "#1f6b55"],
    line: "A platform that turns meetings and documents into knowledge the team can reuse. The brand, the website and the product were all ours.",
    loop: "/videos/apps/aksum.mp4", film: `${STUDIO}/portfolio/aksum/video-explicativo.mp4`,
    parts: [
      {
        title: ["What it does"],
        text: "A meeting goes in. Out come the people, the companies and the topics, already joined up on a map. Ask it something and it lights up the way to the answer.",
        show: { clip: film("aksum-map"), shape: 4 / 3 },
      },
      {
        title: ["Made of", "squares"],
        text: "Everything in Aksum breaks into little squares and comes back together: the logo, the buttons, the pictures. Touch the port to see it.",
        show: [{ label: "The port", live: "port" }, { label: "The logo", live: "aksum" }],
      },
      {
        title: ["The website"],
        text: "One long page, in English and in Spanish, for a big screen and for a phone. The map and the drawings in it are made with code.",
        show: [{ label: "Computer", roll: image("aksum-desktop") }, { label: "Phone", roll: image("aksum-phone"), shape: PHONE }],
      },
      {
        title: ["The film"],
        text: "It took five versions. There is no camera behind it: every card, every word and every square is drawn with code.",
        show: { clip: "/videos/apps/aksum.mp4" }, sound: true,
      },
    ],
  },
  {
    id: "noticed", name: "Made to be noticed", word: ["Made to be", "noticed"], kind: "Launch film for algoreto",
    dyes: ["#1b1c1f", "#b4ec28"],
    line: "Everyone blends in. One doesn’t. Twenty seconds, every frame of it written in code.",
    loop: "/videos/apps/noticed.mp4", film: `${STUDIO}/portfolio/made-to-be-noticed/made-to-be-noticed.mp4`,
    parts: [
      {
        title: ["One idea"],
        text: "Everything is grey and one thing isn’t. Five little scenes say it without a word.",
        show: [["Umbrella", "umbrella"], ["Dancer", "dancer"], ["Window", "window"], ["Statue", "statue"], ["Bird", "bird"]].map(([label, name]) => ({ label, clip: film(name) })),
      },
      {
        title: ["Eight ways", "through"],
        text: "Halfway through, a wall of projects turns into a bird. We tried eight ways of doing it. Number seven is the one in the film.",
        show: [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ label: String(n), clip: film(`wall-${n}`) })),
      },
      {
        title: ["Twenty", "in one"],
        text: "Each frame is twenty moments mixed together, and that is why the fast parts look smooth. Move across the screen, from one moment to twenty.",
        show: { live: "blur" },
      },
      {
        title: ["On the beat"],
        text: "The code draws every frame and the cuts land on the beat of the music. It is how we introduced the studio.",
        show: { clip: "/videos/apps/noticed.mp4" }, sound: true,
        link: { label: "See it on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7541167339241734144/" },
      },
    ],
  },
  {
    id: "dust", name: "Dust", word: ["Dust"], kind: "Short film",
    dyes: ["#15241c", "#ff8a3d"],
    line: "Someone is vacuuming with their headphones on. They have no idea there is a whole planet on the rug.",
    loop: "/videos/apps/dust.mp4", film: `${STUDIO}/portfolio/dust/dust.mp4`,
    parts: [
      {
        title: ["All of it", "is dust"],
        text: "In the first version the planet and its cities were normal ones. Then I made everything again out of dust and lint. Move across the screen to see the change.",
        show: [{ label: "The planet", pair: image("dust-planet") }, { label: "The city", pair: image("dust-city") }, { label: "The square", pair: image("dust-square") }],
      },
      {
        title: ["Its people"],
        text: "They are made of dust too, all but one. Each of them has a sheet with the face, the front and the back, so that they look the same in every shot.",
        show: [["Reporter", "reporter"], ["Old man", "old"], ["Young man", "young"], ["The cleaner", "cleaner"]].map(([label, name]) => ({ label, still: image(`dust-${name}`) })),
      },
      {
        title: ["Planned", "in Blender"],
        text: "First I moved the camera through a room made of plain shapes, in Blender. Then I made the real picture with AI on top of that plan, in Higgsfield.",
        show: { pair: film("dust-guide") },
      },
      {
        title: ["Listen"],
        text: "There was no camera, so there was no sound either. Each noise was made on its own. Press one.",
        show: [["Wind", 0, 4], ["Fall", 4, 7.5], ["Vacuum", 7.5, 13], ["Rewind", 13, 15.5], ["Glass", 15.5, 20], ["Giant", 20, 25.5]].map(([label, from, to]) => ({ label: String(label), live: "sound", from: Number(from), to: Number(to) })),
      },
      {
        title: ["In a contest"],
        text: "I made it in December 2026 for the Runtime Contest of Higgsfield. It lasts just over a minute, and it is better with headphones on.",
        show: { clip: "/videos/apps/dust.mp4" }, sound: true,
        link: { label: "See my post on X", href: "https://x.com/CarlosMataCar/status/2132075613548916932" },
      },
    ],
  },
  {
    id: "algoreto", name: "algoreto", word: ["algoreto"], kind: "My studio, with Ventura Porcel",
    dyes: ["#141514", "#b4ec28"],
    line: "A creative studio run by two engineers. We make websites, products and films, and we build the tools behind them.",
    loop: "/videos/apps/algoreto.mp4", link: { label: "Visit algoreto.com", href: STUDIO },
    parts: [
      {
        title: ["What it is"],
        text: "Up front, a studio. Out back, a laboratory. There are only two of us, Ventura and me, and what we design, we also build. Give the logo a knock.",
        show: { live: "symbol" },
      },
      {
        title: ["The lab"],
        text: "We are engineers: when we are missing a tool, we build it. With this one, code goes in and a 3D scene comes out. First in grey, then finished.",
        show: [["Aksum", "aksum"], ["Convexity", "convexity"], ["Dust", "dust"], ["Made to be noticed", "noticed"]].map(([label, name]) => ({ label, pair: image(`grey-${name}`) })),
      },
      {
        title: ["The studio"],
        text: "Websites, films and brands, from the first idea to the last detail. This is some of what has come out of it.",
        show: [{ label: "A website", roll: image("aksum-desktop") }, { label: "A film", clip: "/videos/apps/convexity.mp4" }, { label: "A brand", live: "aksum" }],
        link: { label: "Visit algoreto.com", href: STUDIO },
      },
    ],
  },
];
