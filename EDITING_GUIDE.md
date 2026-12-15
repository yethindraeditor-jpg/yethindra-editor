# Editing Guide — YETHINDRA.EDITOR

Every video, thumbnail, service, price, and contact setting lives in **`src/data/portfolio.ts`**.

## 1. Add a Google Drive Video

1. Upload your video to Google Drive.
2. Right-click → **Share** → **General access: Anyone with the link (Viewer)** → **Copy link**.
3. Open `src/data/portfolio.ts` and paste the link into `googleDriveUrl`:

```ts
{
  id: "business-ad-01",
  title: "Your Real Project Title",
  category: "BUSINESS & CORPORATE ADS",
  description: "Short description of the edit.",
  googleDriveUrl: "https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing",
  thumbnailUrl: "/images/thumb-corporate.jpg",
  featured: true,
  aspectRatio: "16:9",
  duration: "00:45",
  deliverables: ["Commercial Cut", "Sound Design", "Colour Grade"],
  isPlaceholder: false,
}
```

> Supported link types:
> - Google Drive file links (`drive.google.com/file/d/.../view`, `drive.google.com/open?id=...`)
> - YouTube links (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`) via `videoUrl`
> - Local MP4 files (`/videos/example.mp4`) via `videoUrl`

## 2. Update the Featured Showreel

In `src/data/portfolio.ts` under `siteConfig.showreel`:

```ts
showreel: {
  ...
  googleDriveUrl: "https://drive.google.com/file/d/YOUR_SHOWREEL_ID/view?usp=sharing",
  duration: "01:30",
  isPlaceholder: false,
}
```

## 3. Add Your Real WhatsApp Number

In `src/data/portfolio.ts` under `siteConfig.contact`:

```ts
whatsappNumber: "9198XXXXXXXX", // Country code + number, digits only
isWhatsappPlaceholder: false,
```

## 4. Connect a Direct Contact Form Endpoint (Optional)

By default, the enquiry form sends through the user's email client (`mailto:yethindra.editor@gmail.com`) or lets them copy the structured brief.
To submit directly without opening an email app, paste a Formspree or Web3Forms endpoint into `siteConfig.contact.formEndpoint`.
