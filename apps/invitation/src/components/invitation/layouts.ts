import type { CSSProperties } from "react";
import { isTemplateId, type TemplateId } from "@wedding/core/templates";

/**
 * How each template arranges the invitation. Covers, programme and date have different layouts,
 * the photos and the motion change too, and the colours and fonts are swapped with CSS variables
 * that every section already uses.
 */
export type SectionKey = "date" | "invite" | "program" | "venue" | "rsvp" | "gallery" | "gifts";
export type CoverVariant = TemplateId;
export type ProgramVariant = "timeline" | "numbered" | "list" | "cards" | "bigtime";
export type DateVariant = "calendar" | "bigdate";
export type GalleryVariant = "mosaic" | "spread" | "stories" | "polaroids" | "filmstrip";
export type RevealVariant = "rise" | "wipe" | "fade" | "float" | "slide";

export interface Layout {
  cover: CoverVariant;
  program: ProgramVariant;
  date: DateVariant;
  gallery: GalleryVariant;
  reveal: RevealVariant;
  theme: CSSProperties;
}

const vars = (v: Record<string, string>) => v as CSSProperties;

export const LAYOUTS: Record<TemplateId, Layout> = {
  classico: {
    cover: "classico",
    program: "timeline",
    date: "calendar",
    gallery: "mosaic",
    reveal: "rise",
    theme: vars({}),
  },
  editorial: {
    cover: "editorial",
    program: "numbered",
    date: "bigdate",
    gallery: "spread",
    reveal: "wipe",
    theme: vars({
      "--paper": "#f6f1e9",
      "--paper-light": "#fbf8f3",
      "--paper-muted": "#e8dfd2",
      "--ink": "#1a1714",
      "--ink-deep": "#1a1714",
      "--gold": "#9c4a2f",
      "--gold-light": "#f0d9c8",
      "--gold-text": "#9c4a2f",
      "--bronze": "#7d3a24",
      "--cream": "#f6f1e9",
      "--cream-soft": "#e8dfd2",
      "--script": "var(--font-playfair), Georgia, serif",
      "--serif": "var(--font-playfair), Georgia, serif",
      "--title-style": "italic",
      "--title-scale": "0.82",
      "--glow-a": "rgba(156, 74, 47, 0.1)",
    }),
  },
  minimalista: {
    cover: "minimalista",
    program: "list",
    date: "bigdate",
    gallery: "stories",
    reveal: "fade",
    theme: vars({
      "--paper": "#ffffff",
      "--paper-light": "#ffffff",
      "--paper-muted": "#eeeeee",
      "--ink": "#111111",
      "--ink-deep": "#111111",
      "--gold": "#111111",
      "--gold-light": "#ffffff",
      "--gold-text": "#111111",
      "--bronze": "#555555",
      "--cream": "#ffffff",
      "--cream-soft": "#dddddd",
      "--script": "var(--font-jost), system-ui, sans-serif",
      "--serif": "var(--font-jost), system-ui, sans-serif",
      "--sans": "var(--font-jost), system-ui, sans-serif",
      "--verse-font": "var(--font-jost), system-ui, sans-serif",
      "--title-transform": "uppercase",
      "--title-tracking": "6px",
      "--title-weight": "300",
      "--title-scale": "0.5",
      "--glow-a": "transparent",
      "--glow-b": "transparent",
    }),
  },
  jardim: {
    cover: "jardim",
    program: "cards",
    date: "calendar",
    gallery: "polaroids",
    reveal: "float",
    theme: vars({
      "--paper": "#eef0e6",
      "--paper-light": "#f6f7f0",
      "--paper-muted": "#dfe5d3",
      "--ink": "#2c3a2c",
      "--ink-deep": "#223022",
      "--gold": "#9fb07a",
      "--gold-light": "#e4ecd0",
      "--gold-text": "#5f7240",
      "--bronze": "#55623a",
      "--cream": "#f6f7f0",
      "--cream-soft": "#dfe5d3",
      "--serif": "var(--font-verse), Georgia, serif",
      "--glow-a": "rgba(125, 143, 85, 0.22)",
      "--glow-b": "rgba(125, 143, 85, 0.14)",
    }),
  },
  moderno: {
    cover: "moderno",
    program: "bigtime",
    date: "bigdate",
    gallery: "filmstrip",
    reveal: "slide",
    theme: vars({
      "--paper": "#ebe8e1",
      "--paper-light": "#f4f2ed",
      "--paper-muted": "#d9d5cc",
      "--ink": "#0f0f0f",
      "--ink-deep": "#0f0f0f",
      "--gold": "#a3241a",
      "--gold-light": "#f3d9d4",
      "--gold-text": "#a3241a",
      "--bronze": "#a3241a",
      "--script": "var(--font-anton), Impact, sans-serif",
      "--serif": "var(--font-anton), Impact, sans-serif",
      "--title-transform": "uppercase",
      "--title-tracking": "1px",
      "--title-scale": "0.78",
      "--glow-a": "transparent",
      "--glow-b": "transparent",
    }),
  },
};

/**
 * One story for every template, so the invitation always reads in the same order:
 * the date to save, the formal invitation, the programme, the couple's photos, the RSVP,
 * the gift list, and the location last (with the countdown and directions).
 */
export const SECTION_ORDER: SectionKey[] = ["date", "invite", "program", "gallery", "rsvp", "gifts", "venue"];

export function layoutFor(template: string): Layout {
  return LAYOUTS[isTemplateId(template) ? template : "classico"];
}
