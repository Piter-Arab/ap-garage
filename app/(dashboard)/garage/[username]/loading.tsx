export default function GarageLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-2xl border border-subtle bg-surface" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-72 rounded-2xl border border-subtle bg-surface" />
        <div className="h-72 rounded-2xl border border-subtle bg-surface" />
        <div className="hidden h-72 rounded-2xl border border-subtle bg-surface lg:block" />
      </div>
    </div>
  );
}
