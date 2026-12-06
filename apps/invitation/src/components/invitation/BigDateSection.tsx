import { ceremonyStart, type EventSettings } from "@wedding/core/event";
import { PinIcon } from "@wedding/core/icons";
import { weddingDateParts, weddingWeekday } from "@wedding/core/wedding-date";
import { AddToCalendar } from "./AddToCalendar";
import { GuestGreeting, isPlural } from "./GuestGreeting";
import type { GuestInvite } from "./types";
import styles from "./invitation.module.css";
import v from "./variants.module.css";

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "Save the date" as big numbers (Editorial, Minimalista, Moderno) instead of a month calendar. */
export function BigDateSection({ event, invite }: { event: EventSettings; invite: GuestInvite | null }) {
  const { year, month, day } = weddingDateParts(event.date);
  return (
    <section id="save-the-date" className={`${styles.section} ${v.bigDateSection}`}>
      <div className={`${styles.column} ${v.bigDate}`}>
        <GuestGreeting invite={invite} />
        <p className={v.bigDateKicker}>{isPlural(invite) ? "Reservem" : "Reserve"} a data</p>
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
          <AddToCalendar
            title={`Casamento de ${event.bride} & ${event.groom}`}
            start={ceremonyStart(event)}
            location={event.mapQuery || event.venueAddress || event.venueName}
            details={event.schedule.map((s) => `${s.time} ${s.label}`).join("\n")}
            style={{ marginTop: 6, minHeight: 44, fontSize: 11, letterSpacing: 2 }}
          />
      </div>
    </section>
  );
}
