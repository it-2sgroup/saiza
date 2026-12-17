import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Xác thực nhẹ cho các trang /display/* — màn hình TV/box Android chạy
 * trình duyệt đời cũ, không đăng nhập lại qua form mỗi lần mất điện được.
 *
 * Hai cách được chấp nhận:
 * 1. Cookie `saiza_display` (httpOnly, 1 năm) — đặt một lần qua /tv sau khi
 *    nhập đúng mã DISPLAY_ORDERS_TOKEN. Cookie chỉ giữ bản băm của mã, nên
 *    đổi mã trên Vercel là mọi TV cũ phải nhập lại.
 * 2. `?token=` trên URL — giữ cho các TV đã cài sẵn đường dẫn cũ.
 *
 * Trước đây /tv tự chuyển hướng KÈM mã trong URL cho bất kỳ ai mở nó, nên
 * mã chẳng bảo vệ được gì. Giờ /tv chỉ đặt cookie khi người dùng gõ đúng mã.
 */
export const DISPLAY_COOKIE = "saiza_display";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function expectedToken(): string | null {
  return process.env.DISPLAY_ORDERS_TOKEN || null;
}

export function displayCookieValue(): string | null {
  const expected = expectedToken();
  return expected ? digest(`display:${expected}`).toString("hex") : null;
}

export function isValidDisplayToken(token: string | null | undefined): boolean {
  const expected = expectedToken();
  if (!expected || !token) return false;
  // Constant-time compare on equal-length digests.
  return timingSafeEqual(digest(token), digest(expected));
}

function isValidDisplayCookie(value: string | undefined): boolean {
  const expected = displayCookieValue();
  if (!expected || !value || value.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export async function hasDisplayAccess(token: string | null | undefined): Promise<boolean> {
  if (isValidDisplayToken(token)) return true;
  const jar = await cookies();
  return isValidDisplayCookie(jar.get(DISPLAY_COOKIE)?.value);
}
