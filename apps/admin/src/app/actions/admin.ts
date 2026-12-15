"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { wedding } from "@wedding/core/wedding";
import { getStore } from "@wedding/core/data/store";
import { defaultInviteLabel, nowStamp } from "@wedding/core/data/invite-helpers";
import type { Attendance, ResetMode } from "@wedding/core/data/types";
import { PHONE_ERROR, normalizePhone } from "@wedding/core/phone";
import { checkPassword, endHostSession, requireHost, startHostSession } from "@wedding/core/host-auth";

/** After a change: drop cached pages and refresh the screen the couple is looking at. */
function refreshAdmin() {
  revalidatePath("/", "layout");
  refresh();
}

// ---------------------------------------------------------------- session

export async function logIn(_prev: { error: string } | null, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) return { error: "Palavra-passe incorreta." };
  await startHostSession();
  redirect("/guests");
}

export async function logOut() {
  await endHostSession();
  redirect("/login");
}

// ---------------------------------------------------------------- invites

export async function createInvite(input: { label: string; names: string[]; phone: string; tableNumber: number | null }) {
  await requireHost();
  const names = input.names.map((n) => n.trim().slice(0, 80)).filter(Boolean);
  if (names.length === 0) return { error: "Escreva o nome de pelo menos uma pessoa.", label: "" };
  const phone = normalizePhone(input.phone);
  if (!phone) return { error: PHONE_ERROR, label: "" };
  const invite = await getStore().createInvite({
    names,
    phone,
    label: input.label.trim().slice(0, 80) || undefined,
    tableNumber: input.tableNumber && input.tableNumber > 0 ? input.tableNumber : null,
  });
  refreshAdmin();
  return { error: null, label: invite.label };
}

export async function setInviteTable(inviteId: string, tableNumber: number | null) {
  await requireHost();
  await getStore().updateInvite(inviteId, { tableNumber });
  refreshAdmin();
}

export async function markInviteSent(inviteId: string) {
  await requireHost();
  const store = getStore();
  const invite = await store.getInvite(inviteId);
  if (invite && !invite.sentAt) {
    await store.updateInvite(inviteId, { sentAt: nowStamp(wedding.timeZone) });
    refreshAdmin();
  }
}

export async function saveInvite(
  inviteId: string,
  input: { label: string; names: string[]; phone: string; attendance: Attendance[] },
) {
  await requireHost();
  const names = input.names.map((n) => n.trim().slice(0, 80)).filter(Boolean);
  if (names.length === 0) return { error: "O convite precisa de pelo menos uma pessoa." };
  const phone = normalizePhone(input.phone);
  if (!phone) return { error: PHONE_ERROR };
  const attendance = input.attendance.slice(0, names.length).map((a) => (a === "yes" || a === "no" ? a : ""));
  await getStore().updateInvite(inviteId, {
    label: input.label.trim().slice(0, 80) || defaultInviteLabel(names),
    names,
    phone,
    attendance,
  });
  refreshAdmin();
  return { error: null };
}

export async function deleteInvite(inviteId: string) {
  await requireHost();
  await getStore().deleteInvite(inviteId);
  refreshAdmin();
}

/** Starts over. The typed confirmation word is checked again here, not only in the browser. */
export async function resetInvites(mode: ResetMode, releaseGifts: boolean, confirmation: string) {
  await requireHost();
  if (mode !== "progress" && mode !== "all") return { error: "Opção inválida." };
  const word = mode === "all" ? "APAGAR" : "REPOR";
  if (confirmation.trim().toUpperCase() !== word) return { error: `Escreva ${word} para confirmar.` };
  await getStore().resetInvites(mode, releaseGifts);
  refreshAdmin();
  return { error: null };
}

// ---------------------------------------------------------------- tables

export async function addTable() {
  await requireHost();
  const table = await getStore().addTable("Nova mesa", wedding.defaultTableCapacity);
  refreshAdmin();
  return table;
}

export async function updateTable(number: number, patch: { name?: string; capacity?: number }) {
  await requireHost();
  const clean: { name?: string; capacity?: number } = {};
  if (patch.name !== undefined) clean.name = patch.name.trim().slice(0, 60) || "Mesa";
  if (patch.capacity !== undefined) clean.capacity = Math.min(20, Math.max(2, Math.round(patch.capacity)));
  await getStore().updateTable(number, clean);
  refreshAdmin();
}

export async function removeTable(number: number) {
  await requireHost();
  await getStore().removeTable(number);
  refreshAdmin();
}

// ---------------------------------------------------------------- gifts

export async function addGift(title: string) {
  await requireHost();
  const clean = title.trim().slice(0, 120);
  if (!clean) return;
  await getStore().addGift(clean);
  refreshAdmin();
}

export async function renameGift(giftId: string, title: string) {
  await requireHost();
  const clean = title.trim().slice(0, 120);
  if (!clean) return;
  await getStore().renameGift(giftId, clean);
  refreshAdmin();
}

export async function releaseGift(giftId: string) {
  await requireHost();
  await getStore().releaseGift(giftId);
  refreshAdmin();
}

export async function removeGift(giftId: string) {
  await requireHost();
  await getStore().removeGift(giftId);
  refreshAdmin();
}

// ---------------------------------------------------------------- save the date

export async function removeDateSignup(id: string) {
  await requireHost();
  await getStore().removeDateSignup(id);
  refreshAdmin();
}
