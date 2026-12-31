import { Position, type NodeProps } from "@xyflow/react"
import { FlowNodeShell } from "@/components/flow/nodeshell.flow.component"
import { useComponentStore } from "@/lib/stores/componentInfo.store.lib"
import type { ComponentNode } from "@/lib/types/function.type.lib"

function ConditionNode({ data, selected, id }: NodeProps<ComponentNode>) {
  const { setId } = useComponentStore()

  return (
    <FlowNodeShell
      selected={selected}
      onDoubleClick={() => setId(id)}
      outputs={[
        { id: "yes", side: Position.Bottom },
        { id: "no", side: Position.Right },
      ]}
      className="min-h-16 w-40 rounded-2xl bg-foreground/5 px-3 py-2"
    >
      <span className="text-center font-sans text-xs">{String(data.label)}</span>
    </FlowNodeShell>
  )
}

export default ConditionNode