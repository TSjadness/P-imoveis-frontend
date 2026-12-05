import { Skeleton } from "@/components/ui/skeleton";

export function EditorSkeleton() {
  return (
    <div className="mx-auto max-w-7xl" aria-busy="true" aria-label="Carregando imóvel">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-10 w-96 max-w-full" />
      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <Skeleton className="h-[32rem] w-full xl:col-span-8" />
        <Skeleton className="h-96 w-full xl:col-span-4" />
      </div>
    </div>
  );
}
