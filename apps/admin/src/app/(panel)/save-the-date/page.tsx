import { HostDateSignups } from "@/components/admin/HostDateSignups";
import { spreadsheetUrl } from "@/lib/admin-view";
import { getStore } from "@wedding/core/data/store";
import { saveTheDateLink } from "@wedding/core/site";

/** Names and WhatsApp numbers left on the public save-the-date page. */
export default async function HostSaveTheDatePage() {
  const store = getStore();
  const [signups, invites] = await Promise.all([store.listDateSignups(), store.listInvites()]);
  // Who already has an invite, matched by WhatsApp number.
  const inviteByPhone = new Map(invites.filter((i) => i.phone).map((i) => [i.phone, i.label]));
  return (
    <HostDateSignups
      rows={signups.map((s) => ({ ...s, inviteLabel: inviteByPhone.get(s.phone) ?? null }))}
      pageLink={saveTheDateLink()}
      sheetUrl={spreadsheetUrl()}
    />
  );
}
