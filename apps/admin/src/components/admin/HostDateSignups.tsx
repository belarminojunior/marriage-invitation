"use client";

import { useOptimistic, useTransition } from "react";
import { createInvite, removeDateSignup } from "@/app/actions/admin";
import { CopyIcon, PlusIcon, SendIcon, TrashIcon } from "@wedding/core/icons";
import { formatPhone, whatsappDigits } from "@wedding/core/phone";
import { HostHeader, useToast } from "./HostChrome";
import styles from "./host.module.css";

export interface DateSignupRow {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
  /** The invite with the same WhatsApp number, if there is one. */
  inviteLabel: string | null;
}

type Change = { kind: "remove"; id: string } | { kind: "invited"; id: string; label: string };

/**
 * The save-the-date page's link to send to people, and everyone who left their name and WhatsApp there.
 * Each person can become an invite with one tap; the number tells who already has one.
 */
export function HostDateSignups({ rows, pageLink, sheetUrl }: { rows: DateSignupRow[]; pageLink: string; sheetUrl: string | null }) {
  const [items, apply] = useOptimistic(rows, (current, change: Change) =>
    change.kind === "remove"
      ? current.filter((r) => r.id !== change.id)
      : current.map((r) => (r.id === change.id ? { ...r, inviteLabel: change.label } : r)),
  );
  const [pending, startTransition] = useTransition();
  const { show, toast } = useToast();
  const invited = items.filter((r) => r.inviteLabel).length;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(pageLink);
      show("Link copiado");
    } catch {
      show(pageLink);
    }
  };

  const shareText = `Reserve a data do nosso casamento e deixe o seu WhatsApp para receber o convite: ${pageLink}`;

  const onInvite = (row: DateSignupRow) =>
    startTransition(async () => {
      try {
        const result = await createInvite({ label: "", names: [row.name], phone: row.phone, tableNumber: null });
        if (result.error) {
          show(result.error);
          return;
        }
        apply({ kind: "invited", id: row.id, label: result.label });
        show(`Convite criado para ${row.name}. Envie-o em Convidados.`);
      } catch {
        show("Não foi possível criar o convite. Tente outra vez.");
      }
    });

  const onRemove = (row: DateSignupRow) => {
    if (!confirm(`Tirar ${row.name} desta lista? O convite, se já existir, fica.`)) return;
    startTransition(async () => {
      apply({ kind: "remove", id: row.id });
      try {
        await removeDateSignup(row.id);
      } catch {
        show("Não foi possível tirar. Tente outra vez.");
      }
    });
  };

  return (
    <>
      <HostHeader
        title="Save the date"
        sheetUrl={sheetUrl}
        stats={[
          { value: items.length, label: "Reservaram" },
          { value: invited, label: "Com convite", highlight: true },
          { value: items.length - invited, label: "Sem convite" },
        ]}
      />

      <div className={styles.card} style={{ margin: "12px 20px 0" }}>
        <div className={styles.cardText}>
          <span className={styles.cardTitle}>Link para enviar</span>
          <span className={styles.cardSub}>
            Quem abrir vê a data e deixa o nome e o WhatsApp. Os nomes aparecem aqui.
          </span>
        </div>
        <div className={styles.cardRow} style={{ gap: 8 }}>
          <span className={styles.linkText}>{pageLink.replace(/^https?:\/\//, "")}</span>
          <button type="button" className={styles.iconButton} onClick={onCopy} aria-label="Copiar o link do save the date">
            <CopyIcon size={16} />
          </button>
          <a
            className={styles.darkButton}
            style={{ textDecoration: "none" }}
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SendIcon size={14} />
            Partilhar
          </a>
        </div>
      </div>

      <ul className={styles.list}>
        {items.length === 0 && <li className={styles.empty}>Ainda ninguém reservou a data. Envie o link acima.</li>}
        {items.map((row) => (
          <li key={row.id} className={styles.card}>
            <div className={styles.cardRow}>
              <div className={styles.cardText}>
                <span className={styles.cardTitle}>{row.name}</span>
                <a className={styles.cardSub} href={`https://wa.me/${whatsappDigits(row.phone)}`} target="_blank" rel="noopener noreferrer">
                  {formatPhone(row.phone)}
                </a>
                <span className={styles.cardSub}>Reservou a {row.createdAt}</span>
              </div>
              <span className={`${styles.chip} ${row.inviteLabel ? styles.chip_accepted : styles.chip_new}`}>
                {row.inviteLabel ? "Com convite" : "Sem convite"}
              </span>
            </div>
            <div className={styles.cardRow} style={{ gap: 8 }}>
              <span className={styles.linkText}>{row.inviteLabel ? `Convite: ${row.inviteLabel}` : ""}</span>
              <button type="button" className={styles.iconButton} onClick={() => onRemove(row)} aria-label={`Tirar ${row.name} da lista`}>
                <TrashIcon size={16} />
              </button>
              {!row.inviteLabel && (
                <button type="button" className={styles.darkButton} disabled={pending} onClick={() => onInvite(row)}>
                  <PlusIcon size={14} />
                  Criar convite
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {toast}
    </>
  );
}
