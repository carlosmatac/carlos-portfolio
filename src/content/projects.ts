export type CaseStudyLink = { label: string; href: string };

/** Three colours for the blurred, grainy backdrop of the project's card and window. */
export type ProjectPalette = readonly [string, string, string];

export type ShowcaseImage = { src: string; alt: string; caption: string; width: number; height: number };

/** Extra material for the largest projects: a diagram, key figures, a gallery and a before/after. */
/** A short silent film taken from the live site. `tall` ones are portrait and sit two to a row. */
export type ShowcaseFilm = { src: string; poster: string; alt: string; caption: string; tall?: boolean };

/** One tile on a project page. `live` ones are rebuilt in code from the project's own site; `scroll` ones show the real page inside a device. */
export type Piece = { caption: string; chapter: 0 | 1 | 2 | 3; size?: "full" | "half" } & (
  | { kind: "live"; id: string }
  | { kind: "film"; src: string; poster: string; alt: string }
  | { kind: "image"; src: string; alt: string }
  | { kind: "scroll"; device: "desktop" | "phone"; src: string; alt: string; seconds?: number }
  | { kind: "palette"; colors: [name: string, hex: string][] }
);

export type ProjectShowcase = {
  /** Background of the tiles on the project page. */
  tint?: string;
  pieces?: Piece[];
  films?: ShowcaseFilm[];
  diagram?: "aksum" | "zhivel" | "imagery" | "lineboil";
  facts?: { value: string; label: string }[];
  gallery?: ShowcaseImage[];
  compare?: { before: string; after: string; alt: string; caption: string; width: number; height: number };
};

export const DEFAULT_PALETTE: ProjectPalette = ["#5b6cff", "#e5d3ae", "#141a2e"];

/** Real imagery for a project; projects without it use a drawn placeholder. */
export type ProjectMedia =
  | { kind: "image"; src: string; alt: string; width: number; height: number }
  | { kind: "video"; src: string; poster: string; alt: string; width: number; height: number };

export type CaseStudy = {
  slug: string;
  title: string;
  oneLiner: string;
  tags: string[];
  thumb?: string;

  // Case-study metadata
  year: string;
  role: string;
  status?: "Concept" | "Prototype" | "Shipped" | "MVP" | "In progress";
  duration?: string;
  /** The largest recent projects: shown bigger and first on the work board. */
  featured?: boolean;
  media?: ProjectMedia;
  /** The card on the home page: a looping film (or a still) with the project's own headline set over it, like its hero. */
  cover?: { video?: string; poster: string; wide?: string; headline: string[] };
  palette?: ProjectPalette;
  showcase?: ProjectShowcase;

  // Content blocks
  context: string;
  problem: string[];
  approach: string[];
  outcome: string[];

  highlights?: string[];
  links?: CaseStudyLink[];
  gallery?: string[]; // public/ paths, optional
};

export const projects: CaseStudy[] = [
  {
    slug: "aksum",
    palette: ["#6d5bd0", "#c49a6c", "#222a52"],
    title: "Aksum",
    oneLiner: "An internal knowledge platform: I co-founded it, and its brand and website are ours",
    tags: ["Next.js", "TypeScript", "Supabase", "pgvector", "OpenAI", "AssemblyAI"],
    year: "2026",
    role: "Co-founder · brand, web & platform",
    status: "Shipped",
    duration: "Feb — Sep 2026",
    featured: true,
    cover: { poster: "/images/work/aksum/cover.webp", wide: "/images/work/aksum/port.webp", headline: ["What your organisation", "knows, finally put to work."] },
    media: { kind: "image", src: "/images/work/aksum/hero.webp", alt: "The aksum.ai home page: “What your organisation knows, finally put to work” over a painted port that dissolves into small squares", width: 1440, height: 900 },
    showcase: {
      tint: "#e9e6dc",
      pieces: [
        { kind: "live", id: "aksum-hero", chapter: 0, caption: "The home page, rebuilt here: the painted port breaks into squares at its lower edge and wherever the cursor passes" },
        { kind: "live", id: "aksum-logo", chapter: 0, caption: "The wordmark collapses into a single square, buds a few neighbours and writes the name again" },
        { kind: "live", id: "aksum-map", chapter: 1, caption: "The map, drawn entirely in code: an interview goes in, people, companies and topics come out, and a question lights the path to its answer" },
        { kind: "live", id: "aksum-pillars", chapter: 1, caption: "Capture, prepare, activate: the same isometric kit draws the three capabilities" },
        { kind: "live", id: "aksum-button", chapter: 2, size: "half", caption: "Buttons fill with squares on hover" },
        { kind: "palette", chapter: 2, size: "half", caption: "Paper, highland green and ochre", colors: [["Paper", "#F3F2EE"], ["Band", "#E9E6DC"], ["Green", "#1E5A45"], ["Deep", "#0F2A24"], ["Ochre", "#EDBE72"], ["Ink", "#151513"]] },
        { kind: "live", id: "aksum-type", chapter: 2, size: "half", caption: "A serif for what matters, a mono for the labels" },
        { kind: "scroll", device: "phone", chapter: 2, size: "half", src: "/images/work/aksum/scroll-phone.webp", alt: "aksum.ai scrolled on a phone", caption: "The whole page on a phone", seconds: 44 },
        { kind: "scroll", device: "desktop", chapter: 3, src: "/images/work/aksum/scroll-desktop.webp", alt: "aksum.ai scrolled from top to bottom on a desktop", caption: "aksum.ai from top to bottom", seconds: 30 },
      ],
      diagram: "aksum",
      gallery: [
        { src: "/images/work/aksum/capabilities.webp", alt: "The capabilities section of aksum.ai: capture, prepare and activate, each drawn as an isometric object", caption: "From knowledge to action: capture, prepare, activate", width: 1440, height: 900 },
        { src: "/images/work/aksum/map.webp", alt: "The isometric map of aksum.ai, with cards for a meeting and a person connected to the Aksum logo at the centre", caption: "See how everything connects: a map drawn in code", width: 1440, height: 900 },
        { src: "/images/work/aksum/closing.webp", alt: "The closing section of aksum.ai: “Ready to turn your knowledge into advantage?” over the painted port", caption: "The painted port returns to close the page", width: 1440, height: 900 },
      ],
    },

    context:
      "Aksum turns meetings, documents and conversations into reusable internal knowledge, ready for sales, strategy and communication. I co-founded it and was part of it from February to September 2026; its brand and its website, aksum.ai, are our work.",
    problem: [
      "Critical knowledge is scattered across recordings, PDFs, notes and people's memories.",
      "Generic chat assistants answer without the organisation's own sources, people or relationships.",
      "Extracted information has to be trustworthy before it reaches a client.",
    ],
    approach: [
      "Ingestion pipeline for audio and documents: transcription (AssemblyAI), extraction, chunking, embeddings and grounding.",
      "Knowledge graph of people, companies, topics and relationships, with evidence and confidence, on PostgreSQL and pgvector.",
      "Agentic RAG copilot that combines hybrid internal retrieval, graph-traversal tools and optional web search (Vercel AI SDK, OpenAI).",
      "A one-page website in English and Spanish: a painted port that dissolves into pixels, three capabilities drawn as isometric objects and a map, drawn in code, that shows how everything connects.",
    ],
    outcome: [
      "Website live at aksum.ai.",
      "Meeting briefs, grounded answers and reports built from the organisation's own sources.",
    ],
    highlights: ["Knowledge Graph", "Agentic RAG", "Brand & Web"],
    links: [
      { label: "Visit aksum.ai", href: "https://www.aksum.ai/" },
    ],
    gallery: [],
  },

  {
    slug: "zhivel",
    palette: ["#2f8a8f", "#e0a24a", "#1b2442"],
    title: "Zhivel",
    oneLiner: "Agentic operations centre that manages a live crisis — HackSpain 2026",
    tags: ["TypeScript", "React", "Express", "HappyRobot", "LLM agents", "SQLite"],
    year: "2026",
    role: "Frontend & product · team of 5",
    status: "Prototype",
    duration: "36-hour hackathon",
    featured: true,
    media: { kind: "video", src: "/videos/zhivel.mp4", poster: "/images/work/zhivel-poster.webp", alt: "Zhivel demo video", width: 1024, height: 576 },
    showcase: {
      diagram: "zhivel",
      facts: [
        { value: "36 h", label: "from idea to working demo" },
        { value: "5", label: "people in the team" },
        { value: "4", label: "specialist agents on the phone" },
        { value: "600", label: "guests to relocate in 45 minutes" },
      ],
      gallery: [
        { src: "/images/work/zhivel/panel-general.webp", alt: "Operations centre: live map of MADRING with gate queues, the venue status, active incidents and the timeline of agent updates", caption: "The operations centre during the crisis", width: 1280, height: 800 },
        { src: "/images/work/zhivel/panel-decision.webp", alt: "A pending decision card with approve and reject buttons next to the live map", caption: "Every critical decision waits for a human", width: 1280, height: 800 },
        { src: "/images/work/zhivel/panel-movil.webp", alt: "The timeline of incidents on a phone", caption: "The same timeline on a phone", width: 390, height: 844 },
      ],
    },

    context:
      "Built in 36 hours by a team of five for the HappyRobot track of HackSpain 2026 (UPM–ETSIT): “Can AI manage a crisis?”. On a Grand Prix Sunday at MADRING, a water leak closes the main pavilion 45 minutes before opening, with 600 guests on their way. Zhivel's agents replan spaces, catering, shuttles and staff, and pick up the phone to negotiate the new plan.",
    problem: [
      "Six hundred guests without a venue, 45 minutes before opening.",
      "Spaces, catering, transport and staff all depend on each other, and the north and south sites are not connected inside.",
      "Suppliers can say no, so every plan must survive being rejected.",
    ],
    approach: [
      "A coordinator agent proposes plans, executes actions and replans with every new fact; when a counterpart says no, the plan changes.",
      "Four specialist agents (spaces, catering, transport, attendees) negotiate through real voice calls, SMS and email on the HappyRobot platform.",
      "A deterministic world engine: gates with capacity and queues, shuttles on OSRM routes, deliveries, incidents and an accelerable clock.",
      "I worked mainly on the operations panel: the live map of MADRING, the agents panel and the timeline, where a human approves or rejects each decision.",
    ],
    outcome: [
      "A working demo you can phone, deployed on Vercel (frontend) and Railway (backend).",
      "The human stays in command: critical decisions wait for approval.",
      "Persistent state with a transactional queue and idempotent callbacks.",
    ],
    highlights: ["AI Agents", "Voice Calls", "Real-time Operations"],
    links: [
      { label: "Live demo", href: "https://zhivel.vercel.app/" },
      { label: "GitHub Repo", href: "https://github.com/pdsdm/hackspain" },
    ],
    gallery: [],
  },

  {
    slug: "andres-mata-arquitectura",
    palette: ["#b4543a", "#d8c3a5", "#2f2a26"],
    title: "Andrés Mata Arquitectura",
    oneLiner: "The new website of an architecture studio with more than three decades of work in Granada",
    tags: ["React 19", "Vite", "Tailwind v4", "Motion", "Art direction", "Film"],
    year: "2026",
    role: "Design, development & film",
    status: "Shipped",
    duration: "Sep — Dec 2026",
    featured: true,
    cover: { video: "/videos/andres-mata-hero.mp4", poster: "/images/work/andres-mata-arquitectura/film.webp", headline: ["Arquitectura que", "nace del lugar."] },
    media: { kind: "image", src: "/images/work/andres-mata-arquitectura/hero.webp", alt: "The studio's home page: the sentence “Arquitectura que nace del lugar.” split in two by a film", width: 1440, height: 900 },
    showcase: {
      tint: "#ece7df",
      pieces: [
        { kind: "live", id: "amc-sheet", chapter: 0, caption: "The whole site is one drawing sheet: two construction lines run from top to bottom, and the headlines rise from behind them" },
        { kind: "film", chapter: 0, src: "/videos/andres-mata-hero.mp4", poster: "/images/work/andres-mata-arquitectura/film.webp", alt: "The film on the studio's home page: a chalk line, a shadow climbing a staircase, a stone arch", caption: "The film that crosses the home page" },
        { kind: "live", id: "amc-drawing", chapter: 1, caption: "Every picture arrives as an ink drawing and fills in, worked out live from the photograph itself. Move the cursor over it: a window turns back into drawing" },
        { kind: "image", chapter: 1, size: "half", src: "/images/work/andres-mata-arquitectura/before.webp", alt: "A project photograph as the studio had it", caption: "Before" },
        { kind: "image", chapter: 1, size: "half", src: "/images/work/andres-mata-arquitectura/after.webp", alt: "The same project photograph, redone", caption: "After: the project images redone" },
        { kind: "live", id: "amc-logo", chapter: 2, size: "half", caption: "The wordmark" },
        { kind: "live", id: "amc-type", chapter: 2, size: "half", caption: "A light serif, and one or two words in red earth" },
        { kind: "scroll", device: "phone", chapter: 2, size: "half", src: "/images/work/andres-mata-arquitectura/scroll-phone.webp", alt: "The studio's website scrolled on a phone", caption: "The whole site on a phone", seconds: 50 },
        { kind: "palette", chapter: 2, size: "half", caption: "Lime wash, stone, slate and almagra red", colors: [["Cal", "#F8F6F1"], ["Piedra", "#B9AD99"], ["Almagra", "#B8441C"], ["Almagra claro", "#E27A4A"], ["Pizarra", "#1A1917"]] },
        { kind: "live", id: "amc-boil", chapter: 3, caption: "The footer: four redrawings of the same ink sketch shown in turn, so the lines tremble and the two figures walk" },
        { kind: "scroll", device: "desktop", chapter: 3, src: "/images/work/andres-mata-arquitectura/scroll-desktop.webp", alt: "The studio's website scrolled from top to bottom on a desktop", caption: "The site from top to bottom", seconds: 36 },
      ],
      films: [
        { src: "/videos/andres-mata-hero.mp4", poster: "/images/work/andres-mata-arquitectura/film.webp", alt: "The film on the studio's home page: a chalk line, a shadow climbing a staircase, a stone arch, a house made of sheets", caption: "The film on the home page" },
      ],
      facts: [
        { value: "1993", label: "the studio's first year" },
        { value: "35", label: "projects in the index" },
        { value: "39", label: "images redone from the original renders and photos" },
      ],
      compare: {
        before: "/images/work/andres-mata-arquitectura/before.webp",
        after: "/images/work/andres-mata-arquitectura/after.webp",
        alt: "House for a couple of artists in Nigüelas",
        caption: "From the old render to today's image: realistic light and materials, the same geometry.",
        width: 1200, height: 800,
      },
      gallery: [
        { src: "/images/work/andres-mata-arquitectura/film.webp", alt: "The home page film at full screen, a stone arch against the sky, with “Arquitectura que nace del lugar.” over it", caption: "The film opens to full screen as you scroll", width: 1440, height: 900 },
        { src: "/images/work/andres-mata-arquitectura/manifesto.webp", alt: "The manifesto section: a house in Nigüelas, half photograph and half line drawing", caption: "From drawing to photograph", width: 1440, height: 900 },
        { src: "/images/work/andres-mata-arquitectura/index.webp", alt: "The index of projects, with the list on the left and a holiday home with a pool on the right", caption: "The index: all 35 projects", width: 1440, height: 900 },
        { src: "/images/work/andres-mata-arquitectura/footer.webp", alt: "The footer of the site with a hand-drawn sketch of a house and two figures", caption: "A hand-drawn footer", width: 1440, height: 900 },
      ],
    },

    context:
      "Andrés Mata Caro has run an architecture studio in Granada since 1993: houses in the Alpujarra and the Lecrín Valley, apartment buildings, public buildings and urban planning. His new website is composed as a drawing sheet, with a film on the home page and the images of his projects redone.",
    problem: [
      "His previous website was made with a generic page builder.",
      "Many projects could only be seen in renders from years ago, with simple textures and low resolution.",
    ],
    approach: [
      "A website like a drawing sheet: construction lines run from the home page to the footer and organise studio, manifesto, services, index and contact, in the colours of lime, slate and red ochre.",
      "A film on the home page that splits the sentence in two; as you scroll it opens to full screen and the two halves meet again over it.",
      "Images arrive as a drawing and are gradually revealed, and under the cursor a window turns back into line.",
      "39 images redone from the original renders and photos, keeping the exact geometry of each project. The urban planning drawings are only upscaled, never redrawn by AI.",
    ],
    outcome: [
      "All 35 projects from the previous website, migrated and filterable by building and urban planning.",
      "Live at andres-mata-caro.es, replacing the previous site.",
    ],
    highlights: ["Art Direction", "Film", "Imagery"],
    links: [
      { label: "Visit andres-mata-caro.es", href: "https://www.andres-mata-caro.es/" },
    ],
    gallery: [],
  },

  {
    slug: "diego-prados",
    palette: ["#d9d4c9", "#8c857a", "#1a1917"],
    title: "Diego Prados",
    oneLiner: "Personal website for a transatlantic policy professional, drawn in pencil on marble",
    tags: ["Astro", "TypeScript", "Python · Pillow", "Codex image generation", "Remotion", "Neon", "Vercel"],
    year: "2026",
    role: "Design & development",
    status: "Shipped",
    featured: true,
    cover: { poster: "/images/work/diego-prados/cover.webp", headline: ["Diego Prados"] },
    media: { kind: "image", src: "/images/work/diego-prados/portada.webp", alt: "Diego, drawn in pencil, lifts a black panel with his name; beside him, another drawing of him with his arms crossed, on light marble", width: 1800, height: 1200 },
    showcase: {
      diagram: "lineboil",
      facts: [
        { value: "40", label: "drawings in the greeting" },
        { value: "24", label: "drawings lift the contact panel" },
        { value: "6", label: "cities in the route film" },
        { value: "8", label: "languages in the greeting" },
      ],
      gallery: [
        { src: "/images/work/diego-prados/web-home.webp", alt: "The home page of diegoprados.com: Diego drawn in pencil with his arms crossed, greetings in several languages and his name in large type", caption: "Diego walks in, greets and his name stays", width: 1440, height: 900 },
        { src: "/images/work/diego-prados/web-ruta.webp", alt: "The route film: a pencil line on the map joins Granada, Madrid and Bologna", caption: "The route film, city by city", width: 1440, height: 900 },
        { src: "/images/work/diego-prados/web-auge.webp", alt: "The AUGE section, the geopolitics association he founded, with its title in large type and a microphone drawn in pencil", caption: "AUGE, with its pencil microphone", width: 1440, height: 900 },
        { src: "/images/work/diego-prados/web-contacto.webp", alt: "The contact section: Diego drawn in pencil lifts the dark panel with his email and LinkedIn", caption: "Contact, behind a door he lifts himself", width: 1440, height: 900 },
      ],
    },

    context:
      "A personal website for Diego Prados Jódar, a policy and strategy professional studying Transatlantic Affairs at the College of Europe and the Fletcher School. His path runs from Granada to Madrid, Berkeley, Bologna, Bruges and Boston, and the site tells it with a hand-drawn identity: pencil on marble, charcoal sections and an animated Diego. Built through algoreto.",
    problem: [
      "Six cities, a ministry, a law firm and a student association he founded do not fit a one-page CV.",
      "Every date, role and place had to be verifiable; nothing could be invented to fill space.",
      "Diego needed to publish his own analysis without depending on a developer.",
    ],
    approach: [
      "A pencil Diego walks in and greets the visitor in eight languages: 40 greeting drawings and a 12-drawing walk cycle, decoded in a rolling window of frames.",
      "Line boil: every pencil object is drawn three times and shown at 6 drawings per second, in the order 01, 02, 03, 02. No interpolation; the movement is in the pencil.",
      "Python and Pillow scripts turn the drawings into web frames: the paper becomes transparency, one shared crop box keeps the strokes in register, and WebP keeps them light.",
      "The contact panel is a garage door. Diego lifts it with his palms, and the panel's edge is derived from the palm line measured in each of the 24 drawings, on a single clock.",
      "A Remotion film draws his route on a pencil globe, rendered in wide and tall formats.",
    ],
    outcome: [
      "Live at diegoprados.com: static Astro pages and a server-rendered blog on Vercel.",
      "A password-protected block editor where Diego writes, previews and publishes articles (Neon Postgres, Vercel Blob).",
      "Every fact on the page comes from a source register; unverified items stay pending.",
      "Reduced motion keeps every drawing still, and the greeting and the film can be paused.",
    ],
    highlights: ["Line Boil Animation", "Frame Pipeline", "Hand-drawn Identity"],
    links: [
      { label: "Visit diegoprados.com", href: "https://www.diegoprados.com/" },
      { label: "GitHub Repo", href: "https://github.com/carlosmatac/diego-portfolio" },
    ],
    gallery: [],
  },

  {
    slug: "algoreto",
    palette: ["#c3fb2c", "#dce8d5", "#032611"],
    title: "algoreto",
    oneLiner: "A creative studio: launch videos for startups, and the websites and brands that go with them",
    tags: ["Launch films", "Web design", "Branding", "Art direction", "Motion"],
    year: "2026",
    role: "Partner · creative director",
    status: "Shipped",
    duration: "Since Sep 2026",
    featured: true,
    cover: { video: "/videos/algoreto-hero.mp4", poster: "/images/work/algoreto/hero.webp", headline: ["Made to be", "noticed."] },
    media: { kind: "image", src: "/images/work/algoreto/hero.webp", alt: "The algoreto.com home page: a film of a man walking through a subway station, the words of what the studio does and “Made to be noticed.”", width: 1440, height: 900 },
    showcase: {
      tint: "#0b1a10",
      pieces: [
        { kind: "live", id: "algoreto-strips", chapter: 0, caption: "The home page, rebuilt here: the film is cut into strips and each one is a revolving door with one of the things we do behind it. Hover them" },
        { kind: "live", id: "algoreto-logo", chapter: 0, size: "half", caption: "The symbol and the hand-drawn lettering" },
        { kind: "live", id: "algoreto-badge", chapter: 0, size: "half", caption: "The call to action goes round an arrow, and speeds up on hover" },
        { kind: "live", id: "algoreto-title", chapter: 1, caption: "Every letter of the title changes weight with its distance to the cursor" },
        { kind: "live", id: "algoreto-slogan", chapter: 1, caption: "The studio's motto, as a poster" },
        { kind: "film", chapter: 2, size: "half", src: "/videos/carlos-mata.mp4", poster: "/images/work/algoreto/carlos-mata.webp", alt: "Animated portrait of Carlos Mata from the studio section", caption: "Carlos Mata, creative director" },
        { kind: "film", chapter: 2, size: "half", src: "/videos/buenaventura-porcel.mp4", poster: "/images/work/algoreto/buenaventura-porcel.webp", alt: "Animated portrait of Buenaventura Porcel from the studio section", caption: "Buenaventura Porcel, strategy" },
        { kind: "scroll", device: "phone", chapter: 2, size: "half", src: "/images/work/algoreto/scroll-phone.webp", alt: "algoreto.com scrolled on a phone", caption: "The whole site on a phone", seconds: 46 },
        { kind: "palette", chapter: 2, size: "half", caption: "Forest, lime and paper", colors: [["Ink", "#020D06"], ["Stage", "#06180D"], ["Forest", "#032611"], ["Lime", "#C3FB2C"], ["Sage", "#DCE8D5"], ["Paper", "#F7F8F2"]] },
        { kind: "live", id: "algoreto-filters", chapter: 3, caption: "The film that closes every page is never shown as it is: four filters written by hand (pixel, ASCII, halftone and CRT) take turns" },
        { kind: "scroll", device: "desktop", chapter: 3, src: "/images/work/algoreto/scroll-desktop.webp", alt: "algoreto.com scrolled from top to bottom on a desktop", caption: "algoreto.com from top to bottom", seconds: 34 },
      ],
      films: [
        { src: "/videos/algoreto-hero.mp4", poster: "/images/work/algoreto/hero.webp", alt: "The film on the algoreto.com home page: a man in a grey overcoat, sunglasses and lime headphones walks through a city at rush hour", caption: "The film that opens algoreto.com" },
        { src: "/videos/carlos-mata.mp4", poster: "/images/work/algoreto/carlos-mata.webp", alt: "Animated portrait of Carlos Mata from the studio section", caption: "Carlos Mata, creative director", tall: true },
        { src: "/videos/buenaventura-porcel.mp4", poster: "/images/work/algoreto/buenaventura-porcel.webp", alt: "Animated portrait of Buenaventura Porcel from the studio section", caption: "Buenaventura Porcel, technical director", tall: true },
        { src: "/videos/algoreto-footer.mp4", poster: "/images/work/algoreto/footer.webp", alt: "The lime scene that closes every page of algoreto.com", caption: "The scene that closes every page" },
      ],
      facts: [
        { value: "2", label: "people: whoever has the idea draws it, codes it and animates it" },
        { value: "0", label: "middlemen: you always talk to the people doing the work" },
      ],
      gallery: [
        { src: "/images/work/algoreto/manifesto.webp", alt: "The manifesto on algoreto.com: “A small brand can look like a big one. It takes a clear idea, craft and care for the details almost nobody looks at.”", caption: "The manifesto", width: 1440, height: 900 },
        { src: "/images/work/algoreto/work.webp", alt: "Selected work on algoreto.com: the cards of Aksum, Andrés Mata Caro and La Soldadera", caption: "Selected work: three to start with", width: 1440, height: 900 },
        { src: "/images/work/algoreto/studio.webp", alt: "The studio section of algoreto.com: “Two people. All the craft.” with the animated portraits of Carlos Mata and Buenaventura Porcel", caption: "Two people. All the craft.", width: 1440, height: 900 },
        { src: "/images/work/algoreto/contact.webp", alt: "The contact block of algoreto.com in lime: “Got something in the works?”", caption: "Got something in the works?", width: 1440, height: 900 },
      ],
    },

    context:
      "algoreto is the creative studio I run with Buenaventura Porcel. We make launch videos for startups, and design the websites and brands that go with them, from the first idea to the final cut. We are engineers who design.",
    problem: [
      "A small brand can look like a big one, but it takes a clear idea, craft and care for the details almost nobody looks at.",
      "That work usually gets split between several suppliers, and something is lost at every handover.",
    ],
    approach: [
      "No middlemen: whoever comes up with the idea is the one who draws it, codes it and animates it.",
      "The studio's own website as its first case: a film on the home page, a portfolio with a page for every project and a Lab for what we make on our own.",
    ],
    outcome: [
      "Selected work on the site: Aksum, the Andrés Mata Caro architecture studio and La Soldadera, a restaurant in Madrid.",
      "Open to new projects.",
    ],
    highlights: ["Launch Films", "Web", "Brand"],
    links: [
      { label: "Visit algoreto.com", href: "https://www.algoreto.com/" },
    ],
    gallery: [],
  },

  {
    slug: "retail-analytics-platform",
    palette: ["#4a6cf0", "#8a5cf6", "#101a3a"],
    title: "Retail Analytics Data Platform",
    oneLiner: "Scalable data platform for retail intelligence",
    tags: ["dbt", "Snowflake", "SQL", "Python"],
    thumb: "",

    year: "2026",
    role: "Data Architect",
    status: "Shipped",
    duration: "Ongoing",

    context:
      "Design and implementation of an analytics platform for the retail sector. The project focuses on scalable data ingestion, transformation and modelling, creating optimised data marts for business intelligence and reporting.",
    problem: [
      "Disparate data sources across multiple retail systems with no unified layer.",
      "Raw data not suited for BI tools without heavy preprocessing.",
      "No versioned, testable transformation logic in place.",
    ],
    approach: [
      "Modelled data using dbt with staging, intermediate and mart layers following best practices.",
      "Leveraged Snowflake's warehousing capabilities for scalable compute and storage separation.",
      "Wrote Python scripts for initial data ingestion and orchestration.",
    ],
    outcome: [
      "Reusable data marts powering dashboards and ad-hoc reporting.",
      "Fully tested and documented dbt models with CI checks.",
      "Significant reduction in time-to-insight for business stakeholders.",
    ],
    highlights: ["dbt", "Data Modelling", "Snowflake"],
    links: [
      { label: "GitHub Repo", href: "https://github.com/carlosmatac/dbt-snowflake-retail-analytics" },
    ],
    gallery: [],
  },

  {
    slug: "energy-market-integrator",
    palette: ["#f5a524", "#c2410c", "#2a170a"],
    title: "Energy Market Integrator",
    oneLiner: "Automated data integration for electricity market APIs",
    tags: ["Python", "Pandas", "REST APIs", "PostgreSQL", "Docker", "Grafana"],
    thumb: "",

    year: "2025",
    role: "Data Engineer",
    status: "Shipped",
    duration: "3 months",

    context:
      "Automated data integration system for the energy market. Extracts, cleans and consolidates complex data from multiple sources (electricity market APIs) for subsequent analysis and centralised storage.",
    problem: [
      "Electricity market APIs return inconsistent formats and vary by provider.",
      "Manual data consolidation was error-prone and time-consuming.",
      "No operational visibility into pipeline health or data freshness.",
    ],
    approach: [
      "Built a modular Python ETL pipeline with Pandas for transformation and normalisation.",
      "Containerised the entire stack with Docker for reproducibility.",
      "Connected PostgreSQL as the central store and Grafana for pipeline monitoring.",
    ],
    outcome: [
      "Fully automated daily ingestion from multiple market APIs.",
      "Operational dashboards in Grafana showing data freshness and pipeline KPIs.",
      "Clean, queryable dataset ready for downstream analytics.",
    ],
    highlights: ["ETL Pipeline", "Containerised", "Market Data"],
    links: [
      { label: "GitHub Repo", href: "https://github.com/carlosmatac/energy-market-integrator" },
    ],
    gallery: [],
  },

  {
    slug: "flysmart-spain",
    palette: ["#3a8dff", "#ffd166", "#0c1d40"],
    title: "FlySmart Spain",

    oneLiner: "Real-time flight aggregation platform",
    tags: ["Java / Spring", "Python", "React", "Selenium"],
    thumb: "",

    year: "2024",
    role: "Lead Architect",
    status: "Shipped",
    duration: "4 months",

    context:
      "A specialized flight comparison engine for the Spanish market. Unlike generic aggregators, it focuses on domestic connectivity, integrating real-time data from official APIs and custom scrapers.",
    problem: [
      "Fragmented data sources: Airlines use different protocols and guard their data aggressively.",
      "Latency requirements: Users expect search results in under 2 seconds, but scrapers are inherently slow.",
      "Data consistency: Merging structured API responses with unstructured HTML scrapes is error-prone.",
    ],
    approach: [
      "Designed a hybrid persistence layer: High-speed caching (Redis) for hot routes and persistent storage (MySQL) for historical trends.",
      "implemented a distributed scraping architecture using Python/Selenium with autonomous error recovery.",
      "Built a modern, responsive frontend in React that consumes a unified Spring Boot REST API.",
    ],
    outcome: [
      "Successfully handles concurrent queries across multiple providers.",
      "Normalized data schema allowing for future expansion into other transport modes.",
      "Zero-downtime scraper deployment pipeline.",
    ],
    highlights: ["Distributed Scraping", "Hybrid Architecture", "Real-time Data"],
    links: [
      { label: "Frontend Repo", href: "https://github.com/FlySmartProject/FlySmartSpainFrontEnd" },
      { label: "Backend Repo", href: "https://github.com/FlySmartProject/FlySmartSpainBackend" },
    ],
    gallery: [],
  },

  {
    slug: "beersp",
    palette: ["#f7b733", "#a3611a", "#24170a"],
    title: "BeerSp",
    oneLiner: "Social craft beer catalog & discovery",
    tags: ["Spring Boot", "Kotlin", "React", "MySQL"],
    thumb: "",

    year: "2024",
    role: "Full Stack Engineer",
    status: "MVP",
    duration: "3 months",

    context:
      "A community-driven platform for craft beer enthusiasts to catalog, rate, and discover local breweries. Built to focus on social interaction and reliable data structure.",
    problem: [
      "Need for relationships between Users, Beers, Breweries, and Reviews with strict integrity.",
      "Scalability of the catalog as user-generated content grows.",
      "Requirement for a clean, modile-first interface for on-the-go logging.",
    ],
    approach: [
      "Architected a robust relational schema in MySQL ensuring referential integrity for complex join queries.",
      "Developed a type-safe backend using Kotlin and Spring Boot, reducing boilerplate and runtime errors.",
      "Created a React frontend with strict state management for a snappy user experience.",
    ],
    outcome: [
      "Production-ready backend with comprehensive REST endpoints.",
      "Seamless user flow from registration to reviewing.",
      "Clean separation of concerns enabling easy feature additions.",
    ],
    highlights: ["Type-safe Backend", "Social Graph", "Product Design"],
    links: [
      { label: "Backend Repo", href: "https://github.com/BeerSpProject/BeerSp-Backend" },
      { label: "Frontend Repo", href: "https://github.com/BeerSpProject/BeerSp-Frontend" },
    ],
    gallery: [],
  },

  {
    slug: "embedded-stopwatch",
    palette: ["#ff5a4d", "#22a06b", "#0c1f16"],
    title: "Bare-metal Chrono",
    oneLiner: "High-precision Arduino chronometer",
    tags: ["C++", "Embedded", "Hardware", "Optimization"],
    thumb: "",

    year: "2023",
    role: "Systems Engineer",
    status: "Prototype",
    duration: "2 weeks",

    context:
      "A purely algorithmic implementation of a chronometer on limited hardware. The goal was to achieve maximum precision without relying on high-level abstraction libraries.",
    problem: [
      "Standard libraries introduce significant overhead and unpredictable latency.",
      "Limited clock cycles available for updating display and handling user input concurrently.",
      "Need for state-machine reliability to prevent 'ghost' inputs.",
    ],
    approach: [
      "Wrote raw C++ interacting directly with hardware registers for minimal latency.",
      "Implemented interrupt-driven logic for high-precision timekeeping.",
      "Designed a custom circular buffer for debounce logic to handle noisy physical buttons.",
    ],
    outcome: [
      "achieved microsecond-level precision on standard Arduino hardware.",
      "Zero 'blocking' code execution loop ensuring responsive UI.",
      "Codebase demonstrating deep understanding of memory and processor constraints.",
    ],
    highlights: ["Bare-metal C++", "Interrupts", "Memory Optimization"],
    links: [
      { label: "View Source", href: "https://github.com/carlosmatac/cronometro" },
    ],
    gallery: [],
  },

  {
    slug: "numbers-letters-solver",
    palette: ["#b69cff", "#5b3fd6", "#170e33"],
    title: "Algo Solver",
    oneLiner: "Search space optimization engine",
    tags: ["C++", "Algorithms", "Performance", "AI"],
    thumb: "",

    year: "2023",
    role: "Algorithm Engineer",
    status: "Shipped",
    duration: "2 weeks",

    context:
      "A computational engine designed to solve the 'Numbers and Letters' combinatorics puzzle. It navigates vast search spaces to find exact solutions in milliseconds.",
    problem: [
      "The search space for combinations grows exponentially.",
      "Brute force solutions are computationally too expensive for real-time use.",
      "Need to prioritize 'natural' mathematical solutions over complex ones.",
    ],
    approach: [
      "Implemented a Breadth-First Search (BFS) algorithm to guarantee finding the shortest solution path.",
      "Optimized data structures to minimize memory tracking of visited states.",
      "Applied pruning heuristics to discard non-viable branches early.",
    ],
    outcome: [
      "Solves complex permutation problems in under 10ms.",
      "Clean, modular C++ implementation of standard graph algorithms.",
      "Demonstrable efficiency improvement over recursive brute-force methods.",
    ],
    highlights: ["Graph Theory", "BFS", "Search Optimization"],
    links: [
      { label: "View Source", href: "https://github.com/carlosmatac/numbers-letters-v3" },
    ],
    gallery: [],
  },
];

/** Projects with real imagery: the rows of the home page and the top of /work. */
/** The light pages show only these, in this order. The journey keeps the full list. */
const SELECTED = ["aksum", "algoreto", "andres-mata-arquitectura", "diego-prados"];
export const selectedProjects = SELECTED.map(slug => projects.find(project => project.slug === slug)!);
/** Earlier engineering projects, listed as plain rows under "Archive". */
export const archiveProjects = projects.filter(project => !project.media);
