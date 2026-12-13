import { T, disc, dots, kit, sortDepth } from "./iso-kit"

// The three capability glyphs. Same objects as the "How it works" map, so the
// page reads as one illustrated system: a meeting and its documents go in, a
// person walks into the next conversation with a brief, a report goes out.

const s = kit(40)
const { box, top, left, ext, lines } = s

const plate = (id: string) =>
  dots(id, "#A9A69B") +
  ext(0, 0, -0.3, 0.3, disc(3.1), T.ground) +
  top(0, 0, 0, `<circle r="3.1" fill="url(#${id})" stroke="none"/><circle r="2.2" fill="none" class="ring"/>`)

function screen(x: number, y: number) {
  let w = ""
  ;[0.3, 0.62, 0.9, 0.5, 0.75, 0.35, 0.82, 0.55].forEach((h, i) => {
    w += `<rect class="wv" style="animation-delay:${-i * 0.23}s" x="${0.16 + i * 0.125}" y="${0.55 - h * 0.3}" width=".07" height="${h * 0.6}" rx=".035" fill="#1E5A45" stroke="none"/>`
  })
  return (
    box(x - 0.75, y - 0.5, 0, 1.5, 1, 0.1, T.stone) +
    box(x - 0.65, y - 0.07, 0.1, 1.3, 0.14, 1.15, T.stone) +
    left(x - 0.65, y + 0.07, 1.25, `<rect x=".08" y=".1" width="1.14" height=".9" rx=".05" fill="#F3F2EE"/>${w}`)
  )
}

function docs(x: number, y: number) {
  let d = ""
  for (let i = 0; i < 4; i++) d += box(x - 0.65 + (i % 2) * 0.05, y - 0.8 + (i % 3) * 0.04, i * 0.09, 1.3, 1.6, 0.07, T.stone)
  return d + top(x - 0.6, y - 0.76, 0.36, lines(0.15, 0.2, 1, 3) + `<rect x=".15" y=".8" width=".42" height=".5" rx=".03" fill="#EDBE72" stroke="none"/>` + lines(0.68, 0.85, 0.47, 3))
}

function person(x: number, y: number) {
  const [px, py] = s.P(x, y, 1)
  return (
    ext(x, y, 0, 0.08, disc(0.4), T.stone) +
    ext(x, y, 0.08, 0.55, disc(0.26), T.ochre) +
    `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${0.23 * s.U}" fill="${T.ochre.t}"/>`
  )
}

function clipboard(x: number, y: number) {
  const rows = [0, 1, 2, 3]
    .map(
      (i) =>
        `<rect x=".15" y="${0.3 + i * 0.3}" width=".14" height=".14" rx=".03" fill="${i < 3 ? "#1E5A45" : "none"}"/>` +
        `<path d="M.18 ${0.375 + i * 0.3} l.03 .03 l.05 -.06" fill="none" stroke="${i < 3 ? "#fff" : "none"}"/>` +
        lines(0.4, 0.34 + i * 0.3, 0.8, 1),
    )
    .join("")
  return (
    box(x - 0.8, y - 0.5, 0, 1.6, 1, 0.1, T.stone) +
    box(x - 0.7, y - 0.06, 0.1, 1.4, 0.12, 1.7, T.stone) +
    left(x - 0.7, y + 0.06, 1.8, `<rect x=".45" y="-.06" width=".5" height=".16" rx=".05" fill="#D39E4E"/>${rows}`)
  )
}

function report(x: number, y: number) {
  return (
    box(x - 0.95, y - 0.9, 0, 1.9, 1.8, 0.08, T.stone) +
    top(x - 0.95, y - 0.9, 0.08, lines(0.15, 0.2, 1.2, 2) + lines(0.15, 1.45, 1.5, 2)) +
    box(x - 0.7, y - 0.25, 0.08, 0.3, 0.3, 0.45, T.green) +
    box(x - 0.2, y - 0.25, 0.08, 0.3, 0.3, 0.8, T.ochre) +
    box(x + 0.3, y - 0.25, 0.08, 0.3, 0.3, 1.25, T.green)
  )
}

function fan(x: number, y: number) {
  return [0, 1, 2]
    .map(
      (i) =>
        `<g class="bob" style="animation-delay:${-i * 0.9}s">` +
        box(x - 0.7 + i * 0.2, y - 0.75 + i * 0.2, 0.05 + i * 0.36, 1.3, 1.4, 0.06, T.stone) +
        top(
          x - 0.7 + i * 0.2,
          y - 0.75 + i * 0.2,
          0.11 + i * 0.36,
          `<rect x=".12" y=".12" width="1.06" height=".28" rx=".04" fill="${["#1E5A45", "#EDBE72", "#C66B44"][i]}" stroke="none"/>` + lines(0.12, 0.58, 1, 4),
        ) +
        `</g>`,
    )
    .join("")
}

export function buildPillar(i: number): string {
  const id = `dP${i}`
  const o: [number, string, string?][] =
    i === 0
      ? [
          [-1.6, screen(-0.9, -1.1)],
          [1.9, docs(0.9, 0.7)],
          [0.2, `<g class="bob">${box(-1.9, 0.9, 0.3, 1.3, 0.9, 0.09, T.ochre) + top(-1.9, 0.9, 0.39, `<path d="M0 0 L.65 .5 L1.3 0" fill="none"/>`)}</g>`],
        ]
      : i === 1
        ? [
            [-1.2, clipboard(-0.5, -1)],
            [1.7, person(1, 0.7)],
            [0.1, `<g class="bob">${box(-1.9, 0.7, 0.25, 1.2, 1.4, 0.07, T.stone) + top(-1.9, 0.7, 0.32, lines(0.12, 0.18, 0.95, 5))}</g>`],
          ]
        : [
            [-1, report(-0.6, -0.7)],
            [1.9, fan(0.9, 0.9)],
          ]
  return plate(id) + sortDepth(o)
}
