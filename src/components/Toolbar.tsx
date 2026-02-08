"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Layers,
  Package,
  Thermometer,
  Eye,
  EyeOff,
  Download,
  Home,
  RefreshCw,
} from "lucide-react";
import { toPng } from "html-to-image";
import { useRouter } from "next/navigation";
import { useGraphStore } from "@/store/graph-store";
import { validateGraph } from "@/lib/parser";

export function Toolbar() {
  const router = useRouter();
  const [isCliMode, setIsCliMode] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const viewMode = useGraphStore((state) => state.viewMode);
  const setViewMode = useGraphStore((state) => state.setViewMode);
  const heatmapEnabled = useGraphStore((state) => state.heatmapEnabled);
  const setHeatmapEnabled = useGraphStore((state) => state.setHeatmapEnabled);
  const showInternals = useGraphStore((state) => state.showInternals);
  const setShowInternals = useGraphStore((state) => state.setShowInternals);
  const clearGraph = useGraphStore((state) => state.clearGraph);
  const setGraph = useGraphStore((state) => state.setGraph);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setIsCliMode(params.get("source") === "api");
  }, []);

  const handleExport = useCallback(async () => {
    const element = document.querySelector(".react-flow") as HTMLElement;
    if (!element) return;

    try {
      const dataUrl = await toPng(element, {
        backgroundColor: "#0a0a0a",
        quality: 1,
      });
      const link = document.createElement("a");
      link.download = "nestjs-graph.png";
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Failed to export:", error);
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/graph");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      if (validateGraph(data)) {
        setGraph(data);
      }
    } catch (error) {
      console.error("Failed to refresh graph:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [setGraph]);

  const handleGoHome = useCallback(() => {
    clearGraph();
    router.push("/");
  }, [clearGraph, router]);

  return (
    <div className="flex items-center gap-2 p-3 bg-gray-900 border-b border-gray-800">
      {/* Home/Refresh Button */}
      {isCliMode ? (
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors disabled:opacity-50"
          title="Refresh Graph"
        >
          <RefreshCw size={20} className={isRefreshing ? "animate-spin" : ""} />
        </button>
      ) : (
        <button
          onClick={handleGoHome}
          className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
          title="Load New Graph"
        >
          <Home size={20} />
        </button>
      )}

      <div className="w-px h-6 bg-gray-700 mx-1" />

      {/* View Mode Toggle */}
      <div className="flex bg-gray-800 rounded-lg p-1">
        <button
          onClick={() => setViewMode("module")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            viewMode === "module"
              ? "bg-emerald-600 text-white"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Package size={16} />
          Modules
        </button>
        <button
          onClick={() => setViewMode("class")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            viewMode === "class"
              ? "bg-blue-600 text-white"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Layers size={16} />
          Classes
        </button>
      </div>

      <div className="w-px h-6 bg-gray-700 mx-1" />

      {/* Heatmap Toggle */}
      <button
        onClick={() => setHeatmapEnabled(!heatmapEnabled)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
          heatmapEnabled
            ? "bg-orange-600 text-white"
            : "bg-gray-800 text-gray-400 hover:text-gray-200"
        }`}
        title="Toggle Init Time Heatmap"
      >
        <Thermometer size={16} />
        Heatmap
      </button>

      {/* Internals Toggle */}
      <button
        onClick={() => setShowInternals(!showInternals)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
          showInternals
            ? "bg-violet-600 text-white"
            : "bg-gray-800 text-gray-400 hover:text-gray-200"
        }`}
        title="Toggle Internal Providers"
      >
        {showInternals ? <Eye size={16} /> : <EyeOff size={16} />}
        Internals
      </button>

      <div className="flex-1" />

      {/* Export Button */}
      <button
        onClick={handleExport}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-gray-200 text-sm font-medium transition-colors"
        title="Export as PNG"
      >
        <Download size={16} />
        Export
      </button>
    </div>
  );
}
