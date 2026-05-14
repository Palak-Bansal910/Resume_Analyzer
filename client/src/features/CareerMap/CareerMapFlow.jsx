import { useEffect, useMemo } from "react";
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

function layoutNodes(map) {
  if (!map?.nodes?.length) return [];
  const skills = map.nodes.filter((n) => n.type === "skill");
  const gaps = map.nodes.filter((n) => n.type === "gap");
  const roles = map.nodes.filter((n) => n.type === "role");

  const column = (items, x, width, top = 30) =>
    items.map((node, index, arr) => {
      const step = arr.length > 1 ? (320 - top) / (arr.length - 1) : 0;
      const label = `${node.label}\n${node.type} · ${node.strength ?? ""}%`;
      return {
        id: node.id,
        position: { x, y: top + step * index },
        data: { label },
        style: {
          width,
          fontSize: 11,
          borderRadius: 12,
          border: "1px solid rgba(23,33,31,0.12)",
          background:
            node.type === "gap"
              ? "rgba(255,122,89,0.15)"
              : node.type === "role"
                ? "rgba(23,33,31,0.92)"
                : "rgba(53,201,159,0.2)",
          color: node.type === "role" ? "#f6faf8" : "#17211f",
          whiteSpace: "pre-wrap",
          padding: 8
        }
      };
    });

  return [...column(skills, 20, 150), ...column(gaps, 220, 150), ...column(roles, 420, 170)];
}

function mapEdges(map) {
  if (!map?.edges?.length) return [];
  return map.edges.map((edge, index) => ({
    id: `e-${index}-${edge.source}-${edge.target}`,
    source: edge.source,
    target: edge.target,
    animated: true,
    style: { stroke: "#35c99f", strokeWidth: Math.min(4, 1 + (edge.weight || 1)) },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#35c99f" }
  }));
}

function FlowCanvas({ map }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const stableKey = useMemo(() => `${map?.nodes?.length}-${map?.edges?.length}`, [map]);

  useEffect(() => {
    if (!map?.nodes?.length) {
      setNodes([]);
      setEdges([]);
      return;
    }
    setNodes(layoutNodes(map));
    setEdges(mapEdges(map));
  }, [map, setNodes, setEdges, stableKey]);

  return (
    <ReactFlow
      fitView
      fitViewOptions={{ padding: 0.2 }}
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      proOptions={{ hideAttribution: true }}
    >
      <MiniMap pannable zoomable />
      <Controls />
      <Background gap={16} size={1} variant="dots" />
    </ReactFlow>
  );
}

export default function CareerMapFlow({ map }) {
  if (!map?.nodes?.length) {
    return null;
  }

  return (
    <section className="glass-panel p-5">
      <div className="mb-3">
        <p className="text-sm text-ink/55 dark:text-white/55">Interactive career map</p>
        <h2 className="text-2xl font-bold">Skills → gaps → roles</h2>
        <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{map.prompt}</p>
      </div>
      <div className="h-[420px] w-full overflow-hidden rounded-xl border border-ink/10 bg-[#f9fffc] dark:border-white/10 dark:bg-[#0b1210]">
        <ReactFlowProvider>
          <FlowCanvas map={map} />
        </ReactFlowProvider>
      </div>
    </section>
  );
}
