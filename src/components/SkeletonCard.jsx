export default function SkeletonCard() {
  return (
    <div className="border border-[var(--color-border)] rounded-xl p-5 bg-white">
      <div className="skeleton h-5 w-24 mb-3" />
      <div className="skeleton h-4 w-40 mb-4" />
      <div className="skeleton h-3 w-full mb-2" />
      <div className="skeleton h-3 w-full mb-2" />
      <div className="skeleton h-3 w-3/4 mb-4" />
      <div className="flex gap-2">
        <div className="skeleton h-8 w-24 rounded-lg" />
        <div className="skeleton h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}
