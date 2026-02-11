"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGraphStore } from "@/store/graph-store";
import { GraphCanvas } from "@/components/GraphCanvas";
import { Toolbar } from "@/components/Toolbar";
import { Sidebar } from "@/components/Sidebar";
import { EntrypointPanel } from "@/components/EntrypointPanel";
import { validateGraph } from "@/lib/parser";

export default function GraphPage() {
  const router = useRouter();
  const rawGraph = useGraphStore((state) => state.rawGraph);
  const setGraph = useGraphStore((state) => state.setGraph);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for API source on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("source");

    if (source === "api") {
      // Fetch graph from CLI server
      fetch("/api/graph")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch graph");
          return res.json();
        })
        .then((data) => {
          if (!validateGraph(data)) {
            throw new Error("Invalid graph format");
          }
          setGraph(data);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
    } else if (!useGraphStore.getState().rawGraph) {
      // No graph loaded and not from API, redirect to home
      router.push("/");
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, setGraph]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mx-auto mb-4" />
          <p className="text-gray-400">Loading graph...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠</div>
          <h1 className="text-xl font-semibold text-gray-200 mb-2">
            Failed to Load Graph
          </h1>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!rawGraph) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1">
          <GraphCanvas />
        </div>
        <EntrypointPanel />
        <Sidebar />
      </div>
    </div>
  );
}
