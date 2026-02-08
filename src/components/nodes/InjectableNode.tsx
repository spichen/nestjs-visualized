"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Shield, Layers, Filter, AlertTriangle } from "lucide-react";
import { NodeMetadata } from "@/lib/types";

interface InjectableNodeData {
  label: string;
  metadata: NodeMetadata;
  colors: { bg: string; border: string; text: string };
}

function getSubtypeIcon(subtype?: string) {
  switch (subtype) {
    case "guard":
      return Shield;
    case "interceptor":
      return Layers;
    case "pipe":
      return Filter;
    case "filter":
      return AlertTriangle;
    default:
      return Shield;
  }
}

function InjectableNodeComponent({ data, selected }: NodeProps) {
  const { label, metadata, colors } = data as unknown as InjectableNodeData;
  const Icon = getSubtypeIcon(metadata.subtype);

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-amber-500" />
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
          <Icon size={16} style={{ color: colors.text }} />
          <span
            className="font-medium text-sm truncate max-w-[100px]"
            style={{ color: colors.text }}
            title={label}
          >
            {label}
          </span>
        </div>
        {metadata.subtype && (
          <div className="mt-1">
            <span
              className="text-xs px-1.5 py-0.5 rounded capitalize"
              style={{ backgroundColor: `${colors.border}33`, color: colors.text }}
            >
              {metadata.subtype}
            </span>
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-500" />
    </>
  );
}

export const InjectableNode = memo(InjectableNodeComponent);
