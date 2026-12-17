import { FormSkeleton, HeaderSkeleton, LoadingRegion } from "../../Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Đang mở biểu mẫu…">
      <HeaderSkeleton withAction={false} />
      <FormSkeleton />
    </LoadingRegion>
  );
}
