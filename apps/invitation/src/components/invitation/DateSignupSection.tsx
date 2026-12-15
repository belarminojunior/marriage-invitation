"use client";

import { useMemo, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { reserveDate } from "@/app/actions/save-the-date";
import { CheckIcon, HeartOutline } from "@wedding/core/icons";
import { PHONE_HINT } from "@wedding/core/phone";
import styles from "./invitation.module.css";

/** Remembers on this phone that the guest already left their details, so a second visit says thanks. */
const STORAGE_KEY = "save-the-date";

interface Stored {
  name: string;
  phone: string;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseStored(text: string | null): Stored | null {
  try {
    const value = JSON.parse(text ?? "null") as Partial<Stored> | null;
    return value?.name ? { name: value.name, phone: value.phone ?? "" } : null;
  } catch {
    return null;
  }
}

/**
 * Save-the-date page: the guest leaves their name and WhatsApp number, and the couple sees them
 * on the admin app ("Save the date") to send the invitation later.
 */
export function DateSignupSection() {
  const storedText = useSyncExternalStore(subscribe, readStored, () => null);
  const stored = useMemo(() => parseStored(storedText), [storedText]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const savedName = editing ? null : (justSaved ?? stored?.name ?? null);

  const onEdit = () => {
    setName(justSaved ?? stored?.name ?? "");
    setPhone(stored?.phone ?? phone);
    setEditing(true);
  };

  const complete = name.trim().length >= 2 && phone.trim().length >= 8;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!complete || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await reserveDate(name, phone, website);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const clean = name.replace(/\s+/g, " ").trim();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ name: clean, phone }));
      } catch {
        // Storage blocked: the thanks still shows now.
      }
      setJustSaved(clean);
      setEditing(false);
    });
  };

  return (
    <section id="reservar" className={`${styles.section} ${styles.glowTopLeft}`}>
      <div className={`${styles.column} ${styles.rsvp}`}>
        <div className={styles.rsvpHeader}>
          <h2 className={styles.scriptTitle}>Reservou a data?</h2>
          <p className={styles.deadline}>O convite chega pelo WhatsApp</p>
        </div>

        {savedName ? (
          <div className={styles.thanks} role="status">
            <HeartOutline size={64} color="var(--gold-text)" />
            <p className={styles.thanksTitle}>Obrigado, {savedName.split(" ")[0]}!</p>
            <p className={styles.thanksBody}>
              A data está guardada. Assim que o convite estiver pronto, vamos enviá-lo para o seu WhatsApp.
            </p>
            <button
              type="button"
              className={styles.pillOutline}
              style={{ minHeight: 44, letterSpacing: 2 }}
              onClick={onEdit}
            >
              Alterar dados
            </button>
          </div>
        ) : (
          <form className={styles.form} onSubmit={onSubmit}>
            <p className={styles.formIntroText}>
              Deixe o seu nome e o número de WhatsApp para receber o convite.
            </p>

            <label className={styles.fieldLabel}>
              Nome
              <input
                className={styles.signupInput}
                name="name"
                autoComplete="name"
                maxLength={80}
                required
                placeholder="O seu nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className={styles.fieldLabel}>
              WhatsApp
              <input
                className={styles.signupInput}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                required
                placeholder={PHONE_HINT}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>

            {/* Hidden from people; bots that fill in every field give themselves away. */}
            <label className={styles.honeypot} aria-hidden="true">
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <button type="submit" className={styles.submit} aria-disabled={!complete || pending}>
              <CheckIcon size={18} />
              {pending ? "A guardar…" : "Reservei a data"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
