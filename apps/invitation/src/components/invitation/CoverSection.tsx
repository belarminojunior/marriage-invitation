"use client";

import type { MouseEvent } from "react";
import type { EventSettings } from "@wedding/core/event";
import { ChevronDown, ImageIcon } from "@wedding/core/icons";
import type { CoverVariant } from "./layouts";
import { DrawnRule, LetterReveal, Marquee, ParallaxPhoto, Petals } from "./Motion";
import { MusicPlayer, startMusic } from "./MusicPlayer";
import m from "./motion.module.css";
import styles from "./invitation.module.css";
import c from "./covers.module.css";

interface CoverSectionProps {
  event: EventSettings;
  variant: CoverVariant;
  /** Text of the button that opens the page ("Abrir convite" by default). */
  openLabel?: string;
}

/** Scrolls to the section right after the cover and starts the song. */
function openInvitation(e: MouseEvent<HTMLButtonElement>) {
  startMusic();
  e.currentTarget.closest("section")?.nextElementSibling?.scrollIntoView({ behavior: "smooth" });
}

function Photo({ event, className, fallback }: { event: EventSettings; className: string; fallback: string }) {
  if (event.coverPhotoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={event.coverPhotoUrl} alt={`${event.bride} e ${event.groom}`} />;
  }
  return (
    <div className={`${className} ${fallback}`} role="img" aria-label="Foto do casal (por carregar)">
      <ImageIcon size={32} strokeWidth={1.4} />
    </div>
  );
}

/**
 * 1 · Cover. Only the couple: no guest name, parents or date here (those come later in the invitation).
 * Each template has its own cover layout.
 */
export function CoverSection({ event, variant, openLabel }: CoverSectionProps) {
  const player = event.songUrl ? (
    <MusicPlayer src={event.songUrl} title={event.songTitle} artist={event.songArtist} variant={variant === "classico" ? "card" : "floating"} />
  ) : null;

  switch (variant) {
    case "editorial":
      return (
        <section className={c.editorial} aria-label="Capa do convite">
          <div className={c.editorialInner}>
            <p className={c.editorialMast}>
              <span>O casamento</span>
              <span>{event.monogram}</span>
            </p>
            <Marquee className={m.ticker} text={`Vamos casar-nos — ${event.bride} & ${event.groom} —`} />
            <h1 className={c.editorialNames}>
              <span>{event.bride}</span>
              <span className={c.editorialAmp}>&amp;</span>
              <span>{event.groom}</span>
            </h1>
            <figure className={c.editorialFigure}>
              <Photo event={event} className={c.editorialPhoto} fallback={c.photoFallbackLight} />
              <figcaption>Vamos casar-nos</figcaption>
            </figure>
            <button type="button" className={c.editorialOpen} onClick={openInvitation}>
              {openLabel ?? "Abrir convite"}
              <ChevronDown size={16} />
            </button>
          </div>
          {player}
        </section>
      );

    case "minimalista":
      return (
        <section className={c.minimal} aria-label="Capa do convite">
          <p className={c.minimalKicker}>Vamos casar-nos</p>
          <h1 className={c.minimalNames}>
            <LetterReveal text={event.bride} delay={0.2} />
            <DrawnRule className={c.minimalRule} delay={0.2 + event.bride.length * 0.07} />
            <span className="visually-hidden">e</span>
            <LetterReveal text={event.groom} delay={0.6 + event.bride.length * 0.07} />
          </h1>
          <button type="button" className={c.minimalOpen} onClick={openInvitation}>
            {openLabel ?? "Abrir"}
          </button>
          {player}
        </section>
      );

    case "jardim":
      return (
        <section className={c.garden} aria-label="Capa do convite">
          <Petals />
          <div className={c.gardenArchWrap}>
            <Leaves className={c.gardenLeavesLeft} />
            <Photo event={event} className={c.gardenArch} fallback={c.photoFallbackGarden} />
            <Leaves className={c.gardenLeavesRight} />
          </div>
          <p className={c.gardenKicker}>Vamos casar-nos</p>
          <h1 className={c.gardenNames}>
            {event.bride}
            <span className={c.gardenAmp}>&amp;</span>
            {event.groom}
          </h1>
          <button type="button" className={c.gardenOpen} onClick={openInvitation}>
            {openLabel ?? "Abrir convite"}
            <ChevronDown size={16} />
          </button>
          {player}
        </section>
      );

    case "moderno":
      return (
        <section className={c.modern} aria-label="Capa do convite">
          <ParallaxPhoto className={c.modernPhotoWrap}>
            <Photo event={event} className={c.modernPhoto} fallback={c.photoFallbackDark} />
          </ParallaxPhoto>
          <p className={c.modernSide} aria-hidden="true">
            Vamos casar-nos
          </p>
          <h1
            className={c.modernNames}
            // Shrink long names so the longest one still fits on a single line.
            style={{ fontSize: `min(112px, ${Math.floor(180 / Math.max(5, event.bride.length, event.groom.length))}vw)` }}
          >
            <span>{event.bride}</span>
            <span className={c.modernAmp}>&amp;</span>
            <span>{event.groom}</span>
          </h1>
          <button type="button" className={c.modernOpen} onClick={openInvitation}>
            {openLabel ?? "Abrir convite"}
            <ChevronDown size={16} />
          </button>
          {player}
        </section>
      );

    default:
      return (
        <section className={styles.cover} aria-label="Capa do convite">
          {event.coverPhotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.coverPhoto} src={event.coverPhotoUrl} alt={`${event.bride} e ${event.groom}`} />
          ) : (
            <div className={styles.coverPlaceholder}>
              <div className={styles.coverPlaceholderLabel}>
                <ImageIcon size={40} strokeWidth={1.4} />
                <span>Foto do casal · ecrã inteiro</span>
              </div>
            </div>
          )}
          <div className={styles.coverShade} />
          {player}
          <div className={styles.coverContent}>
            <p className={styles.coverKicker} style={{ marginTop: 0 }}>
              Vamos casar-nos
            </p>
            <h1 className={styles.coverNames}>
              {event.bride}
              <br />
              <span className={styles.coverAmp}>&amp;</span>
              <br />
              {event.groom}
            </h1>
            <button type="button" className={styles.openButton} onClick={openInvitation}>
              {openLabel ?? "Abrir convite"}
              <ChevronDown size={16} strokeWidth={1.6} />
            </button>
          </div>
        </section>
      );
  }
}

/** Simple line-drawn foliage for the "Jardim" cover. */
function Leaves({ className }: { className: string }) {
  return (
    <svg className={className} width="70" height="180" viewBox="0 0 70 180" fill="none" aria-hidden="true">
      <path d="M35 178C35 120 30 60 52 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {[24, 52, 80, 108, 136].map((y, i) => (
        <g key={y}>
          <path
            d={`M${36 + i * 1.5} ${y + 14}c-14-2-24-10-28-22 12 0 24 8 28 22z`}
            stroke="currentColor"
            strokeWidth="1.2"
            fill="currentColor"
            fillOpacity="0.12"
          />
          <path
            d={`M${38 + i} ${y + 4}c10-10 22-14 30-12-4 12-16 18-30 12z`}
            stroke="currentColor"
            strokeWidth="1.2"
            fill="currentColor"
            fillOpacity="0.12"
          />
        </g>
      ))}
    </svg>
  );
}
