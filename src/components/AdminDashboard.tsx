"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  projectCategories,
  type PortfolioContentBundle,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
} from "@/data/portfolio";
import type { AuthSessionUser } from "@/lib/auth";
import type { VisitorSummary } from "@/lib/db";

interface AdminImageAsset {
  name: string;
  url: string;
  sizeBytes: number;
  uploaded: boolean;
}

interface AdminDashboardProps {
  admin: AuthSessionUser;
  initialContent: PortfolioContentBundle;
  initialVisitors: VisitorSummary[];
}

type AdminTab = "videos" | "images" | "services" | "content" | "visitors";

const SERVICE_ICONS: ServiceItem["iconName"][] = [
  "Smartphone",
  "Youtube",
  "Film",
  "Heart",
  "Briefcase",
  "Sparkles",
  "Palette",
  "Layers",
  "Hexagon",
  "Frame",
  "Image",
];

export function AdminDashboard({
  admin,
  initialContent,
  initialVisitors,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("videos");
  const [content, setContent] =
    useState<PortfolioContentBundle>(initialContent);
  const [visitors, setVisitors] = useState<VisitorSummary[]>(initialVisitors);
  const [images, setImages] = useState<AdminImageAsset[]>([]);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [videoCategoryFilter, setVideoCategoryFilter] = useState<
    "ALL" | ProjectCategory
  >("ALL");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/upload")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; images?: AdminImageAsset[] } | null) => {
        if (active && data?.ok && Array.isArray(data.images)) {
          setImages(data.images);
        }
      })
      .catch(() => {
        // Non-blocking image listing fetch
      });
    return () => {
      active = false;
    };
  }, []);

  const updateContent = (
    updater: (prev: PortfolioContentBundle) => PortfolioContentBundle
  ) => {
    setContent((prev) => updater(prev));
    setDirty(true);
    setStatusMessage("");
    setErrorMessage("");
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ content }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        content?: PortfolioContentBundle;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.content) {
        setErrorMessage(data?.error || "Failed to save changes.");
        setSaving(false);
        return;
      }

      setContent(data.content);
      setDirty(false);
      setStatusMessage("All changes saved to the live website.");
      router.refresh();
    } catch {
      setErrorMessage("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "Reset all videos, services, and website content back to the original defaults?"
      )
    ) {
      return;
    }

    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      const res = await fetch("/api/admin/content", { method: "DELETE" });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        content?: PortfolioContentBundle;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.content) {
        setErrorMessage(data?.error || "Failed to reset content.");
        setSaving(false);
        return;
      }

      setContent(data.content);
      setDirty(false);
      setStatusMessage("Website content restored to defaults.");
      router.refresh();
    } catch {
      setErrorMessage("Network error while resetting content.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  // ============================================================================
  // VIDEO HANDLERS
  // ============================================================================
  const handleAddVideo = () => {
    const newVideo: ProjectItem = {
      id: `project-${Date.now()}`,
      title: "New Portfolio Video",
      category:
        videoCategoryFilter === "ALL"
          ? "BUSINESS & CORPORATE ADS"
          : videoCategoryFilter,
      description: "Describe this edit, pacing, and deliverables.",
      googleDriveUrl: "",
      videoUrl: "",
      thumbnailUrl: images[0]?.url || "/images/thumb-brand.jpg",
      featured: false,
      aspectRatio: "16:9",
      duration: "Google Drive",
      deliverables: ["Editorial Cut", "Sound Design"],
      isPlaceholder: false,
    };

    updateContent((prev) => ({
      ...prev,
      projects: [newVideo, ...prev.projects],
    }));
  };

  const handleUpdateVideo = (
    id: string,
    patch: Partial<ProjectItem>
  ) => {
    updateContent((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleDeleteVideo = (id: string) => {
    updateContent((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const handleMoveVideo = (id: string, direction: -1 | 1) => {
    updateContent((prev) => {
      const idx = prev.projects.findIndex((p) => p.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.projects.length) return prev;
      const next = [...prev.projects];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, projects: next };
    });
  };

  // ============================================================================
  // SERVICE HANDLERS
  // ============================================================================
  const handleAddService = () => {
    const nextNum = String(content.services.length + 1).padStart(2, "0");
    const newService: ServiceItem = {
      id: `srv-${Date.now()}`,
      number: nextNum,
      title: "New Creative Service",
      description: "Describe what clients receive with this service.",
      iconName: "Film",
    };
    updateContent((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }));
  };

  const handleUpdateService = (id: string, patch: Partial<ServiceItem>) => {
    updateContent((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleDeleteService = (id: string) => {
    updateContent((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== id),
    }));
  };

  const handleMoveService = (id: string, direction: -1 | 1) => {
    updateContent((prev) => {
      const idx = prev.services.findIndex((s) => s.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.services.length) return prev;
      const next = [...prev.services];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, services: next };
    });
  };

  // ============================================================================
  // IMAGE UPLOAD / DELETE HANDLERS
  // ============================================================================
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        url?: string;
        images?: AdminImageAsset[];
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setErrorMessage(data?.error || "Image upload failed.");
        return;
      }

      if (Array.isArray(data.images)) {
        setImages(data.images);
      }
      setStatusMessage(`Uploaded image: ${data.url}`);
    } catch {
      setErrorMessage("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUploadedImage = async (url: string) => {
    setErrorMessage("");
    try {
      const res = await fetch(
        `/api/admin/upload?url=${encodeURIComponent(url)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        images?: AdminImageAsset[];
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setErrorMessage(data?.error || "Could not delete image.");
        return;
      }
      if (Array.isArray(data.images)) {
        setImages(data.images);
      }
      setStatusMessage(`Deleted ${url}`);
    } catch {
      setErrorMessage("Network error while deleting image.");
    }
  };

  const refreshVisitors = async () => {
    try {
      const res = await fetch("/api/admin/visitors");
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        visitors?: VisitorSummary[];
      } | null;
      if (res.ok && data?.ok && Array.isArray(data.visitors)) {
        setVisitors(data.visitors);
      }
    } catch {
      // Keep existing visitor list
    }
  };

  const filteredVideos =
    videoCategoryFilter === "ALL"
      ? content.projects
      : content.projects.filter((p) => p.category === videoCategoryFilter);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080808]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#477BFF]/45 bg-[#121216] text-[#477BFF]">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold tracking-[0.08em] text-white">
                  {content.siteConfig.brandName}
                </span>
                <span className="rounded bg-[#477BFF]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#477BFF]">
                  Admin
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA]">{admin.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121216] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121216] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#A1A1AA] transition hover:border-rose-400/60 hover:text-white disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving || !dirty}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                dirty
                  ? "bg-[#477BFF] text-white hover:bg-[#5A89FF]"
                  : "border border-white/10 bg-[#121216] text-[#A1A1AA] opacity-60"
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : dirty ? "Save Changes" : "Saved"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121216] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5 text-[#477BFF]" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Status / Error Alerts */}
        {statusMessage && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-[#477BFF]/50 bg-[#477BFF]/12 px-4 py-3 text-sm text-white"
          >
            <Check className="h-4 w-4 shrink-0 text-[#477BFF]" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-rose-500/45 bg-[#121216] px-4 py-3 text-sm text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("videos")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "videos"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            Portfolio Videos ({content.projects.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("images")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "images"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Images &amp; Media ({images.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "services"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Services ({content.services.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("content")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "content"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            Website Content
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("visitors");
              void refreshVisitors();
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "visitors"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#121216] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Registered Visitors ({visitors.length})
          </button>
        </div>

        {/* ================================================================ */}
        {/* TAB 1: PORTFOLIO VIDEOS                                          */}
        {/* ================================================================ */}
        {activeTab === "videos" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter videos by category"
                  value={videoCategoryFilter}
                  onChange={(e) =>
                    setVideoCategoryFilter(
                      e.target.value as "ALL" | ProjectCategory
                    )
                  }
                  className="rounded-lg border border-white/15 bg-[#121216] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white focus:border-[#477BFF] focus:outline-none"
                >
                  <option value="ALL">
                    All Categories ({content.projects.length})
                  </option>
                  {projectCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleAddVideo}
                className="inline-flex items-center gap-2 rounded-lg bg-[#477BFF] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#5A89FF]"
              >
                <Plus className="h-4 w-4" />
                Add Video
              </button>
            </div>

            <div className="space-y-5">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  className="rounded-xl border border-white/10 bg-[#121216] p-5 sm:p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#477BFF]">
                        {video.id}
                      </p>
                      <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                        {video.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMoveVideo(video.id, -1)}
                        aria-label={`Move ${video.title} up`}
                        className="rounded-lg border border-white/12 bg-[#080808] p-2 text-[#A1A1AA] transition hover:border-[#477BFF] hover:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveVideo(video.id, 1)}
                        aria-label={`Move ${video.title} down`}
                        className="rounded-lg border border-white/12 bg-[#080808] p-2 text-[#A1A1AA] transition hover:border-[#477BFF] hover:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVideo(video.id)}
                        aria-label={`Delete ${video.title}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-[#080808] px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Title
                      </label>
                      <input
                        type="text"
                        value={video.title}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, { title: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Category
                      </label>
                      <select
                        value={video.category}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            category: e.target.value as ProjectCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      >
                        {projectCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Aspect Ratio
                      </label>
                      <select
                        value={video.aspectRatio}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            aspectRatio: e.target.value as "16:9" | "9:16",
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      >
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="9:16">9:16 (Vertical)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Google Drive Video URL
                      </label>
                      <input
                        type="text"
                        value={video.googleDriveUrl}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            googleDriveUrl: e.target.value,
                            isPlaceholder: !e.target.value.trim() && !video.videoUrl?.trim(),
                          })
                        }
                        placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Alternative Video URL (YouTube / MP4)
                      </label>
                      <input
                        type="text"
                        value={video.videoUrl ?? ""}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            videoUrl: e.target.value,
                          })
                        }
                        placeholder="Optional YouTube or /videos/file.mp4"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Thumbnail Image Path / URL
                      </label>
                      <input
                        type="text"
                        value={video.thumbnailUrl}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            thumbnailUrl: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Deliverables (comma separated)
                      </label>
                      <input
                        type="text"
                        value={video.deliverables.join(", ")}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            deliverables: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-end pb-2">
                      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white">
                        <input
                          type="checkbox"
                          checked={video.featured}
                          onChange={(e) =>
                            handleUpdateVideo(video.id, {
                              featured: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded border-white/25 bg-[#080808] accent-[#477BFF]"
                        />
                        Featured Project
                      </label>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={video.description}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            description: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: IMAGES & MEDIA                                            */}
        {/* ================================================================ */}
        {activeTab === "images" && (
          <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Key Website Images
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Assign image paths from the gallery below or paste external
                  HTTPS URLs.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                      Profile Photo (Hero &amp; About)
                    </label>
                    <input
                      type="text"
                      value={content.siteConfig.hero.profileImage}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          siteConfig: {
                            ...prev.siteConfig,
                            hero: {
                              ...prev.siteConfig.hero,
                              profileImage: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                      Hero Studio Backdrop Image
                    </label>
                    <input
                      type="text"
                      value={content.siteConfig.hero.backgroundImage}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          siteConfig: {
                            ...prev.siteConfig,
                            hero: {
                              ...prev.siteConfig.hero,
                              backgroundImage: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                      Featured Showreel Poster
                    </label>
                    <input
                      type="text"
                      value={content.siteConfig.showreel.thumbnailUrl}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          siteConfig: {
                            ...prev.siteConfig,
                            showreel: {
                              ...prev.siteConfig.showreel,
                              thumbnailUrl: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Upload New Image
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Upload `.jpg`, `.jpeg`, `.png`, `.webp`, or `.svg` (max 5 MB)
                  to use across thumbnails or sections.
                </p>

                <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#080808] px-6 py-10 text-center transition hover:border-[#477BFF]">
                  <Upload className="h-7 w-7 text-[#477BFF]" />
                  <span className="mt-3 text-sm font-semibold text-white">
                    {uploading ? "Uploading Image..." : "Choose Image File"}
                  </span>
                  <span className="mt-1 text-xs text-[#A1A1AA]">
                    Saved to /images/uploads/
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.svg"
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {images.map((img) => (
                <div
                  key={img.url}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#121216]"
                >
                  <div className="relative aspect-video bg-[#080808]">
                    <Image
                      src={img.url}
                      alt={img.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="truncate text-xs font-semibold text-white">
                      {img.name}
                    </p>
                    <p className="truncate text-[11px] text-[#A1A1AA]">
                      {img.url}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(img.url);
                          setStatusMessage(`Copied path: ${img.url}`);
                        }}
                        className="rounded-md border border-white/15 bg-[#080808] px-2.5 py-1 text-[11px] font-medium text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
                      >
                        Copy Path
                      </button>

                      {img.uploaded && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUploadedImage(img.url)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-500/35 bg-[#080808] px-2.5 py-1 text-[11px] font-medium text-rose-400 transition hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: SERVICES                                                  */}
        {/* ================================================================ */}
        {activeTab === "services" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-[#A1A1AA]">
                Manage the creative disciplines displayed in the Services
                section.
              </p>
              <button
                type="button"
                onClick={handleAddService}
                className="inline-flex items-center gap-2 rounded-lg bg-[#477BFF] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#5A89FF]"
              >
                <Plus className="h-4 w-4" />
                Add Service
              </button>
            </div>

            <div className="space-y-4">
              {content.services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-xl border border-white/10 bg-[#121216] p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#477BFF]">
                      {service.number} — {service.title}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMoveService(service.id, -1)}
                        className="rounded-lg border border-white/12 bg-[#080808] p-2 text-[#A1A1AA] transition hover:border-[#477BFF] hover:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveService(service.id, 1)}
                        className="rounded-lg border border-white/12 bg-[#080808] p-2 text-[#A1A1AA] transition hover:border-[#477BFF] hover:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(service.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-[#080808] px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Number
                      </label>
                      <input
                        type="text"
                        value={service.number}
                        onChange={(e) =>
                          handleUpdateService(service.id, {
                            number: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Service Title
                      </label>
                      <input
                        type="text"
                        value={service.title}
                        onChange={(e) =>
                          handleUpdateService(service.id, {
                            title: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Icon
                      </label>
                      <select
                        value={service.iconName}
                        onChange={(e) =>
                          handleUpdateService(service.id, {
                            iconName: e.target.value as ServiceItem["iconName"],
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      >
                        {SERVICE_ICONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={service.description}
                        onChange={(e) =>
                          handleUpdateService(service.id, {
                            description: e.target.value,
                          })
                        }
                        className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: WEBSITE CONTENT                                           */}
        {/* ================================================================ */}
        {activeTab === "content" && (
          <div className="space-y-6">
            {/* Hero & Identity */}
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Brand &amp; Hero Section
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.brandName}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          brandName: e.target.value,
                          hero: {
                            ...prev.siteConfig.hero,
                            brandLabel: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.location}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          location: e.target.value,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.hero.headline}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          hero: {
                            ...prev.siteConfig.hero,
                            headline: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Hero Subtitle
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.hero.subtitle}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          hero: {
                            ...prev.siteConfig.hero,
                            subtitle: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Working Style
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.workPreference}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          workPreference: e.target.value,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Hero Description
                  </label>
                  <textarea
                    rows={2}
                    value={content.siteConfig.hero.supportingText}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          hero: {
                            ...prev.siteConfig.hero,
                            supportingText: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Featured Showreel */}
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Featured Showreel
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Showreel Headline
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.showreel.headline}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          showreel: {
                            ...prev.siteConfig.showreel,
                            headline: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Showreel Google Drive URL
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.showreel.googleDriveUrl}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          showreel: {
                            ...prev.siteConfig.showreel,
                            googleDriveUrl: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Showreel Description
                  </label>
                  <textarea
                    rows={2}
                    value={content.siteConfig.showreel.description}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          showreel: {
                            ...prev.siteConfig.showreel,
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* About Me */}
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                About Me
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    About Headline
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.about.headline}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          about: {
                            ...prev.siteConfig.about,
                            headline: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Bio Paragraphs (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={content.siteConfig.about.paragraphs.join("\n")}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          about: {
                            ...prev.siteConfig.about,
                            paragraphs: e.target.value
                              .split("\n")
                              .map((p) => p.trim())
                              .filter(Boolean),
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Contact & Social */}
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Contact, WhatsApp &amp; Instagram
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={content.siteConfig.contact.email}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          contact: {
                            ...prev.siteConfig.contact,
                            email: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    WhatsApp URL
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.contact.whatsappUrl}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          contact: {
                            ...prev.siteConfig.contact,
                            whatsappUrl: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Primary Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.contact.primaryInstagram.handle}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          contact: {
                            ...prev.siteConfig.contact,
                            primaryInstagram: {
                              ...prev.siteConfig.contact.primaryInstagram,
                              handle: e.target.value,
                            },
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Secondary Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.contact.secondaryInstagram.handle}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          contact: {
                            ...prev.siteConfig.contact,
                            secondaryInstagram: {
                              ...prev.siteConfig.contact.secondaryInstagram,
                              handle: e.target.value,
                            },
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Footer Tagline
                  </label>
                  <input
                    type="text"
                    value={content.siteConfig.footer.tagline}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        siteConfig: {
                          ...prev.siteConfig,
                          footer: {
                            ...prev.siteConfig.footer,
                            tagline: e.target.value,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#477BFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 5: REGISTERED VISITORS                                       */}
        {/* ================================================================ */}
        {activeTab === "visitors" && (
          <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Registered Visitors
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Visitors stored securely in the database (passwords are never
                  displayed or exposed).
                </p>
              </div>
              <button
                type="button"
                onClick={refreshVisitors}
                className="rounded-lg border border-white/15 bg-[#080808] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
              >
                Refresh List
              </button>
            </div>

            {visitors.length === 0 ? (
              <p className="rounded-lg border border-white/10 bg-[#080808] p-6 text-center text-sm text-[#A1A1AA]">
                No registered visitors yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                      <th className="py-3 pr-4">Full Name</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Registered</th>
                      <th className="py-3">Last Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {visitors.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3.5 pr-4 font-medium text-white">
                          {v.fullName}
                        </td>
                        <td className="py-3.5 pr-4 text-[#C5C7CE]">
                          {v.email}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#A1A1AA]">
                          {new Date(v.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 text-xs text-[#A1A1AA]">
                          {new Date(v.lastLoginAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
