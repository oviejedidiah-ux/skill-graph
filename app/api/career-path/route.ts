import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fromId = searchParams.get("from");
  const toId = searchParams.get("to");

  if (!fromId || !toId) {
    return NextResponse.json(
      { error: "Both 'from' and 'to' role IDs are required" },
      { status: 400 }
    );
  }

  if (fromId === toId) {
    return NextResponse.json(
      { error: "Source and target roles must be different" },
      { status: 400 }
    );
  }

  try {
    // Shortest path between two roles via shared skills (multi-hop graph traversal)
    // This is the query a relational DB would find deeply awkward
    const pathResult = await runQuery(
      `MATCH (from:Role {id: $fromId}), (to:Role {id: $toId})
       MATCH path = shortestPath((from)-[:REQUIRES*..6]-(to))
       RETURN [node IN nodes(path) | {
         id: CASE labels(node)[0]
               WHEN 'Role' THEN node.id
               ELSE node.id
             END,
         name: node.name,
         type: labels(node)[0],
         level: node.level,
         avgSalary: node.avgSalary,
         category: node.category
       }] AS pathNodes,
       length(path) AS hops`,
      { fromId, toId }
    );

    // Skill gap: skills the target role needs that the source role doesn't require
    const skillGapResult = await runQuery(
      `MATCH (to:Role {id: $toId})-[:REQUIRES]->(s:Skill)
       WHERE NOT ((:Role {id: $fromId})-[:REQUIRES]->(s))
       RETURN s.id AS id, s.name AS name, s.category AS category,
              s.level AS level, s.description AS description`,
      { fromId, toId }
    );

    // Shared skills between both roles
    const sharedSkillsResult = await runQuery(
      `MATCH (from:Role {id: $fromId})-[:REQUIRES]->(s:Skill)<-[:REQUIRES]-(to:Role {id: $toId})
       RETURN s.id AS id, s.name AS name, s.category AS category, s.level AS level`,
      { fromId, toId }
    );

    const toNum = (v: unknown) =>
      v == null ? null :
      typeof v === "object" ? Number((v as { low: number }).low) : Number(v);

    const pathNodes =
      pathResult.length > 0
        ? (pathResult[0].pathNodes as Array<Record<string, unknown>>).map((n) => ({
            ...n,
            avgSalary: toNum(n.avgSalary),
          }))
        : null;

    return NextResponse.json({
      data: {
        path: pathNodes,
        hops: pathResult.length > 0 ? toNum(pathResult[0].hops) : null,
        skillGap: skillGapResult,
        sharedSkills: sharedSkillsResult,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to compute career path";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
