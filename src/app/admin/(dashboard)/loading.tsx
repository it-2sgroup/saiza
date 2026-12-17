import { Bone, CardGridSkeleton, LoadingRegion } from "./Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải trang tổng quan…">
      <div className="flex flex-col gap-8">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Bone className="h-7 w-72" />
            <Bone className="h-4 w-96 max-w-full" />
          </div>
          <Bone className="h-11 w-36" />
        </div>
        <CardGridSkeleton count={4} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Bone className="h-[232px] rounded-xl" />
          <Bone className="h-[232px] rounded-xl" />
        </div>
      </div>
    </LoadingRegion>
  );
}
