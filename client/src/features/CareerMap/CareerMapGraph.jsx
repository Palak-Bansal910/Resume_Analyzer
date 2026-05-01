import { useMemo, useState } from "react";

export default function CareerMapGraph({ map }) {
  const [selected, setSelected] = useState(null);
  const layout = useMemo(() => buildLayout(map), [map]);
  if (!map) return null;

  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-ink/55 dark:text-white/55">Interactive Career Map</p>
          <h2 className="text-2xl font-bold">Skills → roles graph</h2>
        </div>
      </div>
      <div className="mt-4 overflow-hidden rounded-lg border border-ink/10 bg-[#f9fffc] dark:border-white/10 dark:bg-white/[0.03]">
        <svg className="h-[380px] w-full" viewBox="0 0 860 380" role="img">
          {layout.edges.map((edge) => (
            <line
              key={`${edge.source}-${edge.target}`}
              x1={layout.positions[edge.source]?.x}
              y1={layout.positions[edge.source]?.y}
              x2={layout.positions[edge.target]?.x}
              y2={layout.positions[edge.target]?.y}
              stroke="#35c99f"
              strokeOpacity="0.35"
              strokeWidth={edge.weight}
            />
          ))}
          {layout.nodes.map((node) => (
            <g key={node.id} onClick={() => setSelected(node)} className="cursor-pointer">
              <circle
                cx={node.x}
                cy={node.y}
                r={node.type === "role" ? 34 : 24}
                fill={node.type === "gap" ? "#ff7a59" : node.type === "role" ? "#17211f" : "#35c99f"}
                opacity={selected?.id === node.id ? 1 : 0.85}
              />
              <text x={node.x} y={node.y + 48} textAnchor="middle" className="fill-current text-[12px]">
                {node.label.slice(0, 18)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="mt-3 text-sm text-ink/60 dark:text-white/60">
        {selected ? `${selected.label}: ${selected.type} strength ${selected.strength}%` : map.prompt}
      </p>
    </section>
  );
}

function buildLayout(map) {
  if (!map) return { nodes: [], edges: [], positions: {} };
  const groups = {
    skill: map.nodes.filter((node) => node.type === "skill"),
    gap: map.nodes.filter((node) => node.type === "gap"),
    role: map.nodes.filter((node) => node.type === "role")
  };
  const place = (nodes, x, top, bottom) =>
    nodes.map((node, index) => ({
      ...node,
      x,
      y: top + ((bottom - top) / Math.max(1, nodes.length - 1)) * index
    }));
  const nodes = [...place(groups.skill, 120, 55, 320), ...place(groups.gap, 420, 70, 305), ...place(groups.role, 725, 55, 320)];
  const positions = Object.fromEntries(nodes.map((node) => [node.id, node]));
  return { nodes, edges: map.edges, positions };
}
