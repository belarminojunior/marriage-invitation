import { Invitation } from "@/components/invitation/Invitation";
import { loadGuestGifts } from "@/lib/guest-view";
import { getStore } from "@wedding/core/data/store";
import { isTemplateId } from "@wedding/core/templates";

export const dynamic = "force-dynamic";

/** Public, non-personal version of the invitation. RSVP and gift reservations need a personal link. */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ modelo?: string }> }) {
  const { modelo } = await searchParams;
  const saved = await getStore().getEvent();
  // "?modelo=<id>" previews another template (used by the admin app's template picker).
  const event = modelo && isTemplateId(modelo) ? { ...saved, template: modelo } : saved;
  const gifts = event.giftsEnabled ? await loadGuestGifts(null) : [];
  return <Invitation event={event} invite={null} gifts={gifts} />;
}
