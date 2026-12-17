import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { NewsForm } from "../NewsForm";
import { createNewsPost } from "../actions";

export default async function NewNewsPostPage() {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tin tức" />;

  return (
    <div>
      <PageHeader
        title="Viết bài mới"
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tin tức", href: "/admin/tin-tuc" }, { label: "Viết bài mới" }]}
      />
      <NewsForm allowPublish={session.caps.canPublish} action={createNewsPost} />
    </div>
  );
}
