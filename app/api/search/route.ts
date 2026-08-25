import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/neo4j";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ data: { skills: [], roles: [] } });
  }

  try {
    const [skills, roles] = await Promise.all([
      runQuery(
        `MATCH (s:Skill)
         WHERE toLower(s.name) CONTAINS toLower($q)
            OR toLower(s.category) CONTAINS toLower($q)
         RETURN s.id AS id, s.name AS name, s.category AS category, s.level AS level
         LIMIT 8`,
        { q }
      ),
      runQuery(
        `MATCH (r:Role)
         WHERE toLower(r.name) CONTAINS toLower($q)
            OR toLower(r.level) CONTAINS toLower($q)
         RETURN r.id AS id, r.name AS name, r.level AS level, r.avgSalary AS avgSalary
         LIMIT 8`,
        { q }
      ),
    ]);

    const toNum = (v: unknown) =>
      v == null ? null :
      typeof v === "object" ? Number((v as { low: number }).low) : Number(v);

    return NextResponse.json({
      data: {
        skills,
        roles: roles.map((r) => ({ ...r, avgSalary: toNum(r.avgSalary) })),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
