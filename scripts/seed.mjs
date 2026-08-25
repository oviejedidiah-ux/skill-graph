/**
 * Seed script for SkillGraph
 * Run: node scripts/seed.mjs
 * Requires: NEO4J_URI, NEO4J_PASSWORD in .env.local or environment
 */

import neo4j from "neo4j-driver";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env.local manually (no dotenv dependency needed)
try {
  const envPath = resolve(__dirname, "../.env.local");
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
} catch {
  // .env.local not found — rely on environment variables already set
}

const URI = process.env.NEO4J_URI;
const USER = process.env.NEO4J_USER ?? "cognodb";
const PASSWORD = process.env.NEO4J_PASSWORD;

if (!URI || !PASSWORD) {
  console.error("❌  Set NEO4J_URI and NEO4J_PASSWORD before running the seed script.");
  process.exit(1);
}

const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

// ─── Data ────────────────────────────────────────────────────────────────────

const skills = [
  // Languages
  { id: "skill-python",      name: "Python",           category: "Language",    level: "beginner",     description: "General-purpose scripting and data language" },
  { id: "skill-javascript",  name: "JavaScript",       category: "Language",    level: "beginner",     description: "The language of the web" },
  { id: "skill-typescript",  name: "TypeScript",       category: "Language",    level: "intermediate", description: "Typed superset of JavaScript" },
  { id: "skill-go",          name: "Go",               category: "Language",    level: "intermediate", description: "Fast, statically typed systems language" },
  { id: "skill-rust",        name: "Rust",             category: "Language",    level: "advanced",     description: "Memory-safe systems programming language" },
  { id: "skill-java",        name: "Java",             category: "Language",    level: "intermediate", description: "Enterprise-grade object-oriented language" },
  { id: "skill-sql",         name: "SQL",              category: "Language",    level: "beginner",     description: "Structured query language for relational databases" },
  // Frontend
  { id: "skill-react",       name: "React",            category: "Frontend",    level: "intermediate", description: "Component-based UI library" },
  { id: "skill-nextjs",      name: "Next.js",          category: "Frontend",    level: "intermediate", description: "Full-stack React framework" },
  { id: "skill-css",         name: "CSS / Tailwind",   category: "Frontend",    level: "beginner",     description: "Styling and design systems" },
  { id: "skill-graphql",     name: "GraphQL",          category: "Frontend",    level: "intermediate", description: "Query language for APIs" },
  // Backend
  { id: "skill-nodejs",      name: "Node.js",          category: "Backend",     level: "intermediate", description: "JavaScript runtime for server-side code" },
  { id: "skill-restapi",     name: "REST APIs",        category: "Backend",     level: "beginner",     description: "Designing and consuming HTTP REST services" },
  { id: "skill-microservices",name: "Microservices",   category: "Backend",     level: "advanced",     description: "Distributed service-oriented architecture" },
  { id: "skill-grpc",        name: "gRPC",             category: "Backend",     level: "advanced",     description: "High-performance RPC framework" },
  // Data & ML
  { id: "skill-ml",          name: "Machine Learning", category: "Data & ML",   level: "advanced",     description: "Statistical model training and inference" },
  { id: "skill-pandas",      name: "Pandas / NumPy",   category: "Data & ML",   level: "intermediate", description: "Data manipulation and numerical computing" },
  { id: "skill-spark",       name: "Apache Spark",     category: "Data & ML",   level: "advanced",     description: "Large-scale distributed data processing" },
  { id: "skill-llm",         name: "LLMs & Prompt Eng",category: "Data & ML",   level: "advanced",     description: "Working with large language models" },
  // Infra & DevOps
  { id: "skill-docker",      name: "Docker",           category: "DevOps",      level: "intermediate", description: "Container packaging and runtime" },
  { id: "skill-kubernetes",  name: "Kubernetes",       category: "DevOps",      level: "advanced",     description: "Container orchestration at scale" },
  { id: "skill-cicd",        name: "CI/CD",            category: "DevOps",      level: "intermediate", description: "Automated build, test, and deploy pipelines" },
  { id: "skill-terraform",   name: "Terraform",        category: "DevOps",      level: "advanced",     description: "Infrastructure as code" },
  { id: "skill-aws",         name: "AWS",              category: "DevOps",      level: "intermediate", description: "Amazon Web Services cloud platform" },
  // Databases
  { id: "skill-postgres",    name: "PostgreSQL",       category: "Database",    level: "intermediate", description: "Advanced open-source relational database" },
  { id: "skill-redis",       name: "Redis",            category: "Database",    level: "intermediate", description: "In-memory key-value store" },
  { id: "skill-neo4j",       name: "Graph Databases",  category: "Database",    level: "advanced",     description: "Neo4j, CognoDB, and graph data modeling" },
  { id: "skill-kafka",       name: "Kafka",            category: "Database",    level: "advanced",     description: "Distributed event streaming platform" },
  // Soft skills
  { id: "skill-sysdesign",   name: "System Design",    category: "Architecture",level: "advanced",     description: "Designing scalable distributed systems" },
  { id: "skill-leadership",  name: "Technical Leadership", category: "Soft Skills", level: "advanced", description: "Mentoring, roadmap ownership, cross-team influence" },
];

const roles = [
  { id: "role-junior-fe",    name: "Junior Frontend Engineer",    level: "Junior",    avgSalary: 75000,  description: "Builds UI components and integrates with APIs" },
  { id: "role-mid-fe",       name: "Frontend Engineer",           level: "Mid",       avgSalary: 105000, description: "Owns features end-to-end on the frontend" },
  { id: "role-senior-fe",    name: "Senior Frontend Engineer",    level: "Senior",    avgSalary: 145000, description: "Leads frontend architecture and mentors juniors" },
  { id: "role-junior-be",    name: "Junior Backend Engineer",     level: "Junior",    avgSalary: 80000,  description: "Implements services and maintains APIs" },
  { id: "role-mid-be",       name: "Backend Engineer",            level: "Mid",       avgSalary: 115000, description: "Designs and ships reliable backend services" },
  { id: "role-senior-be",    name: "Senior Backend Engineer",     level: "Senior",    avgSalary: 155000, description: "Defines backend architecture and drives reliability" },
  { id: "role-fullstack",    name: "Full Stack Engineer",         level: "Mid",       avgSalary: 120000, description: "Works across the entire stack, frontend to database" },
  { id: "role-devops",       name: "DevOps Engineer",             level: "Mid",       avgSalary: 125000, description: "Manages CI/CD, infrastructure, and deployments" },
  { id: "role-sre",          name: "Site Reliability Engineer",   level: "Senior",    avgSalary: 160000, description: "Ensures uptime, latency, and operational excellence" },
  { id: "role-data-eng",     name: "Data Engineer",               level: "Mid",       avgSalary: 125000, description: "Builds pipelines that move and transform data at scale" },
  { id: "role-ml-eng",       name: "ML Engineer",                 level: "Senior",    avgSalary: 165000, description: "Trains, deploys, and monitors ML models in production" },
  { id: "role-ai-eng",       name: "AI Engineer",                 level: "Senior",    avgSalary: 170000, description: "Integrates LLMs and AI capabilities into products" },
  { id: "role-staff",        name: "Staff Engineer",              level: "Staff",     avgSalary: 210000, description: "Cross-org technical leadership and architecture" },
  { id: "role-principal",    name: "Principal Engineer",          level: "Principal", avgSalary: 250000, description: "Company-wide technical vision and strategy" },
  { id: "role-em",           name: "Engineering Manager",         level: "Manager",   avgSalary: 185000, description: "Leads an engineering team, balances tech and people work" },
  { id: "role-architect",    name: "Solutions Architect",         level: "Senior",    avgSalary: 175000, description: "Designs end-to-end technical solutions for customers" },
];

// role id → skill ids it requires
const roleSkills = {
  "role-junior-fe":  ["skill-javascript","skill-react","skill-css","skill-restapi","skill-git"],
  "role-mid-fe":     ["skill-javascript","skill-typescript","skill-react","skill-nextjs","skill-css","skill-restapi","skill-graphql"],
  "role-senior-fe":  ["skill-typescript","skill-react","skill-nextjs","skill-css","skill-graphql","skill-sysdesign","skill-cicd"],
  "role-junior-be":  ["skill-python","skill-sql","skill-restapi","skill-git","skill-postgres"],
  "role-mid-be":     ["skill-python","skill-go","skill-sql","skill-restapi","skill-postgres","skill-redis","skill-docker"],
  "role-senior-be":  ["skill-go","skill-java","skill-sql","skill-microservices","skill-grpc","skill-postgres","skill-redis","skill-kafka","skill-docker","skill-sysdesign"],
  "role-fullstack":  ["skill-javascript","skill-typescript","skill-react","skill-nodejs","skill-restapi","skill-sql","skill-postgres","skill-docker"],
  "role-devops":     ["skill-docker","skill-kubernetes","skill-cicd","skill-terraform","skill-aws","skill-python","skill-go"],
  "role-sre":        ["skill-kubernetes","skill-docker","skill-cicd","skill-terraform","skill-aws","skill-go","skill-sysdesign","skill-kafka"],
  "role-data-eng":   ["skill-python","skill-sql","skill-spark","skill-kafka","skill-aws","skill-postgres","skill-pandas"],
  "role-ml-eng":     ["skill-python","skill-ml","skill-pandas","skill-spark","skill-sql","skill-docker","skill-kubernetes","skill-aws"],
  "role-ai-eng":     ["skill-python","skill-ml","skill-llm","skill-restapi","skill-docker","skill-aws","skill-pandas"],
  "role-staff":      ["skill-sysdesign","skill-leadership","skill-microservices","skill-go","skill-kubernetes","skill-kafka"],
  "role-principal":  ["skill-sysdesign","skill-leadership","skill-microservices","skill-grpc","skill-terraform","skill-kafka"],
  "role-em":         ["skill-leadership","skill-sysdesign","skill-cicd","skill-restapi"],
  "role-architect":  ["skill-sysdesign","skill-aws","skill-microservices","skill-restapi","skill-terraform","skill-neo4j","skill-kafka"],
};

// Add git as an implicit skill
skills.push({ id: "skill-git", name: "Git", category: "DevOps", level: "beginner", description: "Version control with Git and GitHub/GitLab" });

const companies = [
  { id: "co-stripe",    name: "Stripe",         industry: "Fintech",         size: "Large" },
  { id: "co-vercel",    name: "Vercel",          industry: "Developer Tools", size: "Mid-size" },
  { id: "co-datadog",   name: "Datadog",         industry: "Observability",   size: "Large" },
  { id: "co-openai",    name: "OpenAI",          industry: "AI",              size: "Mid-size" },
  { id: "co-shopify",   name: "Shopify",         industry: "E-commerce",      size: "Large" },
  { id: "co-linear",    name: "Linear",          industry: "Developer Tools", size: "Small" },
  { id: "co-figma",     name: "Figma",           industry: "Design Tools",    size: "Large" },
  { id: "co-confluent", name: "Confluent",       industry: "Data Streaming",  size: "Large" },
  { id: "co-mongodb",   name: "MongoDB",         industry: "Database",        size: "Large" },
  { id: "co-hugging",   name: "Hugging Face",    industry: "AI",              size: "Mid-size" },
];

// company → roles it hires for
const companyRoles = {
  "co-stripe":    ["role-mid-be","role-senior-be","role-sre","role-staff"],
  "co-vercel":    ["role-mid-fe","role-senior-fe","role-fullstack","role-devops"],
  "co-datadog":   ["role-devops","role-sre","role-senior-be","role-data-eng","role-staff"],
  "co-openai":    ["role-ml-eng","role-ai-eng","role-senior-be","role-principal"],
  "co-shopify":   ["role-mid-fe","role-mid-be","role-fullstack","role-data-eng","role-em"],
  "co-linear":    ["role-mid-fe","role-fullstack","role-devops"],
  "co-figma":     ["role-senior-fe","role-mid-be","role-sre","role-architect"],
  "co-confluent": ["role-senior-be","role-data-eng","role-sre","role-architect","role-staff"],
  "co-mongodb":   ["role-senior-be","role-architect","role-data-eng","role-principal"],
  "co-hugging":   ["role-ml-eng","role-ai-eng","role-data-eng","role-senior-be"],
};

// ─── Seed ─────────────────────────────────────────────────────────────────────

async function seed() {
  const session = driver.session();
  try {
    console.log("🔌  Connecting to CognoDB…");
    await driver.verifyConnectivity();
    console.log("✅  Connected.\n");

    console.log("🗑   Clearing existing data…");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("📦  Creating constraints…");
    await session.run("CREATE CONSTRAINT skill_id IF NOT EXISTS FOR (s:Skill) REQUIRE s.id IS UNIQUE");
    await session.run("CREATE CONSTRAINT role_id IF NOT EXISTS FOR (r:Role) REQUIRE r.id IS UNIQUE");
    await session.run("CREATE CONSTRAINT company_id IF NOT EXISTS FOR (c:Company) REQUIRE c.id IS UNIQUE");

    console.log("🌱  Seeding Skills…");
    for (const skill of skills) {
      await session.run(
        `MERGE (s:Skill {id: $id})
         SET s.name = $name, s.category = $category,
             s.level = $level, s.description = $description`,
        skill
      );
    }

    console.log("🌱  Seeding Roles…");
    for (const role of roles) {
      await session.run(
        `MERGE (r:Role {id: $id})
         SET r.name = $name, r.level = $level,
             r.avgSalary = $avgSalary, r.description = $description`,
        role
      );
    }

    console.log("🌱  Seeding Companies…");
    for (const company of companies) {
      await session.run(
        `MERGE (c:Company {id: $id})
         SET c.name = $name, c.industry = $industry, c.size = $size`,
        company
      );
    }

    console.log("🔗  Creating Role→Skill REQUIRES relationships…");
    for (const [roleId, skillIds] of Object.entries(roleSkills)) {
      for (const skillId of skillIds) {
        await session.run(
          `MATCH (r:Role {id: $roleId}), (s:Skill {id: $skillId})
           MERGE (r)-[:REQUIRES]->(s)`,
          { roleId, skillId }
        );
      }
    }

    console.log("🔗  Creating Company→Role HIRES_FOR relationships…");
    for (const [companyId, roleIds] of Object.entries(companyRoles)) {
      for (const roleId of roleIds) {
        await session.run(
          `MATCH (c:Company {id: $companyId}), (r:Role {id: $roleId})
           MERGE (c)-[:HIRES_FOR]->(r)`,
          { companyId, roleId }
        );
      }
    }

    // Verify
    const counts = await session.run(`
      MATCH (s:Skill) WITH count(s) AS skills
      MATCH (r:Role)  WITH skills, count(r) AS roles
      MATCH (c:Company) WITH skills, roles, count(c) AS companies
      MATCH ()-[rel]->() WITH skills, roles, companies, count(rel) AS rels
      RETURN skills, roles, companies, rels
    `);
    const row = counts.records[0];
    console.log("\n✨  Seed complete!");
    console.log(`   Skills:        ${row.get("skills")}`);
    console.log(`   Roles:         ${row.get("roles")}`);
    console.log(`   Companies:     ${row.get("companies")}`);
    console.log(`   Relationships: ${row.get("rels")}`);
  } finally {
    await session.close();
    await driver.close();
  }
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err.message);
  process.exit(1);
});
