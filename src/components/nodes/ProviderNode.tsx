"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Settings, RefreshCw, Clock } from "lucide-react";
import { NodeMetadata } from "@/lib/types";

interface ProviderNodeData {
  label: string;
  metadata: NodeMetadata;
  colors: { bg: string; border: string; text: string };
}

function ProviderNodeComponent({ data, selected }: NodeProps) {
  const { label, metadata, colors } = data as unknown as ProviderNodeData;

  const scopeIcon = metadata.scope === "REQUEST"
    ? <RefreshCw size={10} />
    : metadata.scope === "TRANSIENT"
    ? <Clock size={10} />
    : null;

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-blue-500" />
      <div
        className={`px-3 py-2 rounded-lg border-2 transition-all ${
          selected ? "ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0a]" : ""
        }`}
        style={{
          backgroundColor: colors.bg,
          borderColor: colors.border,
        }}
      >
        <div className="flex items-center gap-2">
          <Settings size={16} style={{ color: colors.text }} />
          <span
            className="font-medium text-sm truncate max-w-[100px]"
            style={{ color: colors.text }}
            title={label}
          >
            {label}
          </span>
        </div>
        {metadata.scope && metadata.scope !== "DEFAULT" && (
          <div className="mt-1">
            <span
              className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1 w-fit"
              style={{ backgroundColor: `${colors.border}33`, color: colors.text }}
              title={`Scope: ${metadata.scope}`}
            >
              {scopeIcon}
              {metadata.scope}
            </span>
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-blue-500" />
    </>
  );
}

export const ProviderNode = memo(ProviderNodeComponent);
