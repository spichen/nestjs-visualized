import { SerializedGraphJson, GraphNode, GraphEdge } from "./types";
import { INTERNAL_PROVIDERS } from "./constants";

export interface ParsedGraph {
  nodes: Map<string, GraphNode>;
  edges: Map<string, GraphEdge>;
  nodesByParent: Map<string, GraphNode[]>;
  nodesByLabel: Map<string, GraphNode>;
  moduleNodes: GraphNode[];
  classNodes: GraphNode[];
  internalNodeIds: Set<string>;
  raw: SerializedGraphJson;
}

export function validateGraph(json: unknown): json is SerializedGraphJson {
  if (!json || typeof json !== "object") {
    return false;
  }

  const graph = json as Record<string, unknown>;

  if (!graph.nodes || typeof graph.nodes !== "object") {
    return false;
  }

  if (!graph.edges || typeof graph.edges !== "object") {
    return false;
  }

  // Validate at least one node has required fields
  const nodes = Object.values(graph.nodes);
  if (nodes.length > 0) {
    const firstNode = nodes[0] as Record<string, unknown>;
    if (!firstNode.id || !firstNode.label || !firstNode.metadata) {
      return false;
    }
  }

  return true;
}

export function parseGraph(json: SerializedGraphJson): ParsedGraph {
  const nodes = new Map<string, GraphNode>();
  const edges = new Map<string, GraphEdge>();
  const nodesByParent = new Map<string, GraphNode[]>();
  const nodesByLabel = new Map<string, GraphNode>();
  const moduleNodes: GraphNode[] = [];
  const classNodes: GraphNode[] = [];
  const internalNodeIds = new Set<string>();

  // Parse nodes
  for (const [id, node] of Object.entries(json.nodes)) {
    nodes.set(id, node);
    nodesByLabel.set(node.label, node);

    // Check if internal
    const isInternal =
      node.metadata.internal ||
      INTERNAL_PROVIDERS.some(
        (p) =>
          node.label === p ||
          node.metadata.token === p ||
          node.label.includes("NEST_") ||
          node.label.startsWith("_")
      );

    if (isInternal) {
      internalNodeIds.add(id);
    }

    // Categorize by type
    if (node.metadata.type === "module") {
      moduleNodes.push(node);
    } else {
      classNodes.push(node);
    }

    // Group by parent module
    if (node.parent) {
      const siblings = nodesByParent.get(node.parent) || [];
      siblings.push(node);
      nodesByParent.set(node.parent, siblings);
    }
  }

  // Parse edges
  for (const [id, edge] of Object.entries(json.edges)) {
    edges.set(id, edge);
  }

  return {
    nodes,
    edges,
    nodesByParent,
    nodesByLabel,
    moduleNodes,
    classNodes,
    internalNodeIds,
    raw: json,
  };
}

export function getEntrypointsForNode(
  graph: SerializedGraphJson,
  nodeId: string
) {
  return graph.entrypoints[nodeId] || [];
}

export function getEnhancersForMethod(
  graph: SerializedGraphJson,
  className: string,
  methodName: string
) {
  const extras = graph.extras;
  if (!extras) return { guards: [], interceptors: [], pipes: [], filters: [] };

  const allEnhancers = [
    ...(extras.attachedEnhancers || []),
    ...(extras.orphanedEnhancers || []),
  ];

  const methodEnhancers = allEnhancers.filter(
    (e) =>
      e.enhancerMetaHostClassName === className && e.methodName === methodName
  );

  return {
    guards: methodEnhancers.filter((e) => e.subtype === "guard"),
    interceptors: methodEnhancers.filter((e) => e.subtype === "interceptor"),
    pipes: methodEnhancers.filter((e) => e.subtype === "pipe"),
    filters: methodEnhancers.filter((e) => e.subtype === "filter"),
  };
}
