import type { Metadata } from "next";
import DescentExperience from "@/components/descent/DescentExperience";
import JourneyIntro from "@/components/descent/JourneyIntro";
import { places } from "@/content/places";

export const metadata: Metadata = {
  title: "Journey",
  description: "From St. Louis to Madrid: the places that shaped Carlos Mata, as a scroll through a 3D world.",
};

/** The dark, scroll-driven 3D journey. The editorial home page links here. */
export default function JourneyPage() {
  return (
    <>
      <JourneyIntro firstStop={places[0].id} />
      <DescentExperience />
    </>
  );
}
