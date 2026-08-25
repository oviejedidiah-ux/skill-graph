"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import CategoryChip from "@/components/CategoryChip";

interface Skill {
  id: string;
  name: string;
  category: string;
  level: string;
  description: string;
  roleCount: number;
}

const CATEGORIES = ["All", "Language", "Frontend", "Backend", "DevOps", "Database", "Data & ML", "Architecture", "Soft Skills"];

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    fetch("/api/skills")
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(j.error);
        setSkills(j.data ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = skills.filter((s) => {
    const matchCat = filter === "All" || s.category === filter;
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text)] mb-2">Skills</h1>
        <p className="text-[var(--text-muted)]">
          Every technical skill in the graph, how many roles need it, and what it connects to.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          placeholder="Search skills…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === c
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingSpinner label="Loading skills from graph…" />}
      {error && <ErrorState message={error} retry={load} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No skills found"
          description={search ? `No skills match "${search}"` : "Try a different filter."}
          icon="⚡"
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            {filtered.length} skill{filtered.length !== 1 ? "s" : ""}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((skill) => (
              <Link
                key={skill.id}
                href={`/skills/${skill.id}`}
                className="group bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--skill)]/50 transition-all hover:bg-[var(--surface-2)]"
              >
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--skill)] transition-colors">
                    {skill.name}
                  </h2>
                  <div className="flex gap-1.5 flex-shrink-0 ml-2">
                    <CategoryChip label={skill.category} size="xs" />
                    <CategoryChip label={skill.level} variant="level" size="xs" />
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] mb-3 line-clamp-2">
                  {skill.description}
                </p>
                <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--role)]" />
                  <span>{skill.roleCount} role{skill.roleCount !== 1 ? "s" : ""} require this</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
