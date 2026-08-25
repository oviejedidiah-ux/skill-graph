import { NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET() {
  try {
    const [counts, topSkills, topRoles] = await Promise.all([
      runQuery(`
        MATCH (s:Skill) WITH count(s) AS skills
        MATCH (r:Role)  WITH skills, count(r) AS roles
        MATCH (c:Company) WITH skills, roles, count(c) AS companies
        MATCH ()-[rel]->() WITH skills, roles, companies, count(rel) AS relationships
        RETURN skills, roles, companies, relationships
      `),
      runQuery(`
        MATCH (r:Role)-[:REQUIRES]->(s:Skill)
        RETURN s.id AS id, s.name AS name, s.category AS category, count(r) AS demand
        ORDER BY demand DESC LIMIT 5
      `),
      runQuery(`
        MATCH (r:Role)
        RETURN r.id AS id, r.name AS name, r.level AS level, r.avgSalary AS avgSalary
        ORDER BY r.avgSalary DESC LIMIT 5
      `),
    ]);

    const toNum = (v: unknown) =>
      v == null ? 0 :
      typeof v === "object" ? Number((v as { low: number }).low) : Number(v);

    return NextResponse.json({
      data: {
        counts: counts[0]
          ? {
              skills: toNum(counts[0].skills),
              roles: toNum(counts[0].roles),
              companies: toNum(counts[0].companies),
              relationships: toNum(counts[0].relationships),
            }
          : { skills: 0, roles: 0, companies: 0, relationships: 0 },
        topSkills: topSkills.map((s) => ({ ...s, demand: toNum(s.demand) })),
        topRoles: topRoles.map((r) => ({ ...r, avgSalary: toNum(r.avgSalary) })),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch stats";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
