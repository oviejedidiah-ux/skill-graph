interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  sub?: string;
}

export default function StatCard({ label, value, icon, sub }: StatCardProps) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 flex items-start gap-4">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-2xl font-bold text-[var(--text)]">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        <p className="text-sm font-medium text-[var(--text-muted)]">{label}</p>
        {sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
