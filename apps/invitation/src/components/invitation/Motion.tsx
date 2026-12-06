"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from "motion/react";
import { startMusic } from "./MusicPlayer";
import type { RevealVariant } from "./layouts";
import m from "./motion.module.css";

/** Honour the visitor's "reduce motion" setting for every animation below. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const REVEALS = {
  rise: { initial: { opacity: 0, y: 48 }, animate: { opacity: 1, y: 0 } },
  wipe: { initial: { opacity: 0, clipPath: "inset(8% 0 0 0)" }, animate: { opacity: 1, clipPath: "inset(0% 0 0 0)" } },
  fade: { initial: { opacity: 0 }, animate: { opacity: 1 } },
  float: { initial: { opacity: 0, y: 36, rotate: -1.2 }, animate: { opacity: 1, y: 0, rotate: 0 } },
  slide: { initial: { opacity: 0, x: -60, skewX: -4 }, animate: { opacity: 1, x: 0, skewX: 0 } },
} as const;

/** Each section enters with the template's own movement as it scrolls into view. */
export function Reveal({ variant, children }: { variant: RevealVariant; children: ReactNode }) {
  const r = REVEALS[variant];
  return (
    <motion.div
      initial={r.initial}
      whileInView={r.animate}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: variant === "fade" ? 1.1 : 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A band of text that scrolls forever (Editorial ticker, Moderno bands). */
export function Marquee({ text, className, reverse }: { text: string; className?: string; reverse?: boolean }) {
  const items = Array.from({ length: 6 }, () => text);
  return (
    <div className={`${m.marquee} ${className ?? ""}`} aria-hidden="true">
      <div className={`${m.marqueeTrack} ${reverse ? m.marqueeReverse : ""}`}>
        {[...items, ...items].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}

/** Minimalista: the names type themselves in, letter by letter. */
export function LetterReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span aria-label={text} role="text">
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "pre" }}
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: delay + i * 0.07, duration: 0.6, ease: "easeOut" }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** A thin line that draws itself (Minimalista). */
export function DrawnRule({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.span
      className={className}
      aria-hidden="true"
      style={{ transformOrigin: "left center" }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/** Jardim: petals drifting down over the cover. Positions are fixed so the server and browser agree. */
const PETALS = [
  { left: 6, size: 14, delay: 0, duration: 11, drift: 40 },
  { left: 18, size: 10, delay: 3, duration: 13, drift: -30 },
  { left: 31, size: 16, delay: 6, duration: 12, drift: 50 },
  { left: 44, size: 11, delay: 1.5, duration: 14, drift: -45 },
  { left: 57, size: 13, delay: 8, duration: 11.5, drift: 35 },
  { left: 69, size: 9, delay: 4.5, duration: 13.5, drift: -25 },
  { left: 81, size: 15, delay: 2, duration: 12.5, drift: 30 },
  { left: 92, size: 10, delay: 7, duration: 14.5, drift: -40 },
];

export function Petals() {
  return (
    <div className={m.petals} aria-hidden="true">
      {PETALS.map((p, i) => (
        <motion.svg
          key={i}
          className={m.petal}
          width={p.size}
          height={p.size}
          viewBox="0 0 20 20"
          style={{ left: `${p.left}%` }}
          initial={{ y: "-10vh", x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: "110vh", x: [0, p.drift, 0, -p.drift / 2], rotate: [0, 180, 360], opacity: [0, 1, 1, 0] }}
          transition={{ delay: p.delay, duration: p.duration, repeat: Infinity, ease: "linear" }}
        >
          <path d="M10 1C14 5 16 10 10 19 4 10 6 5 10 1z" fill="currentColor" />
        </motion.svg>
      ))}
    </div>
  );
}

/** Moderno: the cover photo zooms slowly and drifts as the guest scrolls away from it. */
export function ParallaxPhoto({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.3]);
  return (
    <motion.div ref={ref} className={className} style={{ scale, transformOrigin: "50% 100%" }}>
      {children}
    </motion.div>
  );
}

const noopSubscribe = () => () => {};

/**
 * Clássico: the invitation arrives in a sealed envelope. Tapping the wax seal opens the flap,
 * slides the card out and starts the music. Shown once per visit.
 */
export function EnvelopeIntro({ monogram, names }: { monogram: string; names: string }) {
  // Already opened earlier in this visit? Only the browser knows; the server always renders the envelope.
  const seen = useSyncExternalStore(
    noopSubscribe,
    () => sessionStorage.getItem("envelope-opened") === "1",
    () => false,
  );
  const [closed, setClosed] = useState(false);
  const [opening, setOpening] = useState(false);
  const open = !seen && !closed;

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const onOpen = () => {
    if (opening) return;
    setOpening(true);
    startMusic();
    setTimeout(() => {
      setClosed(true);
      sessionStorage.setItem("envelope-opened", "1");
    }, 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className={m.envelopeScreen} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <div className={m.envelope}>
            <motion.div
              className={m.letter}
              initial={{ opacity: 0 }}
              animate={opening ? { y: "-58%", opacity: 1 } : { y: "0%", opacity: 0 }}
              transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>{names}</span>
            </motion.div>
            <div className={m.pocket} />
            <motion.div
              className={m.flap}
              style={{ transformOrigin: "top center" }}
              animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
              transition={{ duration: 0.55, ease: "easeInOut" }}
            />
            <motion.button
              type="button"
              className={m.seal}
              onClick={onOpen}
              aria-label="Abrir o convite"
              animate={opening ? { scale: 0, opacity: 0 } : { scale: [1, 1.06, 1] }}
              transition={opening ? { duration: 0.3 } : { duration: 2, repeat: Infinity }}
            >
              {monogram}
            </motion.button>
          </div>
          <p className={m.envelopeHint}>Toque no selo para abrir</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
