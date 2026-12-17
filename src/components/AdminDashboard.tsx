"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BarChart3,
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
} from "lucide-react";
import {
  projectCategories,
  type PortfolioContentBundle,
  type ProjectCategory,
  type ProjectItem,
  type ServiceItem,
} from "@/data/portfolio";
import type { AnalyticsDashboardSummary } from "@/lib/analytics";
import type { AuthSessionUser } from "@/lib/auth";
import { AdminAnalyticsPanel } from "./AdminAnalyticsPanel";

interface AdminImageAsset {
  name: string;
  url: string;
  sizeBytes: number;
  uploaded: boolean;
}

interface AdminDashboardProps {
  admin: AuthSessionUser;
  initialContent: PortfolioContentBundle;
  initialAnalytics: AnalyticsDashboardSummary;
}

type AdminTab = "analytics" | "videos" | "images" | "services" | "content";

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
  initialAnalytics,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [content, setContent] =
    useState<PortfolioContentBundle>(initialContent);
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

  const filteredVideos =
    videoCategoryFilter === "ALL"
      ? content.projects
      : content.projects.filter((p) => p.category === videoCategoryFilter);

  return (
    <div className="min-h-screen bg-[#250D16] text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#250D16]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#B7838F]/45 bg-[#32131E] text-[#B7838F]">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold tracking-[0.08em] text-white">
                  {content.siteConfig.brandName}
                </span>
                <span className="rounded bg-[#B7838F]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B7838F]">
                  Admin
                </span>
              </div>
              <p className="text-xs text-[#C9B9B0]">{admin.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#32131E] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#F4EEE7] transition hover:border-[#B7838F] hover:text-white"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#32131E] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C9B9B0] transition hover:border-rose-400/60 hover:text-white disabled:opacity-50"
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
                  ? "bg-[#B7838F] text-[#250D16] hover:bg-[#D6A6B0]"
                  : "border border-white/10 bg-[#32131E] text-[#C9B9B0] opacity-60"
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : dirty ? "Save Changes" : "Saved"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#32131E] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#F4EEE7] transition hover:border-[#B7838F] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5 text-[#B7838F]" />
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
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-[#B7838F]/50 bg-[#B7838F]/12 px-4 py-3 text-sm text-white"
          >
            <Check className="h-4 w-4 shrink-0 text-[#B7838F]" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2.5 rounded-lg border border-rose-500/45 bg-[#32131E] px-4 py-3 text-sm text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("analytics")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "analytics"
                ? "bg-[#B7838F] text-[#250D16]"
                : "border border-white/10 bg-[#32131E] text-[#C9B9B0] hover:text-white"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Website Analytics
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("videos")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
              activeTab === "videos"
                ? "bg-[#B7838F] text-[#250D16]"
                : "border border-white/10 bg-[#32131E] text-[#C9B9B0] hover:text-white"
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
                ? "bg-[#B7838F] text-[#250D16]"
                : "border border-white/10 bg-[#32131E] text-[#C9B9B0] hover:text-white"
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
                ? "bg-[#B7838F] text-[#250D16]"
                : "border border-white/10 bg-[#32131E] text-[#C9B9B0] hover:text-white"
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
                ? "bg-[#B7838F] text-[#250D16]"
                : "border border-white/10 bg-[#32131E] text-[#C9B9B0] hover:text-white"
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            Website Content
          </button>
        </div>

        {/* ================================================================ */}
        {/* TAB 0: WEBSITE ANALYTICS                                         */}
        {/* ================================================================ */}
        {activeTab === "analytics" && (
          <AdminAnalyticsPanel initialSummary={initialAnalytics} />
        )}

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
                  className="rounded-lg border border-white/15 bg-[#32131E] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white focus:border-[#B7838F] focus:outline-none"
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#B7838F] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#250D16] transition hover:bg-[#D6A6B0]"
              >
                <Plus className="h-4 w-4" />
                Add Video
              </button>
            </div>

            <div className="space-y-5">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  className="rounded-xl border border-white/10 bg-[#32131E] p-5 sm:p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B7838F]">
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
                        className="rounded-lg border border-white/12 bg-[#250D16] p-2 text-[#C9B9B0] transition hover:border-[#B7838F] hover:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveVideo(video.id, 1)}
                        aria-label={`Move ${video.title} down`}
                        className="rounded-lg border border-white/12 bg-[#250D16] p-2 text-[#C9B9B0] transition hover:border-[#B7838F] hover:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVideo(video.id)}
                        aria-label={`Delete ${video.title}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-[#250D16] px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
                        Title
                      </label>
                      <input
                        type="text"
                        value={video.title}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, { title: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
                        Category
                      </label>
                      <select
                        value={video.category}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            category: e.target.value as ProjectCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      >
                        {projectCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
                        Aspect Ratio
                      </label>
                      <select
                        value={video.aspectRatio}
                        onChange={(e) =>
                          handleUpdateVideo(video.id, {
                            aspectRatio: e.target.value as "16:9" | "9:16",
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      >
                        <option value="16:9">16:9 (Widescreen)</option>
                        <option value="9:16">9:16 (Vertical)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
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
                          className="h-4 w-4 rounded border-white/25 bg-[#250D16] accent-[#B7838F]"
                        />
                        Featured Project
                      </label>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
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
              <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Key Website Images
                </h2>
                <p className="mt-1 text-xs text-[#C9B9B0]">
                  Assign image paths from the gallery below or paste external
                  HTTPS URLs.
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                  Upload New Image
                </h2>
                <p className="mt-1 text-xs text-[#C9B9B0]">
                  Upload `.jpg`, `.jpeg`, `.png`, `.webp`, or `.svg` (max 5 MB)
                  to use across thumbnails or sections.
                </p>

                <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#250D16] px-6 py-10 text-center transition hover:border-[#B7838F]">
                  <Upload className="h-7 w-7 text-[#B7838F]" />
                  <span className="mt-3 text-sm font-semibold text-white">
                    {uploading ? "Uploading Image..." : "Choose Image File"}
                  </span>
                  <span className="mt-1 text-xs text-[#C9B9B0]">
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
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#32131E]"
                >
                  <div className="relative aspect-video bg-[#250D16]">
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
                    <p className="truncate text-[11px] text-[#C9B9B0]">
                      {img.url}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(img.url);
                          setStatusMessage(`Copied path: ${img.url}`);
                        }}
                        className="rounded-md border border-white/15 bg-[#250D16] px-2.5 py-1 text-[11px] font-medium text-[#F4EEE7] transition hover:border-[#B7838F] hover:text-white"
                      >
                        Copy Path
                      </button>

                      {img.uploaded && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUploadedImage(img.url)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-500/35 bg-[#250D16] px-2.5 py-1 text-[11px] font-medium text-rose-400 transition hover:bg-rose-500/15"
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
              <p className="text-sm text-[#C9B9B0]">
                Manage the creative disciplines displayed in the Services
                section.
              </p>
              <button
                type="button"
                onClick={handleAddService}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B7838F] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#250D16] transition hover:bg-[#D6A6B0]"
              >
                <Plus className="h-4 w-4" />
                Add Service
              </button>
            </div>

            <div className="space-y-4">
              {content.services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-xl border border-white/10 bg-[#32131E] p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#B7838F]">
                      {service.number} — {service.title}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMoveService(service.id, -1)}
                        className="rounded-lg border border-white/12 bg-[#250D16] p-2 text-[#C9B9B0] transition hover:border-[#B7838F] hover:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveService(service.id, 1)}
                        className="rounded-lg border border-white/12 bg-[#250D16] p-2 text-[#C9B9B0] transition hover:border-[#B7838F] hover:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(service.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-[#250D16] px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
                        Icon
                      </label>
                      <select
                        value={service.iconName}
                        onChange={(e) =>
                          handleUpdateService(service.id, {
                            iconName: e.target.value as ServiceItem["iconName"],
                          })
                        }
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                      >
                        {SERVICE_ICONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                        className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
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
            <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Brand &amp; Hero Section
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Featured Showreel */}
            <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Featured Showreel
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* About Me */}
            <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                About Me
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Contact & Social */}
            <div className="rounded-xl border border-white/10 bg-[#32131E] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white">
                Contact, WhatsApp &amp; Instagram
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C9B9B0]">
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
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2.5 text-sm text-white focus:border-[#B7838F] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
