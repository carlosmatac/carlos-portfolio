import { Caveat, Hedvig_Letters_Serif } from "next/font/google";
import "@/components/editorial/editorial.css";

const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand" });
/** The serif of aksum.ai, for the pieces of that project rebuilt here. */
const hedvig = Hedvig_Letters_Serif({ subsets: ["latin"], weight: "400", variable: "--font-hedvig" });

/** Light pages: the home page, the project list and the case studies. */
export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ed ${hand.variable} ${hedvig.variable}`}>{children}</div>;
}
