import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <Container className="pt-12 pb-section" aria-busy="true">
      <Skeleton className="mb-4 h-4 w-40" />
      <Skeleton className="mb-12 h-12 w-full max-w-xl" />
      <Skeleton className="mb-14 aspect-[16/10] w-full rounded-card" />
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/3] rounded-card" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </Container>
  );
}
