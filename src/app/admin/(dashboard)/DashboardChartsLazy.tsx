"use client";

import dynamic from "next/dynamic";
import { Bone } from "./Skeletons";

// recharts is the heaviest client library on the overview page; it now loads
// in its own chunk after the numbers are already on screen.
export const DashboardChartsLazy = dynamic(() => import("./DashboardCharts").then((m) => m.DashboardCharts), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Bone className="h-[232px] rounded-xl" />
      <Bone className="h-[232px] rounded-xl" />
    </div>
  ),
});
