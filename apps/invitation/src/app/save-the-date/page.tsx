import type { Metadata } from "next";
import { getStore } from "@wedding/core/data/store";
import { coupleNamesOf } from "@wedding/core/event";
import { isTemplateId } from "@wedding/core/templates";
import { weddingDateLong } from "@wedding/core/wedding-date";
import { BigDateSection } from "@/components/invitation/BigDateSection";
import { CoverSection } from "@/components/invitation/CoverSection";
import { DateSignupSection } from "@/components/invitation/DateSignupSection";
import { layoutFor } from "@/components/invitation/layouts";
import { MotionRoot, Reveal } from "@/components/invitation/Motion";
import { SaveTheDateSection } from "@/components/invitation/SaveTheDateSection";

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
 * Save the date, sent before the invitations: the couple, the date with "add to calendar",
 * and a short form where guests leave their name and WhatsApp number.
 */
export default async function SaveTheDatePage({ searchParams }: { searchParams: Promise<{ modelo?: string }> }) {
  const { modelo } = await searchParams;
  const saved = await getStore().getEvent();
  // "?modelo=<id>" previews another template, as on the invitation.
  const event = modelo && isTemplateId(modelo) ? { ...saved, template: modelo } : saved;
  const layout = layoutFor(event.template);

  return (
    <MotionRoot>
      <main data-template={event.template} style={layout.theme}>
        <CoverSection event={event} variant={layout.cover} openLabel="Ver a data" />
        <Reveal variant={layout.reveal}>
          {layout.date === "calendar" ? (
            <SaveTheDateSection event={event} invite={null} />
          ) : (
            <BigDateSection event={event} invite={null} />
          )}
        </Reveal>
        <Reveal variant={layout.reveal}>
          <DateSignupSection />
        </Reveal>
      </main>
    </MotionRoot>
  );
}
