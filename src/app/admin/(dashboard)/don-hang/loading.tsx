import { Bone, LoadingRegion } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải đơn hàng…">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-5 flex flex-col gap-2">
          <Bone className="h-7 w-56" />
          <Bone className="h-4 w-80" />
        </div>
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <Bone key={i} className="h-[104px] rounded-xl" />
          ))}
        </div>
        <div className="space-y-2.5">
          {Array.from({ length: 8 }, (_, i) => (
            <Bone key={i} className="h-[60px] rounded-xl" />
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
