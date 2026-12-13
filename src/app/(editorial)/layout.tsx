import { Caveat } from "next/font/google";
import "@/components/editorial/editorial.css";

const hand = Caveat({ subsets: ["latin"], weight: ["700"], variable: "--font-hand" });

/** Light pages: the home page, the project list and the case studies. */
export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ed ${hand.variable}`}>{children}</div>;
}
