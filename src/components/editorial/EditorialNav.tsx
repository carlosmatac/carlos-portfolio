import Link from "next/link";
import { LogoMark } from "@/components/site/icons";
import { site } from "@/content/site";

/** Top bar of the light pages. The Journey pill is the only door to the dark, 3D side of the site. */
export default function EditorialNav({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={overlay ? "ed-nav" : "ed-nav ed-page-nav"}>
      <Link className="ed-nav-brand" href="/"><LogoMark />{site.name}</Link>
      <nav className="ed-nav-links" aria-label="Main">
        <Link href="/work">Work</Link>
        <Link className="ed-nav-extra" href="/about">About</Link>
        <Link href="/#contact">Contact</Link>
        <Link className="ed-pill ed-nav-journey ed-caps" href="/journey">Journey</Link>
      </nav>
    </header>
  );
}
