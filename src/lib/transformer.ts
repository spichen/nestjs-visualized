import { Node, Edge } from "@xyflow/react";
import { ParsedGraph } from "./parser";
import { ViewMode, GraphNode, NodeMetadata, FlowNodeData } from "./types";
import {
  NODE_COLORS,
  SUBTYPE_COLORS,
  HEATMAP_COLORS,
  NODE_DIMENSIONS,
} from "./constants";

export interface TransformOptions {
  viewMode: ViewMode;
  showInternals: boolean;
  heatmapEnabled: boolean;
  searchQuery: string;
  typeFilters: Set<NodeMetadata["type"]>;
}

export interface TransformedGraph {
  nodes: Node[];
  edges: Edge[];
}

function getNodeColor(
  node: GraphNode,
  heatmapEnabled: boolean
): { bg: string; border: string; text: string } {
  if (heatmapEnabled && node.metadata.initTime !== undefined) {
    const initTime = node.metadata.initTime;
    if (initTime < 10) {
      return { bg: "#064e3b", border: HEATMAP_COLORS.fast, text: "#a7f3d0" };
    } else if (initTime < 50) {
      return { bg: "#78350f", border: HEATMAP_COLORS.medium, text: "#fcd34d" };
    } else {
      return { bg: "#7f1d1d", border: HEATMAP_COLORS.slow, text: "#fca5a5" };
    }
  }

  // Use subtype color if available
  if (node.metadata.subtype && SUBTYPE_COLORS[node.metadata.subtype]) {
    return SUBTYPE_COLORS[node.metadata.subtype];
  }

  return NODE_COLORS[node.metadata.type] || NODE_COLORS.provider;
}

function matchesSearch(node: GraphNode, query: string): boolean {
  if (!query) return true;
  const lowerQuery = query.toLowerCase();
  return (
    node.label.toLowerCase().includes(lowerQuery) ||
    (node.metadata.token?.toLowerCase().includes(lowerQuery) ?? false)
  );
}

function matchesTypeFilter(
  node: GraphNode,
  filters: Set<NodeMetadata["type"]>
): boolean {
  if (filters.size === 0) return true;
  return filters.has(node.metadata.type);
}

export function transformGraph(
  parsed: ParsedGraph,
  options: TransformOptions
): TransformedGraph {
  const { viewMode, showInternals, heatmapEnabled, searchQuery, typeFilters } =
    options;

  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const visibleNodeIds = new Set<string>();

  // Determine which nodes to show
  const sourceNodes =
    viewMode === "module" ? parsed.moduleNodes : parsed.classNodes;

  for (const node of sourceNodes) {
    // Skip internals if not showing
    if (!showInternals && parsed.internalNodeIds.has(node.id)) {
      continue;
    }

    // Apply search filter
    if (!matchesSearch(node, searchQuery)) {
      continue;
    }

    // Apply type filter
    if (!matchesTypeFilter(node, typeFilters)) {
      continue;
    }

    visibleNodeIds.add(node.id);

    const colors = getNodeColor(node, heatmapEnabled);
    const dimensions =
      viewMode === "module" ? NODE_DIMENSIONS.module : NODE_DIMENSIONS.class;

    const nodeData: FlowNodeData = {
      label: node.label,
      metadata: node.metadata,
      colors,
      parent: node.parent,
    };

    const flowNode: Node = {
      id: node.id,
      type: getNodeType(node),
      position: { x: 0, y: 0 }, // Will be set by layout
      data: nodeData,
      style: {
        width: dimensions.width,
        height: dimensions.height,
      },
    };

    nodes.push(flowNode);
  }

  // Filter edges to only include visible nodes
  const edgeType =
    viewMode === "module" ? "module-to-module" : "class-to-class";

  for (const [id, edge] of parsed.edges) {
    if (edge.metadata.type !== edgeType) continue;

    if (visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)) {
      const sourceNode = parsed.nodes.get(edge.source);
      const sourceColors = sourceNode
        ? getNodeColor(sourceNode, heatmapEnabled)
        : NODE_COLORS.provider;

      const flowEdge: Edge = {
        id,
        source: edge.source,
        target: edge.target,
        animated: true,
        style: {
          stroke: sourceColors.border,
          strokeWidth: 2,
        },
        data: {
          metadata: edge.metadata,
        },
      };

      edges.push(flowEdge);
    }
  }

  return { nodes, edges };
}

function getNodeType(node: GraphNode): string {
  switch (node.metadata.type) {
    case "module":
      return "moduleNode";
    case "controller":
      return "controllerNode";
    case "injectable":
      return "injectableNode";
    case "provider":
    default:
      return "providerNode";
  }
}
