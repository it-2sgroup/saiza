import { Bone, HeaderSkeleton, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải…">
      <HeaderSkeleton withAction={false} />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Bone key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    </LoadingRegion>
  );
}
