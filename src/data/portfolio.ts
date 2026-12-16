export type ProjectCategory =
  | "SHOWREEL"
  | "BUSINESS & CORPORATE ADS"
  | "AI VIDEO ADS"
  | "INSTAGRAM REELS"
  | "WEDDING FILMS"
  | "WEDDING TEASERS"
  | "TRAILERS & SHORT FILMS"
  | "MUSIC & CREATIVE EDITS"
  | "WEBSITE & BRAND PROJECTS";

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  /**
   * Paste your Google Drive shared link here, e.g.:
   * "https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing"
   * Make sure the file sharing in Google Drive is set to:
   * "Anyone with the link" -> "Viewer".
   */
  googleDriveUrl: string;
  /**
   * Optional alternative source:
   * - Local MP4 path (e.g. "/videos/reel-01.mp4")
   * - YouTube URL (e.g. "https://www.youtube.com/watch?v=...")
   * - Vimeo URL (e.g. "https://vimeo.com/...")
   * If googleDriveUrl is provided, it takes priority.
   */
  videoUrl?: string;
  thumbnailUrl: string;
  featured: boolean;
  aspectRatio: "16:9" | "9:16";
  duration: string;
  deliverables: string[];
  isPlaceholder?: boolean;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  iconName:
    | "Smartphone"
    | "Youtube"
    | "Film"
    | "Heart"
    | "Briefcase"
    | "Sparkles"
    | "Clapperboard"
    | "Palette"
    | "Layers"
    | "Hexagon"
    | "Image";
}

export interface PricingItem {
  id: string;
  title: string;
  price: string;
  group: "Short-Form & Social" | "Long-Form & Weddings" | "Ads, AI & Post-Production";
  note: string;
  featured?: boolean;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface QualityItem {
  title: string;
  description: string;
}

/**
 * ============================================================================
 * CENTRAL PORTFOLIO CONFIGURATION — YETHINDRA.EDITOR
 * Edit your videos, Google Drive links, thumbnails, services, pricing,
 * WhatsApp number, and contact endpoint from this single file.
 * ============================================================================
 */
export const siteConfig = {
  brandName: "YETHINDRA.EDITOR",
  ownerName: "Yethindra Peddiraju",
  profession: "Freelance Video Editor | Visual Creator",
  location: "Hyderabad, Telangana, India",
  workPreference: "Remote Freelance Projects",
  siteUrl: "https://yethindra-editor.vercel.app",

  seo: {
    title: "YETHINDRA.EDITOR — Freelance Video Editor | Visual Storyteller",
    description:
      "Portfolio of Yethindra Peddiraju (YETHINDRA.EDITOR), a freelance video editor and visual creator based in Hyderabad, Telangana, India specializing in Instagram Reels, YouTube edits, wedding films, wedding teasers, business ads, AI videos, colour grading, motion graphics, logo animation, poster design, and YouTube thumbnail design.",
  },

  navLinks: [
    { label: "About", href: "#about" },
    { label: "Showreel", href: "#showreel" },
    { label: "Portfolio", href: "#projects" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "Pricing", href: "#pricing" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    brandLabel: "YETHINDRA.EDITOR",
    headline: "I TURN IDEAS INTO VISUAL STORIES.",
    subtitle: "Freelance Video Editor | Visual Storyteller",
    supportingText:
      "Crafting cinematic visuals, engaging content and powerful stories through professional video editing.",
    primaryCta: { label: "VIEW MY WORK", href: "#projects" },
    secondaryCta: { label: "LET'S WORK TOGETHER", href: "#contact" },
    backgroundImage: "/images/thumb-brand.jpg",
  },

  about: {
    eyebrow: "ABOUT ME",
    headline: "BEHIND THE EDITS.",
    paragraphs: [
      "I'm Yethindra Peddiraju, a freelance video editor and visual creator based in Hyderabad, India.",
      "I started learning video editing after 10th class and turned my passion for visual storytelling into a growing freelance career.",
      "I work on creating engaging Reels, cinematic videos, advertisements, AI-generated videos and creative visual content.",
      "My focus is on storytelling, visual quality, creative transitions and delivering videos that connect with audiences.",
    ],
    targetClients: [
      "Brands and businesses",
      "Content creators",
      "YouTubers",
      "Influencers",
      "Event organizers",
      "Educational institutions",
      "Creative agencies",
    ],
  },

  showreel: {
    eyebrow: "FEATURED SHOWREEL",
    headline: "MY CREATIVE WORLD.",
    videoTitle: "YETHINDRA.EDITOR — Brand Showreel",
    description:
      "A curated visual showcase highlighting pacing, storytelling rhythm, colour grading, AI visuals, and creative transitions across formats.",
    duration: "Google Drive",
    formatBadge: "16:9 CINEMA MASTER",
    thumbnailUrl: "/images/showreel-poster.svg",
    /**
     * Connected to 01 — Showreel / 01_Brand_Showreel.mp4 (Anyone with the link -> Viewer)
     */
    googleDriveUrl:
      "https://drive.google.com/file/d/1bZbQZXcGXTKoUgU03vD99dwVYYF1LFbj/view?usp=sharing",
    videoUrl: "",
    isPlaceholder: false,
  },

  contact: {
    eyebrow: "GET IN TOUCH",
    headline: "HAVE A PROJECT IN MIND?",
    subtitle: "Let's turn your ideas into something visually unforgettable.",
    email: "yethindra.editor@gmail.com",
    /**
     * EDITABLE WHATSAPP PLACEHOLDER:
     * Enter digits only with country code (e.g. "9198XXXXXXXX"), then set
     * isWhatsappPlaceholder to false. Leave empty until ready so no fake
     * phone number is shown.
     */
    whatsappNumber: "916303398459",
    whatsappDisplay: "6303398459",
    whatsappUrl: "https://wa.me/916303398459",
    whatsappDisplayPlaceholder: "6303398459",
    isWhatsappPlaceholder: false,
    /**
     * OPTIONAL REAL FORM SUBMISSION ENDPOINT:
     * Paste your Formspree endpoint (e.g. "https://formspree.io/f/xxxxxxx")
     * or Web3Forms endpoint to submit project enquiries directly from the page.
     * Leave empty ("") to send enquiries via the visitor's email client (mailto:)
     * or copy the structured brief.
     */
    formEndpoint: "",
    primaryInstagram: {
      role: "Primary Instagram",
      handle: "@yethindraeditor",
      url: "https://www.instagram.com/yethindraeditor/",
    },
    secondaryInstagram: {
      role: "Secondary Portfolio Instagram",
      handle: "@yethindra.edits",
      url: "https://www.instagram.com/yethindra.edits/",
    },
    budgetRanges: [
      "Under ₹1,500",
      "₹1,500 – ₹3,000",
      "₹3,000 – ₹5,000",
      "₹5,000 – ₹10,000",
      "₹10,000+ / Monthly Retainer",
      "Need Custom Quote",
    ],
  },

  footer: {
    tagline: "Creating visuals. Telling stories.",
    copyright: "© 2026 YETHINDRA.EDITOR. All Rights Reserved.",
  },
};

export const projectCategories: ProjectCategory[] = [
  "SHOWREEL",
  "BUSINESS & CORPORATE ADS",
  "AI VIDEO ADS",
  "INSTAGRAM REELS",
  "WEDDING FILMS",
  "WEDDING TEASERS",
  "TRAILERS & SHORT FILMS",
  "MUSIC & CREATIVE EDITS",
  "WEBSITE & BRAND PROJECTS",
];

/**
 * ============================================================================
 * CENTRAL VIDEO GALLERY DATA
 * To add or replace a video:
 * 1. Upload the video to Google Drive and set sharing to "Anyone with the link" -> "Viewer".
 * 2. Copy the share URL and paste it into `googleDriveUrl`.
 * 3. Place a custom thumbnail in `public/images/` and update `thumbnailUrl`.
 * 4. Set `isPlaceholder: false` once your real video is linked.
 * ============================================================================
 */
export const projectsData: ProjectItem[] = [
  {
    id: "showreel-01",
    title: "01 Brand Showreel",
    category: "SHOWREEL",
    description:
      "Main YETHINDRA.EDITOR brand showreel showcasing editing rhythm, transitions, colour tone, and visual storytelling.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1bZbQZXcGXTKoUgU03vD99dwVYYF1LFbj/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/showreel-poster.svg",
    featured: true,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Showreel", "Sound Design", "Colour Grade"],
    isPlaceholder: false,
  },
  {
    id: "business-ad-01",
    title: "Corporate Ad 01",
    category: "BUSINESS & CORPORATE ADS",
    description:
      "High-impact corporate commercial advertisement built for brands and businesses launching products or campaigns.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1_QrY3qUaP7s9d4fTqc6gZ0KiQNV6uw4R/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-corporate.jpg",
    featured: true,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Commercial Cut", "Sound Design", "Colour Grade"],
    isPlaceholder: false,
  },
  {
    id: "business-ad-02",
    title: "Business Ad 02",
    category: "BUSINESS & CORPORATE ADS",
    description:
      "Focused business advertisement combining crisp messaging, clean pacing, and brand visuals.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1uKXKeq84gsqVmBAQY8D8xXfCFYPQcYmG/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-brand.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Business Ad", "Motion Titles", "Master Export"],
    isPlaceholder: false,
  },
  {
    id: "business-ad-03",
    title: "Business Ad 03",
    category: "BUSINESS & CORPORATE ADS",
    description:
      "Promotional business edit crafted for digital marketing campaigns and social ad placements.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1LUTqnqgYuMG1iYtBSdbof3mzHPKI08yk/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-corporate.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Promo Cut", "Pacing", "Audio Mix"],
    isPlaceholder: false,
  },
  {
    id: "business-ad-04",
    title: "Business Ad 04",
    category: "BUSINESS & CORPORATE ADS",
    description:
      "Brand commercial video with clean visual structure, smooth transitions, and polished finishing.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1PZpmBg61bzWc_ruI2LKNZOj4tXRrnWwZ/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-brand.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Commercial Edit", "Graphics", "Colour Polish"],
    isPlaceholder: false,
  },
  {
    id: "ai-ad-01",
    title: "AI Video 01",
    category: "AI VIDEO ADS",
    description:
      "AI-generated visual commercial elevated with sound design, speed ramps, and kinetic pacing.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1VOQWa8tmRMzpXFhkcaMfnSEhvavDnPOY/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-ai.jpg",
    featured: true,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["AI Video", "SFX Sync", "Visual Polish"],
    isPlaceholder: false,
  },
  {
    id: "ai-ad-02",
    title: "AI Video 02",
    category: "AI VIDEO ADS",
    description:
      "Cinematic AI-driven visual concept edited for high-attention digital storytelling and campaigns.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1WG1P8uOOkht-qP5pSyr3HF54WAhcRCH5/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-ai.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["AI Visuals", "Editorial Cut", "Sound Design"],
    isPlaceholder: false,
  },
  {
    id: "ai-ad-03",
    title: "AI Video 03 — Lord Ganesha",
    category: "AI VIDEO ADS",
    description:
      "Devotional AI visual sequence blending atmospheric lighting, music sync, and cinematic transitions.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1F1jQBRa65REPmJmRhpf3I722c23aZaCe/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-ai.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["AI Generation", "Colour Grade", "Audio Sync"],
    isPlaceholder: false,
  },
  {
    id: "ai-ad-04",
    title: "AI Video",
    category: "AI VIDEO ADS",
    description:
      "AI-generated visual showcase crafted with atmospheric pacing, sound design, and crisp vertical framing.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1zwOZUwCQ0R6uIDOidNUwIgSKWTMZsxKH/preview",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-ai.jpg",
    featured: false,
    aspectRatio: "9:16",
    duration: "Google Drive",
    deliverables: ["AI Video", "Sound Design", "9:16 Vertical"],
    isPlaceholder: false,
  },
  {
    id: "reels-01",
    title: "Yethindra Services Reel",
    category: "INSTAGRAM REELS",
    description:
      "Signature vertical showcase reel highlighting editing services with synced audio and sharp transitions.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1ePIpk0JW2thun834ZkzyNykiKvfg9JOY/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-reels.jpg",
    featured: true,
    aspectRatio: "9:16",
    duration: "Google Drive",
    deliverables: ["Reels Edit", "Beat Sync", "SFX"],
    isPlaceholder: false,
  },
  {
    id: "reels-02",
    title: "Yethindra Edits Neon Reel (SFX HQ)",
    category: "INSTAGRAM REELS",
    description:
      "High-energy vertical neon reel layered with custom sound effects, speed ramps, and kinetic styling.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1B_gvkFz90wMc00cnIKJpm8Jl2b7j2Hf4/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-reels.jpg",
    featured: false,
    aspectRatio: "9:16",
    duration: "Google Drive",
    deliverables: ["Neon VFX", "SFX Layering", "9:16 Vertical"],
    isPlaceholder: false,
  },
  {
    id: "reels-03",
    title: "Instagram Reel 01",
    category: "INSTAGRAM REELS",
    description:
      "Beat-synced Instagram Reel featuring engaging opening hooks, smooth speed ramps, and crisp cuts.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1nIFYVCjFW0dHqypcxQjhvIDpBELUjeJ3/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-reels.jpg",
    featured: false,
    aspectRatio: "9:16",
    duration: "Google Drive",
    deliverables: ["Reels Edit", "Hook Cut", "Colour Polish"],
    isPlaceholder: false,
  },
  {
    id: "reels-04",
    title: "Instagram Reel 02",
    category: "INSTAGRAM REELS",
    description:
      "Dynamic vertical edit tailored for creator retention with clean motion callouts and rhythm.",
    googleDriveUrl:
      "https://drive.google.com/file/d/16Rkk--v8Uqj2ls1wflzsqxRwo1gn01gF/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-reels.jpg",
    featured: false,
    aspectRatio: "9:16",
    duration: "Google Drive",
    deliverables: ["Retention Cut", "Motion Text", "Audio Mix"],
    isPlaceholder: false,
  },
  {
    id: "wedding-film-01",
    title: "Cinematic Wedding Film",
    category: "WEDDING FILMS",
    description:
      "Wedding film slot awaiting public link access in Google Drive (Anyone with the link -> Viewer).",
    googleDriveUrl: "",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-wedding.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Missing Source",
    deliverables: ["Wedding Film", "Multi-Cam", "Colour Grade"],
    isPlaceholder: true,
  },
  {
    id: "wedding-teaser-01",
    title: "Signature Wedding Teaser",
    category: "WEDDING TEASERS",
    description:
      "Wedding teaser slot awaiting public link access in Google Drive (Anyone with the link -> Viewer).",
    googleDriveUrl: "",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-wedding.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Missing Source",
    deliverables: ["Wedding Teaser", "Audio Mix", "Film LUT"],
    isPlaceholder: true,
  },
  {
    id: "trailer-01",
    title: "Trailer Cut 01",
    category: "TRAILERS & SHORT FILMS",
    description:
      "Dramatic trailer assembly driven by tension-building sound risers, J-cuts, and moody visual contrast.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1y_JjOeV_BR9_b9mZTdcuxXdiasxLSI92/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-trailer.jpg",
    featured: true,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Trailer Cut", "Foley & Risers", "Colour Grade"],
    isPlaceholder: false,
  },
  {
    id: "trailer-02",
    title: "Short Film — 5 Min Cut",
    category: "TRAILERS & SHORT FILMS",
    description:
      "Narrative short film edit focused on performance timing, scene continuity, and cinematic atmosphere.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1QrCLDdWUu2shDCH9Ly2JS2xCY9qD5ofH/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-trailer.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Short Film", "Narrative Flow", "Audio Clean"],
    isPlaceholder: false,
  },
  {
    id: "trailer-03",
    title: "Jai Babu — Final Cut",
    category: "TRAILERS & SHORT FILMS",
    description:
      "High-energy theatrical promo cut with punchy sound design, impact transitions, and dramatic pacing.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1LgYQ47kC3RsqwrNm_8HYUBsIcY-WEctB/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-trailer.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Promo Cut", "SFX Hits", "Cinema Grade"],
    isPlaceholder: false,
  },
  {
    id: "music-01",
    title: "Cover Song Edit",
    category: "MUSIC & CREATIVE EDITS",
    description:
      "Frame-accurate music video edit syncing visual pacing, light textures, and performance cuts to the track.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1UoMl4xjWg_ippAMlBgQFZ0t625p0yL6P/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-music.svg",
    featured: true,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Music Video", "Beat Sync", "Colour Grade"],
    isPlaceholder: false,
  },
  {
    id: "music-02",
    title: "Full Project Music Edit",
    category: "MUSIC & CREATIVE EDITS",
    description:
      "Creative rhythmic montage combining stylized transitions, atmospheric cuts, and sound integration.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1XxoxgvyaVKXiYWoMQuoVb2_lkfLN1kRZ/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-music.svg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Beat Editing", "Creative FX", "Film Tone"],
    isPlaceholder: false,
  },
  {
    id: "music-03",
    title: "Mokshagna Invite — Beat Sync",
    category: "MUSIC & CREATIVE EDITS",
    description:
      "Custom beat-synced invitation visual edit built around tight musical cues and vibrant motion.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1ve_bobdPpP79loeIhIQ-BB1hJgrtcSsi/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-music.svg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Invite Edit", "Beat Sync", "Motion Polish"],
    isPlaceholder: false,
  },
  {
    id: "brand-01",
    title: "Website Promo Video",
    category: "WEBSITE & BRAND PROJECTS",
    description:
      "Sleek brand visual and promotional film tailored for modern website headers and digital launches.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1ppvs6wVfnDbj6YbI55gees22BmaaHDXo/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-brand.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Website Promo", "Brand Motion", "Web Ready"],
    isPlaceholder: false,
  },
  {
    id: "brand-02",
    title: "Flag Animation",
    category: "WEBSITE & BRAND PROJECTS",
    description:
      "Clean motion animation piece created for brand storytelling and digital visual presentations.",
    googleDriveUrl:
      "https://drive.google.com/file/d/1euuaxrd62gIsuynqEHiMqQ0hBdyV_Hsy/view?usp=sharing",
    videoUrl: "",
    thumbnailUrl: "/images/thumb-brand.jpg",
    featured: false,
    aspectRatio: "16:9",
    duration: "Google Drive",
    deliverables: ["Animation", "Motion Graphics", "Master Export"],
    isPlaceholder: false,
  },
];

export const servicesData: ServiceItem[] = [
  {
    id: "srv-reels",
    number: "01",
    title: "Instagram Reels Editing",
    description:
      "Scroll-stopping vertical edits with strong opening hooks, dynamic captions, beat-synced pacing, and crisp transitions.",
    iconName: "Smartphone",
  },
  {
    id: "srv-youtube",
    number: "02",
    title: "YouTube Video Editing",
    description:
      "Engaging long-form storytelling for creators and YouTubers with clean narrative flow, B-roll layering, and balanced audio.",
    iconName: "Youtube",
  },
  {
    id: "srv-wedding-video",
    number: "03",
    title: "Wedding Video Editing",
    description:
      "Emotion-driven wedding films structured around meaningful moments, clean multi-cam continuity, and timeless pacing.",
    iconName: "Film",
  },
  {
    id: "srv-wedding-teaser",
    number: "04",
    title: "Wedding Teasers",
    description:
      "Cinematic short-form wedding teasers blending vows, atmospheric sound design, and warm filmic colour tones.",
    iconName: "Heart",
  },
  {
    id: "srv-ads",
    number: "05",
    title: "Business & Corporate Advertisements",
    description:
      "Focused commercial and corporate promos built to communicate brand value clearly across social feeds and websites.",
    iconName: "Briefcase",
  },
  {
    id: "srv-ai",
    number: "06",
    title: "AI Video Creation",
    description:
      "Creative AI-generated video concepts refined through professional editing, sound design, and visual pacing.",
    iconName: "Sparkles",
  },
  {
    id: "srv-cinematic",
    number: "07",
    title: "Cinematic Video Editing",
    description:
      "Trailers, short films, and visual stories edited with intentional rhythm, J/L cuts, and dramatic atmosphere.",
    iconName: "Clapperboard",
  },
  {
    id: "srv-colour",
    number: "08",
    title: "Colour Grading",
    description:
      "Balanced exposure, natural skin tones, shot matching, and bespoke cinema looks tailored to the mood of your footage.",
    iconName: "Palette",
  },
  {
    id: "srv-motion",
    number: "09",
    title: "Motion Graphics",
    description:
      "Clean lower-thirds, kinetic typography, callouts, and smooth animated elements that elevate visual clarity.",
    iconName: "Layers",
  },
  {
    id: "srv-logo",
    number: "10",
    title: "Logo Animation",
    description:
      "Minimal, memorable animated brand intros and outros crafted to give every video a polished finish.",
    iconName: "Hexagon",
  },
  {
    id: "srv-poster",
    number: "11",
    title: "Poster Design",
    description:
      "High-contrast posters and promotional creatives designed to capture attention across launches, events, and campaigns.",
    iconName: "Image",
  },
  {
    id: "srv-youtube-thumbnail",
    number: "12",
    title: "YouTube Thumbnail Design",
    description:
      "Scroll-stopping, high-CTR YouTube thumbnails crafted with bold composition and visual clarity before play is pressed.",
    iconName: "Image",
  },
];

export const pricingData: PricingItem[] = [
  {
    id: "price-reel",
    title: "Reel / Short",
    price: "₹1,500",
    group: "Short-Form & Social",
    note: "Clean vertical cut, rhythmic pacing, music sync & colour polish.",
  },
  {
    id: "price-reel-mg",
    title: "Reel + Motion Graphics",
    price: "₹3,000",
    group: "Short-Form & Social",
    note: "Dynamic transitions, kinetic typography, motion graphics & SFX.",
    featured: true,
  },
  {
    id: "price-youtube",
    title: "YouTube Video",
    price: "₹2,500",
    group: "Long-Form & Weddings",
    note: "Structured narrative cut, B-roll integration, audio cleanup & graphics.",
  },
  {
    id: "price-wedding-video",
    title: "Wedding Video",
    price: "₹3,000",
    group: "Long-Form & Weddings",
    note: "Full wedding edit with cohesive storytelling, music flow & colour balance.",
  },
  {
    id: "price-wedding-teaser",
    title: "Wedding Teaser",
    price: "₹5,000",
    group: "Long-Form & Weddings",
    note: "Signature cinematic teaser with emotional pacing & film colour grade.",
    featured: true,
  },
  {
    id: "price-promo",
    title: "Promo Video",
    price: "₹1,000",
    group: "Ads, AI & Post-Production",
    note: "Focused promotional edit for launches, events, or announcements.",
  },
  {
    id: "price-business-ad",
    title: "Business / Social Ad",
    price: "₹1,500–₹2,000",
    group: "Ads, AI & Post-Production",
    note: "Conversion-oriented ad edit tailored for brands, social feeds & websites.",
  },
  {
    id: "price-ai",
    title: "AI Video",
    price: "₹1,500",
    group: "Ads, AI & Post-Production",
    note: "AI-generated visual sequence refined with sound design and pacing.",
  },
  {
    id: "price-colour",
    title: "Colour Grading",
    price: "₹500",
    group: "Ads, AI & Post-Production",
    note: "Tone balancing, skin correction & cinematic contrast.",
  },
  {
    id: "price-logo",
    title: "Logo Animation",
    price: "₹1,000",
    group: "Ads, AI & Post-Production",
    note: "Clean animated logo reveal ready for intros and outros.",
  },
  {
    id: "price-poster",
    title: "Poster Design",
    price: "₹500",
    group: "Ads, AI & Post-Production",
    note: "Cinematic poster or key art aligned with your project identity.",
  },
  {
    id: "price-youtube-thumbnail",
    title: "YouTube Thumbnail",
    price: "₹300",
    group: "Ads, AI & Post-Production",
    note: "High-CTR custom YouTube thumbnail designed to boost video clicks.",
  },
];

export const processData: ProcessStep[] = [
  {
    step: "01",
    title: "UNDERSTAND",
    description: "Understand the client's requirements and creative vision.",
  },
  {
    step: "02",
    title: "PLAN",
    description: "Develop the editing approach and creative direction.",
  },
  {
    step: "03",
    title: "CREATE",
    description: "Edit, refine and enhance the video.",
  },
  {
    step: "04",
    title: "DELIVER",
    description: "Deliver the final project professionally.",
  },
];

export const whyWorkWithMeData: QualityItem[] = [
  {
    title: "Creative storytelling",
    description:
      "Every cut, pause, and visual cue is chosen to serve the story and keep viewers invested.",
  },
  {
    title: "Attention to detail",
    description:
      "Frame-accurate pacing, clean audio transitions, and polished finishing across every timeline.",
  },
  {
    title: "Cinematic editing style",
    description:
      "Intentional mood, film-inspired colour balance, and expressive visual rhythm.",
  },
  {
    title: "Professional communication",
    description:
      "Clear expectations, responsive updates, and smooth feedback rounds from start to finish.",
  },
  {
    title: "Remote freelance collaboration",
    description:
      "Seamless cloud-based workflow for footage handoff, review links, and final exports anywhere.",
  },
  {
    title: "Focus on quality",
    description:
      "Consistent visual standards across short-form social reels, commercial ads, and long-form films.",
  },
  {
    title: "Flexible creative solutions",
    description:
      "Adaptable editing styles, motion graphics, and AI visual integration tailored to your goals.",
  },
];
