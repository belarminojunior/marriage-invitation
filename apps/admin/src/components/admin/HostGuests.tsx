"use client";

import { useOptimistic, useState, useTransition } from "react";
import { markInviteSent, setInviteTable } from "@/app/actions/admin";
import { formatPhone } from "@wedding/core/phone";
import { CopyIcon, PlusIcon, SendIcon } from "@wedding/core/icons";
import type { InviteStatus } from "@wedding/core/data/types";
import { HostHeader, useToast } from "./HostChrome";
import { BulkSend } from "./BulkSend";
import { InviteEditor } from "./InviteEditor";
import { NewInviteSheet } from "./NewInviteSheet";
import { ResetSheet } from "./ResetSheet";
import { fillMessage, useMessageTemplate, whatsappUrl } from "./whatsapp-message";
import type { HostInviteRow, HostTableRow } from "./types";
import styles from "./host.module.css";

const STATUS_LABEL: Record<InviteStatus, string> = {
  new: "Por enviar",
  sent: "Enviado",
  opened: "Aberto",
  accepted: "Aceite",
  declined: "Recusou",
};

type Filter = "all" | "pending" | "accepted" | "declined";

const isPending = (r: HostInviteRow) => r.status === "new" || r.status === "sent" || r.status === "opened";
const FILTERS: { key: Filter; label: string; match: (r: HostInviteRow) => boolean }[] = [
  { key: "all", label: "Todos", match: () => true },
  { key: "pending", label: "Pendentes", match: isPending },
  { key: "accepted", label: "Aceites", match: (r) => r.status === "accepted" },
  { key: "declined", label: "Recusaram", match: (r) => r.status === "declined" },
];

type Change = { id: string; patch: Partial<HostInviteRow> };

export function HostGuests({
  invites,
  tables,
  sheetUrl,
  coupleNames,
}: {
  invites: HostInviteRow[];
  tables: HostTableRow[];
  sheetUrl: string | null;
  coupleNames: string;
}) {
  const [rows, applyChange] = useOptimistic(invites, (current, change: Change) =>
    current.map((r) => (r.id === change.id ? { ...r, ...change.patch } : r)),
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [template] = useMessageTemplate();
  const [, startTransition] = useTransition();
  const { show, toast } = useToast();
  const editing = rows.find((r) => r.id === editingId) ?? null;

  const accepted = rows.filter((r) => r.status === "accepted");
  const visible = rows.filter(FILTERS.find((f) => f.key === filter)!.match);

  const onTable = (row: HostInviteRow, value: string) => {
    const tableNumber = value ? Number(value) : null;
    startTransition(async () => {
      applyChange({ id: row.id, patch: { tableNumber } });
      try {
        await setInviteTable(row.id, tableNumber);
      } catch {
        show("Não foi possível mudar a mesa. Tente outra vez.");
      }
    });
  };

  const onCopy = async (row: HostInviteRow) => {
    try {
      await navigator.clipboard.writeText(row.link);
      show("Link copiado");
    } catch {
      show(row.link);
    }
  };

  const onSend = (row: HostInviteRow) => {
    if (!row.phone) {
      show("Este convite ainda não tem número de WhatsApp.");
      setEditingId(row.id);
      return;
    }
    window.open(whatsappUrl(row, fillMessage(template, row, coupleNames)), "_blank", "noopener,noreferrer");
    show(`A abrir o WhatsApp para ${row.people[0]}…`);
    if (row.status === "new") {
      startTransition(async () => {
        applyChange({ id: row.id, patch: { status: "sent" } });
        try {
          await markInviteSent(row.id);
        } catch {
          // The WhatsApp message still opened; "Enviado" just isn't recorded.
        }
      });
    }
  };

  return (
    <>
      <HostHeader
        title="Convidados"
        sheetUrl={sheetUrl}
        stats={[
          { value: rows.length, label: "Convites" },
          { value: accepted.length, label: "Aceites", highlight: true },
          { value: rows.filter(isPending).length, label: "Pendentes" },
          { value: accepted.reduce((t, r) => t + r.going.length, 0), label: "Pessoas" },
        ]}
      />

      <div className={styles.guestActions}>
        <button type="button" className={styles.primaryAction} onClick={() => setCreating(true)}>
          <PlusIcon size={16} />
          Novo convite
        </button>
        <button type="button" className={styles.secondaryAction} onClick={() => setBulk(true)} disabled={rows.length === 0}>
          <SendIcon size={14} />
          Enviar por WhatsApp
          {rows.some((r) => r.status === "new" && r.phone) && (
            <span className={styles.countBadge}>{rows.filter((r) => r.status === "new" && r.phone).length}</span>
          )}
        </button>
      </div>

      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={styles.filter}
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
          >
            {f.label} · {rows.filter(f.match).length}
          </button>
        ))}
      </div>

      <ul className={styles.list}>
        {visible.length === 0 && <li className={styles.empty}>Nenhum convite aqui.</li>}
        {visible.map((row) => (
          <li key={row.id} className={styles.card}>
            <div className={styles.cardRow}>
              <div className={styles.cardText}>
                <span className={styles.cardTitle}>{row.label}</span>
                <span className={`${styles.cardSub} ${row.phone ? "" : styles.missingPhone}`}>
                  {row.phone ? formatPhone(row.phone) : "Sem número de WhatsApp"}
                </span>
                <span className={styles.cardSub}>
                  {row.status === "accepted"
                    ? `Vêm: ${row.going.join(", ")} (${row.going.length} de ${row.people.length})`
                    : `${row.people.length} ${row.people.length === 1 ? "pessoa" : "pessoas"} no convite`}
                </span>
              </div>
              <span className={`${styles.chip} ${styles[`chip_${row.status}`]}`}>{STATUS_LABEL[row.status]}</span>
            </div>

            {row.message && <p className={styles.cardMessage}>“{row.message}”</p>}

            <label className={styles.selectLabel}>
              Mesa
              <select
                className={`${styles.select} ${row.tableNumber ? "" : styles.selectUnassigned}`}
                value={row.tableNumber ?? ""}
                onChange={(e) => onTable(row, e.target.value)}
              >
                <option value="">Sem mesa</option>
                {tables.map((t) => (
                  <option key={t.number} value={t.number}>
                    {t.number} · {t.name}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.cardRow} style={{ gap: 8 }}>
              <span className={styles.linkText}>{row.displayLink}</span>
              <button type="button" className={styles.iconButton} onClick={() => onCopy(row)} aria-label={`Copiar link pessoal de ${row.label}`}>
                <CopyIcon size={16} />
              </button>
              <button type="button" className={styles.outlineButton} onClick={() => setEditingId(row.id)} aria-label={`Editar ${row.label}`}>
                Editar
              </button>
              <button type="button" className={styles.darkButton} onClick={() => onSend(row)}>
                <SendIcon size={14} />
                {row.status === "new" ? "WhatsApp" : "Reenviar"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {rows.length > 0 && (
        <div className={styles.resetRow}>
          <button type="button" className={styles.resetLink} onClick={() => setResetting(true)}>
            Repor convites…
          </button>
        </div>
      )}
      {resetting && (
        <ResetSheet
          count={rows.length}
          onClose={() => setResetting(false)}
          onDone={(message) => {
            setResetting(false);
            show(message);
          }}
        />
      )}
      {creating && (
        <NewInviteSheet
          tables={tables}
          onClose={() => setCreating(false)}
          onCreated={(label) => {
            setCreating(false);
            show(`Convite criado para ${label}`);
          }}
        />
      )}
      {bulk && (
        <BulkSend
          invites={rows}
          coupleNames={coupleNames}
          onClose={() => setBulk(false)}
          onEdit={(id) => {
            setBulk(false);
            setEditingId(id);
          }}
        />
      )}
      {editing && (
        <InviteEditor
          key={editing.id}
          invite={editing}
          onClose={() => setEditingId(null)}
          onDone={(message) => {
            setEditingId(null);
            show(message);
          }}
        />
      )}
      {toast}
    </>
  );
}
