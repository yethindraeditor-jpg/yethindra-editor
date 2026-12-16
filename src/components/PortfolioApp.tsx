"use client";

import { useState } from "react";
import {
  servicesData,
  siteConfig,
  type ProjectItem,
} from "@/data/portfolio";
import { Navbar } from "./Navbar";
import { ScrollProgress } from "./ScrollProgress";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { ShowreelSection } from "./ShowreelSection";
import { ProjectsSection } from "./ProjectsSection";
import { ServicesSection } from "./ServicesSection";
import { ProcessSection } from "./ProcessSection";
import { WhyWorkWithMeSection } from "./WhyWorkWithMeSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { VideoModal } from "./VideoModal";

export function PortfolioApp() {
  const [inquirySubject, setInquirySubject] = useState(
    servicesData[0].title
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
    <div className="animate-page-enter min-h-screen bg-[#080808] text-white">
      <ScrollProgress />
      <Navbar />
      <main>
        <HeroSection onOpenShowreelPreview={() => setShowreelModalOpen(true)} />
        <AboutSection />
        <ShowreelSection />
        <ProjectsSection onSelectCategoryForInquiry={setInquirySubject} />
        <ServicesSection />
        <ProcessSection />
        <WhyWorkWithMeSection />
        <ContactSection
          selectedService={inquirySubject}
          onSelectService={setInquirySubject}
        />
      </main>
      <Footer />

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
  );
}
