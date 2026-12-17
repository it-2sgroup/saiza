import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { JobForm } from "../JobForm";
import { updateJobPost } from "../actions";
import type { JobPost } from "@/lib/admin/types";

export default async function EditJobPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tuyển dụng" />;

  const supabase = await createClient();
  const { data } = await supabase.from("job_posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const job = data as JobPost;

  return (
    <div>
      <PageHeader
        title="Sửa tin tuyển dụng"
        description={job.title}
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tuyển dụng", href: "/admin/tuyen-dung" }, { label: "Sửa tin" }]}
      />
      <JobForm allowPublish={session.caps.canPublish} job={job} action={updateJobPost.bind(null, id)} />
    </div>
  );
}
