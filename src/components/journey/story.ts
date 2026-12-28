/**
 * "Why?", told backwards: from the job of today to the day he left home at fifteen.
 * Every question comes out of the last answer, so no step can be dropped or moved.
 * In `text`, *these words* are underlined with the marker, `~` is where a long underline may break
 * on a phone and {booking}, {nfq} and {hattec} are the logos of those companies. In `ask`, `|` starts a new line on a phone.
 */
export type Thing = "reel" | "laptop" | "car" | "coach" | "desk" | "lions" | "globe" | "board";
export type Stop = "madrid" | "munich" | "brno" | "granada" | "st-louis" | "next";
export type Step = {
  stop: Stop;
  text: string;
  ask?: string;
  /** What stands in the middle. None: he is alone. */
  thing?: Thing;
  /** The figures still there: one for each day since he left home, up to this one. */
  day: number;
  /** The thing is shown opened up. */
  open?: boolean;
  /** The answer in giant handwriting, instead of a headline. */
  answer?: string;
};

const DAY = 864e5;

/** The day he left for St. Louis: the end of July 2017, the exact day is a guess. Every count of days on the page starts here. */
export const LEFT_HOME = Date.UTC(2017, 6, 28);
export const TODAY = Math.floor((Date.now() - LEFT_HOME) / DAY) + 1;

const dayOf = (date: string) => (Date.parse(date) - LEFT_HOME) / DAY + 1;

/** The first day of each time of his life, counted from the day he left. */
export const FIRST_DAY = {
  stLouis: 1,
  granada: dayOf("2018-06-16"),
  degrees: dayOf("2020-09-01"),
  brno: dayOf("2022-09-01"),
  home: dayOf("2023-07-02"),
  munich: dayOf("2024-06-15"),
  madrid: dayOf("2026-02-01"),
};

export const STEPS: Step[] = [
  { stop: "madrid", thing: "reel", day: TODAY, text: "I'm a data engineer at {booking}", ask: "Why?" },
  { stop: "madrid", thing: "reel", day: TODAY, open: true, text: "Because I work at {nfq}, a consulting firm that takes me *inside other companies*.", ask: "But why data?" },
  { stop: "munich", thing: "laptop", day: FIRST_DAY.madrid - 1, open: true, text: "Because I already knew how to *build software*, and I wanted to learn *the other half*.", ask: "How did|you know?" },
  { stop: "munich", thing: "laptop", day: FIRST_DAY.madrid - 1, open: true, text: "I went to {hattec}, a startup in Munich, *for a summer*." },
  { stop: "munich", thing: "laptop", day: FIRST_DAY.madrid - 1, open: true, text: "And stayed for *a year and a half*.", ask: "Why Munich?" },
  { stop: "munich", thing: "car", day: FIRST_DAY.munich - 1, text: "Because a friend and I had made *a promise*: get there, whatever it took.", ask: "Why there?" },
  { stop: "brno", thing: "coach", day: FIRST_DAY.home - 1, open: true, text: "Because I'd fallen for it on my Erasmus year in *Brno*, when I spent *more hours on buses~than asleep*.", ask: "Why did you|leave home?" },
  { stop: "granada", thing: "desk", day: FIRST_DAY.brno - 1, text: "Because I'd been at the same desk in *Granada* for years, doing *two degrees at once*.", ask: "Why two?" },
  { stop: "granada", thing: "lions", day: FIRST_DAY.degrees, open: true, text: "Because I wanted to know *how computers work*, and *how companies work*.", ask: "Why?" },
  { stop: "st-louis", thing: "globe", day: FIRST_DAY.granada - 1, text: "Because at 15 I spent a year in *St. Louis*, with a family I'd never met, and came home *full of questions*." },
  { stop: "st-louis", day: 1, text: "And *you*, why did you go?" },
  { stop: "st-louis", day: 1, text: "", answer: "Why not?" },
  { stop: "next", thing: "board", day: TODAY, text: "So, *what's next?*" },
];
export const LAST = STEPS.length - 1;

/** How to go on, said at every step but the last. The first time, in full. */
export const hintFor = (step: number, touch: boolean) => (step ? "Keep|scrolling" : `${touch ? "Tap" : "Click"} or scroll|to find out`);

/** True when one thing is taken to pieces to build the next one between this step and the one after it. */
export const changes = (step: number) => STEPS[step]?.thing !== STEPS[step + 1]?.thing;

/** Where each step sits on the page, in screens of scroll: a change of thing takes longer. */
export const POSITIONS = STEPS.slice(1).reduce((at, _, i) => [...at, at[i] + (changes(i) ? (i > 8 ? 1.4 : 1.9) : 1)], [0]);

/** From screens of scroll to a place in the story: 2.5 is halfway between the steps 2 and 3. */
export function stepAt(screens: number) {
  const at = Math.min(POSITIONS[LAST], Math.max(0, screens));
  let i = 0;
  while (i < LAST - 1 && at >= POSITIONS[i + 1]) i++;
  return i + (at - POSITIONS[i]) / (POSITIONS[i + 1] - POSITIONS[i]);
}

/** The step where a stop of the header's menu begins, or -1. */
export const stepOf = (stop: string) => STEPS.findIndex(step => step.stop === stop);

export const COMPANIES = { booking: "Booking.com", nfq: "Nfq", hattec: "HAT.tec" };

/** A step as plain words, for screen readers and for whoever cannot see the drawing. */
export const told = ({ text, ask, answer }: Step) =>
  [
    text.replace(/\*/g, "").replace("~", " ").replace(/\{(\w+)\}/, (_, name) => COMPANIES[name as keyof typeof COMPANIES]).replace(/com$/, "com."),
    ask?.replace("|", " "),
    answer,
  ].filter(Boolean).join(" ");
