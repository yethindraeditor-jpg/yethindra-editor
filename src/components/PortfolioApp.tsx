"use client";

import { useState } from "react";
import {
  processData as defaultProcessData,
  projectsData as defaultProjectsData,
  servicesData as defaultServicesData,
  siteConfig as defaultSiteConfig,
  whyWorkWithMeData as defaultWhyWorkWithMeData,
  type PortfolioContentBundle,
  type ProjectItem,
} from "@/data/portfolio";
import type { AuthSessionUser } from "@/lib/auth";
import { Navbar } from "./Navbar";
import { ScrollProgress } from "./ScrollProgress";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { CertificatesSection } from "./CertificatesSection";
import { CollaborationsSection } from "./CollaborationsSection";
import { ShowreelSection } from "./ShowreelSection";
import { ToolsSection } from "./ToolsSection";
import { ProjectsSection } from "./ProjectsSection";
import { ServicesSection } from "./ServicesSection";
import { ProcessSection } from "./ProcessSection";
import { WhyWorkWithMeSection } from "./WhyWorkWithMeSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { VideoModal } from "./VideoModal";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { StudioAudioProvider } from "./AudioSystem";
import { CinematicIntro } from "./CinematicIntro";
import { CustomCursor } from "./CustomCursor";

interface PortfolioAppProps {
  visitor?: AuthSessionUser | null;
  content?: PortfolioContentBundle;
}

export function PortfolioApp({ visitor, content }: PortfolioAppProps) {
  const siteConfig = content?.siteConfig ?? defaultSiteConfig;
  const projectsData = content?.projects ?? defaultProjectsData;
  const servicesData = content?.services ?? defaultServicesData;
  const processData = content?.process ?? defaultProcessData;
  const whyWorkWithMeData = content?.whyWorkWithMe ?? defaultWhyWorkWithMeData;

  const [inquirySubject, setInquirySubject] = useState(
    servicesData[0]?.title ?? "Video Editing"
  );
  const [showreelModalOpen, setShowreelModalOpen] = useState(false);

  const showreelModalItem: ProjectItem = {
    id: "showreel-01",
    title: siteConfig.showreel.videoTitle,
    category: "SHOWREEL",
    description: siteConfig.showreel.description,
    googleDriveUrl: siteConfig.showreel.googleDriveUrl,
    videoUrl: siteConfig.showreel.videoUrl,
    thumbnailUrl: siteConfig.showreel.thumbnailUrl,
    featured: true,
    aspectRatio: "16:9",
    duration: siteConfig.showreel.duration,
    deliverables: ["Showreel", "Storytelling", "Colour & Sound"],
    isPlaceholder: siteConfig.showreel.isPlaceholder,
  };

  return (
    <StudioAudioProvider>
      <CustomCursor />
      <CinematicIntro
        brandName={siteConfig.brandName}
        tagline={siteConfig.hero.subtitle}
      />
      <div className="reference-canvas animate-page-enter min-h-screen text-[#EEEEE6]">
        <AnalyticsTracker />
        <ScrollProgress />
        <Navbar visitor={visitor} config={siteConfig} />
        <main>
          <HeroSection
            config={siteConfig}
            onOpenShowreelPreview={() => setShowreelModalOpen(true)}
          />
          <ProjectsSection
            projects={projectsData}
            onSelectCategoryForInquiry={setInquirySubject}
          />
          <ShowreelSection config={siteConfig} />
          <WhyWorkWithMeSection
            config={siteConfig}
            qualities={whyWorkWithMeData}
          />
          <AboutSection config={siteConfig} />
          <CertificatesSection />
          <CollaborationsSection config={siteConfig} />
          <ToolsSection />
          <ServicesSection services={servicesData} />
          <ProcessSection steps={processData} />
          <ContactSection
            config={siteConfig}
            services={servicesData}
            selectedService={inquirySubject}
            onSelectService={setInquirySubject}
          />
        </main>
        <Footer config={siteConfig} />

        <VideoModal
          project={showreelModalOpen ? showreelModalItem : null}
          onClose={() => setShowreelModalOpen(false)}
          onPrev={() => setShowreelModalOpen(false)}
          onNext={() => setShowreelModalOpen(false)}
          onBookSimilar={() => {
            setShowreelModalOpen(false);
            setInquirySubject("SHOWREEL");
            document
              .getElementById("contact")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </div>
    </StudioAudioProvider>
  );
}
