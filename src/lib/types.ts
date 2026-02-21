// NestJS SerializedGraph types matching the exact output structure

export interface NodeMetadata {
  type: "module" | "provider" | "controller" | "injectable" | "middleware";
  subtype?: "guard" | "interceptor" | "pipe" | "filter";
  token?: string;
  scope?: "DEFAULT" | "REQUEST" | "TRANSIENT";
  global?: boolean;
  dynamic?: boolean;
  exported?: boolean;
  durable?: boolean;
  transient?: boolean;
  initTime?: number;
  internal?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  parent?: string;
  metadata: NodeMetadata;
}

export interface EdgeMetadata {
  type: "module-to-module" | "class-to-class";
  injectionType?: "constructor" | "property";
  sourceModuleName?: string;
  targetModuleName?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  metadata: EdgeMetadata;
}

export interface EntrypointMetadata {
  path?: string;
  requestMethod?: string;
  version?: string;
  key?: string;
  messagePattern?: unknown;
  extras?: Record<string, unknown>;
}

export interface Entrypoint {
  type: "http" | "websocket" | "microservice" | "graphql" | "grpc";
  methodName: string;
  className: string;
  metadata: EntrypointMetadata;
}

export interface EnhancerLink {
  nodeId: string;
  enhancerMetaHostClassName: string;
  methodName: string;
  subtype: "guard" | "interceptor" | "pipe" | "filter";
}

export interface Extras {
  orphanedEnhancers: EnhancerLink[];
  attachedEnhancers: EnhancerLink[];
}

export interface SerializedGraphJson {
  nodes: Record<string, GraphNode>;
  edges: Record<string, GraphEdge>;
  entrypoints: Record<string, Entrypoint[]>;
  extras?: Extras;
}

// Shared node data passed to React Flow custom node components
export interface FlowNodeData {
  label: string;
  metadata: NodeMetadata;
  colors: { bg: string; border: string; text: string };
  parent?: string;
  [key: string]: unknown;
}

// View modes for the graph
export type ViewMode = "module" | "class";

// Filter types
export type NodeTypeFilter = NodeMetadata["type"];
