import { NodeMetadata } from "./types";

type NodeColorScheme = { bg: string; border: string; text: string };

// Node colors by type
export const NODE_COLORS: Record<NodeMetadata["type"], NodeColorScheme> = {
  module: {
    bg: "#064e3b",
    border: "#10b981",
    text: "#a7f3d0",
  },
  provider: {
    bg: "#1e3a5f",
    border: "#3b82f6",
    text: "#93c5fd",
  },
  controller: {
    bg: "#4c1d95",
    border: "#8b5cf6",
    text: "#c4b5fd",
  },
  injectable: {
    bg: "#78350f",
    border: "#f59e0b",
    text: "#fcd34d",
  },
  middleware: {
    bg: "#831843",
    border: "#ec4899",
    text: "#f9a8d4",
  },
};

// Subtype colors for injectables (guards, pipes, etc.)
export const SUBTYPE_COLORS: Record<NonNullable<NodeMetadata["subtype"]>, NodeColorScheme> = {
  guard: {
    bg: "#78350f",
    border: "#f59e0b",
    text: "#fcd34d",
  },
  interceptor: {
    bg: "#1e40af",
    border: "#60a5fa",
    text: "#bfdbfe",
  },
  pipe: {
    bg: "#065f46",
    border: "#34d399",
    text: "#a7f3d0",
  },
  filter: {
    bg: "#7f1d1d",
    border: "#ef4444",
    text: "#fca5a5",
  },
};

// HTTP method colors for entrypoints
export const HTTP_METHOD_COLORS: Record<string, string> = {
  GET: "#10b981",
  POST: "#3b82f6",
  PUT: "#f59e0b",
  PATCH: "#8b5cf6",
  DELETE: "#ef4444",
  OPTIONS: "#6b7280",
  HEAD: "#6b7280",
};

// Heatmap colors for initTime (green -> yellow -> red)
export const HEATMAP_COLORS = {
  fast: "#10b981", // < 10ms
  medium: "#f59e0b", // 10-50ms
  slow: "#ef4444", // > 50ms
};

// Node dimensions
export const NODE_DIMENSIONS = {
  module: { width: 180, height: 60 },
  class: { width: 160, height: 50 },
};

// Dagre layout options
export const DAGRE_CONFIG = {
  module: {
    rankdir: "LR" as const,
    nodesep: 80,
    ranksep: 120,
  },
  class: {
    rankdir: "TB" as const,
    nodesep: 60,
    ranksep: 100,
  },
};

// Internal NestJS providers to filter
export const INTERNAL_PROVIDERS = [
  "ModuleRef",
  "ApplicationConfig",
  "Reflector",
  "HttpAdapterHost",
  "SerializedGraph",
  "DiscoveryService",
  "MetadataScanner",
  "REQUEST",
  "INQUIRER",
];
