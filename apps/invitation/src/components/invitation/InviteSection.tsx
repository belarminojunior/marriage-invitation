import { splitLines, type EventSettings } from "@wedding/core/event";
import type { GuestInvite } from "./types";
import styles from "./invitation.module.css";
import v from "./variants.module.css";

/** The blessing, with both sets of parents side by side. */
function Parents({ event }: { event: EventSettings }) {
  const groups = [splitLines(event.brideParents), splitLines(event.groomParents)].filter((g) => g.length > 0);
  if (groups.length === 0) return null;
  return (
    <div className={v.parents}>
      <span className={v.parentsLabel}>Com o amor de Deus e a bênção de seus pais</span>
      <div className={v.parentsGrid}>
        {groups.map((names, i) => (
          <p key={i}>
            {names.map((name, j) => (
              <span key={j}>
                {j > 0 && (
                  <>
                    <br />&amp;{" "}
                  </>
                )}
                {name}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

/**
 * The formal invitation, worded like a printed one: Bible verse, the parents' blessing,
 * the couple, the invitation text and, on a personal link, who is being invited.
 */
export function InviteSection({ event, invite }: { event: EventSettings; invite: GuestInvite | null }) {
  // The text usually ends in ":" to introduce the guest; without a guest that colon would dangle.
  const text = invite ? event.invitationText : event.invitationText.replace(/\s*:\s*$/, ".");

  return (
    <section className={`${styles.section} ${styles.glowTopLeft}`}>
      <div className={`${styles.column} ${v.invite}`}>
        {event.verseText && (
          <div className={v.inviteVerse}>
            <p className={styles.verseText}>{event.verseText}</p>
            <p className={styles.verseRef}>{event.verseReference}</p>
          </div>
        )}
        <Parents event={event} />
        <h2 className={v.inviteCouple}>
          {event.bride} <span>&amp;</span> {event.groom}
        </h2>
        <p className={v.inviteText}>{text}</p>
        {invite && <p className={v.inviteGuest}>{invite.label}</p>}
      </div>
    </section>
  );
}
