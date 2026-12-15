import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Film, Mail } from "lucide-react";
import { projectsData, siteConfig } from "@/data/portfolio";
import { VideoPlayerStage } from "@/components/VideoPlayerStage";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return projectsData.map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const project = projectsData.find((p) => p.id === id);
  if (!project) {
    return { title: `Project Not Found — ${siteConfig.brandName}` };
  }
  return {
    title: `${project.title} — ${siteConfig.brandName}`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { id } = await params;
  const project = projectsData.find((p) => p.id === id);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#060608] text-[#f5f5f3]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300 transition hover:border-[#d4a853] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#d4a853]/35 bg-[#d4a853]/10 px-4 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-[#f2cf84]">
            <Film className="h-3.5 w-3.5" />
            {project.category}
          </span>
        </div>

        <h1 className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
          {project.description}
        </p>

        <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-[#0c0c12] shadow-2xl">
          <VideoPlayerStage
            title={project.title}
            thumbnailUrl={project.thumbnailUrl}
            googleDriveUrl={project.googleDriveUrl}
            videoUrl={project.videoUrl}
            aspectRatio={project.aspectRatio}
            missingTitle={
              project.category === "WEDDING FILMS" ||
              project.category === "WEDDING TEASERS"
                ? "Private Wedding Footage"
                : "Video Unavailable"
            }
            missingMessage={
              project.category === "WEDDING FILMS" ||
              project.category === "WEDDING TEASERS"
                ? "Wedding films and teasers are kept private out of respect for client privacy. Contact Yethindra directly to request a private viewing sample."
                : "This video is currently unavailable for embedded playback."
            }
          />
        </div>

        <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#111116] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-[#f2cf84]">
              Project Focus &amp; Deliverables
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <Link
            href="/#contact"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#d4a853] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#060608] transition hover:bg-[#f2cf84]"
          >
            <Mail className="h-4 w-4" />
            Start a Similar Project
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
