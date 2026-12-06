import type { EventSettings } from "@wedding/core/event";
import { CalendarPlusIcon, PinIcon } from "@wedding/core/icons";
import { weddingDateParts, weddingWeekday } from "@wedding/core/wedding-date";
import styles from "./invitation.module.css";
import v from "./variants.module.css";

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "Save the date" as big numbers (Editorial, Minimalista, Moderno) instead of a month calendar. */
export function BigDateSection({ event }: { event: EventSettings }) {
  const { year, month, day } = weddingDateParts(event.date);
  return (
    <section id="save-the-date" className={`${styles.section} ${v.bigDateSection}`}>
      <div className={`${styles.column} ${v.bigDate}`}>
        <p className={v.bigDateKicker}>Reserve a data</p>
        <p className={v.bigDateDay}>{String(day).padStart(2, "0")}</p>
        <p className={v.bigDateMonth}>
          {MONTHS[month - 1]} <span>{year}</span>
        </p>
        <p className={v.bigDateMeta}>
          {weddingWeekday(event.date)} · {event.time}
          {event.city ? ` · ${event.city}` : ""}
        </p>
        <p className={styles.place}>
          <PinIcon size={14} />
          {event.venueShortAddress}
        </p>
        <a href="/api/calendar" className={styles.pillDark} style={{ minHeight: 44, fontSize: 11, letterSpacing: 2 }}>
          <CalendarPlusIcon size={15} />
          Adicionar ao calendário
        </a>
      </div>
    </section>
  );
}
