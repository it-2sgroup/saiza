import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { ProductForm } from "../ProductForm";
import { updateProduct } from "../actions";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return <NoPermission what="trang sửa sản phẩm" />;

  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <div>
      <PageHeader
        title="Sửa sản phẩm"
        description={data.name_vi as string}
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Sản phẩm", href: "/admin/san-pham" }, { label: "Sửa sản phẩm" }]}
      />
      <ProductForm product={data} action={updateProduct.bind(null, id)} />
    </div>
  );
}
