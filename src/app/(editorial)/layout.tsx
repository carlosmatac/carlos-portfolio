import "@/components/editorial/editorial.css";

/** Light pages: the home page, the project list and the case studies. */
export default function EditorialLayout({ children }: { children: React.ReactNode }) {
  return <div className="ed">{children}</div>;
}
