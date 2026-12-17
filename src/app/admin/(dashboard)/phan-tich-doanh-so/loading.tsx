import { Bone, HeaderSkeleton, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tổng hợp doanh số…">
      <HeaderSkeleton withAction={false} />
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Bone className="h-[92px] rounded-xl" />
          <Bone className="h-[92px] rounded-xl" />
          <Bone className="h-[92px] rounded-xl" />
        </div>
        <Bone className="h-[340px] rounded-xl" />
        <Bone className="h-[420px] rounded-xl" />
      </div>
    </LoadingRegion>
  );
}
