"use client";

import { useMemo } from "react";
import {
  Globe,
  Radio,
  Wifi,
  ChevronRight,
  Shield,
  Layers,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { useGraphStore } from "@/store/graph-store";
import { Entrypoint } from "@/lib/types";
import { HTTP_METHOD_COLORS } from "@/lib/constants";
import { getEnhancersForMethod } from "@/lib/parser";

function getEntrypointIcon(type: Entrypoint["type"]) {
  switch (type) {
    case "http":
      return Globe;
    case "websocket":
      return Wifi;
    case "microservice":
      return Radio;
    default:
      return Globe;
  }
}

export function EntrypointPanel() {
  const rawGraph = useGraphStore((state) => state.rawGraph);
  const selectedEntrypoint = useGraphStore((state) => state.selectedEntrypoint);
  const selectEntrypoint = useGraphStore((state) => state.selectEntrypoint);
  const selectNode = useGraphStore((state) => state.selectNode);
  const parsedGraph = useGraphStore((state) => state.parsedGraph);

  const entrypoints = useMemo(() => {
    if (!rawGraph?.entrypoints) return [];

    const all: { nodeId: string; entrypoint: Entrypoint }[] = [];
    for (const [nodeId, eps] of Object.entries(rawGraph.entrypoints)) {
      for (const ep of eps) {
        all.push({ nodeId, entrypoint: ep });
      }
    }
    return all;
  }, [rawGraph]);

  const enhancers = useMemo(() => {
    if (!rawGraph || !selectedEntrypoint) return null;
    return getEnhancersForMethod(
      rawGraph,
      selectedEntrypoint.className,
      selectedEntrypoint.methodName
    );
  }, [rawGraph, selectedEntrypoint]);

  if (entrypoints.length === 0) {
    return null;
  }

  return (
    <div className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-800">
        <h3 className="font-semibold text-gray-200">Entrypoints</h3>
        <p className="text-xs text-gray-500 mt-1">
          {entrypoints.length} endpoint{entrypoints.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-2">
          {entrypoints.map(({ nodeId, entrypoint }, idx) => {
            const Icon = getEntrypointIcon(entrypoint.type);
            const isSelected =
              selectedEntrypoint?.methodName === entrypoint.methodName &&
              selectedEntrypoint?.className === entrypoint.className &&
              selectedEntrypoint?.metadata.path === entrypoint.metadata.path;
            const method = entrypoint.metadata.requestMethod || "GET";
            const path = entrypoint.metadata.path || "/";

            return (
              <button
                key={`${nodeId}-${idx}`}
                onClick={() => {
                  selectEntrypoint(isSelected ? null : entrypoint);
                  // Find and select the controller node
                  if (parsedGraph) {
                    const node = parsedGraph.nodesByLabel.get(entrypoint.className);
                    if (node) selectNode(node.id);
                  }
                }}
                className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                  isSelected
                    ? "bg-gray-800 ring-1 ring-gray-700"
                    : "hover:bg-gray-800/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={14} className="text-gray-500" />
                  <span className="text-xs text-gray-500">
                    {entrypoint.className}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {entrypoint.type === "http" && (
                    <span
                      className="text-xs font-bold px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: `${HTTP_METHOD_COLORS[method] || "#6b7280"}22`,
                        color: HTTP_METHOD_COLORS[method] || "#6b7280",
                      }}
                    >
                      {method}
                    </span>
                  )}
                  <span className="text-sm text-gray-300 font-mono truncate">
                    {path}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {entrypoint.methodName}()
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Enhancer Chain */}
      {selectedEntrypoint && enhancers && (
        <div className="border-t border-gray-800 p-4">
          <h4 className="font-medium text-gray-300 text-sm mb-3">
            Enhancer Chain
          </h4>
          <div className="space-y-2">
            {/* Guards */}
            {enhancers.guards.length > 0 && (
              <div className="flex items-start gap-2">
                <Shield size={14} className="text-amber-500 mt-0.5" />
                <div>
                  <span className="text-xs text-gray-500">Guards</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {enhancers.guards.map((g, i) => (
                      <span
                        key={i}
                        className="text-xs px-1.5 py-0.5 bg-amber-900/30 text-amber-400 rounded"
                      >
                        {g.nodeId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Interceptors */}
            {enhancers.interceptors.length > 0 && (
              <div className="flex items-start gap-2">
                <Layers size={14} className="text-blue-500 mt-0.5" />
                <div>
                  <span className="text-xs text-gray-500">Interceptors</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {enhancers.interceptors.map((i, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-1.5 py-0.5 bg-blue-900/30 text-blue-400 rounded"
                      >
                        {i.nodeId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Pipes */}
            {enhancers.pipes.length > 0 && (
              <div className="flex items-start gap-2">
                <Filter size={14} className="text-emerald-500 mt-0.5" />
                <div>
                  <span className="text-xs text-gray-500">Pipes</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {enhancers.pipes.map((p, i) => (
                      <span
                        key={i}
                        className="text-xs px-1.5 py-0.5 bg-emerald-900/30 text-emerald-400 rounded"
                      >
                        {p.nodeId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Filters */}
            {enhancers.filters.length > 0 && (
              <div className="flex items-start gap-2">
                <AlertTriangle size={14} className="text-red-500 mt-0.5" />
                <div>
                  <span className="text-xs text-gray-500">Exception Filters</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {enhancers.filters.map((f, i) => (
                      <span
                        key={i}
                        className="text-xs px-1.5 py-0.5 bg-red-900/30 text-red-400 rounded"
                      >
                        {f.nodeId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Empty state */}
            {enhancers.guards.length === 0 &&
              enhancers.interceptors.length === 0 &&
              enhancers.pipes.length === 0 &&
              enhancers.filters.length === 0 && (
                <p className="text-xs text-gray-500">No enhancers attached</p>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
