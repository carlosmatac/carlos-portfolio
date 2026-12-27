import { places } from "./places";

/** The journey's stops, in the order it tells them: it starts today and goes back to the day he left home. */
export const STATIONS = [...places].reverse().map(place => ({ id: place.id as string, label: place.city as string, detail: place.period as string }));

/** Fired on window by the journey whenever it reaches another station. */
export const JOURNEY_STOP_EVENT = "journey:stop";
