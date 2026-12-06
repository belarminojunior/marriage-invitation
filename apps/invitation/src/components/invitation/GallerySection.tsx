"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, CloseIcon } from "@wedding/core/icons";
import type { GalleryVariant } from "./layouts";
import styles from "./invitation.module.css";
import g from "./gallery.module.css";

interface GalleryProps {
  photos: string[];
  quote: string;
  variant: GalleryVariant;
}

const alt = (i: number) => `Foto ${i + 1} da sessão pré-casamento`;

/** Pre-wedding photos. Each template shows them its own way, and every one of them moves on its own. */
export function GallerySection({ photos, quote, variant }: GalleryProps) {
  const [index, setIndex] = useState(-1);
  if (photos.length === 0) return null;

  const header = (
    <div className={styles.galleryHeader}>
      <p className={styles.eyebrow}>Sessão pré-casamento</p>
      <h2 className={styles.scriptTitle}>Os nossos momentos</h2>
    </div>
  );

  return (
    <section className={`${styles.section} ${g.section}`}>
      <div className={`${styles.column} ${styles.gallery}`}>
        {header}
        {variant === "mosaic" && <Mosaic photos={photos} open={setIndex} />}
        {variant === "spread" && <Spread photos={photos} open={setIndex} />}
        {variant === "stories" && <Stories photos={photos} />}
        {variant === "polaroids" && <Polaroids photos={photos} open={setIndex} />}
        {variant === "filmstrip" && <Filmstrip photos={photos} open={setIndex} />}
        {quote && <p className={styles.galleryQuote}>{quote}</p>}
      </div>
      {index >= 0 && <Lightbox photos={photos} index={index} setIndex={setIndex} />}
    </section>
  );
}

type OpenFn = (i: number) => void;

/** Advances an index on its own every `ms`, unless paused or the visitor prefers reduced motion. */
function useAutoplay(count: number, ms: number, paused = false) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const running = count > 1 && !paused && !reduce;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setI((n) => (n + 1) % count), ms);
    return () => clearTimeout(timer);
  }, [i, running, count, ms]);
  return [i, setI, running] as const;
}

/** Clássico: a five-tile mosaic whose tiles cross-fade to the next photos, one tile at a time. */
function Mosaic({ photos, open }: { photos: string[]; open: OpenFn }) {
  const tiles = Math.min(5, photos.length);
  const [step] = useAutoplay(photos.length > 1 ? Number.MAX_SAFE_INTEGER : 1, 2600);
  // With more photos than tiles, each step swaps one tile (in turn) for the next unseen photo;
  // with five or fewer, all tiles move along by one.
  const shown = Array.from({ length: tiles }, (_, t) => {
    if (photos.length <= tiles) return (t + step) % photos.length;
    const changes = Math.floor((step - t - 1 + tiles) / tiles);
    return (t + changes * tiles) % photos.length;
  });

  return (
    <div className={styles.galleryGrid}>
      {shown.map((photo, t) => (
        <button
          key={t}
          type="button"
          className={`${styles.tile} ${t === 0 ? styles.tileTall : ""} ${g.tileFade}`}
          onClick={() => open(photo)}
          aria-label={`Abrir foto ${photo + 1}`}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={photos[photo]}
              src={photos[photo]}
              alt={alt(photo)}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </AnimatePresence>
        </button>
      ))}
    </div>
  );
}

/** Editorial: a magazine feature — the hero photo turns like a page, with a numbered contact sheet below. */
function Spread({ photos, open }: { photos: string[]; open: OpenFn }) {
  const [i, setI] = useAutoplay(photos.length, 4000);
  return (
    <div className={g.feature}>
      <button type="button" className={g.featureHero} onClick={() => open(i)} aria-label={`Abrir foto ${i + 1}`}>
        <AnimatePresence initial={false}>
          <motion.img
            key={photos[i]}
            src={photos[i]}
            alt={alt(i)}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            exit={{ opacity: 0.999 }}
            transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
          />
        </AnimatePresence>
        <span className={g.featureCaption}>
          Fig. {String(i + 1).padStart(2, "0")} <span>/ {String(photos.length).padStart(2, "0")}</span>
        </span>
      </button>
      <div className={g.contactSheet}>
        {photos.map((src, n) => (
          <button
            key={src}
            type="button"
            className={g.contact}
            aria-current={n === i}
            onClick={() => setI(n)}
            aria-label={`Mostrar foto ${n + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Minimalista: one photo at a time, like stories, with thin progress bars. */
function Stories({ photos }: { photos: string[] }) {
  const [paused, setPaused] = useState(false);
  const [i, setI, running] = useAutoplay(photos.length, 4500, paused);

  return (
    <div className={g.stories} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className={g.storyBars} aria-hidden="true">
        {photos.map((_, n) => (
          <span key={n} className={g.storyBar}>
            <span
              key={n === i ? `on-${i}` : n}
              className={`${g.storyFill} ${n === i && running ? g.storyFillActive : ""}`}
              style={{ width: n < i || (n === i && !running) ? "100%" : undefined }}
            />
          </span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.img
          key={photos[i]}
          src={photos[i]}
          alt={alt(i)}
          className={g.storyPhoto}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        />
      </AnimatePresence>
      <button type="button" className={g.storyPrev} onClick={() => setI((n) => (n - 1 + photos.length) % photos.length)} aria-label="Foto anterior" />
      <button type="button" className={g.storyNext} onClick={() => setI((n) => (n + 1) % photos.length)} aria-label="Foto seguinte" />
      <p className={g.storyCount}>
        {i + 1} / {photos.length}
      </p>
    </div>
  );
}

/** Jardim: a pile of polaroids. Every few seconds the top one is tossed aside and slides to the back. */
const TILTS = [-6, 4, -2, 7, -8, 3, -4, 6, -1];

function Polaroids({ photos, open }: { photos: string[]; open: OpenFn }) {
  const [top] = useAutoplay(photos.length, 3200);
  const visible = Math.min(4, photos.length);
  const pile = Array.from({ length: visible }, (_, d) => (top + d) % photos.length);

  return (
    <div className={g.pile}>
      <AnimatePresence initial={false}>
        {pile
          .map((photo, depth) => (
            <motion.button
              key={`${photo}`}
              type="button"
              className={g.polaroid}
              style={{ zIndex: visible - depth }}
              initial={{ opacity: 0, scale: 0.9, rotate: TILTS[photo % TILTS.length] }}
              animate={{
                opacity: 1,
                scale: 1 - depth * 0.04,
                y: depth * 10,
                x: depth % 2 ? 8 : -8,
                rotate: TILTS[photo % TILTS.length],
              }}
              exit={{ x: "120%", y: -30, rotate: 25, opacity: 0, transition: { duration: 0.7, ease: "easeIn" } }}
              transition={{ type: "spring", stiffness: 140, damping: 18 }}
              onClick={() => open(photo)}
              aria-label={`Abrir foto ${photo + 1}`}
              tabIndex={depth === 0 ? 0 : -1}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photos[photo]} alt={alt(photo)} draggable={false} />
            </motion.button>
          ))
          .reverse()}
      </AnimatePresence>
    </div>
  );
}

/** Moderno: a film strip that rolls by on its own; frames turn to colour when touched. */
function Filmstrip({ photos, open }: { photos: string[]; open: OpenFn }) {
  const loop = [...photos, ...photos];
  return (
    <div className={g.filmstrip}>
      <div className={g.filmTrack} style={{ animationDuration: `${Math.max(16, photos.length * 5)}s` }}>
        {loop.map((src, n) => {
          const i = n % photos.length;
          return (
            <button
              key={n}
              type="button"
              className={g.frame}
              onClick={() => open(i)}
              aria-label={`Abrir foto ${i + 1}`}
              tabIndex={n < photos.length ? 0 : -1}
              aria-hidden={n >= photos.length}
            >
              <span className={g.frameNumber}>{String(i + 1).padStart(2, "0")}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt(i)} loading="lazy" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Lightbox({ photos, index, setIndex }: { photos: string[]; index: number; setIndex: (fn: number | ((i: number) => number)) => void }) {
  const total = photos.length;
  const touchStart = useRef<number | null>(null);
  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(-1);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % total);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [setIndex, total]);

  return (
    <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label="Galeria de fotos">
      <div className={styles.lightboxBar}>
        <span>
          {index + 1} / {total}
        </span>
        <button type="button" className={`${styles.roundButton} ${styles.closeButton}`} onClick={() => setIndex(-1)} aria-label="Fechar galeria" autoFocus>
          <CloseIcon size={18} />
        </button>
      </div>
      <div
        className={styles.lightboxStage}
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStart.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (dx > 50) prev();
          if (dx < -50) next();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photos[index]} alt={alt(index)} />
      </div>
      <div className={styles.lightboxNav}>
        <button type="button" className={styles.roundButton} onClick={prev} aria-label="Foto anterior">
          <ChevronLeft size={18} />
        </button>
        <button type="button" className={styles.roundButton} onClick={next} aria-label="Foto seguinte">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
