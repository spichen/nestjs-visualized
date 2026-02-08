import dagre from "dagre";
import { Node, Edge } from "@xyflow/react";
import { ViewMode } from "./types";
import { DAGRE_CONFIG, NODE_DIMENSIONS } from "./constants";

export function applyDagreLayout(
  nodes: Node[],
  edges: Edge[],
  viewMode: ViewMode
): Node[] {
  if (nodes.length === 0) return nodes;

  const config = viewMode === "module" ? DAGRE_CONFIG.module : DAGRE_CONFIG.class;
  const dimensions = viewMode === "module" ? NODE_DIMENSIONS.module : NODE_DIMENSIONS.class;

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({
    rankdir: config.rankdir,
    nodesep: config.nodesep,
    ranksep: config.ranksep,
    marginx: 50,
    marginy: 50,
  });

  // Add nodes to dagre
  for (const node of nodes) {
    dagreGraph.setNode(node.id, {
      width: dimensions.width,
      height: dimensions.height,
    });
  }

  // Add edges to dagre
  for (const edge of edges) {
    dagreGraph.setEdge(edge.source, edge.target);
  }

  // Run layout
  dagre.layout(dagreGraph);

  // Apply positions back to nodes
  return nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (nodeWithPosition) {
      return {
        ...node,
        position: {
          x: nodeWithPosition.x - dimensions.width / 2,
          y: nodeWithPosition.y - dimensions.height / 2,
        },
      };
    }
    return node;
  });
}
