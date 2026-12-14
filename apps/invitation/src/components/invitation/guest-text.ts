import type { GuestInvite } from "./types";

/** True when the invite is for more than one person ("Reservem"). The public page speaks to everyone. */
export const isPlural = (invite: GuestInvite | null) => (invite?.people.length ?? 2) > 1;
