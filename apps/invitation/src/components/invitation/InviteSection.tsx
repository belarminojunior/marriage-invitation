import { parseParents, type EventSettings } from "@wedding/core/event";
import type { GuestInvite } from "./types";
import styles from "./invitation.module.css";
import v from "./variants.module.css";

/** One of the couple, with "Filha de" / "Filho de" and their parents' full names below. */
function Family({ name, role, parentsText }: { name: string; role: string; parentsText: string }) {
  const parents = parseParents(parentsText);
  return (
    <div className={v.family}>
      <p className={v.familyName}>{name}</p>
      {parents.length > 0 && (
        <>
          <span className={v.familyRole}>{role}</span>
          <p className={v.familyParents}>
            {parents.map((parent, i) => (
              <span key={i} className={v.familyParent}>
                {i > 0 && <span className={v.familyAmp}>&amp;</span>}
                {parent.name}
                {parent.inMemory && <span className={v.inMemory}> (em memória)</span>}
              </span>
            ))}
          </p>
        </>
      )}
    </div>
  );
}

/**
 * The formal invitation, worded like a printed one: Bible verse, the parents' blessing,
 * each of the couple above their parents' names, the invitation text and, on a personal link,
 * who is being invited.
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
        <div className={v.families}>
          <span className={v.parentsLabel}>Com o amor de Deus e a bênção de seus pais</span>
          <div className={v.familiesGrid}>
            <Family name={event.bride} role="Filha de" parentsText={event.brideParents} />
            <span className={v.familiesAmp} aria-hidden="true">
              &amp;
            </span>
            <Family name={event.groom} role="Filho de" parentsText={event.groomParents} />
          </div>
        </div>
        <p className={v.inviteText}>{text}</p>
        {invite && <p className={v.inviteGuest}>{invite.label}</p>}
      </div>
    </section>
  );
}
