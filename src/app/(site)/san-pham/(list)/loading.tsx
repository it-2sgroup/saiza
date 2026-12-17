import { Container } from "@/components/ui/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <Container className="pt-12 pb-section" aria-busy="true">
      <Skeleton className="mb-4 h-4 w-40" />
      <Skeleton className="mb-4 h-12 w-full max-w-xl" />
      <Skeleton className="mb-10 h-6 w-full max-w-2xl" />
      <div className="mb-8 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/4] rounded-card" />
        ))}
      </div>
    </Container>
  );
}
