import type { ComponentProps } from "react"
import { Handle, Position, useConnection, useNodeConnections, useNodeId } from "@xyflow/react"
import { cn } from "cn"

export type Output = { id: string; side: Position } // side = where its dot sits

type Props = ComponentProps<"div"> & {
  selected?: boolean
  hasInput?: boolean
  outputs?: Output[]
}

export function FlowNodeShell({
  selected, hasInput = true, outputs = [{ id: "out", side: Position.Bottom }],
  className, children, ...rest
}: Props) {
  const nodeId = useNodeId()
  const connecting = useConnection((c) => c.inProgress && c.fromNode.id !== nodeId)
  const used = useNodeConnections({ handleType: "source" })

  return (
    <div
      {...rest}
      className={cn(
        "group relative flex items-center justify-center border-2 text-foreground",
        selected ? "border-sidebar-primary" : "border-border",
        className
      )}
    >
      {children}

      {/* Invisible target covering the node: drop an edge anywhere on it */}
      {hasInput && (
        <Handle
          type="target"
          id="in"
          position={Position.Top}
          className={cn(
            "!left-0 !top-0 !h-full !w-full !transform-none !rounded-[inherit] !border-0 !opacity-0",
            !connecting && "!pointer-events-none"
          )}
        />
      )}

      {/* One dot per logical output. Hidden once wired, back on hover */}
      {outputs.map((o) => (
        <Handle
          key={o.id}
          type="source"
          id={o.id}
          position={o.side}
          className={cn(
            "!h-2 !w-2 !border-0 !bg-primary",
            used.some((c) => c.sourceHandle === o.id) && "!opacity-0 group-hover:!opacity-100"
          )}
        />
      ))}
    </div>
  )
}