"use server";

import { getStore } from "@wedding/core/data/store";
import { PHONE_ERROR, normalizePhone } from "@wedding/core/phone";
import type { ActionResult } from "./guest";

const NAME_MAX_LENGTH = 80;

/**
 * Someone reserved the date on the public save-the-date page: keep their name and WhatsApp number
 * so the couple can send them the invitation later. `website` is a hidden field only bots fill in.
 */
export async function reserveDate(name: string, phone: string, website = ""): Promise<ActionResult> {
  const cleanName = name.replace(/\s+/g, " ").trim().slice(0, NAME_MAX_LENGTH);
  if (cleanName.length < 2) return { ok: false, error: "Escreva o seu nome." };
  const cleanPhone = normalizePhone(phone);
  if (!cleanPhone) return { ok: false, error: PHONE_ERROR };
  // Pretend it worked, so a bot learns nothing.
  if (website.trim()) return { ok: true, data: undefined };

  try {
    await getStore().addDateSignup(cleanName, cleanPhone);
  } catch {
    return { ok: false, error: "Não foi possível guardar agora. Tente outra vez daqui a pouco." };
  }
  return { ok: true, data: undefined };
}
