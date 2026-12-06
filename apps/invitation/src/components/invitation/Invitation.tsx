import { Fragment, type ReactNode } from "react";
import type { EventSettings } from "@wedding/core/event";
import { weddingDateLong } from "@wedding/core/wedding-date";
import { BigDateSection } from "./BigDateSection";
import { CoverSection } from "./CoverSection";
import { GallerySection } from "./GallerySection";
import { GiftsSection } from "./GiftsSection";
import { layoutFor, type SectionKey } from "./layouts";
import { ProgramSection } from "./ProgramSection";
import { RsvpSection } from "./RsvpSection";
import { SaveTheDateSection } from "./SaveTheDateSection";
import type { GuestGift, GuestInvite } from "./types";
import { VenueSection } from "./VenueSection";

interface InvitationProps {
  event: EventSettings;
  invite: GuestInvite | null;
  gifts: GuestGift[];
}

/** The guest-facing invitation. The chosen template decides the cover, the layouts and the section order. */
export function Invitation({ event, invite, gifts }: InvitationProps) {
  const layout = layoutFor(event.template);

  const sections: Record<SectionKey, ReactNode> = {
    date: layout.date === "calendar" ? <SaveTheDateSection event={event} /> : <BigDateSection event={event} />,
    program: <ProgramSection event={event} variant={layout.program} />,
    venue: <VenueSection event={event} />,
    rsvp: (
      <RsvpSection
        invite={invite}
        weddingDayLabel={weddingDateLong(event.date)}
        deadline={event.rsvpDeadline}
        giftsEnabled={event.giftsEnabled}
      />
    ),
    gallery: <GallerySection photos={event.galleryPhotos} quote={event.galleryQuote} />,
    gifts: event.giftsEnabled ? <GiftsSection invite={invite} gifts={gifts} /> : null,
  };

  return (
    <main data-template={event.template} style={layout.theme}>
      <CoverSection event={event} variant={layout.cover} />
      {layout.order.map((key) => (
        <Fragment key={key}>{sections[key]}</Fragment>
      ))}
    </main>
  );
}
