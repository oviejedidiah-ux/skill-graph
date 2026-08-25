"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import type { GraphData, GraphNode } from "@/lib/types";

const GraphCanvas = dynamic(() => import("@/components/GraphCanvas"), {
  ssr: false,
  loading: () => <LoadingSpinner label="Loading graph renderer…" />,
});

interface NodeProps { node: GraphNode; onClose: () => void }

function NodePanel({ node, onClose }: NodeProps) {
  const p = node.properties;
  return (
    <div className="absolute bottom-16 right-4 w-64 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 shadow-xl animate-fade-in z-20">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-xs text-[var(--text-muted)] mb-0.5">{node.type}</p>
          <p className="text-sm font-semibold text-[var(--text)]">{node.label}</p>
        </div>
        <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)] text-xs">✕</button>
      </div>
      <div className="space-y-1 text-xs text-[var(--text-muted)]">
        {p.category ? <p>Category: <span className="text-[var(--text)]">{p.category}</span></p> : null}
        {p.level    ? <p>Level: <span className="text-[var(--text)]">{p.level}</span></p> : null}
        {p.avgSalary ? <p>Avg Salary: <span className="text-[var(--skill)]">${Number(p.avgSalary).toLocaleString()}</span></p> : null}
        {p.industry  ? <p>Industry: <span className="text-[var(--text)]">{p.industry}</span></p> : null}
      </div>
      <div className="mt-3 flex gap-2">
        {node.type === "Skill" && (
          <a href={`/skills/${node.id}`} className="text-xs text-[var(--accent)] hover:underline">View skill →</a>
        )}
        {node.type === "Role" && (
          <>
            <a href={`/roles/${node.id}`} className="text-xs text-[var(--accent)] hover:underline">View role →</a>
            <a href={`/career-path?to=${node.id}`} className="text-xs text-[var(--text-muted)] hover:underline">Plan path →</a>
          </>
        )}
      </div>
    </div>
  );
}

function GraphPageInner() {
  const searchParams = useSearchParams();
  const focus = searchParams.get("focus");
  const type  = searchParams.get("type");

  const [data, setData]         = useState<GraphData | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);
  const [selected, setSelected] = useState<GraphNode | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    const url = focus && type ? `/api/graph?focus=${focus}&type=${type}` : "/api/graph";
    fetch(url)
      .then((r) => r.json())
      .then((j) => { if (j.error) throw new Error(j.error); setData(j.data); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [focus, type]); // eslint-disable-line react-hooks/exhaustive-deps

  const legend = [
    { color: "#10b981", label: "Skill" },
    { color: "#6366f1", label: "Role" },
    { color: "#f59e0b", label: "Company" },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem-2.5rem)]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--border)] bg-[var(--bg)] flex-shrink-0">
        <div>
          <h1 className="text-base font-semibold text-[var(--text)]">
            Graph Explorer
            {focus ? <span className="ml-2 text-xs text-[var(--text-muted)] font-normal">· focused view</span> : null}
          </h1>
          {data ? (
            <p className="text-xs text-[var(--text-muted)]">
              {data.nodes.length} nodes · {data.edges.length} edges · drag to explore, click to inspect
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3">
            {legend.map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: l.color }} />
                <span className="text-xs text-[var(--text-muted)]">{l.label}</span>
              </div>
            ))}
          </div>
          {focus ? (
            <a href="/graph" className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors">Show all →</a>
          ) : null}
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg)]/80 z-10">
            <LoadingSpinner label="Fetching graph from CognoDB…" />
          </div>
        ) : null}
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <ErrorState message={error} retry={load} />
          </div>
        ) : null}
        {data && !loading ? <GraphCanvas data={data} onNodeClick={setSelected} /> : null}
      </div>

      {selected ? <NodePanel node={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}

export default function GraphPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading…" />}>
      <GraphPageInner />
    </Suspense>
  );
}
