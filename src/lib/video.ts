export type ParsedVideoSource =
  | { kind: "empty" }
  | { kind: "mp4"; src: string; fallbackUrl: string }
  | {
      kind: "gdrive";
      fileId: string;
      embedUrl: string;
      fallbackUrl: string;
    }
  | {
      kind: "youtube";
      videoId: string;
      embedUrl: string;
      fallbackUrl: string;
    }
  | { kind: "vimeo"; embedUrl: string; fallbackUrl: string }
  | { kind: "error"; reason: string; fallbackUrl?: string };

/**
 * Extracts a Google Drive file ID from common share/embed URL formats:
 * - https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
 * - https://drive.google.com/file/d/<FILE_ID>/preview
 * - https://drive.google.com/open?id=<FILE_ID>
 * - https://drive.google.com/uc?id=<FILE_ID>&export=download
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const url = rawUrl.trim();
  if (!url) return null;

  if (/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(url)) {
    return null;
  }

  const filePathMatch = url.match(
    /drive\.google\.com\/(?:u\/\d+\/)?file\/d\/([a-zA-Z0-9_-]{10,})/i
  );
  if (filePathMatch?.[1]) {
    return filePathMatch[1];
  }

  const queryIdMatch = url.match(
    /(?:drive|docs)\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/i
  );
  if (queryIdMatch?.[1]) {
    return queryIdMatch[1];
  }

  return null;
}

/**
 * Resolves a Google Drive URL, YouTube URL, Vimeo URL, or local/direct MP4 URL
 * into a safe player source. Never assumes Drive share links are raw MP4 streams.
 */
export function resolveVideoSource(
  googleDriveUrl?: string,
  videoUrl?: string
): ParsedVideoSource {
  const driveRaw = (googleDriveUrl ?? "").trim();
  const directRaw = (videoUrl ?? "").trim();
  const primary = driveRaw || directRaw;

  if (!primary) {
    return { kind: "empty" };
  }

  // 1. Google Drive links -> official /preview iframe embed
  if (/drive\.google\.com|docs\.google\.com/i.test(primary)) {
    if (/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(primary)) {
      return {
        kind: "error",
        reason:
          "This is a Google Drive folder link. Please provide an individual video file share link (e.g. drive.google.com/file/d/FILE_ID/view).",
        fallbackUrl: primary,
      };
    }

    const fileId = extractGoogleDriveFileId(primary);
    if (!fileId) {
      return {
        kind: "error",
        reason:
          "Unrecognized Google Drive video link format. Use a standard file share link like https://drive.google.com/file/d/FILE_ID/view.",
        fallbackUrl: primary,
      };
    }

    return {
      kind: "gdrive",
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      fallbackUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
    };
  }

  // 2. YouTube links (watch?v=, youtu.be/, shorts/, embed/, live/)
  const ytMatch = primary.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: "youtube",
      videoId: ytMatch[1],
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1`,
      fallbackUrl: primary,
    };
  }

  // 3. Vimeo links
  const vimeoMatch = primary.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      kind: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
      fallbackUrl: primary,
    };
  }

  // 4. Local MP4/WebM/MOV or direct HTTP(S) video file URL
  const isLocalPath = primary.startsWith("/");
  const isHttpVideo = /^https?:\/\/.+\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(
    primary
  );
  const isLocalVideo =
    isLocalPath && /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(primary);

  if (isLocalVideo || isHttpVideo) {
    return {
      kind: "mp4",
      src: primary,
      fallbackUrl: primary,
    };
  }

  return {
    kind: "error",
    reason:
      "Unsupported video link format. Supported sources: Google Drive file share URL, YouTube URL, or direct .mp4 file.",
    fallbackUrl: primary,
  };
}

export function hasPlayableVideoSource(
  googleDriveUrl?: string,
  videoUrl?: string
): boolean {
  const resolved = resolveVideoSource(googleDriveUrl, videoUrl);
  return resolved.kind !== "empty" && resolved.kind !== "error";
}
