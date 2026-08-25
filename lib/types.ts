export interface Skill {
  id: string;
  name: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  description: string;
}

export interface Role {
  id: string;
  name: string;
  level: string;
  avgSalary: number;
  description: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: string;
}

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: string;
}

export interface RoleNode {
  id: string;
  name: string;
  level: string;
  avgSalary: number;
}

export interface GraphNode {
  id: string;
  label: string;
  type: "Skill" | "Role" | "Company";
  properties: {
    category?: string | null;
    level?: string | null;
    avgSalary?: number | null;
    industry?: string | null;
    [key: string]: string | number | null | undefined;
  };
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
  properties?: Record<string, unknown>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface CareerPath {
  roles: RoleNode[];
  requiredSkills: SkillNode[];
  totalHops: number;
}

export interface SkillGap {
  skill: SkillNode;
  importance: number;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}
