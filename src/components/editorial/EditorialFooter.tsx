import Ink, { Hand, Stroke } from "@/components/editorial/Ink";
import { site } from "@/content/site";

const LINKS = [
  { label: "Email", href: `mailto:${site.email}` },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "GitHub", href: site.links.github },
  { label: "X", href: site.links.x },
];

export default function EditorialFooter() {
  return (
    <footer className="ed-footer" id="contact">
      <p className="ed-footer-big"><a href={`mailto:${site.email}`}>Let’s make <span className="ink-wrap">something.<Ink className="ink-under"><Stroke shape="underline" stretch /></Ink><Ink className="ink-hi"><Hand>(anything, honestly)</Hand></Ink></span></a></p>
      <div className="ed-footer-bar ed-caps">
        <span>{site.location} · {site.coordinates}</span>
        <ul className="ed-footer-links" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {LINKS.map(({ label, href }) => (
            <li key={label}><a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}</a></li>
          ))}
        </ul>
        <span>©{new Date().getFullYear()} {site.name}</span>
      </div>
    </footer>
  );
}
