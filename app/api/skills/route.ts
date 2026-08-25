import { NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET() {
  try {
    // Get all skills with how many roles require them
    const records = await runQuery(`
      MATCH (s:Skill)
      OPTIONAL MATCH (r:Role)-[:REQUIRES]->(s)
      RETURN s.id AS id,
             s.name AS name,
             s.category AS category,
             s.level AS level,
             s.description AS description,
             count(r) AS roleCount
      ORDER BY roleCount DESC, s.name ASC
    `);

    const skills = records.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      level: r.level,
      description: r.description,
      roleCount: typeof r.roleCount === "object"
        ? Number((r.roleCount as { low: number }).low)
        : Number(r.roleCount),
    }));

    return NextResponse.json({ data: skills });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch skills";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
