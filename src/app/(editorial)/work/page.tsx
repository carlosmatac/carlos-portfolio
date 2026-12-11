import type { Metadata } from "next";
import ArchiveList from "@/components/editorial/ArchiveList";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialNav from "@/components/editorial/EditorialNav";
import ProjectRows from "@/components/editorial/ProjectRows";
import { projects, selectedProjects } from "@/content/projects";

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
        <p className="ed-meta ed-caps"><span>{projects.length} projects</span><span>Web · Product · Data</span></p>
      </div>
      <section aria-label="Selected projects">
        <div className="ed-section-label ed-caps">Selected</div>
        <ProjectRows projects={selectedProjects} />
      </section>
      <div style={{ height: "clamp(72px, 8.3vw, 120px)" }} />
      <ArchiveList />
      <EditorialFooter />
    </>
  );
}
