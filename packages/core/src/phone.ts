/**
 * WhatsApp numbers. Invites are sent by WhatsApp, so every invite needs a number that WhatsApp can open.
 * Numbers are stored in international form ("+258841234567"); a local Mozambican number
 * ("84 123 4567") gets the +258 country code automatically.
 */
const DEFAULT_COUNTRY_CODE = "258";

/** Returns "+<country><number>" or null when the input can't be a WhatsApp number. */
export function normalizePhone(input: string): string | null {
  let value = input.trim();
  if (!value) return null;
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  const international = value.startsWith("+");
  let digits = value.replace(/\D/g, "");

  if (!international) {
    // Local Mozambican mobile numbers: 9 digits starting with 8 (82–87).
    if (digits.length === 9 && digits.startsWith("8")) digits = DEFAULT_COUNTRY_CODE + digits;
    // Already written with the country code but without "+".
    else if (!(digits.length === 12 && digits.startsWith(DEFAULT_COUNTRY_CODE))) return null;
  }
  if (digits.length < 8 || digits.length > 15) return null;
  if (digits.startsWith(DEFAULT_COUNTRY_CODE) && !/^2588[2-7]\d{7}$/.test(digits)) return null;
  return `+${digits}`;
}

/** "+258841234567" → "+258 84 123 4567" (other countries: "+<digits>"). */
export function formatPhone(phone: string): string {
  const m = /^\+258(\d{2})(\d{3})(\d{4})$/.exec(phone);
  return m ? `+258 ${m[1]} ${m[2]} ${m[3]}` : phone;
}

/** Digits only, as wa.me expects. */
export function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export const PHONE_HINT = "Ex.: 84 123 4567 ou +351 912 345 678";
export const PHONE_ERROR = "Número de WhatsApp inválido. Use 84 123 4567 ou o número com o código do país (+351…).";
