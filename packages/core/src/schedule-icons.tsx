import type { SVGProps } from "react";

/**
 * Line illustrations for the moments of the day. The couple picks one per moment on the admin app;
 * the invitation draws it in the programme. Ids are stored in the sheet, so never rename one.
 */
export const SCHEDULE_ICONS = [
  "welcome",
  "ceremony",
  "church",
  "toast",
  "photos",
  "dinner",
  "cake",
  "dance",
  "party",
  "speech",
  "bouquet",
  "gift",
  "car",
  "sunset",
  "night",
  "heart",
] as const;
export type ScheduleIcon = (typeof SCHEDULE_ICONS)[number];

export const SCHEDULE_ICON_LABELS: Record<ScheduleIcon, string> = {
  welcome: "Boas-vindas",
  ceremony: "Alianças",
  church: "Igreja",
  toast: "Brinde",
  photos: "Fotografias",
  dinner: "Jantar",
  cake: "Bolo",
  dance: "Primeira dança",
  party: "Festa",
  speech: "Discursos",
  bouquet: "Bouquet",
  gift: "Presentes",
  car: "Transporte",
  sunset: "Pôr do sol",
  night: "Fim da noite",
  heart: "Momento especial",
};

export function isScheduleIcon(value: unknown): value is ScheduleIcon {
  return typeof value === "string" && (SCHEDULE_ICONS as readonly string[]).includes(value);
}

type Props = SVGProps<SVGSVGElement> & { icon: ScheduleIcon; size?: number; accent?: string };

/** All icons share a 48×48 grid and use currentColor, plus an accent for one small detail. */
export function ScheduleIconSvg({ icon, size = 44, accent = "currentColor", ...rest }: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...rest,
  };
  switch (icon) {
    case "welcome":
      return (
        <svg {...common}>
          <path d="M15 6h18l-1 12a8 8 0 0 1-16 0L15 6z" /><path d="M16 15h16" /><path d="M24 26v14M17 42h14" />
        </svg>
      );
    case "ceremony":
      return (
        <svg {...common}>
          <circle cx="18" cy="29" r="11" /><circle cx="30" cy="29" r="11" /><path d="M27 12l3-5 3 5-3 3z" stroke={accent} />
        </svg>
      );
    case "church":
      return (
        <svg {...common}>
          <path d="M24 4v8M20 8h8" stroke={accent} /><path d="M14 22l10-10 10 10" /><path d="M16 20v22h16V20" />
          <path d="M21 42v-8a3 3 0 0 1 6 0v8" /><path d="M8 42h32M10 30l6-4M38 30l-6-4M10 30v12M38 30v12" />
        </svg>
      );
    case "toast":
      return (
        <svg {...common}>
          <path d="M10 8l10 3-2 10a5 5 0 0 1-9.6-2.6L10 8z" /><path d="M13 23l-3 12M6 35h8" />
          <path d="M38 8l-10 3 2 10a5 5 0 0 0 9.6-2.6L38 8z" /><path d="M35 23l3 12M34 35h8" />
          <path d="M22 4l2-3M26 4l3-2M24 7h4" stroke={accent} />
        </svg>
      );
    case "photos":
      return (
        <svg {...common}>
          <path d="M6 16h8l3-5h14l3 5h8v22H6z" /><circle cx="24" cy="26" r="7" /><circle cx="37" cy="21" r="1.2" stroke={accent} />
        </svg>
      );
    case "dinner":
      return (
        <svg {...common}>
          <circle cx="25" cy="24" r="12" /><circle cx="25" cy="24" r="7" />
          <path d="M7 8v9a3 3 0 0 0 3 3v20M4 8v7M10 8v7" /><path d="M44 40V8c-4 3-5 9-5 15h5" />
        </svg>
      );
    case "cake":
      return (
        <svg {...common}>
          <path d="M10 30h28v12H10zM14 20h20v10H14z" />
          <path d="M10 35c3 2 5 2 7 0s4-2 7 0 4 2 7 0 4-2 7 0M14 24c2.5 1.6 4 1.6 6.6 0s4-1.6 6.6 0 4 1.6 6.8 0" />
          <path d="M6 42h36M24 20v-5" /><path d="M24 15c-2-2-2-5 0-7 2 2 2 5 0 7z" stroke={accent} />
        </svg>
      );
    case "dance":
      return (
        <svg {...common}>
          <circle cx="17" cy="8" r="3" /><circle cx="31" cy="8" r="3" />
          <path d="M17 12v12l-5 16M17 24l4 16M17 16l7 4 7-4M31 12v10l7 18H24l7-18" />
          <path d="M40 10l2-2M42 16h3M6 16H3" stroke={accent} />
        </svg>
      );
    case "party":
      return (
        <svg {...common}>
          <path d="M18 34V12l20-5v22" /><path d="M18 18l20-5" /><circle cx="13" cy="34" r="5" /><circle cx="33" cy="29" r="5" />
          <path d="M6 8l2 2M10 4v3" stroke={accent} />
        </svg>
      );
    case "speech":
      return (
        <svg {...common}>
          <rect x="18" y="4" width="12" height="22" rx="6" /><path d="M12 20a12 12 0 0 0 24 0M24 32v8M17 42h14" />
          <path d="M40 10c2 2 2 6 0 8M8 10c-2 2-2 6 0 8" stroke={accent} />
        </svg>
      );
    case "bouquet":
      return (
        <svg {...common}>
          <circle cx="16" cy="12" r="5" /><circle cx="32" cy="12" r="5" /><circle cx="24" cy="8" r="5" stroke={accent} />
          <path d="M16 17l8 13M32 17l-8 13M24 13v17" /><path d="M18 30h12l-3 14h-6z" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="8" y="18" width="32" height="24" rx="2" /><path d="M6 12h36v6H6zM24 12v30" />
          <path d="M24 12c-4-8-12-6-10-1 1 2 6 2 10 1zM24 12c4-8 12-6 10-1-1 2-6 2-10 1z" stroke={accent} />
        </svg>
      );
    case "car":
      return (
        <svg {...common}>
          <path d="M6 30v-6l5-10h26l5 10v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" /><path d="M8 24h32" />
          <circle cx="14" cy="33" r="4" /><circle cx="34" cy="33" r="4" /><path d="M20 8h8" stroke={accent} />
        </svg>
      );
    case "sunset":
      return (
        <svg {...common}>
          <path d="M12 32a12 12 0 0 1 24 0" stroke={accent} /><path d="M4 32h40M10 38h28M16 44h16" />
          <path d="M24 8v6M10 16l4 4M38 16l-4 4M4 26h4M40 26h4" />
        </svg>
      );
    case "night":
      return (
        <svg {...common}>
          <path d="M30 6a16 16 0 1 0 12 26A14 14 0 0 1 30 6z" /><path d="M14 10l1.5 3 3 1.5-3 1.5L14 19l-1.5-3-3-1.5 3-1.5z" stroke={accent} />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M24 40C14 33 6 26 6 17a8 8 0 0 1 18-4 8 8 0 0 1 18 4c0 9-8 16-18 23z" />
          <path d="M34 6l2-3M39 9l3-1" stroke={accent} />
        </svg>
      );
  }
}
