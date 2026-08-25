export default function LoadingSpinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-[var(--border)]" />
        <div className="absolute inset-0 rounded-full border-2 border-t-[var(--accent)] animate-spin" />
      </div>
      <p className="text-sm text-[var(--text-muted)]">{label}</p>
    </div>
  );
}
