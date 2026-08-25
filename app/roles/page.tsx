"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import CategoryChip from "@/components/CategoryChip";

interface Role {
  id: string;
  name: string;
  level: string;
  avgSalary: number;
  description: string;
  skillCount: number;
}

const LEVELS = ["All", "Junior", "Mid", "Senior", "Staff", "Principal", "Manager"];

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    fetch("/api/roles")
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(j.error);
        setRoles(j.data ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = roles.filter((r) => {
    const matchLevel = filter === "All" || r.level === filter;
    const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text)] mb-2">Roles</h1>
        <p className="text-[var(--text-muted)]">
          Every engineering role, its required skills, and which companies are hiring for it.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          placeholder="Search roles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] text-sm placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
        />
        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setFilter(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === l
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingSpinner label="Loading roles from graph…" />}
      {error && <ErrorState message={error} retry={load} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState title="No roles found" description={search ? `No roles match "${search}"` : "Try a different filter."} icon="🎯" />
      )}

      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="text-xs text-[var(--text-muted)] mb-4">{filtered.length} role{filtered.length !== 1 ? "s" : ""}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((role) => (
              <Link
                key={role.id}
                href={`/roles/${role.id}`}
                className="group bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--role)]/50 transition-all hover:bg-[var(--surface-2)]"
              >
                <div className="flex items-start justify-between mb-2">
                  <h2 className="text-base font-semibold text-[var(--text)] group-hover:text-[var(--role)] transition-colors pr-2">
                    {role.name}
                  </h2>
                  <CategoryChip label={role.level} variant="level" size="xs" />
                </div>
                <p className="text-xs text-[var(--text-muted)] mb-4 line-clamp-2">{role.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono font-semibold text-[var(--skill)]">
                    ${role.avgSalary.toLocaleString()}
                    <span className="text-xs text-[var(--text-muted)] font-sans font-normal"> /yr</span>
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {role.skillCount} skills
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
