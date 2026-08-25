import { NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET() {
  try {
    const records = await runQuery(`
      MATCH (r:Role)
      OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)
      RETURN r.id AS id,
             r.name AS name,
             r.level AS level,
             r.avgSalary AS avgSalary,
             r.description AS description,
             count(s) AS skillCount
      ORDER BY r.avgSalary DESC
    `);

    const roles = records.map((r) => ({
      id: r.id,
      name: r.name,
      level: r.level,
      avgSalary: typeof r.avgSalary === "object"
        ? Number((r.avgSalary as { low: number }).low)
        : Number(r.avgSalary),
      description: r.description,
      skillCount: typeof r.skillCount === "object"
        ? Number((r.skillCount as { low: number }).low)
        : Number(r.skillCount),
    }));

    return NextResponse.json({ data: roles });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch roles";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
