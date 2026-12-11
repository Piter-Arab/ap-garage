export default function CarDetailLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-10 w-36 rounded-xl bg-surface" />
        <div className="h-10 w-24 rounded-xl bg-surface" />
      </div>
      <div className="h-48 rounded-2xl border border-subtle bg-surface" />
      <div className="hidden h-18 rounded-2xl border border-subtle bg-surface md:block" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="h-80 rounded-2xl border border-subtle bg-surface" />
        <div className="hidden h-80 rounded-2xl border border-subtle bg-surface md:block" />
        <div className="hidden h-80 rounded-2xl border border-subtle bg-surface xl:block" />
      </div>
    </div>
  );
}
