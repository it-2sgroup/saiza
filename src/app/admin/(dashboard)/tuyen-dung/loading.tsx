import { HeaderSkeleton, LoadingRegion, TableSkeleton } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải danh sách tin tuyển dụng…">
      <HeaderSkeleton />
      <TableSkeleton columns={4} />
    </LoadingRegion>
  );
}
