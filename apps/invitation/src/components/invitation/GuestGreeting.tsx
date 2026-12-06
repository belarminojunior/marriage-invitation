import type { GuestInvite } from "./types";
import styles from "./invitation.module.css";

/** True when the invite is for more than one person ("Reservem", "convosco"). */
export const isPlural = (invite: GuestInvite | null) => (invite?.people.length ?? 2) > 1;

/**
 * Names the guests on the "save the date" screen: the first page after the cover that speaks
 * to them directly. Nothing is shown on the public page (no personal link).
 */
export function GuestGreeting({ invite }: { invite: GuestInvite | null }) {
  if (!invite) return null;
  return (
    <div className={styles.guestGreeting}>
      <span className={styles.guestGreetingLabel}>Com carinho, para</span>
      <span className={styles.guestGreetingName}>{invite.label}</span>
    </div>
  );
}
