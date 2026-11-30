import { CardGridSkeleton } from "@/components/public/Skeletons";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
      <div className="mx-auto mb-12 max-w-xl space-y-3 text-center">
        <div className="mx-auto h-8 w-48 animate-pulse rounded-sm bg-pdn-sandal" />
        <div className="mx-auto h-4 w-72 animate-pulse rounded-sm bg-pdn-sandal" />
      </div>
      <CardGridSkeleton count={3} />
    </div>
  );
}
