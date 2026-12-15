import { ceremonyStart, type EventSettings } from "@wedding/core/event";
import { NavigateIcon } from "@wedding/core/icons";
import { Countdown } from "./Countdown";
import styles from "./invitation.module.css";

/** Last section: countdown to the ceremony, venue map, directions and, if any, how to get in. */
export function VenueSection({ event }: { event: EventSettings }) {
  const query = encodeURIComponent(event.mapQuery || event.venueAddress || event.venueName);

  return (
    <section className={`${styles.section} ${styles.venueSection}`}>
      <div className={styles.countdown}>
        <div className={styles.countdownInner}>
          <h2 className={styles.countdownTitle}>Faltam poucos dias</h2>
          <Countdown target={ceremonyStart(event)} />
          <p className={styles.countdownCaption}>até ao nosso “sim”</p>
        </div>
      </div>

      <div className={styles.venue}>
        <div className={styles.venueHeader}>
          <p className={styles.eyebrow}>Onde</p>
          <h3 className={styles.venueName}>{event.venueName}</h3>
          <p className={styles.venueAddress}>{event.venueAddress}</p>
        </div>

        <div className={styles.map}>
          <iframe
            title={`Mapa: ${event.venueName}`}
            src={`https://www.google.com/maps?q=${query}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <a
          className={styles.pillDark}
          href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <NavigateIcon />
          Como chegar
        </a>

        {(event.venueDirectionsPhotoUrl || event.venueDirectionsNote) && (
          <div className={styles.directions}>
            <p className={styles.eyebrow}>Como entrar</p>
            {event.venueDirectionsNote && <p className={styles.directionsNote}>{event.venueDirectionsNote}</p>}
            {event.venueDirectionsPhotoUrl && (
              <a href={event.venueDirectionsPhotoUrl} target="_blank" rel="noopener noreferrer" className={styles.directionsPhoto}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={event.venueDirectionsPhotoUrl} alt={`Direções para entrar em ${event.venueName}`} loading="lazy" />
                <span>Toque para ampliar</span>
              </a>
            )}
          </div>
        )}

      </div>
    </section>
  );
}
