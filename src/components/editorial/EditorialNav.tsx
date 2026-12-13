import Link from "next/link";
import { GitHubIcon, LinkedInIcon, LogoMark, XIcon } from "@/components/site/icons";
import { site } from "@/content/site";

const SOCIAL = [
  { href: site.links.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: site.links.x, label: "X (Twitter)", Icon: XIcon },
  { href: site.links.github, label: "GitHub", Icon: GitHubIcon },
];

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
        <span className="ed-nav-social">
          {SOCIAL.map(({ href, label, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon /></a>
          ))}
        </span>
      </nav>
    </header>
  );
}
