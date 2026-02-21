"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileJson, Clipboard, Play, AlertCircle } from "lucide-react";
import { useGraphStore } from "@/store/graph-store";
import { validateGraph } from "@/lib/parser";

const MAX_JSON_SIZE = 10 * 1024 * 1024; // 10 MB

function Divider() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 h-px bg-gray-700" />
      <span className="text-gray-500 text-sm">or</span>
      <div className="flex-1 h-px bg-gray-700" />
    </div>
  );
}

export function GraphUploader() {
  const router = useRouter();
  const setGraph = useGraphStore((state) => state.setGraph);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [jsonText, setJsonText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processJson = useCallback(
    (text: string) => {
      if (text.length > MAX_JSON_SIZE) {
        setError(`Input too large (${(text.length / 1024 / 1024).toFixed(1)} MB). Maximum size is 10 MB.`);
        return;
      }
      try {
        const json = JSON.parse(text);
        if (!validateGraph(json)) {
          setError(
            "Invalid graph format. Make sure you're using the SerializedGraph output from NestJS."
          );
          return;
        }
        setGraph(json);
        setError(null);
        router.push("/graph");
      } catch {
        setError("Invalid JSON. Please check the format and try again.");
      }
    },
    [setGraph, router]
  );

  const handleFileUpload = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        processJson(text);
      };
      reader.onerror = () => {
        setError("Failed to read file. Please try again.");
      };
      reader.readAsText(file);
    },
    [processJson]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && (file.type === "application/json" || file.name.endsWith(".json"))) {
        handleFileUpload(file);
      } else {
        setError("Please drop a JSON file.");
      }
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handlePaste = useCallback(() => {
    if (jsonText.trim()) {
      processJson(jsonText);
    }
  }, [jsonText, processJson]);

  const loadSample = useCallback(async () => {
    try {
      const response = await fetch("/sample-graph.json");
      if (!response.ok) throw new Error("Failed to load sample");
      const json = await response.json();
      setGraph(json);
      setError(null);
      router.push("/graph");
    } catch {
      setError("Failed to load sample graph.");
    }
  }, [setGraph, router]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Drag & Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-emerald-500 bg-emerald-500/10"
            : "border-gray-600 hover:border-gray-500 hover:bg-gray-900/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className="hidden"
        />
        <Upload
          size={48}
          className={`mx-auto mb-4 ${
            isDragging ? "text-emerald-500" : "text-gray-500"
          }`}
        />
        <p className="text-lg font-medium text-gray-300">
          Drop your graph.json here
        </p>
        <p className="text-sm text-gray-500 mt-2">
          or click to browse
        </p>
      </div>

      <Divider />

      {/* Paste JSON */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
          <Clipboard size={16} />
          Paste JSON
        </label>
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          placeholder='{"nodes": {...}, "edges": {...}, "entrypoints": {...}}'
          className="w-full h-40 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-200 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        <button
          onClick={handlePaste}
          disabled={!jsonText.trim()}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
        >
          <FileJson size={18} />
          Load JSON
        </button>
      </div>

      <Divider />

      {/* Load Sample */}
      <button
        onClick={loadSample}
        className="w-full py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
      >
        <Play size={18} />
        Load Sample Graph
      </button>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-800 rounded-lg">
          <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
