export type CaseStudyLink = { label: string; href: string };

/** Three colours for the blurred, grainy backdrop of the project's card and window. */
export type ProjectPalette = readonly [string, string, string];

export type ShowcaseImage = { src: string; alt: string; caption: string; width: number; height: number };

/** Extra material for the largest projects: a diagram, key figures, a gallery and a before/after. */
export type ProjectShowcase = {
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
  cover?: { video?: string; poster: string; headline: string[]; dark?: boolean };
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
    oneLiner: "Our own product: brand, website and platform that put what an organisation knows to work",
    tags: ["Next.js", "TypeScript", "Supabase", "pgvector", "OpenAI", "AssemblyAI"],
    year: "2026",
    role: "Co-founder · brand, web & platform",
    status: "In progress",
    duration: "Since Feb 2026",
    featured: true,
    cover: { video: "/videos/aksum-port.mp4", poster: "/images/work/covers/aksum-port.webp", headline: ["What your organisation knows,", "finally put to work."] },
    media: { kind: "video", src: "/videos/aksum.mp4", poster: "/images/work/aksum-poster.webp", alt: "Aksum product overview video", width: 1440, height: 800 },
    showcase: {
      diagram: "aksum",
      gallery: [
        { src: "/images/work/aksum/web-home.webp", alt: "The aksum.ai home page: the headline over a painting of a port that dissolves into small squares", caption: "The new aksum.ai: a painted port that dissolves into pixels", width: 1440, height: 900 },
        { src: "/images/work/aksum/web-mapa.webp", alt: "An isometric map drawn in code showing how sources, people and reports connect inside Aksum", caption: "An isometric map, drawn in code, shows how everything connects", width: 1440, height: 900 },
        { src: "/images/work/aksum/web-capacidades.webp", alt: "The capabilities section of aksum.ai", caption: "What changes for sales, strategy and communication", width: 1440, height: 900 },
        { src: "/images/work/aksum/web-respuesta.webp", alt: "An answer from the Aksum assistant with the interview or document it comes from", caption: "Every answer points back to its source", width: 1440, height: 900 },
        { src: "/images/work/aksum/capture.webp", alt: "Interview audio, PDFs, meeting notes and emails flowing into Aksum and coming out as people, companies, topics and sources", caption: "Capture: sources become structured knowledge", width: 768, height: 508 },
        { src: "/images/work/aksum/meeting.webp", alt: "A meeting brief for Meridian Capital with the contact, prior conversations, open opportunities and next follow-up", caption: "Prepare: a brief before every meeting", width: 836, height: 552 },
        { src: "/images/work/aksum/activate.webp", alt: "A market report, social post, executive brief and newsletter generated from internal knowledge", caption: "Activate: reports and content grounded in your sources", width: 806, height: 538 },
        { src: "/images/work/aksum/graph.webp", alt: "The knowledge graph linking people, organisations, documents, events, projects and topics", caption: "The knowledge graph behind every answer", width: 1280, height: 720 },
      ],
    },

    context:
      "Aksum turns interviews, transcripts, documents and conversations into structured knowledge that sales, strategy and communication teams can reuse. Built for media, consulting and research teams working in emerging markets, it prepares meeting briefs, answers questions grounded in the organisation's own sources and drafts reports.",
    problem: [
      "Critical knowledge is scattered across recordings, PDFs, notes and people's memories.",
      "Generic chat assistants answer without the organisation's own sources, people or relationships.",
      "Extracted information has to be trustworthy before it reaches a client.",
    ],
    approach: [
      "Ingestion pipeline for audio and documents: transcription (AssemblyAI), extraction, chunking, embeddings and grounding.",
      "Knowledge graph of people, companies, topics and relationships, with evidence and confidence, on PostgreSQL and pgvector.",
      "Agentic RAG copilot that combines hybrid internal retrieval, graph-traversal tools and optional web search (Vercel AI SDK, OpenAI).",
      "Human-in-the-loop review: transcript corrections, entity editing, aliases and merges, with safe reprocessing.",
    ],
    outcome: [
      "Meeting briefs, grounded answers and templated reports with PDF export and sharing.",
      "Multi-tenant workspaces with roles, invitations and row-level security on Supabase.",
      "Brand and website redesigned in December 2026: one page in English and Spanish, a painted port in the hero and an isometric map drawn in code.",
      "Website live at aksum.ai; the platform is in development.",
    ],
    highlights: ["Knowledge Graph", "Agentic RAG", "Human-in-the-loop"],
    links: [
      { label: "Visit aksum.ai", href: "https://www.aksum.ai/" },
      { label: "GitHub Repo", href: "https://github.com/carlosmatac/sovereign-data" },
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
    oneLiner: "Website for an architecture studio in Granada, working since 1993",
    tags: ["React 19", "Vite", "Tailwind v4", "Motion", "Gemini API", "Vercel"],
    year: "2026",
    role: "Design & development",
    status: "In progress",
    featured: true,
    cover: { video: "/videos/andres-mata-hero.mp4", poster: "/images/work/covers/andres-mata-hero.webp", headline: ["Arquitectura que", "nace del lugar."] },
    media: { kind: "image", src: "/images/work/andres-mata-arquitectura.webp", alt: "The studio's home page: “Arquitectura que nace del lugar”, beside an animated grid of reference buildings", width: 1280, height: 800 },
    showcase: {
      diagram: "imagery",
      facts: [
        { value: "1993", label: "the studio's first year" },
        { value: "17", label: "municipalities with built work" },
        { value: "47", label: "source images upgraded for the web" },
      ],
      compare: {
        before: "/images/work/andres-mata-arquitectura/elvira-before.webp",
        after: "/images/work/andres-mata-arquitectura/elvira-after.webp",
        alt: "A residential building on calle Elvira, Granada",
        caption: "The same photo before and after the image pipeline: light and colour change, the building's geometry does not.",
        width: 1200, height: 800,
      },
      gallery: [
        { src: "/images/work/andres-mata-arquitectura/estudio.webp", alt: "The studio section: a portrait of the architect next to “33 años haciendo arquitectura en Granada”", caption: "The studio, in its own words", width: 1280, height: 800 },
        { src: "/images/work/andres-mata-arquitectura/obra.webp", alt: "A horizontal carousel of selected work: a holiday home with a pool and a multi-purpose building in Motril", caption: "Selected work, one project at a time", width: 1280, height: 800 },
        { src: "/images/work/andres-mata-arquitectura/territorio.webp", alt: "An engraved dark map of the province of Granada, from Sierra Nevada to the Mediterranean, with the studio's projects", caption: "The territory map, from the Mulhacén to the Mediterranean", width: 1280, height: 800 },
      ],
    },

    context:
      "A new website for an architecture studio that has worked in Granada since 1993, from village houses in the Alpujarra to housing blocks and hotels. The design language sits between whitewash and concrete, and every decision serves the real buildings.",
    problem: [
      "Decades of work lived on an outdated site, with low-resolution photos and old renders.",
      "Technical drawings and plans had to stay exact; any image improvement could not invent geometry.",
      "The studio's roots in the territory of Granada were not visible anywhere.",
    ],
    approach: [
      "An animated modular grid in the hero: tangent curves, arcades and dimension lines draw and erase themselves, revealing reference buildings one cell at a time.",
      "An image pipeline for the old photos: the studio's own retouches when available, otherwise Gemini retouching that must preserve the real building geometry. Plans are never sent to the AI.",
      "An engraved map of the province that places every project from its coordinates, with an affine fit and residual correction.",
      "Smooth scrolling, scroll-spy navigation and a hand-drawn “line boil” footer animation.",
    ],
    outcome: [
      "One source of truth for projects feeding both the interface and the image pipeline.",
      "Deployed on Vercel behind a private preview until launch.",
    ],
    highlights: ["Art Direction", "Image Pipeline", "Interactive Map"],
    links: [
      { label: "GitHub Repo", href: "https://github.com/carlosmatac/arquitecture-web" },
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
    cover: { poster: "/images/work/diego-prados/portada.webp", headline: [] },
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
    oneLiner: "A two-person studio making websites, brands and launch films for small brands that want to look big",
    tags: ["Web design", "Branding", "Launch films", "AI video", "Next.js", "Vercel"],
    year: "2026",
    role: "Partner · design, code & film",
    status: "Shipped",
    duration: "Since Sep 2026",
    featured: true,
    cover: { video: "/videos/algoreto-hero.mp4", poster: "/images/work/covers/algoreto-hero.webp", headline: ["Made to be", "noticed."] },
    media: { kind: "video", src: "/videos/algoreto-hero.mp4", poster: "/images/work/covers/algoreto-hero.webp", alt: "The film on the algoreto.com home page: a man in a grey overcoat, sunglasses and lime headphones walks with purpose through a city at rush hour", width: 1280, height: 720 },
    showcase: {
      facts: [
        { value: "2", label: "people: whoever has the idea draws it, codes it and animates it" },
        { value: "3", label: "crafts under one roof: web, brand and film" },
        { value: "ES · EN", label: "the studio works and publishes in both" },
      ],
      gallery: [
        { src: "/images/work/algoreto/algoreto-explica.webp", alt: "A frame of the film that explains what algoreto does", caption: "The studio explained in a short film", width: 1920, height: 1080 },
        { src: "/images/work/algoreto/footer-scene.webp", alt: "The scene that closes every page of algoreto.com", caption: "The scene that closes every page", width: 2400, height: 1018 },
        { src: "/images/work/algoreto/made-to-be-noticed.webp", alt: "“Made to be noticed”, a Lab piece made as a LinkedIn cover", caption: "Lab: what the studio makes on its own, without a client", width: 2400, height: 400 },
      ],
    },

    context:
      "algoreto is the studio I run with Ventura Porcel. We are engineers who design: websites, brands and launch films for small brands, made by the same two people who talk to the client. The site opens with its own film and the line “Made to be noticed.”",
    problem: [
      "A small brand can look like a big one, but it takes a clear idea, craft and care for the details almost nobody looks at.",
      "Most small teams get that work split between an agency, a developer and a video editor, and something is lost at every handover.",
    ],
    approach: [
      "No middlemen: whoever comes up with the idea is the one who draws it, codes it and animates it.",
      "The studio's own website as the first case: a hero film, a page for every project and a Lab for what we make without a client.",
      "AI video and image generation directed like a shoot, with its own written playbook, next to hand-written code and motion.",
    ],
    outcome: [
      "Published work for La Soldadera, a Mexican restaurant in Madrid; the Andrés Mata Caro architecture studio; Diego Prados' personal site; and Aksum, our own product.",
      "A Lab section with numbered pieces, each with its own page.",
    ],
    highlights: ["Web", "Brand", "Film"],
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
