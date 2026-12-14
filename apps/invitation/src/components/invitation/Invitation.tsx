import { Fragment, type ReactNode } from "react";
import type { EventSettings } from "@wedding/core/event";
import { weddingDateLong } from "@wedding/core/wedding-date";
import { BigDateSection } from "./BigDateSection";
import { CoverSection } from "./CoverSection";
import { GallerySection } from "./GallerySection";
import { GiftsSection } from "./GiftsSection";
import { InviteSection } from "./InviteSection";
import { SECTION_ORDER, layoutFor, type SectionKey } from "./layouts";
import { Marquee, MotionRoot, Reveal } from "./Motion";
import m from "./motion.module.css";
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

/** The guest-facing invitation. The chosen template decides the cover and the layouts; the order is the same for all. */
export function Invitation({ event, invite, gifts }: InvitationProps) {
  const layout = layoutFor(event.template);

  const sections: Record<SectionKey, ReactNode> = {
    date:
      layout.date === "calendar" ? (
        <SaveTheDateSection event={event} invite={invite} />
      ) : (
        <BigDateSection event={event} invite={invite} />
      ),
    invite: <InviteSection event={event} invite={invite} />,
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
    gallery: <GallerySection photos={event.galleryPhotos} quote={event.galleryQuote} variant={layout.gallery} />,
    gifts: event.giftsEnabled ? <GiftsSection invite={invite} gifts={gifts} /> : null,
  };

  return (
    <MotionRoot>
      <main data-template={event.template} style={layout.theme}>
        <CoverSection event={event} variant={layout.cover} />
        {layout.cover === "moderno" && (
          <div className={m.bands}>
            <Marquee className={m.bandRed} text={`${event.bride} ✦ ${event.groom} ✦ vamos casar-nos ✦`} />
            <Marquee className={m.bandBlack} text={`${event.venueName} ✦ ${event.city} ✦`} reverse />
          </div>
        )}
        {SECTION_ORDER.map((key) =>
          sections[key] ? (
            <Reveal key={key} variant={layout.reveal}>
              {sections[key]}
            </Reveal>
          ) : (
            <Fragment key={key} />
          ),
        )}
      </main>
    </MotionRoot>
  );
}
