import { redirect } from "next/navigation";

/** The next station has no page of its own any more: it is how the journey ends. */
export default function NextStationPage(): never {
  redirect("/journey#next");
}
