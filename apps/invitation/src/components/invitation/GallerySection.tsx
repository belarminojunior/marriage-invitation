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

/** 6 · Pre-wedding photos. Each template shows them its own way; all but "stories" open a lightbox. */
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

/** Clássico: a five-tile mosaic with "+N" on the last tile. */
function Mosaic({ photos, open }: { photos: string[]; open: OpenFn }) {
  const extra = photos.length - 4;
  return (
    <div className={styles.galleryGrid}>
      {photos.slice(0, 5).map((src, i) => {
        const isMore = i === 4 && extra > 1;
        return (
          <button
            key={src}
            type="button"
            className={`${styles.tile} ${i === 0 ? styles.tileTall : ""}`}
            onClick={() => open(i)}
            aria-label={isMore ? `Abrir foto ${i + 1} e ver todas` : `Abrir foto ${i + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt(i)} loading="lazy" />
            {isMore && (
              <span className={styles.tileMoreOverlay}>
                <span className={styles.tileMoreCount}>+{extra}</span>
                <span className={styles.tileMoreLabel}>Ver todas</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Editorial: a magazine spread — one hero photo, then a staggered two-column layout with "Fig." captions. */
const wipe = {
  hidden: { clipPath: "inset(0 0 100% 0)" },
  shown: { clipPath: "inset(0 0 0% 0)", transition: { duration: 0.9, ease: [0.65, 0, 0.35, 1] as const } },
};

function Spread({ photos, open }: { photos: string[]; open: OpenFn }) {
  // The trigger sits on the container: a fully clipped photo never counts as "in view" by itself.
  return (
    <div className={g.spread}>
      {photos.map((src, i) => (
        <motion.figure
          key={src}
          className={`${g.spreadItem} ${i === 0 ? g.spreadHero : i % 2 ? g.spreadLeft : g.spreadRight}`}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0 }}
        >
          <motion.div variants={wipe}>
            <button type="button" onClick={() => open(i)} aria-label={`Abrir foto ${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt(i)} loading="lazy" />
            </button>
          </motion.div>
          <figcaption>Fig. {String(i + 1).padStart(2, "0")}</figcaption>
        </motion.figure>
      ))}
    </div>
  );
}

/** Minimalista: one photo at a time, like stories, with thin progress bars. Tap the sides to move. */
function Stories({ photos }: { photos: string[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce) return;
    const timer = setTimeout(() => setI((n) => (n + 1) % photos.length), 4500);
    return () => clearTimeout(timer);
  }, [i, paused, reduce, photos.length]);

  return (
    <div className={g.stories} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className={g.storyBars} aria-hidden="true">
        {photos.map((_, n) => (
          <span key={n} className={g.storyBar}>
            <span
              key={n === i ? `on-${i}` : n}
              className={`${g.storyFill} ${n === i && !paused && !reduce ? g.storyFillActive : ""}`}
              style={{ width: n < i || (n === i && (paused || reduce)) ? "100%" : undefined }}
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

/** Jardim: polaroids scattered on the table. Guests can drag them around; a tap opens the photo. */
function Polaroids({ photos, open }: { photos: string[]; open: OpenFn }) {
  const area = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const shown = photos.slice(0, 9);
  return (
    <>
      <div className={g.polaroids} ref={area}>
        {shown.map((src, i) => {
          const rotate = [-7, 5, -3, 8, -6, 3, -9, 6, -2][i % 9];
          return (
            <motion.button
              key={src}
              type="button"
              className={g.polaroid}
              style={{ rotate, zIndex: i }}
              drag
              dragConstraints={area}
              dragElastic={0.2}
              whileDrag={{ scale: 1.06, rotate: 0, zIndex: 50 }}
              initial={{ opacity: 0, y: 40, rotate: rotate * 2 }}
              whileInView={{ opacity: 1, y: 0, rotate }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 120, damping: 14 }}
              onDragStart={() => (dragging.current = true)}
              onDragEnd={() => setTimeout(() => (dragging.current = false), 50)}
              onClick={() => !dragging.current && open(i)}
              aria-label={`Abrir foto ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={alt(i)} loading="lazy" draggable={false} />
            </motion.button>
          );
        })}
      </div>
      <p className={g.hint}>Arraste as fotos · toque para ver</p>
    </>
  );
}

/** Moderno: a horizontal film strip that snaps photo by photo; black and white until it is in focus. */
function Filmstrip({ photos, open }: { photos: string[]; open: OpenFn }) {
  return (
    <div className={g.filmstrip} tabIndex={0} aria-label="Fotos (deslize para o lado)">
      {photos.map((src, i) => (
        <button key={src} type="button" className={g.frame} onClick={() => open(i)} aria-label={`Abrir foto ${i + 1}`}>
          <span className={g.frameNumber}>{String(i + 1).padStart(2, "0")}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt(i)} loading="lazy" />
        </button>
      ))}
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
