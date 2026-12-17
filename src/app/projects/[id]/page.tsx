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
      <div className="min-h-screen bg-[#250D16] text-[#F4EEE7]">
        <AnalyticsTracker />
        <Navbar visitor={adminSession} config={content.siteConfig} />

        <main className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#32131E] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Work
            </Link>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#B7838F]/45 bg-[#32131E] px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#D6A6B0]">
              <Film className="h-3.5 w-3.5 text-[#B7838F]" />
              {project.category}
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-montserrat)] text-3xl font-extrabold tracking-tight text-[#F4EEE7] sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#C9B9B0] sm:text-lg">
            {project.description}
          </p>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#B7838F]/25 bg-[#32131E] shadow-2xl">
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

          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-white/12 bg-[#32131E] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#D6A6B0]">
                Project Focus &amp; Deliverables
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.deliverables.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/12 bg-[#250D16] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium text-[#C9B9B0]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href="/#contact"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#B7838F] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#250D16] transition hover:bg-[#D6A6B0]"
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
