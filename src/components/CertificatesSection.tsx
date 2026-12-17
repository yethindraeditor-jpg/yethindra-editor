"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Maximize2,
  X,
} from "lucide-react";
import { useStudioAudio } from "./AudioSystem";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface CertificateRecord {
  id: string;
  label: string;
  title: string;
  issuer: string;
  period: string;
  meta: string;
  imageSrc: string;
  width: number;
  height: number;
  alt: string;
}

const CERTIFICATES: CertificateRecord[] = [
  {
    id: "garuda-productions",
    label: "CERTIFICATE OF COMPLETION",
    title: "Video Editing Training",
    issuer: "Garuda Productions Private Limited",
    period: "May 2026 – July 2026 • Issued 18-07-2026",
    meta: "Certificate ID: GAR-026-1423",
    imageSrc: "/images/cert-garuda-productions.jpg",
    width: 766,
    height: 1024,
    alt: "Certificate of Completion awarded to P. Yethindra for Video Editing Training (May 2026 to July 2026) at Garuda Productions Private Limited, Certificate ID GAR-026-1423",
  },
  {
    id: "peachy-peapod",
    label: "CERTIFICATE OF APPRECIATION",
    title: "Graphic Designing & Video Editing Internship",
    issuer: "Peachy Peapod Marketing",
    period: "06 October 2026 – 06 December 2026",
    meta: "Signed by Nakul Madan, Founder",
    imageSrc: "/images/cert-peachy-peapod.jpg",
    width: 1024,
    height: 724,
    alt: "Certificate of Appreciation presented to Yethindra Peddiraju for completing the Graphic designing and Video editing internship at Peachy Peapod Marketing from 06 October till 06 December 2026",
  },
];

const emptySubscribe = () => () => {};

export function CertificatesSection() {
  const { playSfx } = useStudioAudio();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const activeCertificate =
    selectedIndex !== null ? CERTIFICATES[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + CERTIFICATES.length) % CERTIFICATES.length
        );
      }
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % CERTIFICATES.length
        );
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  return (
    <section
      id="certificates"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                VERIFIED CREDENTIALS
              </span>
              <BlurRevealText
                as="h2"
                text="CERTIFICATES & ACHIEVEMENTS"
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-3 max-w-2xl text-base text-[#D4D2CE]">
                Verified training and internship credentials in video editing and
                visual design. Click either certificate to inspect it in full size.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="blur">
            <div className="inline-flex items-center gap-3 self-start border-b-2 border-[#EEEEE6]/35 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#D4D2CE]">
              <Award className="h-3.5 w-3.5 text-[#EEEEE6]" />
              <span className="text-[#EEEEE6]">02 Official Certificates</span>
            </div>
          </RevealOnScroll>
        </div>

        {/* Two Certificates Side by Side on Desktop, Stacked on Mobile */}
        <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
          {CERTIFICATES.map((cert, idx) => (
            <RevealOnScroll
              key={cert.id}
              delayMs={idx * 90}
              variant="blur"
              className="h-full"
            >
              <article className="group flex h-full flex-col justify-between border border-white/18 bg-[#09090B]/85 backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#EEEEE6]/60 hover:shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                {/* Header strip */}
                <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-6">
                  <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2]">
                    {cert.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setSelectedIndex(idx);
                    }}
                    aria-label={`View ${cert.title} certificate in full size`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#101114] px-3 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#EEEEE6] transition hover:border-[#EEEEE6] hover:bg-[#EEEEE6] hover:text-[#000000]"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>Full Size</span>
                  </button>
                </div>

                {/* Uncropped Original Certificate Frame */}
                <button
                  type="button"
                  onClick={() => {
                    playSfx("click");
                    setSelectedIndex(idx);
                  }}
                  data-cursor="view"
                  aria-label={`Open full-size view for ${cert.issuer} — ${cert.title}`}
                  className="relative flex flex-1 items-center justify-center bg-[#050507] p-5 focus:outline-none sm:p-7 lg:min-h-[410px]"
                >
                  <div className="relative flex items-center justify-center overflow-hidden border border-[#EEEEE6]/25 bg-[#0A0A0D] p-1.5 transition-colors duration-300 group-hover:border-[#EEEEE6]/70">
                    <Image
                      src={cert.imageSrc}
                      alt={cert.alt}
                      width={cert.width}
                      height={cert.height}
                      sizes="(max-width: 1024px) 92vw, 44vw"
                      className="h-auto max-h-[360px] w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                    />
                  </div>
                </button>

                {/* Certificate Metadata Footer */}
                <div className="border-t border-white/15 px-5 py-5 sm:px-6">
                  <h3 className="font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-2xl">
                    {cert.title}
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-dm-sans)] text-sm font-medium text-[#D4D2CE]">
                    {cert.issuer}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-[family-name:var(--font-space-grotesk)] text-[11px] uppercase tracking-[0.12em] text-[#C7C5C2]">
                    <span>{cert.period}</span>
                    <span className="text-[#EEEEE6]">{cert.meta}</span>
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>

      {/* Full-Size Certificate Lightbox Modal */}
      {isClient &&
        activeCertificate &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full-size certificate: ${activeCertificate.issuer} — ${activeCertificate.title}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedIndex(null);
            }}
            className="animate-page-enter fixed inset-0 z-[85] flex h-[100svh] w-screen flex-col justify-between bg-[#08090B]/96 text-[#EEEEE6] backdrop-blur-xl"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 bg-[#000000]/90 px-4 py-3 sm:px-6">
              <div className="min-w-0 pr-2">
                <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2] sm:text-[11px]">
                  {activeCertificate.label} • {activeCertificate.issuer}
                </p>
                <h3 className="truncate font-[family-name:var(--font-editorial)] text-base uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-xl">
                  {activeCertificate.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + CERTIFICATES.length) % CERTIFICATES.length
                    )
                  }
                  aria-label="Previous certificate"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#101114] text-[#C7C5C2] transition hover:border-[#EEEEE6] hover:text-[#EEEEE6]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % CERTIFICATES.length
                    )
                  }
                  aria-label="Next certificate"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#101114] text-[#C7C5C2] transition hover:border-[#EEEEE6] hover:text-[#EEEEE6]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close full-size certificate viewer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/30 bg-[#EEEEE6] px-4 font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#000000] transition hover:bg-[#FFFFFF]"
                >
                  <X className="h-4 w-4" />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>
            </header>

            {/* Full-Size Centered Uncropped Certificate Image */}
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedIndex(null);
              }}
              className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8"
            >
              <Image
                src={activeCertificate.imageSrc}
                alt={activeCertificate.alt}
                width={activeCertificate.width}
                height={activeCertificate.height}
                priority
                className="h-auto max-h-[calc(100svh-145px)] w-auto max-w-[94vw] border-[3px] border-[#EEEEE6]/70 bg-[#050507] object-contain shadow-[0_28px_90px_rgba(0,0,0,0.9)]"
              />
            </div>

            {/* Footer Info Bar */}
            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-[#000000]/90 px-4 py-3 font-[family-name:var(--font-space-grotesk)] text-[11px] uppercase tracking-[0.12em] text-[#C7C5C2] sm:px-6">
              <span>{activeCertificate.period}</span>
              <span className="text-[#EEEEE6]">{activeCertificate.meta}</span>
            </footer>
          </div>,
          document.body
        )}
    </section>
  );
}
