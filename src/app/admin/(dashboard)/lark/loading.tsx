import { Bone, CardGridSkeleton, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải Lark…">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bone className="h-9 w-9 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Bone className="h-5 w-40" />
              <Bone className="h-3.5 w-56" />
            </div>
          </div>
          <div className="flex gap-2">
            <Bone className="h-11 w-36" />
            <Bone className="h-11 w-32" />
          </div>
        </div>
        <div className="flex gap-6 border-b border-line pb-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Bone key={i} className="h-4 w-20" />
          ))}
        </div>
        <CardGridSkeleton count={4} className="h-24" />
        <div className="flex flex-col gap-5 lg:flex-row">
          <Bone className="h-80 flex-1 rounded-xl" />
          <Bone className="h-80 w-full rounded-xl lg:w-[400px]" />
        </div>
      </div>
    </LoadingRegion>
  );
}
