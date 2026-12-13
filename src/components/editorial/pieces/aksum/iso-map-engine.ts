import { ENTITY_TYPES, type MapScene } from "./iso-map"

// Choreography for the "How it works" map. The markup comes from buildMap();
// this drives it: the interview is read, its entities fly out and land, the
// relations draw, a question types itself, the answer lights up and becomes a
// brief. Node order in the scene: 0 event, 1 person, 2 meeting, 3 country,
// 4 organization, 5 company, 6 project. Relation order: 0 showcases,
// 1 speaks_at, 2 featured_in, 3 covers, 4 located_in, 5 finances, 6 oversees.

export type Seg = { t: string; c?: string; k?: boolean }
export type Panel = { kind: "light" | "dark"; label: string; rows: Seg[][] }

const col = (key: string) => ENTITY_TYPES.find((e) => e.key === key)!.color
const m = (t: string, key: string): Seg => ({ t, c: col(key) })

export const TRANSCRIPT: Seg[][] = [
  [m("Elena Varga:", "person"), { t: " “" }, m("Meridian Capital", "company"), { t: " will finance" }],
  [m("Atlantic Grid Expansion", "project"), { t: ", with the " }, m("Ministry of Energy", "organization")],
  [{ t: "of " }, m("Angola", "country"), { t: " overseeing. We present at " }, m("Luanda Energy Forum", "event"), { t: ".”" }],
]

const v = (verb: string, t: string): Seg[] => [{ t: verb, k: true }, { t: " " + t }]

export const QUESTIONS: { q: string; nodes: number[]; rels: number[]; rows: Seg[][] }[] = [
  {
    q: "Who is behind Atlantic Grid Expansion?",
    nodes: [6, 5, 4, 0],
    rels: [5, 6, 0],
    rows: [v("finances", "Meridian Capital"), v("oversees", "Ministry of Energy"), v("showcases", "Luanda Energy Forum, Oct 2025")],
  },
  {
    q: "Who should we meet at the Luanda Energy Forum?",
    nodes: [0, 1, 6],
    rels: [1, 0],
    rows: [v("speaks_at", "Elena Varga, Investment Director"), v("showcases", "Atlantic Grid Expansion")],
  },
  {
    q: "What do we know about Angola?",
    nodes: [3, 2, 4],
    rels: [3, 4],
    rows: [v("covers", "CEO Interview, Jun 2025"), v("located_in", "Ministry of Energy")],
  },
]

/** How long each step holds before the story moves on. */
export const STEP_MS = [4300, 7600, 5600, 6200]
const ORDER = [1, 5, 6, 4, 3, 0]
const MEETING = 2
const NS = "http://www.w3.org/2000/svg"
const f = (n: number) => n.toFixed(2)
const plain = (row: Seg[]) => row.map((s) => s.t).join("")
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;")

export function attachMap(
  svg: SVGSVGElement,
  scene: MapScene,
  opts: { bubble: boolean; reduce: boolean; onPanel?: (p: Panel | null) => void; onStep?: (step: number) => void },
) {
  const all = (q: string) => Array.from(svg.querySelectorAll<SVGElement>(q))
  const bub = svg.querySelector<SVGGElement>(".bub")!
  const toks = svg.querySelector<SVGGElement>(".toks")!
  const ping = svg.querySelector<SVGCircleElement>(".ping")!
  const [hx, hy] = scene.hub
  const by = hy - 64
  const { reduce } = opts
  let timers: ReturnType<typeof setTimeout>[] = []
  let run = 0

  const at = (ms: number, fn: () => void) => {
    const r = run
    timers.push(setTimeout(() => r === run && fn(), reduce ? 0 : ms))
  }
  const stop = () => {
    timers.forEach(clearTimeout)
    timers = []
    run++
    toks.replaceChildren()
  }
  const node = (i: number, on: boolean) => all(".n" + i).forEach((e) => e.classList.toggle("on", on))
  const rel = (k: number, on: boolean) => all(".r" + k).forEach((e) => e.classList.toggle("on", on))
  const everything = (on: boolean) => {
    scene.nodes.forEach((_, i) => node(i, on))
    for (let k = 0; k < scene.rels; k++) rel(k, on)
  }
  const focus = (ns?: number[], rs?: number[]) => {
    scene.nodes.forEach((_, i) => all(".n" + i).forEach((e) => e.classList.toggle("dim", !!ns && !ns.includes(i))))
    for (let k = 0; k < scene.rels; k++)
      all(".r" + k).forEach((e) => {
        e.classList.toggle("dim", !!rs && !rs.includes(k))
        e.classList.toggle("hot", !!rs && rs.includes(k))
      })
  }

  /** A coloured token arcing from a to b. */
  const fly = (a: [number, number], b: [number, number], color: string, ms: number, done: () => void) => {
    if (reduce) return done()
    const c = document.createElementNS(NS, "circle")
    const r = run
    c.setAttribute("r", "5.5")
    c.setAttribute("class", "tok")
    c.setAttribute("fill", color)
    toks.appendChild(c)
    const t0 = performance.now()
    const frame = (t: number) => {
      if (r !== run) return
      let u = Math.min(1, (t - t0) / ms)
      u = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)
      c.setAttribute("cx", f(a[0] + (b[0] - a[0]) * u))
      c.setAttribute("cy", f(a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 46))
      if (u < 1) requestAnimationFrame(frame)
      else {
        c.remove()
        done()
      }
    }
    requestAnimationFrame(frame)
  }

  // One slot above the hub shows the transcript, the question or the brief.
  // Without a bubble (phones) the same content is handed to the page instead.
  const bubble = (p: Panel, from: [number, number]): SVGTextElement[] => {
    opts.onPanel?.(p)
    if (!opts.bubble) return []
    const w = Math.max(...p.rows.map((r) => plain(r).length)) * 7.1 + 34
    const h = 32 + p.rows.length * 20
    const x = hx - w / 2
    const y = by - h
    const rows = p.rows
      .map(
        (r, i) =>
          `<text class="val row" x="${f(x + 16)}" y="${f(y + 42 + i * 20)}">` +
          r.map((s) => (s.k ? `<tspan class="k">${esc(s.t)}</tspan>` : s.c ? `<tspan class="m" fill="${s.c}">${esc(s.t)}</tspan>` : esc(s.t))).join("") +
          `</text>`,
      )
      .join("")
    bub.innerHTML =
      `<g class="b ${p.kind}"><path class="leader" d="M${f(from[0])} ${f(from[1])} L${f(hx)} ${f(by)}"/>` +
      `<rect class="bg" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="10"/>` +
      `<text class="lab" x="${f(x + 16)}" y="${f(y + 21)}">${esc(p.label)}</text>${rows}</g>`
    const g = bub.firstElementChild!
    requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add("on")))
    return Array.from(g.querySelectorAll<SVGTextElement>(".row"))
  }
  const hideBubble = () => {
    opts.onPanel?.(null)
    bub.firstElementChild?.classList.remove("on")
  }
  const type = (t: SVGTextElement | undefined, str: string, ms: number, done: () => void) => {
    if (!t || reduce) {
      t?.classList.add("on")
      return at(t ? 0 : str.length * ms, done)
    }
    t.textContent = ""
    t.classList.add("on")
    Array.from(str).forEach((_, i) => at(i * ms, () => (t.textContent = str.slice(0, i + 1) + (i < str.length - 1 ? "▍" : ""))))
    at(str.length * ms + 250, done)
  }

  const transcript = (): Panel => ({ kind: "light", label: "CEO INTERVIEW · TRANSCRIPT", rows: TRANSCRIPT })
  const meetingAt = (): [number, number] => [scene.nodes[MEETING].at[0], scene.nodes[MEETING].at[1] - 30]

  const steps = [
    () => {
      focus()
      everything(false)
      node(MEETING, true)
      bubble(transcript(), meetingAt()).forEach((r, i) => at(500 + i * 650, () => r.classList.add("on")))
    },
    () => {
      focus()
      node(MEETING, true)
      if (!bub.querySelector(".light")) bubble(transcript(), meetingAt())
      all(".bub .row").forEach((r) => r.classList.add("on"))
      ORDER.forEach((i, k) =>
        at(300 + k * 620, () => fly([hx, by - 40], scene.nodes[i].at, scene.nodes[i].color, 680, () => node(i, true))),
      )
      const t = 300 + ORDER.length * 620 + 500
      at(t, hideBubble)
      for (let k = 0; k < scene.rels; k++) at(t + 300 + k * 300, () => rel(k, true))
    },
    (q = QUESTIONS[0]) => {
      everything(true)
      focus()
      const rows = bubble({ kind: "dark", label: "RETRIEVE · QUESTION", rows: [[{ t: q.q }]] }, [hx, hy])
      type(rows[0], q.q, 34, () => {
        ping.classList.remove("go")
        void ping.getBoundingClientRect()
        ping.classList.add("go")
        at(350, () => focus(q.nodes, []))
        q.rels.forEach((_, i) => at(650 + i * 420, () => focus(q.nodes, q.rels.slice(0, i + 1))))
      })
    },
    (q = QUESTIONS[0]) => {
      everything(true)
      focus(q.nodes, q.rels)
      const rows = bubble({ kind: "dark", label: "ACTIVATE · MEETING BRIEF", rows: q.rows }, [hx, hy])
      q.rows.forEach((_, i) =>
        at(250 + i * 700, () => {
          const n = scene.nodes[q.nodes[i + 1] ?? q.nodes[0]]
          fly(n.at, [hx, hy], n.color, 600, () => rows[i]?.classList.add("on"))
        }),
      )
    },
  ]

  return {
    stop,
    /** Jump to a step (0-3) of the story. */
    go(step: number) {
      stop()
      steps[step]()
    },
    /** Answer one of the QUESTIONS: retrieve, then activate. */
    ask(i: number) {
      const q = QUESTIONS[i]
      stop()
      opts.onStep?.(2)
      steps[2](q)
      at(q.q.length * 34 + 250 + 650 + q.rels.length * 420 + 900, () => {
        opts.onStep?.(3)
        steps[3](q)
      })
    },
    /** Everything visible, nothing playing (reduced motion, or before the story starts). */
    rest() {
      stop()
      focus()
      everything(true)
      hideBubble()
    },
  }
}
