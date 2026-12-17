import { Bone, HeaderSkeleton, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải danh sách nhân sự…">
      <HeaderSkeleton />
      <div className="mb-4 flex flex-wrap gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Bone key={i} className="h-10 w-28" />
        ))}
      </div>
      <Bone className="mb-5 h-11 w-full max-w-[560px]" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <Bone key={i} className="h-[68px] rounded-xl" />
        ))}
      </div>
    </LoadingRegion>
  );
}
