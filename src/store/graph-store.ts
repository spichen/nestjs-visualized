import { create } from "zustand";
import { Node, Edge } from "@xyflow/react";
import {
  SerializedGraphJson,
  ViewMode,
  GraphNode,
  NodeMetadata,
  Entrypoint,
} from "@/lib/types";
import { parseGraph, ParsedGraph } from "@/lib/parser";
import { transformGraph } from "@/lib/transformer";
import { applyDagreLayout } from "@/lib/layout";

interface GraphState {
  // Raw data
  rawGraph: SerializedGraphJson | null;
  parsedGraph: ParsedGraph | null;

  // React Flow data
  nodes: Node[];
  edges: Edge[];

  // View state
  viewMode: ViewMode;
  heatmapEnabled: boolean;
  showInternals: boolean;

  // Filter state
  searchQuery: string;
  typeFilters: Set<NodeMetadata["type"]>;

  // Selection state
  selectedNodeId: string | null;
  selectedNode: GraphNode | null;
  selectedEntrypoint: Entrypoint | null;

  // Layout tracking
  layoutVersion: number;

  // Actions
  setGraph: (json: SerializedGraphJson) => void;
  setViewMode: (mode: ViewMode) => void;
  setHeatmapEnabled: (enabled: boolean) => void;
  setShowInternals: (show: boolean) => void;
  setSearchQuery: (query: string) => void;
  toggleTypeFilter: (type: NodeMetadata["type"]) => void;
  clearTypeFilters: () => void;
  selectNode: (nodeId: string | null) => void;
  selectEntrypoint: (entrypoint: Entrypoint | null) => void;
  refreshLayout: () => void;
  clearGraph: () => void;
}

function computeFlowGraph(state: {
  parsedGraph: ParsedGraph | null;
  viewMode: ViewMode;
  showInternals: boolean;
  heatmapEnabled: boolean;
  searchQuery: string;
  typeFilters: Set<NodeMetadata["type"]>;
}): { nodes: Node[]; edges: Edge[] } {
  if (!state.parsedGraph) {
    return { nodes: [], edges: [] };
  }

  const transformed = transformGraph(state.parsedGraph, {
    viewMode: state.viewMode,
    showInternals: state.showInternals,
    heatmapEnabled: state.heatmapEnabled,
    searchQuery: state.searchQuery,
    typeFilters: state.typeFilters,
  });

  const layoutedNodes = applyDagreLayout(
    transformed.nodes,
    transformed.edges,
    state.viewMode
  );

  return { nodes: layoutedNodes, edges: transformed.edges };
}

export const useGraphStore = create<GraphState>((set, get) => ({
  // Initial state
  rawGraph: null,
  parsedGraph: null,
  nodes: [],
  edges: [],
  viewMode: "module",
  heatmapEnabled: false,
  showInternals: false,
  searchQuery: "",
  typeFilters: new Set(),
  selectedNodeId: null,
  selectedNode: null,
  selectedEntrypoint: null,
  layoutVersion: 0,

  // Actions
  setGraph: (json) => {
    const parsedGraph = parseGraph(json);
    const state = {
      ...get(),
      rawGraph: json,
      parsedGraph,
    };
    const { nodes, edges } = computeFlowGraph(state);
    set({
      rawGraph: json,
      parsedGraph,
      nodes,
      edges,
      selectedNodeId: null,
      selectedNode: null,
      selectedEntrypoint: null,
      layoutVersion: get().layoutVersion + 1,
    });
  },

  setViewMode: (mode) => {
    const state = { ...get(), viewMode: mode };
    const { nodes, edges } = computeFlowGraph(state);
    set({ viewMode: mode, nodes, edges, selectedNodeId: null, selectedNode: null, layoutVersion: get().layoutVersion + 1 });
  },

  setHeatmapEnabled: (enabled) => {
    const state = { ...get(), heatmapEnabled: enabled };
    const { nodes, edges } = computeFlowGraph(state);
    set({ heatmapEnabled: enabled, nodes, edges });
  },

  setShowInternals: (show) => {
    const state = { ...get(), showInternals: show };
    const { nodes, edges } = computeFlowGraph(state);
    set({ showInternals: show, nodes, edges, layoutVersion: get().layoutVersion + 1 });
  },

  setSearchQuery: (query) => {
    const state = { ...get(), searchQuery: query };
    const { nodes, edges } = computeFlowGraph(state);
    set({ searchQuery: query, nodes, edges, layoutVersion: get().layoutVersion + 1 });
  },

  toggleTypeFilter: (type) => {
    const newFilters = new Set(get().typeFilters);
    if (newFilters.has(type)) {
      newFilters.delete(type);
    } else {
      newFilters.add(type);
    }
    const state = { ...get(), typeFilters: newFilters };
    const { nodes, edges } = computeFlowGraph(state);
    set({ typeFilters: newFilters, nodes, edges, layoutVersion: get().layoutVersion + 1 });
  },

  clearTypeFilters: () => {
    const state = { ...get(), typeFilters: new Set<NodeMetadata["type"]>() };
    const { nodes, edges } = computeFlowGraph(state);
    set({ typeFilters: new Set(), nodes, edges, layoutVersion: get().layoutVersion + 1 });
  },

  selectNode: (nodeId) => {
    const { parsedGraph } = get();
    const selectedNode = nodeId && parsedGraph ? parsedGraph.nodes.get(nodeId) ?? null : null;
    set({ selectedNodeId: nodeId, selectedNode, selectedEntrypoint: null });
  },

  selectEntrypoint: (entrypoint) => {
    set({ selectedEntrypoint: entrypoint });
  },

  refreshLayout: () => {
    const state = get();
    const { nodes, edges } = computeFlowGraph(state);
    set({ nodes, edges, layoutVersion: get().layoutVersion + 1 });
  },

  clearGraph: () => {
    set({
      rawGraph: null,
      parsedGraph: null,
      nodes: [],
      edges: [],
      selectedNodeId: null,
      selectedNode: null,
      selectedEntrypoint: null,
    });
  },
}));
