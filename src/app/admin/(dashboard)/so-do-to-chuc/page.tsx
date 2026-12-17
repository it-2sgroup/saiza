import { getMyCapabilities } from "@/lib/admin/capabilities";
import { PageHeader } from "../PageHeader";
import { ORG_CHARTS, getOrgChartData } from "./data";
import { OrgChartTabs } from "./OrgChartTabs";

export default async function OrgChartPage() {
  const session = await getMyCapabilities();
  if (!session) {
    return <p className="text-ink-2">Bạn cần đăng nhập lại.</p>;
  }

  // Viewing is open to anyone with an admin login (same posture as Tổng
  // quan) — an org chart is only useful if everyone can see where they and
  // their colleagues sit. Editing (dragging boxes, renaming, assigning
  // people) is gated on canManageStaff, the same capability Nhân sự already
  // uses — maintaining the company structure is an HR/admin function, not
  // something every viewer should be able to rearrange.
  const canEdit = session.caps.canManageStaff;
  const charts = await Promise.all(
    ORG_CHARTS.map(async (c) => ({ ...c, data: await getOrgChartData(c.key) })),
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Sơ đồ tổ chức"
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Sơ đồ tổ chức" }]}
        description={
          canEdit
            ? "Kéo thả để sắp xếp, nối dây giữa các ô, bấm mũi tên dưới mỗi ô để xem/thêm thành viên."
            : "Bấm mũi tên dưới mỗi ô để xem thành viên."
        }
      />
      <OrgChartTabs charts={charts} canEdit={canEdit} />
    </div>
  );
}
