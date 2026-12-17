import { getSiteConfig } from "@/lib/content/site-config";
import { getI18n } from "@/lib/i18n/server";
import { phoneToTelHref } from "@/lib/phone";
import { FloatingContactMenu, type ContactItem } from "./FloatingContactMenu";

function isUsable(href: string) {
  return Boolean(href) && href !== "#";
}

export async function FloatingContact() {
  const [config, { t }] = await Promise.all([getSiteConfig(), getI18n()]);
  const items: ContactItem[] = [
    { id: "zalo", href: config.zaloUrl, label: t.floatingContact.zalo, external: true },
    { id: "phone", href: phoneToTelHref(config.phone), label: `${t.floatingContact.phone} ${config.phone}`, external: false },
    { id: "messenger", href: config.messengerUrl, label: t.floatingContact.messenger, external: true },
    { id: "tiktok", href: config.tiktokUrl, label: t.floatingContact.tiktok, external: true },
  ].filter((item) => isUsable(item.href)) as ContactItem[];

  if (items.length === 0) return null;
  return <FloatingContactMenu items={items} openLabel={t.floatingContact.open} closeLabel={t.floatingContact.close} />;
}
