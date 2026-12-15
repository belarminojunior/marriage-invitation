import type { Metadata } from "next";
import { getStore } from "@wedding/core/data/store";
import { ceremonyStart, coupleNamesOf } from "@wedding/core/event";
import { isTemplateId } from "@wedding/core/templates";
import { weddingDateDots, weddingDateLong } from "@wedding/core/wedding-date";
import { layoutFor } from "@/components/invitation/layouts";
import { SaveTheDateScreen } from "@/components/invitation/SaveTheDateScreen";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const event = await getStore().getEvent();
  const couple = coupleNamesOf(event);
  return {
    title: `Save the date · ${couple}`,
    description: `${couple} vão casar-se a ${weddingDateLong(event.date)}. Reserve a data.`,
  };
}

/**
 * Save the date, sent before the invitations: one screen with the couple's photo, names, date and city,
 * and a button where guests leave their name and WhatsApp number (they appear on the admin app).
 */
export default async function SaveTheDatePage({ searchParams }: { searchParams: Promise<{ modelo?: string }> }) {
  const { modelo } = await searchParams;
  const saved = await getStore().getEvent();
  // "?modelo=<id>" previews another template, as on the invitation.
  const event = modelo && isTemplateId(modelo) ? { ...saved, template: modelo } : saved;

  return (
    <main data-save-the-date={event.template} style={layoutFor(event.template).theme}>
      <SaveTheDateScreen
        bride={event.bride}
        groom={event.groom}
        photoUrl={event.coverPhotoUrl}
        dateDots={weddingDateDots(event.date)}
        city={event.city}
        calendar={{
          title: `Casamento de ${event.bride} & ${event.groom}`,
          start: ceremonyStart(event),
          location: event.mapQuery || event.venueAddress || event.venueName,
          details: event.schedule.map((s) => `${s.time} ${s.label}`).join("\n"),
        }}
      />
    </main>
  );
}
