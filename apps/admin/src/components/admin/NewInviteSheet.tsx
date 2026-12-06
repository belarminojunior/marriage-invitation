"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createInvite } from "@/app/actions/admin";
import { CloseIcon, PlusIcon } from "@wedding/core/icons";
import { PHONE_ERROR, PHONE_HINT, normalizePhone } from "@wedding/core/phone";
import type { HostTableRow } from "./types";
import styles from "./host.module.css";

/** Form to create one invite (a person, a couple or a family) with its WhatsApp number. */
export function NewInviteSheet({
  tables,
  onClose,
  onCreated,
}: {
  tables: HostTableRow[];
  onClose: () => void;
  onCreated: (label: string) => void;
}) {
  const [label, setLabel] = useState("");
  const [names, setNames] = useState<string[]>([""]);
  const [phone, setPhone] = useState("");
  const [table, setTable] = useState("");
  const [error, setError] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [pending, startTransition] = useTransition();

  const filled = names.map((n) => n.trim()).filter(Boolean);
  const phoneOk = normalizePhone(phone) !== null;
  const ready = filled.length > 0 && phoneOk;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setPhoneTouched(true);
    if (filled.length === 0) return setError("Escreva o nome de pelo menos uma pessoa.");
    if (!phoneOk) return setError(PHONE_ERROR);
    setError("");
    startTransition(async () => {
      try {
        const result = await createInvite({ label, names: filled, phone, tableNumber: table ? Number(table) : null });
        if (result.error) return setError(result.error);
        onCreated(result.label);
      } catch {
        setError("Não foi possível criar o convite. Tente outra vez.");
      }
    });
  };

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && !pending && onClose()}>
      <form className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="new-invite-title" onSubmit={onSubmit} noValidate>
        <div className={styles.sheetHandle} />
        <h2 id="new-invite-title" className={styles.sheetTitle}>
          Novo convite
        </h2>

        <div className={styles.formField}>
          <span className={styles.sheetHeading}>Pessoas neste convite *</span>
          <ul className={styles.peopleList}>
            {names.map((name, i) => (
              <li key={i} className={styles.cardRow}>
                <label className="visually-hidden" htmlFor={`new-person-${i}`}>
                  Nome da pessoa {i + 1}
                </label>
                <input
                  id={`new-person-${i}`}
                  className={styles.input}
                  type="text"
                  placeholder={i === 0 ? "Nome e apelido" : "Acompanhante, filho…"}
                  value={name}
                  maxLength={80}
                  autoFocus={i === names.length - 1}
                  onChange={(e) => setNames((list) => list.map((n, j) => (j === i ? e.target.value : n)))}
                />
                {names.length > 1 && (
                  <button
                    type="button"
                    className={`${styles.iconButton} ${styles.iconButtonBare}`}
                    aria-label={`Tirar ${name || "esta pessoa"}`}
                    onClick={() => setNames((list) => list.filter((_, j) => j !== i))}
                  >
                    <CloseIcon size={16} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.seatChip}
            style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 6 }}
            onClick={() => setNames((list) => [...list, ""])}
          >
            <PlusIcon size={14} />
            Adicionar pessoa
          </button>
        </div>

        <label className={styles.formField}>
          <span className={styles.sheetHeading}>WhatsApp *</span>
          <input
            className={`${styles.input} ${phoneTouched && !phoneOk ? styles.inputInvalid : ""}`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="84 123 4567"
            value={phone}
            maxLength={22}
            required
            aria-invalid={phoneTouched && !phoneOk}
            aria-describedby="new-phone-hint"
            onBlur={() => setPhoneTouched(true)}
            onChange={(e) => setPhone(e.target.value)}
          />
          <span id="new-phone-hint" className={styles.fieldHint}>
            {phoneTouched && !phoneOk ? PHONE_ERROR : `O convite é enviado para este número. ${PHONE_HINT}`}
          </span>
        </label>

        <label className={styles.formField}>
          <span className={styles.sheetHeading}>Nome do convite</span>
          <input
            className={styles.input}
            type="text"
            placeholder={filled.length > 2 ? "Família …" : filled.join(" & ") || "Ex.: Família Machava"}
            value={label}
            maxLength={80}
            onChange={(e) => setLabel(e.target.value)}
          />
          <span className={styles.fieldHint}>Opcional. É como o convite cumprimenta: “Olá {label || "…"}!”</span>
        </label>

        <label className={styles.formField}>
          <span className={styles.sheetHeading}>Mesa</span>
          <select className={styles.select} value={table} onChange={(e) => setTable(e.target.value)}>
            <option value="">Sem mesa (escolher depois)</option>
            {tables.map((t) => (
              <option key={t.number} value={t.number}>
                {t.number} · {t.name}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className={styles.loginError} role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={styles.doneButton} disabled={pending} aria-disabled={!ready}>
          {pending ? "A criar…" : "Criar convite"}
        </button>
        <button type="button" className={styles.dangerLink} style={{ color: "var(--text-muted)" }} onClick={onClose} disabled={pending}>
          Cancelar
        </button>
      </form>
    </div>
  );
}
