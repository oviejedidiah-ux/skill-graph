"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import CategoryChip from "@/components/CategoryChip";

interface SkillDetail {
  skill: { id: string; name: string; category: string; level: string; description: string };
  relatedSkills: { id: string; name: string; category: string; level: string; sharedRoles: number }[];
  roles: { id: string; name: string; level: string; avgSalary: number }[];
}

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<SkillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetch(`/api/skills/${id}`)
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

  const { skill, relatedSkills, roles } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link href="/skills" className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] mb-6 inline-flex items-center gap-1 transition-colors">
        ← Back to Skills
      </Link>

      {/* Header */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-2xl font-bold text-[var(--text)]">{skill.name}</h1>
          <div className="flex gap-2 flex-shrink-0">
            <CategoryChip label={skill.category} />
            <CategoryChip label={skill.level} variant="level" />
          </div>
        </div>
        <p className="text-[var(--text-muted)]">{skill.description}</p>
        <div className="mt-4 flex gap-4 text-sm">
          <span className="text-[var(--text-muted)]">
            <span className="text-[var(--role)] font-semibold">{roles.length}</span> roles require this skill
          </span>
          <span className="text-[var(--text-muted)]">
            <span className="text-[var(--skill)] font-semibold">{relatedSkills.length}</span> related skills
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Roles */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">
            Roles That Require This Skill
          </h2>
          {roles.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No roles found.</p>
          ) : (
            <div className="space-y-2">
              {roles.map((r) => (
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
                  <span className="text-xs font-mono text-[var(--skill)]">
                    ${r.avgSalary.toLocaleString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Related skills — 2-hop traversal result */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
            Related Skills
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Skills that appear alongside <strong className="text-[var(--text)]">{skill.name}</strong> in the same roles (2-hop graph traversal)
          </p>
          {relatedSkills.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No related skills found.</p>
          ) : (
            <div className="space-y-2">
              {relatedSkills.map((s) => (
                <Link
                  key={s.id}
                  href={`/skills/${s.id}`}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--skill)] flex-shrink-0" />
                    <span className="text-sm text-[var(--text)] group-hover:text-[var(--skill)] transition-colors">
                      {s.name}
                    </span>
                    <CategoryChip label={s.category} size="xs" />
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {s.sharedRoles} shared
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Graph CTA */}
      <div className="mt-6">
        <Link
          href={`/graph?focus=${skill.id}&type=skill`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text)] hover:border-[var(--accent)]/50 transition-colors"
        >
          <span>🕸</span> View in Graph
        </Link>
      </div>
    </div>
  );
}
