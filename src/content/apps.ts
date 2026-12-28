/** The five projects of the home page, each one an app. The words are the ones of algoreto.com. */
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
  /** Silent loop that plays in the metal screen when it opens. */
  loop: string;
  /** The whole film, with sound. Those of algoreto.com are read through /films (next.config.ts). */
  film?: string;
  link?: { label: string; href: string };
};

const STUDIO = "https://www.algoreto.com";

export const apps: App[] = [
  {
    id: "convexity", name: "Convexity", word: ["Convexity"], kind: "Christmas film",
    dyes: ["#dfe9f6", "#4f9bf5"],
    line: "Their mascot spends Christmas Eve alone in the warehouse. First we planned it in grey, then we made it real.",
    loop: "/videos/apps/convexity.mp4", film: `${STUDIO}/portfolio/convexity/merry-christmas.mp4`,
  },
  {
    id: "aksum", name: "Aksum", word: ["Aksum"], kind: "Our own product, 2026",
    dyes: ["#12352b", "#1f6b55"],
    line: "A platform that turns meetings and documents into knowledge the team can reuse. The brand, the website and the product were all ours.",
    loop: "/videos/apps/aksum.mp4", film: `${STUDIO}/portfolio/aksum/video-explicativo.mp4`, link: { label: "How we built it", href: "/work/aksum" },
  },
  {
    id: "noticed", name: "Made to be noticed", word: ["Made to be", "noticed"], kind: "Launch film for algoreto",
    dyes: ["#1b1c1f", "#b4ec28"],
    line: "Everyone blends in. One doesn’t. Twenty seconds, every frame of it written in code.",
    loop: "/videos/apps/noticed.mp4", film: `${STUDIO}/portfolio/made-to-be-noticed/made-to-be-noticed.mp4`,
  },
  {
    id: "dust", name: "Dust", word: ["Dust"], kind: "Short film",
    dyes: ["#15241c", "#ff8a3d"],
    line: "Someone is vacuuming with their headphones on. They have no idea there is a whole planet on the rug.",
    loop: "/videos/apps/dust.mp4", film: `${STUDIO}/portfolio/dust/dust.mp4`,
  },
  {
    id: "algoreto", name: "algoreto", word: ["algoreto"], kind: "My studio, with Ventura Porcel",
    dyes: ["#141514", "#b4ec28"],
    line: "A creative studio run by two engineers. We make websites, products and films, and we build the tools behind them.",
    loop: "/videos/apps/algoreto.mp4", link: { label: "Visit algoreto.com", href: STUDIO },
  },
];
