"use client";

import { useCallback, useSyncExternalStore } from "react";
import { whatsappDigits } from "@wedding/core/phone";
import type { HostInviteRow } from "./types";

/**
 * The WhatsApp message sent with each invite. The couple can edit it before a bulk send;
 * it is remembered in this browser. {nome}, {noivos} and {link} are filled in per invite.
 */
export const DEFAULT_MESSAGE =
  "Olá {nome}! Com muita alegria convidamos-vos para o casamento de {noivos}. Este é o vosso convite pessoal, com todos os detalhes e onde podem confirmar a presença: {link}";

const KEY = "wedding:whatsapp-message";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useMessageTemplate(): [string, (text: string) => void] {
  const template = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) || DEFAULT_MESSAGE,
    () => DEFAULT_MESSAGE,
  );
  const setTemplate = useCallback((text: string) => {
    if (text.trim() && text !== DEFAULT_MESSAGE) localStorage.setItem(KEY, text);
    else localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
  }, []);
  return [template, setTemplate];
}

export function fillMessage(template: string, row: HostInviteRow, coupleNames: string): string {
  return template.replaceAll("{nome}", row.label).replaceAll("{noivos}", coupleNames).replaceAll("{link}", row.link);
}

export function whatsappUrl(row: HostInviteRow, message: string): string {
  return `https://wa.me/${whatsappDigits(row.phone)}?text=${encodeURIComponent(message)}`;
}
