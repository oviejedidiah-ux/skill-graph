import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const focus = searchParams.get("focus"); // optional: center on a node id
  const type = searchParams.get("type");   // optional: "skill" | "role"

  try {
    let nodeQuery: string;
    let edgeQuery: string;
    const params: Record<string, unknown> = {};

    if (focus && type === "skill") {
      // Subgraph centered on a skill: the skill, its roles, and those roles' other skills
      params.id = focus;
      nodeQuery = `
        MATCH (s:Skill {id: $id})
        OPTIONAL MATCH (r:Role)-[:REQUIRES]->(s)
        OPTIONAL MATCH (r)-[:REQUIRES]->(s2:Skill)
        WITH collect(DISTINCT s) + collect(DISTINCT r) + collect(DISTINCT s2) AS allNodes
        UNWIND allNodes AS n
        WITH DISTINCT n
        RETURN labels(n)[0] AS type, n.id AS id, n.name AS name,
               n.category AS category, n.level AS level, n.avgSalary AS avgSalary
        LIMIT 60
      `;
      edgeQuery = `
        MATCH (s:Skill {id: $id})
        OPTIONAL MATCH (r:Role)-[:REQUIRES]->(s)
        OPTIONAL MATCH (r)-[:REQUIRES]->(s2:Skill)
        WITH collect(DISTINCT {src: r.id, tgt: s.id}) +
             collect(DISTINCT {src: r.id, tgt: s2.id}) AS edges
        UNWIND edges AS e
        WITH DISTINCT e WHERE e.src IS NOT NULL AND e.tgt IS NOT NULL
        RETURN e.src AS source, e.tgt AS target, 'REQUIRES' AS type
        LIMIT 120
      `;
    } else if (focus && type === "role") {
      params.id = focus;
      nodeQuery = `
        MATCH (r:Role {id: $id})
        OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)
        OPTIONAL MATCH (c:Company)-[:HIRES_FOR]->(r)
        WITH collect(DISTINCT r) + collect(DISTINCT s) + collect(DISTINCT c) AS allNodes
        UNWIND allNodes AS n
        WITH DISTINCT n
        RETURN labels(n)[0] AS type, n.id AS id, n.name AS name,
               n.category AS category, n.level AS level,
               n.avgSalary AS avgSalary, n.industry AS industry
        LIMIT 60
      `;
      edgeQuery = `
        MATCH (r:Role {id: $id})
        OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)
        OPTIONAL MATCH (c:Company)-[:HIRES_FOR]->(r)
        WITH collect(DISTINCT {src: r.id, tgt: s.id, t: 'REQUIRES'}) +
             collect(DISTINCT {src: c.id, tgt: r.id, t: 'HIRES_FOR'}) AS edges
        UNWIND edges AS e
        WITH DISTINCT e WHERE e.src IS NOT NULL AND e.tgt IS NOT NULL
        RETURN e.src AS source, e.tgt AS target, e.t AS type
        LIMIT 120
      `;
    } else {
      // Overview graph: sample of all node types and relationships
      nodeQuery = `
        MATCH (n) WHERE n:Skill OR n:Role OR n:Company
        RETURN labels(n)[0] AS type, n.id AS id, n.name AS name,
               n.category AS category, n.level AS level,
               n.avgSalary AS avgSalary, n.industry AS industry
        LIMIT 80
      `;
      edgeQuery = `
        MATCH (a)-[rel]->(b)
        WHERE (a:Role OR a:Company) AND (b:Skill OR b:Role)
        RETURN a.id AS source, b.id AS target, type(rel) AS type
        LIMIT 150
      `;
    }

    const [nodeRecords, edgeRecords] = await Promise.all([
      runQuery(nodeQuery, params),
      runQuery(edgeQuery, params),
    ]);

    const toNum = (v: unknown) =>
      v == null ? null :
      typeof v === "object" ? Number((v as { low: number }).low) : Number(v);

    const nodes = nodeRecords.map((n) => ({
      id: String(n.id),
      label: String(n.name),
      type: String(n.type) as "Skill" | "Role" | "Company",
      properties: {
        category: n.category,
        level: n.level,
        avgSalary: toNum(n.avgSalary),
        industry: n.industry,
      },
    }));

    const nodeIds = new Set(nodes.map((n) => n.id));
    const edges = edgeRecords
      .filter((e) => nodeIds.has(String(e.source)) && nodeIds.has(String(e.target)))
      .map((e) => ({
        source: String(e.source),
        target: String(e.target),
        type: String(e.type),
      }));

    return NextResponse.json({ data: { nodes, edges } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch graph";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
