import { HeaderSkeleton, LoadingRegion, TableSkeleton } from "../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang tải hộp thư liên hệ…">
      <HeaderSkeleton />
      <TableSkeleton columns={5} />
    </LoadingRegion>
  );
}
