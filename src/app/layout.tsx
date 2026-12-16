import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { siteConfig } from "@/data/portfolio";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
    "YouTube Thumbnail Design",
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
      className={`${inter.variable} ${spaceGrotesk.variable} dark`}
    >
      <body className="min-h-screen bg-[#080808] font-sans text-white antialiased selection:bg-[#477BFF]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
