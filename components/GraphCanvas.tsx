"use client";

import { useEffect, useRef, useCallback } from "react";
import type { GraphData, GraphNode } from "@/lib/types";

interface Props {
  data: GraphData;
  onNodeClick?: (node: GraphNode) => void;
}

const TYPE_COLOR: Record<string, string> = {
  Skill:   "#10b981",
  Role:    "#6366f1",
  Company: "#f59e0b",
};

const TYPE_RADIUS: Record<string, number> = {
  Skill:   12,
  Role:    16,
  Company: 14,
};

interface SimNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pinned?: boolean;
}

interface SimEdge {
  source: SimNode;
  target: SimNode;
  type: string;
}

export default function GraphCanvas({ data, onNodeClick }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<{ nodes: SimNode[]; edges: SimEdge[]; running: boolean } | null>(null);
  const rafRef = useRef<number | null>(null);
  const dragRef = useRef<{ node: SimNode | null; offsetX: number; offsetY: number }>({
    node: null,
    offsetX: 0,
    offsetY: 0,
  });

  const getCanvas = () => canvasRef.current;

  // Build simulation from data
  const buildSim = useCallback((width: number, height: number) => {
    const nodeMap = new Map<string, SimNode>();

    const simNodes: SimNode[] = data.nodes.map((n, i) => {
      const angle = (i / data.nodes.length) * 2 * Math.PI;
      const r = Math.min(width, height) * 0.3;
      const node: SimNode = {
        ...n,
        x: width / 2 + r * Math.cos(angle) + (Math.random() - 0.5) * 40,
        y: height / 2 + r * Math.sin(angle) + (Math.random() - 0.5) * 40,
        vx: 0,
        vy: 0,
      };
      nodeMap.set(n.id, node);
      return node;
    });

    const simEdges: SimEdge[] = data.edges
      .map((e) => {
        const src = nodeMap.get(e.source);
        const tgt = nodeMap.get(e.target);
        if (!src || !tgt) return null;
        return { source: src, target: tgt, type: e.type };
      })
      .filter(Boolean) as SimEdge[];

    simRef.current = { nodes: simNodes, edges: simEdges, running: true };
  }, [data]);

  // Force-directed tick
  const tick = useCallback(() => {
    const sim = simRef.current;
    const canvas = getCanvas();
    if (!sim || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    const REPULSION = 3000;
    const SPRING_LENGTH = 100;
    const SPRING_K = 0.04;
    const DAMPING = 0.85;
    const CENTER_K = 0.008;

    // Apply forces
    for (const n of sim.nodes) {
      if (n.pinned) continue;
      // Center gravity
      n.vx += (W / 2 - n.x) * CENTER_K;
      n.vy += (H / 2 - n.y) * CENTER_K;

      // Repulsion
      for (const m of sim.nodes) {
        if (m === n) continue;
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist2 = dx * dx + dy * dy + 1;
        const force = REPULSION / dist2;
        n.vx += force * dx;
        n.vy += force * dy;
      }
    }

    // Spring attraction
    for (const e of sim.edges) {
      const dx = e.target.x - e.source.x;
      const dy = e.target.y - e.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (dist - SPRING_LENGTH) * SPRING_K;
      const fx = force * (dx / dist);
      const fy = force * (dy / dist);
      if (!e.source.pinned) { e.source.vx += fx; e.source.vy += fy; }
      if (!e.target.pinned) { e.target.vx -= fx; e.target.vy -= fy; }
    }

    // Integrate
    for (const n of sim.nodes) {
      if (n.pinned) continue;
      n.vx *= DAMPING;
      n.vy *= DAMPING;
      n.x += n.vx;
      n.y += n.vy;
      n.x = Math.max(20, Math.min(W - 20, n.x));
      n.y = Math.max(20, Math.min(H - 20, n.y));
    }

    // Draw
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = "#080d18";
    ctx.fillRect(0, 0, W, H);

    // Edges
    for (const e of sim.edges) {
      ctx.beginPath();
      ctx.moveTo(e.source.x, e.source.y);
      ctx.lineTo(e.target.x, e.target.y);
      ctx.strokeStyle = "rgba(99,102,241,0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Nodes
    for (const n of sim.nodes) {
      const color = TYPE_COLOR[n.type] ?? "#64748b";
      const radius = TYPE_RADIUS[n.type] ?? 10;

      // Glow
      const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius * 2.5);
      grd.addColorStop(0, color + "44");
      grd.addColorStop(1, "transparent");
      ctx.beginPath();
      ctx.arc(n.x, n.y, radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // Circle
      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color + "33";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = n.label.length > 14 ? n.label.slice(0, 13) + "…" : n.label;
      ctx.fillText(label, n.x, n.y + radius + 10);
    }

    if (sim.running) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight || 500;
      buildSim(canvas.width, canvas.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (simRef.current) simRef.current.running = false;
    };
  }, [data, buildSim, tick]);

  // Hit test
  const hitTest = (x: number, y: number): SimNode | null => {
    const sim = simRef.current;
    if (!sim) return null;
    for (const n of [...sim.nodes].reverse()) {
      const r = (TYPE_RADIUS[n.type] ?? 10) + 4;
      const dx = n.x - x;
      const dy = n.y - y;
      if (dx * dx + dy * dy <= r * r) return n;
    }
    return null;
  };

  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getPos(e);
    const node = hitTest(x, y);
    if (node) {
      node.pinned = true;
      dragRef.current = { node, offsetX: x - node.x, offsetY: y - node.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { node, offsetX, offsetY } = dragRef.current;
    if (!node) return;
    const { x, y } = getPos(e);
    node.x = x - offsetX;
    node.y = y - offsetY;
    node.vx = 0;
    node.vy = 0;
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { node } = dragRef.current;
    if (node) {
      const { x, y } = getPos(e);
      const dx = x - (node.x + dragRef.current.offsetX);
      const dy = y - (node.y + dragRef.current.offsetY);
      const moved = Math.sqrt(dx * dx + dy * dy);
      if (moved < 4 && onNodeClick) {
        onNodeClick(node);
      }
      node.pinned = false;
    }
    dragRef.current = { node: null, offsetX: 0, offsetY: 0 };
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    />
  );
}
