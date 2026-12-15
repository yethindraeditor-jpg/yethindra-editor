# YETHINDRA.EDITOR — Portfolio Website

Cinematic portfolio website for **Yethindra Peddiraju (`YETHINDRA.EDITOR`)** — Freelance Video Editor | Visual Creator based in Hyderabad, Telangana, India.

Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

---

## How to Upload & Share Google Drive Videos

All portfolio videos and the main showreel are managed centrally in **`src/data/portfolio.ts`**. You do **not** need to expose your personal Google account or request Google Drive API permissions — visitors watch publicly shared individual video files via Google Drive's official preview embed.

### Step 1: Upload Your Video to Google Drive
1. Upload your exported video (`.mp4` or `.mov`) to your Google Drive.
2. Wait a few minutes after upload if the video is HD/4K so Google Drive finishes generating its web preview stream.

### Step 2: Set Public Link Sharing Correctly
1. Right-click the video file in Google Drive and select **Share → Share**.
2. Under **General access**, change **Restricted** to **Anyone with the link**.
3. Ensure the role is set to **Viewer** (never Editor).
4. Click **Copy link**.

> **Important Privacy & Playback Notes:**
> - Only share the specific portfolio video files you want visitors to watch. Private files in your Drive remain untouched and inaccessible.
> - Do **not** paste a Google Drive *folder* link (`/drive/folders/...`) — always paste an individual *file* link (`/file/d/FILE_ID/view`).
> - If a video is newly uploaded or temporarily restricted by Drive, the website automatically provides an **"Open in Google Drive"** fallback link inside the player bar.

### Step 3: Add the Video to `src/data/portfolio.ts`

For the **Featured Showreel**:
```ts
showreel: {
  ...
  googleDriveUrl: "https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing",
  thumbnailUrl: "/images/showreel-poster.svg",
  isPlaceholder: false,
}
```

For any **Portfolio Gallery Project** inside `projectsData`:
```ts
{
  id: "reels-01",
  title: "Brand Launch Reel",
  category: "INSTAGRAM REELS",
  description: "Fast-paced vertical edit with kinetic captions and beat-synced cuts.",
  googleDriveUrl: "https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing",
  thumbnailUrl: "/images/your-custom-thumbnail.jpg",
  featured: true,
  aspectRatio: "9:16",
  duration: "00:32",
  deliverables: ["Beat Sync", "Motion Captions", "Colour Grade"],
  isPlaceholder: false,
}
```

You can also use **YouTube links** (`https://www.youtube.com/watch?v=...` or `youtu.be/...`) or **local MP4 files** (`/videos/your-clip.mp4`) via the `videoUrl` field.

---

## Other Easy Updates (`src/data/portfolio.ts`)

1. **WhatsApp Phone Number:** Update `siteConfig.contact.whatsappNumber` (country code + digits, e.g. `"9198XXXXXXXX"`) and set `isWhatsappPlaceholder: false`.
2. **Enquiry Form Backend (Optional):** By default, clicking **Send via Email App** opens the visitor's email client pre-addressed to `yethindra.editor@gmail.com` with all form fields filled in. To enable one-click background submissions, create a free form on [Formspree](https://formspree.io/) or [Web3Forms](https://web3forms.com/) and paste your endpoint URL into `siteConfig.contact.formEndpoint`.

See [EDITING_GUIDE.md](./EDITING_GUIDE.md) for quick reference snippets.

---

## Local Development & Production Verification

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to preview locally.

Before deploying:
```bash
npm run lint
npm run build
```
