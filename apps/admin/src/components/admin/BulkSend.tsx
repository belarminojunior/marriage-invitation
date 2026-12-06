"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { markInviteSent } from "@/app/actions/admin";
import { CheckIcon, SendIcon } from "@wedding/core/icons";
import { formatPhone } from "@wedding/core/phone";
import type { HostInviteRow } from "./types";
import { DEFAULT_MESSAGE, fillMessage, useMessageTemplate, whatsappUrl } from "./whatsapp-message";
import styles from "./host.module.css";

type Step = "choose" | "sending" | "done";

/**
 * Guided bulk send. WhatsApp doesn't let a personal number send messages automatically, so this
 * prepares every message and opens WhatsApp for one invite at a time: the couple taps "Enviar"
 * in WhatsApp, comes back, and the next invite is already waiting.
 */
export function BulkSend({
  invites,
  coupleNames,
  onClose,
  onEdit,
}: {
  invites: HostInviteRow[];
  coupleNames: string;
  onClose: () => void;
  onEdit: (id: string) => void;
}) {
  const [template, setTemplate] = useMessageTemplate();
  const [draft, setDraft] = useState<string | null>(null);
  const message = draft ?? template;

  const withPhone = invites.filter((i) => i.phone);
  const missing = invites.filter((i) => !i.phone);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(withPhone.filter((i) => i.status === "new").map((i) => i.id)));
  const [step, setStep] = useState<Step>("choose");
  const [queue, setQueue] = useState<HostInviteRow[]>([]);
  const [position, setPosition] = useState(0);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const opened = useRef(false);

  const current = queue[position];
  const preview = useMemo(
    () => (withPhone[0] ? fillMessage(message, withPhone[0], coupleNames) : ""),
    [message, withPhone, coupleNames],
  );

  // Back from WhatsApp: move on to the next invite by itself.
  useEffect(() => {
    if (step !== "sending") return;
    const onVisible = () => {
      if (document.visibilityState === "visible" && opened.current) {
        opened.current = false;
        setPosition((p) => p + 1);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [step]);

  // Past the last invite counts as finished.
  const view: Step = step === "sending" && position >= queue.length ? "done" : step;

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectGroup = (rows: HostInviteRow[]) => setSelected(new Set(rows.map((r) => r.id)));

  const start = () => {
    if (draft !== null) setTemplate(draft);
    setQueue(withPhone.filter((i) => selected.has(i.id)));
    setPosition(0);
    setStep("sending");
  };

  const openWhatsApp = (row: HostInviteRow) => {
    opened.current = true;
    window.open(whatsappUrl(row, fillMessage(message, row, coupleNames)), "_blank", "noopener,noreferrer");
    setSent((s) => new Set(s).add(row.id));
    if (row.status === "new") void markInviteSent(row.id).catch(() => undefined);
  };

  const notSent = withPhone.filter((i) => i.status === "new");

  return (
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && view !== "sending" && onClose()}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="bulk-title">
        <div className={styles.sheetHandle} />
        <h2 id="bulk-title" className={styles.sheetTitle}>
          Enviar por WhatsApp
        </h2>

        {view === "choose" && (
          <>
            <div className={styles.filters} style={{ padding: 0 }}>
              <button type="button" className={styles.filter} onClick={() => selectGroup(notSent)}>
                Por enviar · {notSent.length}
              </button>
              <button type="button" className={styles.filter} onClick={() => selectGroup(withPhone)}>
                Todos · {withPhone.length}
              </button>
              <button type="button" className={styles.filter} onClick={() => setSelected(new Set())}>
                Nenhum
              </button>
            </div>

            <ul className={styles.bulkList}>
              {withPhone.map((row) => (
                <li key={row.id}>
                  <label className={styles.bulkRow}>
                    <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggle(row.id)} />
                    <span className={styles.cardText}>
                      <span className={styles.cardTitle}>{row.label}</span>
                      <span className={styles.cardSub}>
                        {formatPhone(row.phone)}
                        {row.status !== "new" ? " · já enviado" : ""}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
              {missing.map((row) => (
                <li key={row.id} className={styles.bulkRow} style={{ opacity: 0.75 }}>
                  <span className={styles.cardText}>
                    <span className={styles.cardTitle}>{row.label}</span>
                    <span className={styles.cardSub} style={{ color: "var(--danger-fg)" }}>
                      Sem número de WhatsApp
                    </span>
                  </span>
                  <button type="button" className={styles.outlineButton} onClick={() => onEdit(row.id)}>
                    Adicionar
                  </button>
                </li>
              ))}
            </ul>

            <label className={styles.formField}>
              <span className={styles.sheetHeading}>Mensagem</span>
              <textarea className={styles.textarea} rows={5} value={message} onChange={(e) => setDraft(e.target.value)} />
              <span className={styles.fieldHint}>
                {"{nome}"} = nome do convite · {"{noivos}"} = os noivos · {"{link}"} = link pessoal.
                {message !== DEFAULT_MESSAGE && (
                  <>
                    {" "}
                    <button type="button" className={styles.inlineLink} onClick={() => setDraft(DEFAULT_MESSAGE)}>
                      Repor a original
                    </button>
                  </>
                )}
              </span>
            </label>
            {preview && <p className={styles.messagePreview}>{preview}</p>}

            <button type="button" className={styles.doneButton} disabled={selected.size === 0 || !message.includes("{link}")} onClick={start}>
              {message.includes("{link}") ? `Começar · ${selected.size} ${selected.size === 1 ? "convite" : "convites"}` : "A mensagem precisa de {link}"}
            </button>
            <button type="button" className={styles.dangerLink} style={{ color: "var(--text-muted)" }} onClick={onClose}>
              Fechar
            </button>
          </>
        )}

        {view === "sending" && current && (
          <>
            <div className={styles.progressLine} aria-hidden="true">
              <span style={{ width: `${(position / queue.length) * 100}%` }} />
            </div>
            <p className={styles.cardSub} style={{ textAlign: "center" }}>
              {position + 1} de {queue.length}
            </p>
            <div className={styles.card}>
              <span className={styles.cardTitle}>{current.label}</span>
              <span className={styles.cardSub}>{formatPhone(current.phone)}</span>
              <p className={styles.messagePreview} style={{ margin: 0 }}>
                {fillMessage(message, current, coupleNames)}
              </p>
            </div>
            <button type="button" className={styles.doneButton} onClick={() => openWhatsApp(current)}>
              <SendIcon size={14} /> {sent.has(current.id) ? "Abrir outra vez" : "Abrir no WhatsApp"}
            </button>
            <div className={styles.cardRow} style={{ justifyContent: "space-between" }}>
              <button type="button" className={styles.outlineButton} onClick={() => setPosition((p) => p + 1)}>
                {sent.has(current.id) ? "Seguinte" : "Saltar"}
              </button>
              <button type="button" className={styles.dangerLink} style={{ color: "var(--text-muted)" }} onClick={() => setStep("done")}>
                Parar
              </button>
            </div>
            <p className={styles.fieldHint} style={{ textAlign: "center" }}>
              No WhatsApp, toque em enviar e volte aqui: o convite seguinte aparece sozinho.
            </p>
          </>
        )}

        {view === "done" && (
          <>
            <p className={styles.bulkDone}>
              <CheckIcon size={22} />
              {sent.size} {sent.size === 1 ? "convite aberto" : "convites abertos"} no WhatsApp
            </p>
            <button type="button" className={styles.doneButton} onClick={onClose}>
              Concluído
            </button>
          </>
        )}
      </div>
    </div>
  );
}
