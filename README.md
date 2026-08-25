# SkillGraph — Tech Career Explorer

A graph database application that maps tech skills, engineering roles, and companies — letting you explore career paths, skill gaps, and hidden connections through multi-hop graph traversals.

**Built for the Wexa AI take-home assignment using [CognoDB](https://console.cognodb.com) as the graph database layer.**

---

## Live Demo

> **[https://skillgraph.vercel.app](https://skillgraph.vercel.app)** *(deploy link goes here)*

---

## Why a Graph Database?

Career data is fundamentally relational in a non-tabular way. Consider what we need to answer:

| Question | Relational DB | Graph DB |
|---|---|---|
| "What skills connect Junior Dev to Staff Engineer?" | Multiple JOINs across 3+ tables, recursive CTE | `shortestPath()` — one line of Cypher |
| "Which skills co-occur most across roles?" | Self-join on a junction table | 2-hop traversal: `Skill←Role→Skill` |
| "What roles can I reach from mine with ≤2 skill changes?" | Recursive SQL, painful to write and tune | Variable-length path `[:REQUIRES*..4]` |
| "Which companies hire for roles that need Python AND Kubernetes?" | Multi-step JOIN chain | Single MATCH with two relationship hops |

A relational schema for this domain (skills, roles, companies, and their many-to-many relationships) would need at minimum 5 tables and produce deeply nested JOIN queries for the most interesting questions. A graph database makes the data model match the domain: nodes *are* things, edges *are* relationships.

---

## Data Model

```
(Company)-[:HIRES_FOR]->(Role)-[:REQUIRES]->(Skill)
```

### Nodes

| Label | Key Properties |
|---|---|
| `Skill` | `id`, `name`, `category`, `level`, `description` |
| `Role` | `id`, `name`, `level`, `avgSalary`, `description` |
| `Company` | `id`, `name`, `industry`, `size` |

### Relationships

| Type | From → To | Meaning |
|---|---|---|
| `REQUIRES` | `Role → Skill` | This role requires proficiency in this skill |
| `HIRES_FOR` | `Company → Role` | This company actively hires for this role |

### Diagram

```
┌─────────┐   HIRES_FOR   ┌──────┐   REQUIRES   ┌───────┐
│ Company │ ─────────────▶│ Role │ ────────────▶ │ Skill │
└─────────┘               └──────┘               └───────┘
   name                     name                   name
   industry                 level                  category
   size                     avgSalary              level
                            description            description
```

**Seed data:** 31 skills · 16 roles · 10 companies · ~120 relationships

---

## Features

- **Skill Explorer** — Browse all skills, filter by category, see which roles demand each one
- **Role Browser** — Every engineering role with required skills, hiring companies, and salary
- **Career Path Finder** — Shortest graph path between any two roles via `shortestPath()`, plus skill gap analysis and shared skills
- **Graph Visualizer** — Interactive force-directed canvas showing the live graph; click nodes to inspect, drag to explore
- **2-hop traversals** — "Related Skills" (Skill→Role→Skill) and "Related Roles" (Role→Skill→Role) throughout the UI

---

## Key Cypher Queries

### 1. Shortest career path between two roles (multi-hop traversal)
```cypher
MATCH (from:Role {id: $fromId}), (to:Role {id: $toId})
MATCH path = shortestPath((from)-[:REQUIRES*..6]-(to))
RETURN [node IN nodes(path) | {
  id: node.id, name: node.name, type: labels(node)[0]
}] AS pathNodes, length(path) AS hops
```
*This is the query a relational DB would find deeply awkward — variable-length path traversal across heterogeneous node types.*

### 2. Related skills via shared roles (2-hop)
```cypher
MATCH (s:Skill {id: $id})<-[:REQUIRES]-(r:Role)-[:REQUIRES]->(other:Skill)
WHERE other.id <> $id
RETURN DISTINCT other.id, other.name, count(r) AS sharedRoles
ORDER BY sharedRoles DESC LIMIT 10
```

### 3. Skill gap between two roles
```cypher
MATCH (to:Role {id: $toId})-[:REQUIRES]->(s:Skill)
WHERE NOT ((:Role {id: $fromId})-[:REQUIRES]->(s))
RETURN s.id, s.name, s.category, s.level
```

### 4. Most in-demand skills across all roles
```cypher
MATCH (r:Role)-[:REQUIRES]->(s:Skill)
RETURN s.name, count(r) AS demand
ORDER BY demand DESC LIMIT 10
```

### 5. Related roles via shared skills (2-hop)
```cypher
MATCH (r:Role {id: $id})-[:REQUIRES]->(s:Skill)<-[:REQUIRES]-(other:Role)
WHERE other.id <> $id
RETURN DISTINCT other.id, other.name, count(s) AS sharedSkills
ORDER BY sharedSkills DESC LIMIT 6
```

All queries use **parameterised Cypher** via the official Neo4j JavaScript driver — no string concatenation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Database | [CognoDB](https://console.cognodb.com) (openCypher over Bolt 5) |
| Driver | `neo4j-driver` 5.x (official Neo4j JS driver) |
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Graph viz | Custom force-directed canvas (no external lib) |
| Hosting | Vercel (free tier) |

---

## Setup & Running Locally

### 1. Provision a CognoDB instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free, no credit card)
2. Create a free **c0** instance and choose a region
3. Copy your `bolt+s://` URI and the generated password (shown once — save it immediately)

### 2. Clone & configure

```bash
git clone https://github.com/YOUR_USERNAME/skillgraph.git
cd skillgraph
cp .env.example .env.local
```

Edit `.env.local`:
```
NEO4J_URI=bolt+s://<your-instance-id>.databases.cognodb.cloud
NEO4J_USER=cognodb
NEO4J_PASSWORD=your_password_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Install dependencies

```bash
npm install
```

### 4. Seed the database

```bash
npm run seed
```

This loads 31 skills, 16 roles, 10 companies, and ~120 relationships into your CognoDB instance.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Set the same environment variables (`NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `NEXT_PUBLIC_BASE_URL`) in the Vercel project settings.

---

## Project Structure

```
skillgraph/
├── app/
│   ├── api/
│   │   ├── career-path/route.ts   # shortestPath query + skill gap
│   │   ├── graph/route.ts         # graph data for visualiser
│   │   ├── health/route.ts        # DB connectivity check
│   │   ├── roles/route.ts         # all roles
│   │   ├── roles/[id]/route.ts    # role detail + 2-hop related roles
│   │   ├── search/route.ts        # full-text search
│   │   ├── skills/route.ts        # all skills
│   │   ├── skills/[id]/route.ts   # skill detail + 2-hop related skills
│   │   └── stats/route.ts         # overview counts
│   ├── career-path/page.tsx       # Career Path Finder UI
│   ├── graph/page.tsx             # Graph Visualiser UI
│   ├── roles/[id]/page.tsx        # Role detail page
│   ├── roles/page.tsx             # Role browser
│   ├── skills/[id]/page.tsx       # Skill detail page
│   ├── skills/page.tsx            # Skill explorer
│   └── page.tsx                   # Homepage / overview
├── components/
│   ├── CategoryChip.tsx           # Coloured label chips
│   ├── EmptyState.tsx             # Empty state UI
│   ├── ErrorState.tsx             # Error state UI
│   ├── GraphCanvas.tsx            # Force-directed graph canvas
│   ├── LoadingSpinner.tsx         # Loading state UI
│   ├── Navbar.tsx                 # Top navigation
│   └── StatCard.tsx               # Stats dashboard card
├── lib/
│   ├── neo4j.ts                   # Driver singleton + runQuery helper
│   └── types.ts                   # Shared TypeScript types
├── scripts/
│   └── seed.mjs                   # Database seed script
├── .env.example                   # Environment variable template
└── README.md
```

---

## Screenshots

| Page | Description |
|---|---|
| Homepage | Stats overview, top skills, top-paying roles |
| Skills | Filterable grid of all 31 skills with category and role count |
| Skill Detail | Required roles + related skills via 2-hop traversal |
| Roles | Filterable grid of all 16 roles with salary |
| Role Detail | Skills by category, hiring companies, related roles |
| Career Path | Select two roles → see graph path, skill gap, shared skills |
| Graph | Interactive force-directed visualisation of the full graph |
