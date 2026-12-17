"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DISPLAY_COOKIE, displayCookieValue, isValidDisplayToken } from "@/lib/admin/displayToken";
import { getClientIp, isRateLimited, recordEvent } from "@/lib/admin/rate-limit";

export type UnlockState = { error: string | null };

export async function unlockDisplay(_prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const ip = await getClientIp();
  if (await isRateLimited("display_unlock", ip, 10, 15)) {
    return { error: "Nhập sai quá nhiều lần. Thử lại sau 15 phút." };
  }

  const code = String(formData.get("code") ?? "").trim();
  if (!isValidDisplayToken(code)) {
    await recordEvent("display_unlock", ip);
    return { error: "Mã không đúng." };
  }

  const value = displayCookieValue();
  if (!value) return { error: "Màn hình hiển thị chưa được bật trên máy chủ." };

  const jar = await cookies();
  jar.set(DISPLAY_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect("/display/don-hang");
}
