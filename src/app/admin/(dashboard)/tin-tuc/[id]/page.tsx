import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../../PageHeader";
import { NoPermission } from "../../NoPermission";
import { NewsForm } from "../NewsForm";
import { updateNewsPost } from "../actions";
import type { NewsPost } from "@/lib/admin/types";

export default async function EditNewsPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tin tức" />;

  const supabase = await createClient();
  const { data } = await supabase.from("news_posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const post = data as NewsPost;

  return (
    <div>
      <PageHeader
        title="Sửa bài viết"
        description={post.title}
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tin tức", href: "/admin/tin-tuc" }, { label: "Sửa bài viết" }]}
      />
      <NewsForm allowPublish={session.caps.canPublish} post={post} action={updateNewsPost.bind(null, id)} />
    </div>
  );
}
