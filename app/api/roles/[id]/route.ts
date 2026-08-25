import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const [roleResult, skillsResult, companiesResult, nextRolesResult] = await Promise.all([
      runQuery(
        `MATCH (r:Role {id: $id})
         RETURN r.id AS id, r.name AS name, r.level AS level,
                r.avgSalary AS avgSalary, r.description AS description`,
        { id }
      ),
      runQuery(
        `MATCH (r:Role {id: $id})-[:REQUIRES]->(s:Skill)
         RETURN s.id AS id, s.name AS name, s.category AS category, s.level AS level
         ORDER BY s.category, s.name`,
        { id }
      ),
      runQuery(
        `MATCH (c:Company)-[:HIRES_FOR]->(r:Role {id: $id})
         RETURN c.id AS id, c.name AS name, c.industry AS industry, c.size AS size`,
        { id }
      ),
      // 2-hop: roles that share skills with this role (career neighbors)
      runQuery(
        `MATCH (r:Role {id: $id})-[:REQUIRES]->(s:Skill)<-[:REQUIRES]-(other:Role)
         WHERE other.id <> $id
         RETURN DISTINCT other.id AS id, other.name AS name, other.level AS level,
                other.avgSalary AS avgSalary, count(s) AS sharedSkills
         ORDER BY sharedSkills DESC
         LIMIT 6`,
        { id }
      ),
    ]);

    if (roleResult.length === 0) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 });
    }

    const toNum = (v: unknown) =>
      typeof v === "object" && v !== null
        ? Number((v as { low: number }).low)
        : Number(v);

    return NextResponse.json({
      data: {
        role: { ...roleResult[0], avgSalary: toNum(roleResult[0].avgSalary) },
        skills: skillsResult,
        companies: companiesResult,
        relatedRoles: nextRolesResult.map((r) => ({
          ...r,
          avgSalary: toNum(r.avgSalary),
          sharedSkills: toNum(r.sharedSkills),
        })),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch role";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
