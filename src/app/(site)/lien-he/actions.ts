"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp, isRateLimited, recordEvent } from "@/lib/admin/rate-limit";

export type ContactFormState = { error: string | null; sent: boolean };

const MAX_SUBMISSIONS = 3;
const WINDOW_MINUTES = 10;

export async function submitContactForm(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const name = String(formData.get("contact-name") ?? "").trim();
  const phone = String(formData.get("contact-phone") ?? "").trim() || null;
  const email = String(formData.get("contact-email") ?? "").trim() || null;
  const region = String(formData.get("contact-region") ?? "").trim() || null;
  const message = String(formData.get("contact-message") ?? "").trim() || null;
  // Hidden field, invisible and unlabeled for real visitors — bots that
  // auto-fill every input tend to fill this in too. Pretend success without
  // writing anything so the bot doesn't learn the check exists.
  const honeypot = String(formData.get("company_website") ?? "").trim();

  if (honeypot) {
    return { error: null, sent: true };
  }

  if (!name) {
    return { error: "Vui lòng nhập tên.", sent: false };
  }
  if (!phone && !email) {
    return { error: "Vui lòng để lại số điện thoại hoặc email.", sent: false };
  }
  if (
    name.length > 120 ||
    (phone && phone.length > 30) ||
    (email && email.length > 200) ||
    (region && region.length > 120) ||
    (message && message.length > 4000)
  ) {
    return { error: "Nội dung quá dài, vui lòng rút gọn.", sent: false };
  }

  const ip = await getClientIp();
  if (await isRateLimited("contact_submit", ip, MAX_SUBMISSIONS, WINDOW_MINUTES)) {
    return { error: "Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau ít phút.", sent: false };
  }

  // Inserted by the server only: migration 0025 removes the public insert
  // policy, so the honeypot, rate limit and length checks above can no longer
  // be skipped by posting straight to the database with the public key.
  const { error } = await createAdminClient().from("contact_submissions").insert({ name, phone, email, region, message });

  if (error) {
    return { error: "Không gửi được, vui lòng thử lại sau.", sent: false };
  }

  await recordEvent("contact_submit", ip);

  return { error: null, sent: true };
}
