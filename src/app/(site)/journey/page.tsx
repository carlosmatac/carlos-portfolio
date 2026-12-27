import type { Metadata } from "next";
import Journey from "@/components/journey/Journey";

export const metadata: Metadata = {
  title: "Journey",
  description: "Why is Carlos Mata a data engineer at Booking.com? His story told backwards, one question at a time, from Madrid to the day he left home at fifteen.",
};

/** The dark, scroll-driven story. The editorial home page links here. */
export default function JourneyPage() {
  return <Journey />;
}
