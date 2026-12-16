import { Caveat, Hedvig_Letters_Serif, Source_Serif_4 } from "next/font/google";
import "@/components/editorial/editorial.css";
import HeaderFX from "@/components/editorial/HeaderFX";

const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand" });
/** The serif of aksum.ai, for the pieces of that project rebuilt here. */
const hedvig = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400", variable: "--font-hedvig" });

/** The serif of the architecture studio's site, for its pieces. */
const sourceSerif = Source_Serif_4({ subsets: ["latin"], weight: ["300"], variable: "--font-source-serif" });

/** Light pages: the home page, the project list and the case studies. */
export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ed ${hand.variable} ${hedvig.variable} ${sourceSerif.variable}`}>{children}<HeaderFX /></div>;
}
