import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    // Get skill details + related skills (2-hop: skills that share a role)
    const [skillResult, relatedResult, rolesResult] = await Promise.all([
      runQuery(
        `MATCH (s:Skill {id: $id})
         RETURN s.id AS id, s.name AS name, s.category AS category,
                s.level AS level, s.description AS description`,
        { id }
      ),
      runQuery(
        // 2-hop traversal: Skill → Role → other Skill
        `MATCH (s:Skill {id: $id})<-[:REQUIRES]-(r:Role)-[:REQUIRES]->(other:Skill)
         WHERE other.id <> $id
         RETURN DISTINCT other.id AS id, other.name AS name,
                other.category AS category, other.level AS level,
                count(r) AS sharedRoles
         ORDER BY sharedRoles DESC
         LIMIT 10`,
        { id }
      ),
      runQuery(
        `MATCH (r:Role)-[:REQUIRES]->(s:Skill {id: $id})
         RETURN r.id AS id, r.name AS name, r.level AS level,
                r.avgSalary AS avgSalary
         ORDER BY r.avgSalary DESC`,
        { id }
      ),
    ]);

    if (skillResult.length === 0) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        skill: skillResult[0],
        relatedSkills: relatedResult.map((r) => ({
          ...r,
          sharedRoles: typeof r.sharedRoles === "object"
            ? Number((r.sharedRoles as { low: number }).low)
            : Number(r.sharedRoles),
        })),
        roles: rolesResult.map((r) => ({
          ...r,
          avgSalary: typeof r.avgSalary === "object"
            ? Number((r.avgSalary as { low: number }).low)
            : Number(r.avgSalary),
        })),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch skill";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
