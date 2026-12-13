import type { Metadata } from "next";
import DescentExperience from "@/components/descent/DescentExperience";
import JourneyBoxes from "@/components/descent/JourneyBoxes";
import JourneyCards from "@/components/descent/JourneyCards";
import JourneyIntro from "@/components/descent/JourneyIntro";

export const metadata: Metadata = {
  title: "Journey",
  description: "From St. Louis to Madrid: the places that shaped Carlos Mata, as a scroll through a 3D world.",
};

/** The dark, scroll-driven 3D journey. It opens on the planet, with no cover; the editorial home page links here. */
export default function JourneyPage() {
  return (
    <>
      <JourneyIntro />
      <DescentExperience withoutCover />
      <JourneyCards />
      <JourneyBoxes />
    </>
  );
}
