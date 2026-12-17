"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Music,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const BACKGROUND_TRACK_SRC = "/audio/sappheiros-embrace.mp3";
const BACKGROUND_TRACK_TITLE = "Sappheiros — Embrace (Chill Instrumental)";

type SfxKind = "click" | "play" | "whoosh" | "chime";

interface StudioAudioContextValue {
  musicEnabled: boolean;
  musicPlaying: boolean;
  sfxEnabled: boolean;
  mutedAll: boolean;
  volume: number;
  toggleMusicEnabled: () => void;
  toggleMusicPlayPause: () => void;
  toggleSfx: () => void;
  toggleMuteAll: () => void;
  setVolume: (next: number) => void;
  playSfx: (kind: SfxKind) => void;
}

const StudioAudioContext = createContext<StudioAudioContextValue>({
  musicEnabled: false,
  musicPlaying: false,
  sfxEnabled: false,
  mutedAll: false,
  volume: 0.35,
  toggleMusicEnabled: () => {},
  toggleMusicPlayPause: () => {},
  toggleSfx: () => {},
  toggleMuteAll: () => {},
  setVolume: () => {},
  playSfx: () => {},
});

export function useStudioAudio() {
  return useContext(StudioAudioContext);
}

interface SfxNodes {
  masterGain: GainNode;
  sfxGain: GainNode;
}

// Module-level singleton guard prevents duplicate or overlapping background audio instances
let singletonBgAudio: HTMLAudioElement | null = null;

function getOrCreateSingletonAudio(initialVolume: number): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;

  if (!singletonBgAudio) {
    const el = new Audio(BACKGROUND_TRACK_SRC);
    el.loop = true;
    el.preload = "none";
    el.volume = initialVolume;
    singletonBgAudio = el;
  }

  return singletonBgAudio;
}

export function StudioAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Music and SFX remain strictly OFF by default until visitor interaction
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [mutedAll, setMutedAll] = useState(false);
  const [volume, setVolumeState] = useState(0.35);
  const [panelOpen, setPanelOpen] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const sfxNodesRef = useRef<SfxNodes | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSfxAtRef = useRef(0);

  const ensureAudioElement = useCallback((): HTMLAudioElement | null => {
    const audio = audioRef.current ?? getOrCreateSingletonAudio(volume);
    if (!audio) return null;
    audioRef.current = audio;
    return audio;
  }, [volume]);

  const ensureSfxGraph = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }

    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    if (!sfxNodesRef.current) {
      const masterGain = ctx.createGain();
      const sfxGain = ctx.createGain();

      masterGain.gain.value = 0;
      sfxGain.gain.value = 0.45;

      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      sfxNodesRef.current = { masterGain, sfxGain };
    }

    return { ctx, nodes: sfxNodesRef.current };
  }, []);

  // Sync HTMLAudioElement playback, pause, volume, and mute state without recreating track
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = mutedAll;
    audio.volume = mutedAll ? 0 : volume;

    if (!musicEnabled || !musicPlaying || mutedAll) {
      if (!audio.paused) {
        audio.pause();
      }
      if (!musicEnabled) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek before metadata loaded
        }
      }
    }
  }, [musicEnabled, musicPlaying, mutedAll, volume]);

  // Sync Web Audio SFX gain nodes
  useEffect(() => {
    const graph = sfxNodesRef.current;
    const ctx = ctxRef.current;
    if (!graph || !ctx) return;

    const now = ctx.currentTime;
    graph.masterGain.gain.setTargetAtTime(
      sfxEnabled && !mutedAll ? volume : 0,
      now,
      0.06
    );
    graph.sfxGain.gain.setTargetAtTime(
      sfxEnabled && !mutedAll ? 0.45 : 0,
      now,
      0.05
    );
  }, [sfxEnabled, mutedAll, volume]);

  // Attach error/ended sync listeners and clean up cleanly on unmount
  useEffect(() => {
    const audio = getOrCreateSingletonAudio(0.35);
    if (!audio) return;
    audioRef.current = audio;

    const onPlay = () => {
      setAudioError(null);
      setMusicPlaying(true);
    };
    const onPause = () => {
      setMusicPlaying(false);
    };
    const onError = () => {
      setAudioError("Unable to load background audio track.");
      setMusicPlaying(false);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      if (!audio.paused) {
        audio.pause();
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const startPlayback = useCallback(async () => {
    const audio = ensureAudioElement();
    if (!audio) return;

    audio.muted = false;
    audio.volume = volume;
    setAudioError(null);

    try {
      if (audio.paused) {
        await audio.play();
      }
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
      setAudioError("Click Play again to start audio.");
    }
  }, [ensureAudioElement, volume]);

  const playSfx = useCallback(
    (kind: SfxKind) => {
      if (!sfxEnabled || mutedAll) return;
      const nowMs = Date.now();
      if (nowMs - lastSfxAtRef.current < 55) return;
      lastSfxAtRef.current = nowMs;

      const graph = ensureSfxGraph();
      if (!graph) return;
      const { ctx, nodes } = graph;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.connect(env);
      env.connect(nodes.sfxGain);

      if (kind === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.055);
        env.gain.setValueAtTime(0.08, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      } else if (kind === "play") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(293.66, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.14);
        env.gain.setValueAtTime(0.11, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (kind === "whoosh") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(92, now + 0.22);
        env.gain.setValueAtTime(0.085, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.35);
        env.gain.setValueAtTime(0.08, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
      }
    },
    [sfxEnabled, mutedAll, ensureSfxGraph]
  );

  const toggleMusicEnabled = useCallback(() => {
    const audio = ensureAudioElement();
    if (musicEnabled) {
      setMusicEnabled(false);
      setMusicPlaying(false);
      if (audio) {
        if (!audio.paused) audio.pause();
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek before metadata loaded
        }
      }
      return;
    }

    setMutedAll(false);
    setMusicEnabled(true);
    setMusicPlaying(true);
    void startPlayback();
  }, [musicEnabled, ensureAudioElement, startPlayback]);

  const toggleMusicPlayPause = useCallback(() => {
    const audio = ensureAudioElement();
    if (!musicEnabled || !musicPlaying || mutedAll) {
      setMutedAll(false);
      setMusicEnabled(true);
      setMusicPlaying(true);
      void startPlayback();
      return;
    }

    setMusicPlaying(false);
    if (audio && !audio.paused) {
      audio.pause();
    }
  }, [musicEnabled, musicPlaying, mutedAll, ensureAudioElement, startPlayback]);

  const toggleSfx = useCallback(() => {
    const graph = ensureSfxGraph();
    setMutedAll(false);
    setSfxEnabled((prev) => {
      const next = !prev;
      if (next && graph) {
        const { ctx, nodes } = graph;
        nodes.masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.04);
        nodes.sfxGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.04);
      }
      return next;
    });
  }, [ensureSfxGraph, volume]);

  const toggleMuteAll = useCallback(() => {
    const audio = ensureAudioElement();
    setMutedAll((prev) => {
      const next = !prev;
      if (audio) {
        audio.muted = next;
        audio.volume = next ? 0 : volume;
        if (next && !audio.paused) {
          audio.pause();
        }
      }
      if (next) {
        setMusicPlaying(false);
      }
      return next;
    });
  }, [ensureAudioElement, volume]);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      setVolumeState(clamped);
      const audio = ensureAudioElement();
      if (audio) {
        audio.volume = clamped;
        if (clamped > 0 && mutedAll) {
          audio.muted = false;
        }
      }
      if (clamped > 0 && mutedAll) {
        setMutedAll(false);
      }
    },
    [ensureAudioElement, mutedAll]
  );

  const isMusicActive = musicEnabled && musicPlaying && !mutedAll;
  const musicStatusLabel = mutedAll
    ? "Muted All"
    : isMusicActive
      ? "Playing: Sappheiros — Embrace"
      : musicEnabled
        ? "Paused: Sappheiros — Embrace"
        : "Music: OFF";

  return (
    <StudioAudioContext.Provider
      value={{
        musicEnabled,
        musicPlaying,
        sfxEnabled,
        mutedAll,
        volume,
        toggleMusicEnabled,
        toggleMusicPlayPause,
        toggleSfx,
        toggleMuteAll,
        setVolume,
        playSfx,
      }}
    >
      {children}

      {/* Responsive Background Music & Audio Controls (OFF by default) */}
      <div className="fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 sm:bottom-6 sm:right-6">
        {panelOpen && (
          <div
            role="dialog"
            aria-label="Studio background music and sound effect controls"
            className="w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-white/20 bg-[#09090B]/95 p-4 text-[#EEEEE6] shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/15 pb-3">
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2]">
                  Background Music
                </p>
                <p
                  className="mt-0.5 truncate font-[family-name:var(--font-space-grotesk)] text-xs font-semibold text-[#EEEEE6]"
                  title={BACKGROUND_TRACK_TITLE}
                >
                  {BACKGROUND_TRACK_TITLE}
                </p>
                <p
                  className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-[11px] text-[#C7C5C2]"
                  aria-live="polite"
                >
                  {musicStatusLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close audio controls"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#101114] text-[#C7C5C2] transition hover:border-white/50 hover:text-[#EEEEE6]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              {/* Row 1: MUSIC ON/OFF + Play/Pause */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleMusicEnabled}
                  aria-pressed={musicEnabled}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    musicEnabled && !mutedAll
                      ? "bg-[#EEEEE6] text-[#000000]"
                      : "border border-white/15 bg-[#101114] text-[#C7C5C2] hover:border-white/45 hover:text-[#EEEEE6]"
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  {musicEnabled ? "Music ON" : "Music OFF"}
                </button>

                <button
                  type="button"
                  onClick={toggleMusicPlayPause}
                  aria-pressed={isMusicActive}
                  aria-label={isMusicActive ? "Pause music" : "Play music"}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-[#101114] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] text-[#EEEEE6] transition hover:border-[#EEEEE6] hover:bg-[#EEEEE6] hover:text-[#000000]"
                >
                  {isMusicActive ? (
                    <>
                      <Pause className="h-3 w-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-current" /> Play
                    </>
                  )}
                </button>
              </div>

              {/* Row 2: Independent SFX ON/OFF + Mute All */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleSfx}
                  aria-pressed={sfxEnabled && !mutedAll}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    sfxEnabled && !mutedAll
                      ? "bg-[#EEEEE6] text-[#000000]"
                      : "border border-white/15 bg-[#101114] text-[#C7C5C2] hover:border-white/45 hover:text-[#EEEEE6]"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {sfxEnabled ? "SFX ON" : "SFX OFF"}
                </button>

                <button
                  type="button"
                  onClick={toggleMuteAll}
                  aria-pressed={mutedAll}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    mutedAll
                      ? "border-[#EEEEE6] bg-[#262933] text-[#EEEEE6]"
                      : "border-white/15 bg-[#101114] text-[#C7C5C2] hover:border-white/45 hover:text-[#EEEEE6]"
                  }`}
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  {mutedAll ? "Unmute All" : "Mute All"}
                </button>
              </div>

              {/* Row 3: Master Volume Slider */}
              <div className="rounded-lg border border-white/15 bg-[#101114] px-3 py-2.5">
                <div className="flex items-center justify-between font-[family-name:var(--font-space-grotesk)] text-[10px] uppercase tracking-[0.14em] text-[#C7C5C2]">
                  <label htmlFor="studio-volume-slider">Volume</label>
                  <span className="text-[#EEEEE6]">
                    {Math.round((mutedAll ? 0 : volume) * 100)}%
                  </span>
                </div>
                <input
                  id="studio-volume-slider"
                  type="range"
                  aria-label="Background music volume"
                  min={0}
                  max={100}
                  value={mutedAll ? 0 : Math.round(volume * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#EEEEE6]"
                />
              </div>

              {audioError ? (
                <p className="text-[10px] leading-relaxed text-[#EEEEE6]">
                  {audioError}
                </p>
              ) : (
                <p className="text-[10px] leading-relaxed text-[#C7C5C2]">
                  Music is OFF by default and starts only when you click Play.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Floating Quick Pill Bar (Play/Pause + Music ON/OFF + Volume Drawer Toggle) */}
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={toggleMusicPlayPause}
            aria-pressed={isMusicActive}
            aria-label={isMusicActive ? "Pause background music" : "Play background music"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] shadow-xl backdrop-blur-xl transition ${
              isMusicActive
                ? "border-[#EEEEE6]/70 bg-[#EEEEE6] text-[#000000]"
                : "border-white/20 bg-[#09090B]/92 text-[#EEEEE6] hover:border-[#EEEEE6]"
            }`}
          >
            {isMusicActive ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Play Music</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMusicEnabled}
            aria-pressed={musicEnabled}
            aria-label={musicEnabled ? "Turn background music off" : "Turn background music on"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] shadow-xl backdrop-blur-xl transition ${
              musicEnabled && !mutedAll
                ? "border-white/40 bg-[#181A20]/95 text-[#EEEEE6]"
                : "border-white/20 bg-[#09090B]/92 text-[#C7C5C2] hover:border-white/50 hover:text-[#EEEEE6]"
            }`}
          >
            {isMusicActive ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {mutedAll ? "Muted" : musicEnabled ? "Music ON" : "Music OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-expanded={panelOpen}
            aria-label="Open volume and audio controls"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#09090B]/92 text-[#C7C5C2] shadow-xl backdrop-blur-xl transition hover:border-[#EEEEE6] hover:text-[#EEEEE6]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </StudioAudioContext.Provider>
  );
}
