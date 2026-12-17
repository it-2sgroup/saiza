"use client";

import dynamic from "next/dynamic";
import { Bone } from "../Skeletons";

// recharts loads in its own chunk, after the numbers and the table.
export const SalesChartLazy = dynamic(() => import("./SalesChart").then((m) => m.SalesChart), {
  ssr: false,
  loading: () => <Bone className="h-[280px] w-full rounded-lg" />,
});
