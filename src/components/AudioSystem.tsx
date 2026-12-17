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

interface AmbientNodes {
  masterGain: GainNode;
  musicGain: GainNode;
  sfxGain: GainNode;
  stopMusic: () => void;
}

export function StudioAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Default ALL audio OFF per specification
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [mutedAll, setMutedAll] = useState(false);
  const [volume, setVolumeState] = useState(0.35);
  const [panelOpen, setPanelOpen] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AmbientNodes | null>(null);
  const musicActiveRef = useRef(false);
  const lastSfxAtRef = useRef(0);

  const ensureAudioGraph = useCallback(() => {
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

    if (!nodesRef.current) {
      const masterGain = ctx.createGain();
      const musicGain = ctx.createGain();
      const sfxGain = ctx.createGain();

      masterGain.gain.value = 0;
      musicGain.gain.value = 0;
      sfxGain.gain.value = 0.45;

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      nodesRef.current = {
        masterGain,
        musicGain,
        sfxGain,
        stopMusic: () => {
          musicActiveRef.current = false;
        },
      };
    }

    return { ctx, nodes: nodesRef.current };
  }, []);

  // Original generative cinematic ambient pad + subtle soft piano notes (Web Audio API, single-track lock)
  const startAmbientMusic = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    if (musicActiveRef.current) return;

    const { ctx, nodes } = graph;
    musicActiveRef.current = true;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 460;
    padFilter.Q.value = 1.0;
    padFilter.connect(nodes.musicGain);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    const chords = [
      [73.42, 110.0, 174.61, 220.0, 329.63], // Dm9
      [65.41, 98.0, 164.81, 196.0, 293.66], // C6/9
      [58.27, 87.31, 146.83, 174.61, 261.63], // Bbmaj9
      [55.0, 82.41, 130.81, 164.81, 246.94], // Am9
    ];
    const pianoNotes = [440.0, 392.0, 349.23, 329.63, 293.66, 523.25];
    const oscList: OscillatorNode[] = [lfo];

    chords[0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx < 2 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = idx % 2 === 0 ? -3 : 3;
      oscGain.gain.value = idx === 0 ? 0.2 : 0.085;
      osc.connect(oscGain);
      oscGain.connect(padFilter);
      osc.start();
      oscList.push(osc);
    });

    let chordIndex = 0;
    let pianoIndex = 0;

    const chordTimer = setInterval(() => {
      if (!musicActiveRef.current) return;
      chordIndex = (chordIndex + 1) % chords.length;
      const targetChord = chords[chordIndex];
      const now = ctx.currentTime;
      for (let i = 0; i < targetChord.length; i++) {
        const osc = oscList[i + 1];
        if (osc) {
          osc.frequency.setTargetAtTime(targetChord[i], now, 1.5);
        }
      }
    }, 8500);

    // Sparse felt piano texture notes
    const pianoTimer = setInterval(() => {
      if (!musicActiveRef.current) return;
      const freq = pianoNotes[pianoIndex % pianoNotes.length];
      pianoIndex += 1;
      const now = ctx.currentTime;
      const noteOsc = ctx.createOscillator();
      const noteFilter = ctx.createBiquadFilter();
      const noteEnv = ctx.createGain();

      noteOsc.type = "triangle";
      noteOsc.frequency.setValueAtTime(freq, now);
      noteFilter.type = "lowpass";
      noteFilter.frequency.setValueAtTime(1100, now);

      noteEnv.gain.setValueAtTime(0.001, now);
      noteEnv.gain.linearRampToValueAtTime(0.11, now + 0.04);
      noteEnv.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);

      noteOsc.connect(noteFilter);
      noteFilter.connect(noteEnv);
      noteEnv.connect(nodes.musicGain);

      noteOsc.start(now);
      noteOsc.stop(now + 2.9);
    }, 3800);

    nodes.stopMusic = () => {
      musicActiveRef.current = false;
      clearInterval(chordTimer);
      clearInterval(pianoTimer);
      const now = ctx.currentTime;
      nodes.musicGain.gain.cancelScheduledValues(now);
      nodes.musicGain.gain.setTargetAtTime(0, now, 0.22);
      setTimeout(() => {
        for (const osc of oscList) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Already stopped
          }
        }
        try {
          padFilter.disconnect();
          lfoGain.disconnect();
        } catch {
          // Ignore
        }
      }, 420);
    };

    const now = ctx.currentTime;
    nodes.musicGain.gain.cancelScheduledValues(now);
    nodes.musicGain.gain.setTargetAtTime(0.32, now, 0.65);
  }, [ensureAudioGraph]);

  useEffect(() => {
    const graph = nodesRef.current;
    const ctx = ctxRef.current;
    if (!graph || !ctx) return;

    const now = ctx.currentTime;
    const anyAudioActive = (musicEnabled || sfxEnabled) && !mutedAll;
    graph.masterGain.gain.setTargetAtTime(
      anyAudioActive ? volume : 0,
      now,
      0.08
    );
    graph.sfxGain.gain.setTargetAtTime(
      sfxEnabled && !mutedAll ? 0.45 : 0,
      now,
      0.05
    );

    if (!musicEnabled || !musicPlaying || mutedAll) {
      if (musicActiveRef.current) {
        graph.stopMusic();
      }
    } else if (!musicActiveRef.current) {
      startAmbientMusic();
    }
  }, [
    musicEnabled,
    musicPlaying,
    sfxEnabled,
    mutedAll,
    volume,
    startAmbientMusic,
  ]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
        setMusicPlaying(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (nodesRef.current) {
        nodesRef.current.stopMusic();
      }
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playSfx = useCallback(
    (kind: SfxKind) => {
      if (!sfxEnabled || mutedAll) return;
      const nowMs = Date.now();
      if (nowMs - lastSfxAtRef.current < 55) return; // Prevent overlapping spam
      lastSfxAtRef.current = nowMs;

      const graph = ensureAudioGraph();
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
    [sfxEnabled, mutedAll, ensureAudioGraph]
  );

  const toggleMusicEnabled = useCallback(() => {
    const next = !musicEnabled;
    if (next) {
      ensureAudioGraph();
      setMutedAll(false);
      setMusicEnabled(true);
      setMusicPlaying(true);
      startAmbientMusic();
    } else {
      setMusicEnabled(false);
      setMusicPlaying(false);
      if (nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
      }
    }
  }, [musicEnabled, ensureAudioGraph, startAmbientMusic]);

  const toggleMusicPlayPause = useCallback(() => {
    ensureAudioGraph();
    if (!musicEnabled) {
      setMutedAll(false);
      setMusicEnabled(true);
      setMusicPlaying(true);
      startAmbientMusic();
      return;
    }
    if (mutedAll) {
      setMutedAll(false);
    }
    setMusicPlaying((prev) => {
      const next = !prev;
      if (next) {
        startAmbientMusic();
      } else if (nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
      }
      return next;
    });
  }, [musicEnabled, mutedAll, ensureAudioGraph, startAmbientMusic]);

  const toggleSfx = useCallback(() => {
    const graph = ensureAudioGraph();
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
  }, [ensureAudioGraph, volume]);

  const toggleMuteAll = useCallback(() => {
    setMutedAll((prev) => {
      const next = !prev;
      if (next && nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
      }
      return next;
    });
  }, []);

  const setVolume = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      setVolumeState(clamped);
      if (clamped > 0 && mutedAll) {
        setMutedAll(false);
      }
    },
    [mutedAll]
  );

  const isMusicActive = musicEnabled && musicPlaying && !mutedAll;
  const musicStatusLabel = mutedAll
    ? "Muted All"
    : isMusicActive
      ? "Playing: Cinematic Ambient"
      : musicEnabled
        ? "Paused"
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

      {/* Floating Neutral Dark Studio Audio Console */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
        {panelOpen && (
          <div
            role="dialog"
            aria-label="Studio background music and sound effect controls"
            className="w-80 rounded-2xl border border-white/15 bg-[#181A20]/95 p-4 text-[#FFFFFF] shadow-[0_24px_60px_rgba(0,0,0,0.7)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Studio Audio Controls
                </p>
                <p
                  className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium text-[#FFFFFF]"
                  aria-live="polite"
                >
                  {musicStatusLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close audio controls"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#101114] text-[#A1A1AA] transition hover:border-white/50 hover:text-[#FFFFFF]"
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
                      ? "bg-[#FFFFFF] text-[#101114]"
                      : "border border-white/15 bg-[#101114] text-[#A1A1AA] hover:border-white/45 hover:text-[#FFFFFF]"
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  {musicEnabled ? "Music ON" : "Music OFF"}
                </button>

                <button
                  type="button"
                  onClick={toggleMusicPlayPause}
                  aria-pressed={isMusicActive}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#101114] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:border-white/45 hover:bg-[#22252E]"
                >
                  {isMusicActive ? (
                    <>
                      <Pause className="h-3 w-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Play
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
                      ? "bg-[#FFFFFF] text-[#101114]"
                      : "border border-white/15 bg-[#101114] text-[#A1A1AA] hover:border-white/45 hover:text-[#FFFFFF]"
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
                      ? "border-white bg-[#262933] text-[#FFFFFF]"
                      : "border-white/15 bg-[#101114] text-[#A1A1AA] hover:border-white/45 hover:text-[#FFFFFF]"
                  }`}
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  {mutedAll ? "Unmute All" : "Mute All"}
                </button>
              </div>

              {/* Row 3: Master Volume Slider */}
              <div className="rounded-lg border border-white/10 bg-[#101114] px-3 py-2.5">
                <div className="flex items-center justify-between font-[family-name:var(--font-space-grotesk)] text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  <label htmlFor="studio-volume-slider">Volume</label>
                  <span className="text-[#FFFFFF]">
                    {Math.round((mutedAll ? 0 : volume) * 100)}%
                  </span>
                </div>
                <input
                  id="studio-volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(volume * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#FFFFFF]"
                />
              </div>

              <p className="text-[10px] leading-relaxed text-[#A1A1AA]">
                Original ambient &amp; soft piano soundscape. Default OFF until
                activated.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMusicEnabled}
            aria-label={isMusicActive ? "Turn studio music off" : "Turn studio music on"}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] shadow-xl backdrop-blur-xl transition ${
              isMusicActive || (sfxEnabled && !mutedAll)
                ? "border-white/60 bg-[#FFFFFF] text-[#101114]"
                : "border-white/15 bg-[#181A20]/92 text-[#A1A1AA] hover:border-white/45 hover:text-[#FFFFFF]"
            }`}
          >
            {isMusicActive ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>
              {mutedAll
                ? "Muted"
                : isMusicActive
                  ? "Music ON"
                  : "Sound OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-expanded={panelOpen}
            aria-label="Open studio audio controls"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#181A20]/92 text-[#A1A1AA] shadow-xl backdrop-blur-xl transition hover:border-white/50 hover:text-[#FFFFFF]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </StudioAudioContext.Provider>
  );
}
