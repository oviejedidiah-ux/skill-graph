"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import CategoryChip from "@/components/CategoryChip";

interface RoleDetail {
  role: { id: string; name: string; level: string; avgSalary: number; description: string };
  skills: { id: string; name: string; category: string; level: string }[];
  companies: { id: string; name: string; industry: string; size: string }[];
  relatedRoles: { id: string; name: string; level: string; avgSalary: number; sharedSkills: number }[];
}

export default function RoleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<RoleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetch(`/api/roles/${id}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(j.error);
        setData(j.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) return <LoadingSpinner label="Traversing graph…" />;
  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return null;

  const { role, skills, companies, relatedRoles } = data;

  // Group skills by category
  const byCategory: Record<string, typeof skills> = {};
  for (const s of skills) {
    if (!byCategory[s.category]) byCategory[s.category] = [];
    byCategory[s.category].push(s);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link href="/roles" className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] mb-6 inline-flex items-center gap-1 transition-colors">
        ← Back to Roles
      </Link>

      {/* Header */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-2">
          <h1 className="text-2xl font-bold text-[var(--text)]">{role.name}</h1>
          <CategoryChip label={role.level} variant="level" />
        </div>
        <p className="text-[var(--text-muted)] mb-4">{role.description}</p>
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Avg. Salary</p>
            <p className="text-xl font-mono font-bold text-[var(--skill)]">
              ${role.avgSalary.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Skills Required</p>
            <p className="text-xl font-bold text-[var(--text)]">{skills.length}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Companies Hiring</p>
            <p className="text-xl font-bold text-[var(--text)]">{companies.length}</p>
          </div>
        </div>
      </div>

      {/* Skills by category */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">
          Required Skills
        </h2>
        {Object.entries(byCategory).map(([cat, catSkills]) => (
          <div key={cat} className="mb-4 last:mb-0">
            <p className="text-xs text-[var(--text-muted)] mb-2">{cat}</p>
            <div className="flex flex-wrap gap-2">
              {catSkills.map((s) => (
                <Link
                  key={s.id}
                  href={`/skills/${s.id}`}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--skill)]/50 transition-colors text-sm text-[var(--text)]"
                >
                  {s.name}
                  <CategoryChip label={s.level} variant="level" size="xs" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Companies */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">
            Companies Hiring
          </h2>
          {companies.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No companies listed.</p>
          ) : (
            <div className="space-y-2">
              {companies.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--surface-2)]">
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">{c.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{c.industry}</p>
                  </div>
                  <span className="text-xs text-[var(--company)] bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-800/30">
                    {c.size}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related roles — 2-hop traversal */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
            Related Roles
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Roles that share skills with <strong className="text-[var(--text)]">{role.name}</strong> (2-hop traversal)
          </p>
          {relatedRoles.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No related roles found.</p>
          ) : (
            <div className="space-y-2">
              {relatedRoles.map((r) => (
                <Link
                  key={r.id}
                  href={`/roles/${r.id}`}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                      {r.name}
                    </span>
                    <CategoryChip label={r.level} variant="level" size="xs" />
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">{r.sharedSkills} shared</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex gap-3 flex-wrap">
        <Link
          href={`/career-path?to=${role.id}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent)]/90 transition-colors"
        >
          🗺 Plan path to this role
        </Link>
        <Link
          href={`/graph?focus=${role.id}&type=role`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text)] hover:border-[var(--accent)]/50 transition-colors"
        >
          🕸 View in Graph
        </Link>
      </div>
    </div>
  );
}
