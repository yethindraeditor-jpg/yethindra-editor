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
  soundEnabled: boolean;
  musicPlaying: boolean;
  sfxEnabled: boolean;
  mutedAll: boolean;
  volume: number;
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleSfx: () => void;
  toggleMuteAll: () => void;
  setVolume: (next: number) => void;
  playSfx: (kind: SfxKind) => void;
}

const StudioAudioContext = createContext<StudioAudioContextValue>({
  soundEnabled: false,
  musicPlaying: false,
  sfxEnabled: true,
  mutedAll: false,
  volume: 0.35,
  toggleSound: () => {},
  toggleMusic: () => {},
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
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [mutedAll, setMutedAll] = useState(false);
  const [volume, setVolumeState] = useState(0.35);
  const [panelOpen, setPanelOpen] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AmbientNodes | null>(null);
  const musicActiveRef = useRef(false);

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

      let activeOscillators: OscillatorNode[] = [];
      let activeTimer: ReturnType<typeof setInterval> | null = null;

      const stopMusic = () => {
        musicActiveRef.current = false;
        if (activeTimer) {
          clearInterval(activeTimer);
          activeTimer = null;
        }
        const now = ctx.currentTime;
        musicGain.gain.cancelScheduledValues(now);
        musicGain.gain.setTargetAtTime(0, now, 0.25);

        const toStop = activeOscillators;
        activeOscillators = [];
        setTimeout(() => {
          for (const osc of toStop) {
            try {
              osc.stop();
              osc.disconnect();
            } catch {
              // Ignore already stopped oscillators
            }
          }
        }, 450);
      };

      nodesRef.current = {
        masterGain,
        musicGain,
        sfxGain,
        stopMusic,
      };
    }

    return { ctx, nodes: nodesRef.current };
  }, []);

  // Original generative cinematic warm burgundy ambient instrumental pad (Web Audio API, no vocals, zero overlapping tracks)
  const startAmbientMusic = useCallback(() => {
    const graph = ensureAudioGraph();
    if (!graph) return;
    if (musicActiveRef.current) return;

    const { ctx, nodes } = graph;
    musicActiveRef.current = true;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 420;
    padFilter.Q.value = 1.2;
    padFilter.connect(nodes.musicGain);

    // Subtle slow filter swell
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(padFilter.frequency);
    lfo.start();

    // Lush warm cinematic minor-9th chord voicing (D2, A2, F3, A3, E4)
    const freqs = [73.42, 110.0, 174.61, 220.0, 329.63];
    const oscList: OscillatorNode[] = [lfo];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx < 2 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = idx % 2 === 0 ? -4 : 4;
      oscGain.gain.value = idx === 0 ? 0.22 : 0.09;
      osc.connect(oscGain);
      oscGain.connect(padFilter);
      osc.start();
      oscList.push(osc);
    });

    // Periodic gentle harmonic shimmer chord shifts
    const chords = [
      [73.42, 110.0, 174.61, 220.0, 329.63], // Dm9
      [65.41, 98.0, 164.81, 196.0, 293.66], // C6/9
      [58.27, 87.31, 146.83, 174.61, 261.63], // Bbmaj9
      [55.0, 82.41, 130.81, 164.81, 246.94], // Am9
    ];
    let chordIndex = 0;

    const chordTimer = setInterval(() => {
      if (!musicActiveRef.current) return;
      chordIndex = (chordIndex + 1) % chords.length;
      const targetChord = chords[chordIndex];
      const now = ctx.currentTime;
      for (let i = 0; i < targetChord.length; i++) {
        const osc = oscList[i + 1];
        if (osc) {
          osc.frequency.setTargetAtTime(targetChord[i], now, 1.4);
        }
      }
    }, 9000);

    const stopAll = () => {
      musicActiveRef.current = false;
      clearInterval(chordTimer);
      const now = ctx.currentTime;
      nodes.musicGain.gain.cancelScheduledValues(now);
      nodes.musicGain.gain.setTargetAtTime(0, now, 0.25);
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
      }, 450);
    };

    nodes.stopMusic = stopAll;
    const now = ctx.currentTime;
    nodes.musicGain.gain.cancelScheduledValues(now);
    nodes.musicGain.gain.setTargetAtTime(0.32, now, 0.65);
  }, [ensureAudioGraph]);

  // Keep masterGain & sfxGain synced to state
  useEffect(() => {
    const graph = nodesRef.current;
    const ctx = ctxRef.current;
    if (!graph || !ctx) return;

    const now = ctx.currentTime;
    const effectiveMaster = soundEnabled && !mutedAll ? volume : 0;
    graph.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.08);
    graph.sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.45 : 0, now, 0.05);

    if (!soundEnabled || mutedAll || !musicPlaying) {
      if (musicActiveRef.current) {
        graph.stopMusic();
      }
    } else if (soundEnabled && !mutedAll && musicPlaying && !musicActiveRef.current) {
      startAmbientMusic();
    }
  }, [soundEnabled, mutedAll, musicPlaying, sfxEnabled, volume, startAmbientMusic]);

  // Stop audio when navigating away / tab hidden / unmount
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
      if (!soundEnabled || mutedAll || !sfxEnabled) return;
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
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.22);
        env.gain.setValueAtTime(0.09, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        // Soft intro chime
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.35);
        env.gain.setValueAtTime(0.08, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
      }
    },
    [soundEnabled, mutedAll, sfxEnabled, ensureAudioGraph]
  );

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    if (next) {
      ensureAudioGraph();
      setMutedAll(false);
      setSoundEnabled(true);
      setMusicPlaying(true);
      startAmbientMusic();
    } else {
      setSoundEnabled(false);
      setMusicPlaying(false);
      if (nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
      }
    }
  }, [soundEnabled, ensureAudioGraph, startAmbientMusic]);

  const toggleMusic = useCallback(() => {
    ensureAudioGraph();
    if (!soundEnabled) {
      setSoundEnabled(true);
      setMutedAll(false);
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
  }, [soundEnabled, mutedAll, ensureAudioGraph, startAmbientMusic]);

  const toggleSfx = useCallback(() => {
    ensureAudioGraph();
    setSfxEnabled((prev) => !prev);
  }, [ensureAudioGraph]);

  const toggleMuteAll = useCallback(() => {
    setMutedAll((prev) => {
      const next = !prev;
      if (next && nodesRef.current && musicActiveRef.current) {
        nodesRef.current.stopMusic();
      }
      return next;
    });
  }, []);

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    setVolumeState(clamped);
    if (clamped > 0 && mutedAll) {
      setMutedAll(false);
    }
  }, [mutedAll]);

  return (
    <StudioAudioContext.Provider
      value={{
        soundEnabled,
        musicPlaying,
        sfxEnabled,
        mutedAll,
        volume,
        toggleSound,
        toggleMusic,
        toggleSfx,
        toggleMuteAll,
        setVolume,
        playSfx,
      }}
    >
      {children}

      {/* Floating Accessible Studio Audio Console */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
        {panelOpen && (
          <div
            role="dialog"
            aria-label="Studio audio and sound controls"
            className="w-72 rounded-xl border border-[#B7838F]/30 bg-[#32131E]/95 p-4 text-[#F4EEE7] shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#B7838F]">
                  Studio Audio Console
                </p>
                <p className="mt-0.5 text-xs text-[#C9B9B0]">
                  Ambient Sound &amp; UI Feedback
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close audio panel"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#250D16] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              {/* Master Sound ON/OFF & Mute All */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundEnabled}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    soundEnabled
                      ? "bg-[#B7838F] text-[#250D16]"
                      : "border border-white/15 bg-[#250D16] text-[#C9B9B0] hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  {soundEnabled ? "Sound ON" : "Sound OFF"}
                </button>

                <button
                  type="button"
                  onClick={toggleMuteAll}
                  aria-pressed={mutedAll}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    mutedAll
                      ? "border border-[#D6A6B0] bg-[#461827] text-[#F4EEE7]"
                      : "border border-white/15 bg-[#250D16] text-[#C9B9B0] hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
                  }`}
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  {mutedAll ? "Unmute All" : "Mute All"}
                </button>
              </div>

              {/* Independent Music Play/Pause & SFX Toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-pressed={musicPlaying && soundEnabled && !mutedAll}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    musicPlaying && soundEnabled && !mutedAll
                      ? "border-[#D6A6B0] bg-[#461827] text-[#F4EEE7]"
                      : "border-white/15 bg-[#250D16] text-[#C9B9B0] hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
                  }`}
                >
                  {musicPlaying && soundEnabled && !mutedAll ? (
                    <>
                      <Pause className="h-3 w-3" /> Pause Music
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Play Music
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleSfx}
                  aria-pressed={sfxEnabled}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] transition ${
                    sfxEnabled
                      ? "border-[#B7838F]/55 bg-[#461827] text-[#F4EEE7]"
                      : "border-white/15 bg-[#250D16] text-[#C9B9B0] hover:border-[#D6A6B0]"
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#D6A6B0]" />
                  {sfxEnabled ? "SFX ON" : "SFX OFF"}
                </button>
              </div>

              {/* Master Volume Slider */}
              <div className="rounded-lg border border-white/10 bg-[#250D16] px-3 py-2.5">
                <div className="flex items-center justify-between font-[family-name:var(--font-space-grotesk)] text-[10px] uppercase tracking-[0.14em] text-[#C9B9B0]">
                  <label htmlFor="studio-volume-slider">Volume</label>
                  <span className="text-[#F4EEE7]">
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
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#B7838F]"
                />
              </div>

              <p className="text-[10px] leading-relaxed text-[#C9B9B0]">
                <Music className="mr-1 inline h-3 w-3 text-[#B7838F]" />
                Original ambient instrumental synth. Starts silent until you
                enable sound.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled && !mutedAll ? "Turn studio sound off" : "Turn studio sound on"}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] shadow-xl backdrop-blur-xl transition ${
              soundEnabled && !mutedAll
                ? "border-[#D6A6B0]/70 bg-[#461827]/95 text-[#F4EEE7]"
                : "border-white/15 bg-[#32131E]/95 text-[#C9B9B0] hover:border-[#B7838F] hover:text-[#F4EEE7]"
            }`}
          >
            {soundEnabled && !mutedAll ? (
              <Volume2 className="h-3.5 w-3.5 text-[#D6A6B0]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#B7838F]" />
            )}
            <span>
              {mutedAll
                ? "Muted"
                : soundEnabled
                  ? "Sound ON"
                  : "Sound OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-expanded={panelOpen}
            aria-label="Open audio mixer controls"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#32131E]/95 text-[#C9B9B0] shadow-xl backdrop-blur-xl transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </StudioAudioContext.Provider>
  );
}
