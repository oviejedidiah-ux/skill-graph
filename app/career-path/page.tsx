"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import CategoryChip from "@/components/CategoryChip";

interface Role { id: string; name: string; level: string; avgSalary: number; }
interface Skill { id: string; name: string; category: string; level: string; description?: string; }
interface PathNode { id: string; name: string; type: string; level?: string; avgSalary?: number; category?: string; }

interface PathData {
  path: PathNode[] | null;
  hops: number | null;
  skillGap: Skill[];
  sharedSkills: Skill[];
}

function CareerPathInner() {
  const searchParams = useSearchParams();
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [fromId, setFromId] = useState(searchParams.get("from") ?? "");
  const [toId, setToId] = useState(searchParams.get("to") ?? "");
  const [result, setResult] = useState<PathData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/roles")
      .then((r) => r.json())
      .then((j) => setRoles(j.data ?? []))
      .finally(() => setRolesLoading(false));
  }, []);

  const search = () => {
    if (!fromId || !toId) return;
    if (fromId === toId) { setError("Choose two different roles."); return; }
    setLoading(true);
    setError(null);
    setResult(null);
    fetch(`/api/career-path?from=${fromId}&to=${toId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.error) throw new Error(j.error);
        setResult(j.data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  // Auto-search if both params are in URL
  useEffect(() => {
    if (searchParams.get("from") && searchParams.get("to")) search();
    else if (searchParams.get("to") && fromId) search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles]);

  const fromRole = roles.find((r) => r.id === fromId);
  const toRole   = roles.find((r) => r.id === toId);

  const salaryDelta = fromRole && toRole
    ? toRole.avgSalary - fromRole.avgSalary
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text)] mb-2">Career Path Finder</h1>
        <p className="text-[var(--text-muted)]">
          Select two roles to see the shortest graph path between them, your skill gap, and shared skills.
          Powered by Cypher <code className="text-xs bg-[var(--surface-2)] px-1 rounded">shortestPath()</code> traversal.
        </p>
      </div>

      {/* Selector */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 mb-6">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs text-[var(--text-muted)] block mb-1.5">From role</label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              disabled={rolesLoading}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)] disabled:opacity-50"
            >
              <option value="">Select a role…</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name} ({r.level})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[var(--text-muted)] block mb-1.5">To role</label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              disabled={rolesLoading}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)] disabled:opacity-50"
            >
              <option value="">Select a role…</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name} ({r.level})</option>
              ))}
            </select>
          </div>
        </div>

        {salaryDelta !== null && (
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Salary delta:{" "}
            <span className={salaryDelta >= 0 ? "text-[var(--skill)]" : "text-red-400"}>
              {salaryDelta >= 0 ? "+" : ""}${salaryDelta.toLocaleString()}
            </span>
          </p>
        )}

        <button
          onClick={search}
          disabled={!fromId || !toId || loading}
          className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium text-sm hover:bg-[var(--accent)]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Computing path…" : "Find Path"}
        </button>
      </div>

      {loading && <LoadingSpinner label="Running shortestPath() on graph…" />}
      {error && <ErrorState message={error} />}

      {result && !loading && (
        <div className="space-y-6 animate-fade-in">
          {/* Path visualization */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                Graph Path
              </h2>
              {result.hops !== null && (
                <span className="text-xs px-2 py-1 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30">
                  {result.hops} hop{result.hops !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {result.path === null ? (
              <p className="text-sm text-[var(--text-muted)]">
                No path found between these roles. They may not be connected in the graph.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {result.path.map((node, i) => (
                  <div key={`${node.id}-${i}`} className="flex items-center gap-2">
                    <div
                      className={`px-3 py-1.5 rounded-lg border text-sm font-medium ${
                        node.type === "Role"
                          ? "bg-[var(--role)]/10 border-[var(--role)]/40 text-[var(--role)]"
                          : "bg-[var(--skill)]/10 border-[var(--skill)]/40 text-[var(--skill)]"
                      }`}
                    >
                      <span className="text-[10px] text-[var(--text-muted)] block">{node.type}</span>
                      {node.name}
                    </div>
                    {i < result.path!.length - 1 && (
                      <span className="text-[var(--text-muted)] text-sm">→</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Skill gap */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
              <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                Skill Gap
              </h2>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Skills you need to gain for the target role
              </p>
              {result.skillGap.length === 0 ? (
                <p className="text-sm text-[var(--skill)]">✓ No skill gap — you already have everything needed!</p>
              ) : (
                <div className="space-y-2">
                  {result.skillGap.map((s) => (
                    <Link
                      key={s.id}
                      href={`/skills/${s.id}`}
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                        <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                          {s.name}
                        </span>
                      </div>
                      <CategoryChip label={s.level} variant="level" size="xs" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Shared skills */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
              <h2 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                Shared Skills
              </h2>
              <p className="text-xs text-[var(--text-muted)] mb-4">
                Skills both roles require — your head start
              </p>
              {result.sharedSkills.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No skills in common.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {result.sharedSkills.map((s) => (
                    <Link
                      key={s.id}
                      href={`/skills/${s.id}`}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--skill)]/10 border border-[var(--skill)]/30 text-sm text-[var(--skill)] hover:bg-[var(--skill)]/20 transition-colors"
                    >
                      ✓ {s.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CareerPathPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading…" />}>
      <CareerPathInner />
    </Suspense>
  );
}
