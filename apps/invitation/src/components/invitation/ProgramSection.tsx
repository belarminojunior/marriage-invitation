import type { EventSettings, ScheduleIcon, ScheduleItem } from "@wedding/core/event";
import { HeartSolid } from "@wedding/core/icons";
import { ScheduleIconSvg } from "@wedding/core/schedule-icons";
import type { ProgramVariant } from "./layouts";
import styles from "./invitation.module.css";
import v from "./variants.module.css";

/** The drawing the couple picked for each moment (see @wedding/core/schedule-icons). */
function MomentIcon({ icon }: { icon: ScheduleIcon }) {
  return <ScheduleIconSvg icon={icon} size={44} accent="var(--gold-text)" className={styles.timelineIcon} />;
}

function Schedule({ items, variant }: { items: ScheduleItem[]; variant: ProgramVariant }) {
  switch (variant) {
    case "numbered":
      return (
        <ol className={v.numbered}>
          {items.map((item, i) => (
            <li key={i}>
              <span className={v.numberedIndex}>{String(i + 1).padStart(2, "0")}</span>
              <span className={v.numberedLabel}>{item.label}</span>
              <time className={v.numberedTime}>{item.time}</time>
            </li>
          ))}
        </ol>
      );
    case "list":
      return (
        <ol className={v.plainList}>
          {items.map((item, i) => (
            <li key={i}>
              <time>{item.time}</time>
              <span>{item.label}</span>
            </li>
          ))}
        </ol>
      );
    case "cards":
      return (
        <ol className={v.cards}>
          {items.map((item, i) => (
            <li key={i} className={v.card}>
              <MomentIcon icon={item.icon} />
              <span className={v.cardLabel}>{item.label}</span>
              <time className={v.cardTime}>{item.time}</time>
            </li>
          ))}
        </ol>
      );
    case "bigtime":
      return (
        <ol className={v.bigtime}>
          {items.map((item, i) => (
            <li key={i}>
              <time className={v.bigtimeTime}>{item.time}</time>
              <span className={v.bigtimeLabel}>{item.label}</span>
            </li>
          ))}
        </ol>
      );
    default:
      return (
        <ol className={styles.timeline}>
          {items.map((item, i) => (
            <li key={i} className={styles.timelineItem}>
              <MomentIcon icon={item.icon} />
              <span className={styles.timelineHeart}>
                <HeartSolid size={20} color="var(--ink)" />
              </span>
              <span className={styles.timelineLabel}>{item.label}</span>
              <time className={styles.timeChip}>{item.time}</time>
            </li>
          ))}
        </ol>
      );
  }
}

/** The programme of the day, laid out per template. */
export function ProgramSection({ event, variant }: { event: EventSettings; variant: ProgramVariant }) {
  if (event.schedule.length === 0) return null;
  return (
    <section className={`${styles.section} ${styles.glowTopLeft}`}>
      <div className={`${styles.column} ${styles.program}`}>
        <h2 className={variant === "timeline" ? styles.programBadge : styles.programTitle}>Programa</h2>
        <Schedule items={event.schedule} variant={variant} />
      </div>
    </section>
  );
}
