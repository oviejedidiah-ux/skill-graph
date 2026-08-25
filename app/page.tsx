import Link from "next/link";
import StatCard from "@/components/StatCard";
import CategoryChip from "@/components/CategoryChip";

async function getStats() {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
    const res = await fetch(`${base}/api/stats`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const stats = await getStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-medium mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
          Powered by CognoDB graph database
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-[var(--text)] mb-4 leading-tight">
          Navigate your tech career{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]">
            through the graph
          </span>
        </h1>
        <p className="text-lg text-[var(--text-muted)] max-w-2xl mx-auto mb-8">
          Explore how skills, roles, and companies connect. Find skill gaps,
          discover career paths, and see which skills unlock the most
          opportunities — all powered by multi-hop graph traversals.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/career-path"
            className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium text-sm hover:bg-[var(--accent)]/90 transition-colors"
          >
            Find Career Path →
          </Link>
          <Link
            href="/graph"
            className="px-5 py-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] font-medium text-sm hover:border-[var(--accent)]/50 transition-colors"
          >
            Explore Graph
          </Link>
        </div>
      </div>

      {/* Stats */}
      {stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          <StatCard label="Skills mapped" value={stats.counts.skills}   icon="⚡" />
          <StatCard label="Roles indexed" value={stats.counts.roles}    icon="🎯" />
          <StatCard label="Companies"     value={stats.counts.companies} icon="🏢" />
          <StatCard label="Relationships" value={stats.counts.relationships} icon="🔗" sub="edges in graph" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
          {["Skills mapped","Roles indexed","Companies","Relationships"].map((l) => (
            <div key={l} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 animate-pulse">
              <div className="h-7 w-16 bg-[var(--surface-2)] rounded mb-2" />
              <div className="h-4 w-24 bg-[var(--surface-2)] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Feature cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-14">
        {[
          {
            href: "/skills",
            icon: "⚡",
            title: "Skill Explorer",
            desc: "Browse all tech skills, see which roles demand them, and discover related skills through shared-role connections.",
            cta: "Explore skills",
          },
          {
            href: "/roles",
            icon: "🎯",
            title: "Role Browser",
            desc: "Every engineering role, its required skills, hiring companies, and neighboring roles you can naturally transition to.",
            cta: "Browse roles",
          },
          {
            href: "/career-path",
            icon: "🗺",
            title: "Career Path Finder",
            desc: "Pick two roles and instantly see the shortest graph path between them, your skill gap, and the skills you already share.",
            cta: "Plan your path",
          },
        ].map(({ href, icon, title, desc, cta }) => (
          <Link
            key={href}
            href={href}
            className="group bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--accent)]/50 transition-all hover:bg-[var(--surface-2)]"
          >
            <span className="text-3xl mb-4 block">{icon}</span>
            <h2 className="text-lg font-semibold text-[var(--text)] mb-2 group-hover:text-[var(--accent)] transition-colors">
              {title}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">{desc}</p>
            <span className="text-xs font-medium text-[var(--accent)]">{cta} →</span>
          </Link>
        ))}
      </div>

      {/* Top skills */}
      {stats?.topSkills?.length > 0 && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">
            Most In-Demand Skills
          </h3>
          <div className="flex flex-wrap gap-3">
            {stats.topSkills.map((s: { id: string; name: string; category: string; demand: number }) => (
              <Link
                key={s.id}
                href={`/skills/${s.id}`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--accent)]/50 transition-colors"
              >
                <span className="text-sm text-[var(--text)]">{s.name}</span>
                <CategoryChip label={s.category} size="xs" />
                <span className="text-xs text-[var(--text-muted)]">{s.demand} roles</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top roles */}
      {stats?.topRoles?.length > 0 && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
          <h3 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-4">
            Highest Paying Roles
          </h3>
          <div className="space-y-2">
            {stats.topRoles.map((r: { id: string; name: string; level: string; avgSalary: number }, i: number) => (
              <Link
                key={r.id}
                href={`/roles/${r.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--surface-2)] transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[var(--text-muted)] w-4">{i + 1}</span>
                  <span className="text-sm text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {r.name}
                  </span>
                  <CategoryChip label={r.level} variant="level" size="xs" />
                </div>
                <span className="text-sm font-mono text-[var(--skill)]">
                  ${r.avgSalary.toLocaleString()}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
