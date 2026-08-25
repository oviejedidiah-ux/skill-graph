const colors: Record<string, string> = {
  Language:      "bg-blue-950/60 text-blue-300 border-blue-800/40",
  Frontend:      "bg-emerald-950/60 text-emerald-300 border-emerald-800/40",
  Backend:       "bg-violet-950/60 text-violet-300 border-violet-800/40",
  DevOps:        "bg-amber-950/60 text-amber-300 border-amber-800/40",
  Database:      "bg-cyan-950/60 text-cyan-300 border-cyan-800/40",
  "Data & ML":   "bg-red-950/60 text-red-300 border-red-800/40",
  Architecture:  "bg-indigo-950/60 text-indigo-300 border-indigo-800/40",
  "Soft Skills": "bg-green-950/60 text-green-300 border-green-800/40",
};

const levelColors: Record<string, string> = {
  beginner:     "bg-green-950/60 text-green-300 border-green-800/40",
  intermediate: "bg-yellow-950/60 text-yellow-300 border-yellow-800/40",
  advanced:     "bg-red-950/60 text-red-300 border-red-800/40",
};

interface ChipProps {
  label: string;
  variant?: "category" | "level";
  size?: "sm" | "xs";
}

export default function CategoryChip({ label, variant = "category", size = "sm" }: ChipProps) {
  const map = variant === "level" ? levelColors : colors;
  const cls = map[label] ?? "bg-slate-800 text-slate-300 border-slate-700";
  const px = size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs";
  return (
    <span className={`${px} rounded-full border font-medium ${cls}`}>
      {label}
    </span>
  );
}
