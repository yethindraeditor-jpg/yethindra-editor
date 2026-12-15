import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { siteConfig } from "@/data/portfolio";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
  keywords: [
    "YETHINDRA.EDITOR",
    "Yethindra Peddiraju",
    "Freelance Video Editor Hyderabad",
    "Video Editor Telangana India",
    "Instagram Reels Editing",
    "YouTube Video Editing",
    "Wedding Video Editing",
    "Wedding Teasers",
    "AI Video Creation",
    "Colour Grading",
    "Motion Graphics",
    "Logo Animation",
    "Poster Design",
  ],
  authors: [{ name: siteConfig.ownerName }],
  creator: siteConfig.ownerName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.siteUrl,
    siteName: siteConfig.brandName,
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    images: [
      {
        url: "/images/thumb-brand.jpg",
        width: 1200,
        height: 675,
        alt: `${siteConfig.brandName} — Freelance Video Editor Portfolio`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    images: ["/images/thumb-brand.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060608] text-[#f5f5f3] antialiased selection:bg-[#d4a853]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
