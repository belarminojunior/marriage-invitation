"use client";

import { CalendarPlusIcon } from "@wedding/core/icons";
import styles from "./invitation.module.css";

interface AddToCalendarProps {
  title: string;
  /** ISO date-time of the ceremony start. */
  start: string;
  location: string;
  details: string;
  className?: string;
  style?: React.CSSProperties;
}

const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/**
 * Puts the wedding straight into the guest's calendar app instead of downloading a file:
 *  - iPhone / iPad: opens the event in the Calendar app ("Adicionar"), served inline as text/calendar.
 *  - Android and computers: opens Google Calendar's "new event" screen (the app, on Android) already filled in.
 */
export function AddToCalendar({ title, start, location, details, className, style }: AddToCalendarProps) {
  const onClick = () => {
    const begin = new Date(start);
    const end = new Date(begin.getTime() + 9 * 60 * 60 * 1000);
    const ua = navigator.userAgent;
    const isApple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

    if (isApple) {
      // A route handler (an .ics response), not a page: a full navigation is what opens Calendar.
      window.location.assign(new URL("/api/calendar", window.location.origin).href);
      return;
    }
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${utc(begin)}/${utc(end)}`,
      location,
      details,
    });
    const url = `https://calendar.google.com/calendar/render?${params}`;
    if (/Android/i.test(ua)) window.location.href = url;
    else window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <button type="button" className={className ?? styles.pillDark} style={style} onClick={onClick}>
      <CalendarPlusIcon size={15} />
      Adicionar ao calendário
    </button>
  );
}
