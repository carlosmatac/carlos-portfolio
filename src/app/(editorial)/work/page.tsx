import type { Metadata } from "next";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import ProjectSplit from "@/components/editorial/ProjectSplit";
import { selectedProjects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work · Carlos Mata",
  description: "Websites, products and data platforms by Carlos Mata.",
};

export default function WorkPage() {
  return (
    <>
      <EditorialNav />
      <div className="ed-page-head">
        <h1 className="ed-h1">Work</h1>
        <p className="ed-meta ed-caps"><span>{selectedProjects.length} projects</span><span>Web · Brand · Product</span></p>
      </div>
      <section aria-label="Selected projects">
        <ProjectSplit projects={selectedProjects} />
      </section>
      <div style={{ height: "clamp(72px, 8.3vw, 120px)" }} />
      <EditorialFooter />
    </>
  );
}
