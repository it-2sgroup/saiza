import { redirect } from "next/navigation";
import { hasDisplayAccess } from "@/lib/admin/displayToken";
import { UnlockForm } from "./UnlockForm";

// Lối tắt ngắn để gõ bằng điều khiển TV. TV đã nhập mã một lần (có cookie)
// thì chuyển thẳng sang /display/don-hang; chưa có thì hiện ô nhập mã.
// Không bao giờ đưa mã vào URL chuyển hướng: trước đây ai mở /tv cũng nhận
// được mã và đọc được dữ liệu đơn hàng.
export const dynamic = "force-dynamic";

export default async function TvShortcutPage() {
  if (await hasDisplayAccess(null)) redirect("/display/don-hang");
  return <UnlockForm />;
}
