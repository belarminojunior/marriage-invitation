import type { EventSettings } from "../event";

export type Attendance = "yes" | "no" | "";

export interface InvitePerson {
  name: string;
  attendance: Attendance;
}

/** One personal invitation link, shared by one or more people (a couple, a family…). */
export interface Invite {
  id: string;
  /** Display name, e.g. "Família Machava". Defaults to the people's names. */
  label: string;
  people: InvitePerson[];
  tableNumber: number | null;
  phone: string;
  sentAt: string;
  openedAt: string;
  message: string;
}

export type InviteStatus = "new" | "sent" | "opened" | "accepted" | "declined";

export interface Gift {
  id: string;
  title: string;
  category: string;
  reservedBy: string;
  inviteId: string;
  reservedAt: string;
}

export interface SeatingTable {
  number: number;
  name: string;
  capacity: number;
}

/** Someone who reserved the date on the public save-the-date page, before getting an invite. */
export interface DateSignup {
  id: string;
  name: string;
  /** WhatsApp number in international form (see phone.ts). */
  phone: string;
  createdAt: string;
}

/** Most names the save-the-date page accepts, so a misused public form can't flood the sheet. */
export const MAX_DATE_SIGNUPS = 3000;

export type ResetMode = "progress" | "all";

export interface NewInvite {
  names: string[];
  /** WhatsApp number in international form (see phone.ts). */
  phone: string;
  label?: string;
  tableNumber?: number | null;
}

export interface InvitePatch {
  label?: string;
  /** Replaces the people on the invite (answers are kept by position). */
  names?: string[];
  tableNumber?: number | null;
  phone?: string;
  sentAt?: string;
  openedAt?: string;
  message?: string;
  attendance?: Attendance[];
}

export interface WeddingStore {
  listInvites(): Promise<Invite[]>;
  getInvite(id: string): Promise<Invite | null>;
  createInvite(input: NewInvite): Promise<Invite>;
  updateInvite(id: string, patch: InvitePatch): Promise<Invite>;
  /** Deletes the invite and frees any gift it had reserved. */
  deleteInvite(id: string): Promise<void>;
  /**
   * Starts over. "progress" keeps every invite (people, numbers, tables) but clears sent/opened dates,
   * answers and messages; "all" deletes every invite. Either way, `releaseGifts` frees reserved gifts.
   */
  resetInvites(mode: ResetMode, releaseGifts: boolean): Promise<void>;

  listGifts(): Promise<Gift[]>;
  addGift(title: string, category?: string): Promise<Gift>;
  /** Reserves a gift for an invite. Throws GiftTakenError if someone else already has it. */
  reserveGift(giftId: string, inviteId: string, reservedBy: string): Promise<Gift>;
  releaseGift(giftId: string): Promise<void>;
  renameGift(giftId: string, title: string): Promise<void>;
  removeGift(giftId: string): Promise<void>;

  /** The event details the couple fills in on the admin app ("Evento" tab of the sheet). */
  getEvent(): Promise<EventSettings>;
  updateEvent(patch: Partial<EventSettings>): Promise<EventSettings>;

  /** People who reserved the date on the save-the-date page, newest first. */
  listDateSignups(): Promise<DateSignup[]>;
  /** Adds someone. The same number twice updates that person's name instead of adding a second row. */
  addDateSignup(name: string, phone: string): Promise<DateSignup>;
  removeDateSignup(id: string): Promise<void>;

  listTables(): Promise<SeatingTable[]>;
  addTable(name: string, capacity: number): Promise<SeatingTable>;
  updateTable(number: number, patch: Partial<Omit<SeatingTable, "number">>): Promise<void>;
  /** Removes the table; invites seated there become unseated. */
  removeTable(number: number): Promise<void>;
}

export class GiftTakenError extends Error {
  constructor() {
    super("This gift has already been reserved by another guest.");
    this.name = "GiftTakenError";
  }
}

export class NotFoundError extends Error {
  constructor(what: string) {
    super(`${what} not found.`);
    this.name = "NotFoundError";
  }
}
