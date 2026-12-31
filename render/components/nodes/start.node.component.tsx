import { Position, type NodeProps } from "@xyflow/react"
import { FlowNodeShell } from "@/components/flow/nodeshell.flow.component"
import type { ComponentNode } from "@/lib/types/function.type.lib"

function StartNode({ selected }: NodeProps<ComponentNode>) {
  return (
    <FlowNodeShell
      selected={selected}
      hasInput={false}
      outputs={[{ id: "out", side: Position.Bottom }]}
      className="h-12 w-12 rounded-full bg-foreground/10"
    >
      <span className="font-sans text-xs">Start</span>
    </FlowNodeShell>
  )
}

export default StartNode