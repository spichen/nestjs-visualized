"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Package, Globe, Zap } from "lucide-react";
import { NodeMetadata } from "@/lib/types";

interface ModuleNodeData {
  label: string;
  metadata: NodeMetadata;
  colors: { bg: string; border: string; text: string };
}

function ModuleNodeComponent({ data, selected }: NodeProps) {
  const { label, metadata, colors } = data as unknown as ModuleNodeData;

  return (
    <>
      <Handle type="target" position={Position.Left} className="!bg-emerald-500" />
      <div
        className={`px-4 py-3 rounded-lg border-2 transition-all ${
          selected ? "ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0a]" : ""
        }`}
        style={{
          backgroundColor: colors.bg,
          borderColor: colors.border,
        }}
      >
        <div className="flex items-center gap-2">
          <Package size={18} style={{ color: colors.text }} />
          <span
            className="font-medium text-sm truncate max-w-[120px]"
            style={{ color: colors.text }}
            title={label}
          >
            {label}
          </span>
        </div>
        <div className="flex gap-1 mt-1">
          {metadata.global && (
            <span
              className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1"
              style={{ backgroundColor: `${colors.border}33`, color: colors.text }}
              title="Global Module"
            >
              <Globe size={10} />
              Global
            </span>
          )}
          {metadata.dynamic && (
            <span
              className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1"
              style={{ backgroundColor: `${colors.border}33`, color: colors.text }}
              title="Dynamic Module"
            >
              <Zap size={10} />
              Dynamic
            </span>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-emerald-500" />
    </>
  );
}

export const ModuleNode = memo(ModuleNodeComponent);
