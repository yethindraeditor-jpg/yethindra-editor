import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function getImagesDir(): string {
  return path.join(process.cwd(), "public", "images");
}

function listAvailableImages(): Array<{
  name: string;
  url: string;
  sizeBytes: number;
  uploaded: boolean;
}> {
  const imagesDir = getImagesDir();
  const results: Array<{
    name: string;
    url: string;
    sizeBytes: number;
    uploaded: boolean;
  }> = [];

  const scan = (dir: string, prefix: string, uploaded: boolean) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (entry.name === "uploads") {
          scan(path.join(dir, entry.name), `${prefix}uploads/`, true);
        }
        continue;
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) continue;
      const stat = fs.statSync(path.join(dir, entry.name));
      results.push({
        name: entry.name,
        url: `/images/${prefix}${entry.name}`,
        sizeBytes: stat.size,
        uploaded,
      });
    }
  };

  scan(imagesDir, "", false);
  return results;
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  return NextResponse.json(
    { ok: true, images: listAvailableImages() },
    { status: 200 }
  );
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  if (process.env.VERCEL === "1") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Local disk uploads are disabled on serverless hosting. Paste an external HTTPS image URL or existing /images/... path instead.",
      },
      { status: 501 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "No image file provided." },
      { status: 400 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unsupported image type. Allowed: .jpg, .jpeg, .png, .webp, .svg.",
      },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Image file must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const baseName = path
    .basename(file.name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "image";
  const safeFileName = `${baseName}-${Date.now()}${ext}`;
  const uploadsDir = path.join(getImagesDir(), "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir, safeFileName), buffer);

  return NextResponse.json(
    {
      ok: true,
      url: `/images/uploads/${safeFileName}`,
      images: listAvailableImages(),
    },
    { status: 201 }
  );
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const urlParam = searchParams.get("url") ?? "";
  if (!urlParam.startsWith("/images/uploads/")) {
    return NextResponse.json(
      {
        ok: false,
        error: "Only admin-uploaded images inside /images/uploads/ can be deleted.",
      },
      { status: 400 }
    );
  }

  const fileName = path.basename(urlParam);
  const targetPath = path.join(getImagesDir(), "uploads", fileName);
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }

  return NextResponse.json(
    { ok: true, images: listAvailableImages() },
    { status: 200 }
  );
}
