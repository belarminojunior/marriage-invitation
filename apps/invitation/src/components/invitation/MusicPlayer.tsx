"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MusicIcon, PauseIcon, PlayIcon } from "@wedding/core/icons";
import styles from "./invitation.module.css";
import covers from "./covers.module.css";

/** Covers fire this when the guest taps "Abrir convite", so the song starts with the invitation. */
export const PLAY_EVENT = "invitation:play";

export function startMusic() {
  document.dispatchEvent(new Event(PLAY_EVENT));
}

interface MusicPlayerProps {
  src: string;
  title: string;
  artist: string;
  /** "card": the player card on the classic cover. "floating": a round button fixed to the corner. */
  variant: "card" | "floating";
}

export function MusicPlayer({ src, title, artist, variant }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const play = useCallback(async () => {
    try {
      await audioRef.current?.play();
    } catch {
      // Autoplay blocked or file missing: stay paused.
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    const onStart = () => void play();
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTime);
    document.addEventListener(PLAY_EVENT, onStart);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTime);
      document.removeEventListener(PLAY_EVENT, onStart);
    };
  }, [play]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void play();
    else audio.pause();
  };

  const label = playing ? "Pausar música" : "Tocar música";

  return (
    <>
      <audio ref={audioRef} src={src} loop preload="none" />
      {variant === "card" ? (
        <div className={styles.player}>
          <div className={styles.playerDisc}>
            <MusicIcon size={18} />
          </div>
          <div className={styles.playerInfo}>
            <div className={styles.playerRow}>
              <div className={styles.playerText}>
                <span className={styles.playerTitle}>{title}</span>
                <span className={styles.playerArtist}>{artist}</span>
              </div>
              <div className={`${styles.eq} ${playing ? styles.eqOn : ""}`} aria-hidden="true">
                <span /><span /><span /><span />
              </div>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button type="button" className={styles.playButton} onClick={toggle} aria-label={label}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={`${covers.floatingPlayer} ${playing ? covers.floatingPlaying : ""}`}
          onClick={toggle}
          aria-label={`${label}: ${title}`}
          title={[title, artist].filter(Boolean).join(" · ")}
        >
          {playing ? <PauseIcon size={18} /> : <MusicIcon size={18} />}
        </button>
      )}
    </>
  );
}
