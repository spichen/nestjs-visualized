"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  Search,
  Package,
  Settings,
  Route,
  Shield,
  Waypoints,
  X,
  ChevronRight,
  Clock,
  Globe,
  Zap,
  Tag,
} from "lucide-react";
import { useGraphStore } from "@/store/graph-store";
import { NodeMetadata } from "@/lib/types";
import { NODE_COLORS } from "@/lib/constants";

const TYPE_OPTIONS: { type: NodeMetadata["type"]; label: string; icon: typeof Package }[] = [
  { type: "module", label: "Modules", icon: Package },
  { type: "provider", label: "Providers", icon: Settings },
  { type: "controller", label: "Controllers", icon: Route },
  { type: "injectable", label: "Injectables", icon: Shield },
  { type: "middleware", label: "Middleware", icon: Waypoints },
];

export function Sidebar() {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searchQuery = useGraphStore((state) => state.searchQuery);
  const setSearchQuery = useGraphStore((state) => state.setSearchQuery);
  const typeFilters = useGraphStore((state) => state.typeFilters);
  const toggleTypeFilter = useGraphStore((state) => state.toggleTypeFilter);
  const clearTypeFilters = useGraphStore((state) => state.clearTypeFilters);
  const selectedNode = useGraphStore((state) => state.selectedNode);
  const selectNode = useGraphStore((state) => state.selectNode);
  const viewMode = useGraphStore((state) => state.viewMode);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        selectNode(null);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectNode]);

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col h-full overflow-hidden">
      {/* Search */}
      <div className="p-4 border-b border-gray-800">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nodes... (Ctrl+F)"
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Type Filters */}
      {viewMode === "class" && (
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-300">Filter by Type</span>
            {typeFilters.size > 0 && (
              <button
                onClick={clearTypeFilters}
                className="text-xs text-emerald-500 hover:text-emerald-400"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                onClick={() => toggleTypeFilter(type)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  typeFilters.has(type)
                    ? "text-white"
                    : "bg-gray-800 text-gray-400 hover:text-gray-200"
                }`}
                style={{
                  backgroundColor: typeFilters.has(type)
                    ? NODE_COLORS[type]?.border
                    : undefined,
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Node Details */}
      <div className="flex-1 overflow-auto">
        {selectedNode ? (
          <div className="p-4">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-200 break-all">
                  {selectedNode.label}
                </h3>
                <span
                  className="inline-block mt-1 text-xs px-2 py-0.5 rounded capitalize"
                  style={{
                    backgroundColor: NODE_COLORS[selectedNode.metadata.type]?.bg,
                    color: NODE_COLORS[selectedNode.metadata.type]?.text,
                  }}
                >
                  {selectedNode.metadata.subtype || selectedNode.metadata.type}
                </span>
              </div>
              <button
                onClick={() => selectNode(null)}
                className="p-1 text-gray-500 hover:text-gray-300"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {/* Token */}
              {selectedNode.metadata.token && (
                <div className="flex items-start gap-3">
                  <Tag size={16} className="text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-500 block">Token</span>
                    <span className="text-sm text-gray-300 break-all">
                      {selectedNode.metadata.token}
                    </span>
                  </div>
                </div>
              )}

              {/* Scope */}
              {selectedNode.metadata.scope && (
                <div className="flex items-start gap-3">
                  <Clock size={16} className="text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-500 block">Scope</span>
                    <span className="text-sm text-gray-300">
                      {selectedNode.metadata.scope}
                    </span>
                  </div>
                </div>
              )}

              {/* Init Time */}
              {selectedNode.metadata.initTime !== undefined && (
                <div className="flex items-start gap-3">
                  <Zap size={16} className="text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-500 block">Init Time</span>
                    <span className="text-sm text-gray-300">
                      {selectedNode.metadata.initTime}ms
                    </span>
                  </div>
                </div>
              )}

              {/* Flags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedNode.metadata.global && (
                  <span className="flex items-center gap-1 text-xs px-2 py-1 bg-emerald-900/50 text-emerald-400 rounded">
                    <Globe size={12} />
                    Global
                  </span>
                )}
                {selectedNode.metadata.dynamic && (
                  <span className="flex items-center gap-1 text-xs px-2 py-1 bg-amber-900/50 text-amber-400 rounded">
                    <Zap size={12} />
                    Dynamic
                  </span>
                )}
                {selectedNode.metadata.exported && (
                  <span className="text-xs px-2 py-1 bg-blue-900/50 text-blue-400 rounded">
                    Exported
                  </span>
                )}
                {selectedNode.metadata.durable && (
                  <span className="text-xs px-2 py-1 bg-violet-900/50 text-violet-400 rounded">
                    Durable
                  </span>
                )}
                {selectedNode.metadata.transient && (
                  <span className="text-xs px-2 py-1 bg-pink-900/50 text-pink-400 rounded">
                    Transient
                  </span>
                )}
              </div>

              {/* Parent Module */}
              {selectedNode.parent && (
                <div className="flex items-start gap-3 pt-2 border-t border-gray-800">
                  <Package size={16} className="text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-500 block">Parent Module</span>
                    <button
                      onClick={() => selectNode(selectedNode.parent!)}
                      className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                    >
                      {selectedNode.parent}
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-gray-500">
            <p className="text-sm">Click a node to see details</p>
            <p className="text-xs mt-1">Press Escape to deselect</p>
          </div>
        )}
      </div>
    </div>
  );
}
