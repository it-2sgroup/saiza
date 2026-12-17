import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { JobForm } from "../JobForm";
import { createJobPost } from "../actions";

export default async function NewJobPostPage() {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tuyển dụng" />;

  return (
    <div>
      <PageHeader
        title="Thêm tin tuyển dụng"
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tuyển dụng", href: "/admin/tuyen-dung" }, { label: "Thêm tin" }]}
      />
      <JobForm allowPublish={session.caps.canPublish} action={createJobPost} />
    </div>
  );
}
