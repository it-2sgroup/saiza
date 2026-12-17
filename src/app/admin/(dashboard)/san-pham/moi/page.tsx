import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { ProductForm } from "../ProductForm";
import { createProduct } from "../actions";

export default async function NewProductPage() {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return <NoPermission what="trang thêm sản phẩm" />;

  return (
    <div>
      <PageHeader
        title="Thêm sản phẩm"
        description="Sản phẩm hiện trên website ngay khi lưu."
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Sản phẩm", href: "/admin/san-pham" }, { label: "Thêm sản phẩm" }]}
      />
      <ProductForm action={createProduct} />
    </div>
  );
}
