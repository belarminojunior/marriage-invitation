"use client";

import { useMemo, useRef, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { reserveDate } from "@/app/actions/save-the-date";
import { CheckIcon, CloseIcon, HeartOutline, HeartSolid, ImageIcon } from "@wedding/core/icons";
import { PHONE_HINT } from "@wedding/core/phone";
import { AddToCalendar } from "./AddToCalendar";
import s from "./save-the-date.module.css";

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

export interface SaveTheDateScreenProps {
  bride: string;
  groom: string;
  photoUrl: string;
  /** "13.02.2027" */
  dateDots: string;
  city: string;
  calendar: { title: string; start: string; location: string; details: string };
}

/**
 * The save-the-date page: one screen, no scrolling. The couple's photo with "Save the date",
 * their names, the date and the city, and a "Save the date" button that opens a short form
 * (name and WhatsApp) over the page.
 */
export function SaveTheDateScreen({ bride, groom, photoUrl, dateDots, city, calendar }: SaveTheDateScreenProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const storedText = useSyncExternalStore(subscribe, readStored, () => null);
  const stored = useMemo(() => parseStored(storedText), [storedText]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const savedName = justSaved ?? stored?.name ?? null;
  const showThanks = !!savedName && !editing;
  const complete = name.trim().length >= 2 && phone.trim().length >= 8;

  const open = () => {
    setError(null);
    if (!savedName) setEditing(true);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  const onEdit = () => {
    setName(savedName ?? "");
    setPhone(stored?.phone ?? phone);
    setEditing(true);
  };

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
    <div className={s.screen}>
      <div className={s.photo}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={`${bride} e ${groom}`} />
        ) : (
          <div className={s.photoEmpty} role="img" aria-label="Foto do casal (por carregar)">
            <ImageIcon size={36} strokeWidth={1.3} />
          </div>
        )}
        <h1 className={s.title}>Save the date</h1>
      </div>

      <div className={s.panel}>
        <p className={s.names}>
          {bride} <span>+</span> {groom}
        </p>
        <p className={s.date}>{dateDots}</p>
        {city && <p className={s.city}>{city}</p>}
        <p className={s.follow}>Convite formal a seguir</p>

        <button type="button" className={s.cta} onClick={open}>
          {savedName ? <CheckIcon size={16} /> : <HeartSolid size={15} color="currentColor" />}
          {savedName ? "Data reservada" : "Save the date"}
        </button>
      </div>

      <dialog ref={dialog} className={s.sheet} aria-labelledby="std-sheet-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className={s.sheetBody}>
          <button type="button" className={s.close} onClick={close} aria-label="Fechar">
            <CloseIcon size={18} />
          </button>

          {showThanks ? (
            <div className={s.thanks} role="status">
              <HeartOutline size={52} color="var(--gold-text)" />
              <h2 id="std-sheet-title" className={s.sheetTitle}>
                Obrigado, {savedName!.split(" ")[0]}!
              </h2>
              <p className={s.sheetText}>A data está guardada. O convite chega ao seu WhatsApp assim que estiver pronto.</p>
              <AddToCalendar {...calendar} className={s.cta} />
              <button type="button" className={s.linkButton} onClick={onEdit}>
                Alterar nome ou número
              </button>
            </div>
          ) : (
            <form className={s.form} onSubmit={onSubmit}>
              <h2 id="std-sheet-title" className={s.sheetTitle}>
                Reserve a data
              </h2>
              <p className={s.sheetText}>Deixe o seu nome e o seu WhatsApp para receber o convite.</p>

              <label className={s.label}>
                Nome
                <input
                  className={s.input}
                  name="name"
                  autoComplete="name"
                  autoFocus
                  maxLength={80}
                  required
                  placeholder="O seu nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className={s.label}>
                WhatsApp
                <input
                  className={s.input}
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
              <label className={s.honeypot} aria-hidden="true">
                Website
                <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>

              {error && (
                <p className={s.error} role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className={s.cta} aria-disabled={!complete || pending}>
                <CheckIcon size={16} />
                {pending ? "A guardar…" : "Reservar a data"}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
