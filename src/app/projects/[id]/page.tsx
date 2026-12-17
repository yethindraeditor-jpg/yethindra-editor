import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Film, Mail } from "lucide-react";
import { getCurrentVisitor, isAdminSession } from "@/lib/auth";
import { getPortfolioContent } from "@/lib/content-store";
import { VideoPlayerStage } from "@/components/VideoPlayerStage";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { StudioAudioProvider } from "@/components/AudioSystem";
import { CustomCursor } from "@/components/CustomCursor";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const content = await getPortfolioContent();
  const project = content.projects.find((p) => p.id === id);
  if (!project) {
    return { title: `Project Not Found — ${content.siteConfig.brandName}` };
  }
  return {
    title: `${project.title} — ${content.siteConfig.brandName}`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const [{ id }, user, content] = await Promise.all([
    params,
    getCurrentVisitor(),
    getPortfolioContent(),
  ]);
  const adminSession = isAdminSession(user) ? user : null;
  const project = content.projects.find((p) => p.id === id);

  if (!project) {
    notFound();
  }

  return (
    <StudioAudioProvider>
      <CustomCursor />
      <div className="min-h-screen bg-[#101114] text-[#FFFFFF]">
        <AnalyticsTracker />
        <Navbar visitor={adminSession} config={content.siteConfig} />

        <main className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#181A20] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Work
            </Link>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/45 bg-[#181A20] px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
              <Film className="h-3.5 w-3.5 text-[#FFFFFF]" />
              {project.category}
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-montserrat)] text-3xl font-extrabold tracking-tight text-[#FFFFFF] sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
            {project.description}
          </p>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#FFFFFF]/25 bg-[#181A20] shadow-2xl">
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

          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-white/12 bg-[#181A20] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
                Project Focus &amp; Deliverables
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.deliverables.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/12 bg-[#101114] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium text-[#A1A1AA]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href="/#contact"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#101114] transition hover:bg-[#FFFFFF]"
            >
              <Mail className="h-4 w-4" />
              Start a Similar Project
            </Link>
          </div>
        </main>

        <Footer config={content.siteConfig} />
      </div>
    </StudioAudioProvider>
  );
}
