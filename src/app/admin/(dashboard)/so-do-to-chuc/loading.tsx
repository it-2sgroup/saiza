import { Bone, HeaderSkeleton, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải sơ đồ tổ chức…">
      <HeaderSkeleton withAction={false} />
      <div className="mb-3 flex gap-2">
        <Bone className="h-11 w-32" />
        <Bone className="h-11 w-32" />
      </div>
      <Bone className="h-[70vh] min-h-[480px] w-full rounded-xl" />
    </LoadingRegion>
  );
}
