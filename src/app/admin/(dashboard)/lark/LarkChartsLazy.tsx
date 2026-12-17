"use client";

import dynamic from "next/dynamic";
import { Bone } from "../Skeletons";

// recharts is only needed by admins (Thống kê tab, adoption donut), so it is
// split out of the Lark page's main bundle and fetched when first shown.
export const DashboardModalLazy = dynamic(() => import("./DashboardModal").then((m) => m.DashboardModal), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Bone className="h-24 rounded-xl" />
        <Bone className="h-24 rounded-xl" />
        <Bone className="h-24 rounded-xl" />
        <Bone className="h-24 rounded-xl" />
      </div>
      <Bone className="h-64 rounded-xl" />
    </div>
  ),
});

export const DonutCardLazy = dynamic(() => import("./DashboardModal").then((m) => m.DonutCard), {
  ssr: false,
  loading: () => <Bone className="h-[200px] rounded-xl" />,
});
