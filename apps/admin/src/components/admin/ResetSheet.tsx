"use client";

import { useState, useTransition } from "react";
import { resetInvites } from "@/app/actions/admin";
import type { ResetMode } from "@wedding/core/data/types";
import styles from "./host.module.css";

const OPTIONS: { mode: ResetMode; title: string; detail: string; word: string }[] = [
  {
    mode: "progress",
    title: "Recomeçar respostas e envios",
    detail:
      "Mantém os convites, as pessoas, os números de WhatsApp, os links e as mesas. Apaga as datas de envio e de abertura, as respostas e as mensagens. Todos voltam a “Por enviar”.",
    word: "REPOR",
  },
  {
    mode: "all",
    title: "Apagar todos os convites",
    detail:
      "Apaga todos os convites da lista e da folha. Os links pessoais já enviados deixam de funcionar. Os presentes reservados ficam livres.",
    word: "APAGAR",
  },
];

/** Starting over: clear the answers (keeping the guest list) or delete every invite. */
export function ResetSheet({ count, onClose, onDone }: { count: number; onClose: () => void; onDone: (message: string) => void }) {
  const [mode, setMode] = useState<ResetMode>("progress");
  const [releaseGifts, setReleaseGifts] = useState(true);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const option = OPTIONS.find((o) => o.mode === mode)!;
  const confirmed = typed.trim().toUpperCase() === option.word;

  const onConfirm = () =>
    startTransition(async () => {
      try {
        const result = await resetInvites(mode, releaseGifts || mode === "all", typed);
        if (result.error) return setError(result.error);
        onDone(mode === "all" ? "Todos os convites foram apagados" : "Respostas e envios repostos");
      } catch {
        setError("Não foi possível repor. Tente outra vez.");
      }
    });

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && !pending && onClose()}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="reset-title">
        <div className={styles.sheetHandle} />
        <h2 id="reset-title" className={styles.sheetTitle}>
          Repor convites
        </h2>
        <p className={styles.fieldHint} style={{ margin: 0 }}>
          {count} {count === 1 ? "convite" : "convites"} na lista. Esta ação não pode ser desfeita.
        </p>

        <div className={styles.resetOptions} role="radiogroup" aria-label="O que repor">
          {OPTIONS.map((o) => (
            <label key={o.mode} className={`${styles.resetOption} ${mode === o.mode ? styles.resetOptionOn : ""}`}>
              <input
                type="radio"
                name="reset-mode"
                checked={mode === o.mode}
                onChange={() => {
                  setMode(o.mode);
                  setTyped("");
                  setError("");
                }}
              />
              <span className={styles.cardText}>
                <span className={styles.cardTitle}>{o.title}</span>
                <span className={styles.fieldHint}>{o.detail}</span>
              </span>
            </label>
          ))}
        </div>

        {mode === "progress" && (
          <label className={styles.bulkRow} style={{ cursor: "pointer" }}>
            <input type="checkbox" checked={releaseGifts} onChange={(e) => setReleaseGifts(e.target.checked)} />
            <span className={styles.cardSub} style={{ fontSize: 13 }}>
              Libertar também os presentes reservados
            </span>
          </label>
        )}

        <label className={styles.formField}>
          <span className={styles.sheetHeading}>
            Para confirmar, escreva {option.word}
          </span>
          <input
            className={styles.input}
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
        </label>

        {error && (
          <p className={styles.loginError} role="alert">
            {error}
          </p>
        )}

        <button type="button" className={styles.dangerButton} disabled={!confirmed || pending} onClick={onConfirm}>
          {pending ? "A repor…" : option.title}
        </button>
        <button type="button" className={styles.dangerLink} style={{ color: "var(--text-muted)" }} onClick={onClose} disabled={pending}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
