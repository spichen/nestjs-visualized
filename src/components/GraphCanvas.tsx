"use client";

import { Component, useCallback } from "react";
import type { ReactNode, ErrorInfo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useGraphStore } from "@/store/graph-store";
import { FlowNodeData } from "@/lib/types";
import {
  ModuleNode,
  ProviderNode,
  ControllerNode,
  InjectableNode,
} from "./nodes";

const nodeTypes = {
  moduleNode: ModuleNode,
  providerNode: ProviderNode,
  controllerNode: ControllerNode,
  injectableNode: InjectableNode,
};

class GraphErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("GraphCanvas error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#0a0a0a]">
          <div className="text-center max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-200 mb-2">
              Failed to render graph
            </h2>
            <p className="text-sm text-gray-400 mb-4">
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function GraphCanvasInner() {
  const nodes = useGraphStore((state) => state.nodes);
  const edges = useGraphStore((state) => state.edges);
  const layoutVersion = useGraphStore((state) => state.layoutVersion);
  const selectNode = useGraphStore((state) => state.selectNode);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_, node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        key={layoutVersion}
        defaultNodes={nodes}
        defaultEdges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        className="bg-[#0a0a0a]"
      >
        <Background color="#222" gap={20} size={1} />
        <Controls
          className="!bg-gray-800 !border-gray-700 !rounded-lg [&>button]:!bg-gray-800 [&>button]:!border-gray-700 [&>button]:!text-gray-300 [&>button:hover]:!bg-gray-700"
        />
        <MiniMap
          nodeColor={(node) => {
            const data = node.data as FlowNodeData;
            return data?.colors?.border || "#3b82f6";
          }}
          maskColor="rgba(0, 0, 0, 0.8)"
          className="!bg-gray-900 !border-gray-700 !rounded-lg"
        />
      </ReactFlow>
    </div>
  );
}

export function GraphCanvas() {
  return (
    <GraphErrorBoundary>
      <ReactFlowProvider>
        <GraphCanvasInner />
      </ReactFlowProvider>
    </GraphErrorBoundary>
  );
}
