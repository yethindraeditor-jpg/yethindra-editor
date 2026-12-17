import type { Metadata } from "next";
import { DM_Sans, Montserrat, Space_Grotesk } from "next/font/google";
import { siteConfig } from "@/data/portfolio";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
  keywords: [
    "Yethindra Editor",
    "Yethindra Peddiraju",
    "Freelance Video Editor Hyderabad",
    "Video Editor Telangana India",
    "Reels & Short-form Content",
    "Business & Promotional Ads",
    "AI Video Creation",
    "Color Grading",
    "Motion Graphics",
    "Logo Animation",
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
      className={`${montserrat.variable} ${dmSans.variable} ${spaceGrotesk.variable} dark`}
    >
      <body className="min-h-screen bg-[#250D16] font-sans text-[#F4EEE7] antialiased selection:bg-[#B7838F]/35 selection:text-[#F4EEE7]">
        {children}
      </body>
    </html>
  );
}
