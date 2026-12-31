import type { NodeProps } from "@xyflow/react"
import { FlowNodeShell } from "@/components/flow/nodeshell.flow.component"
import { useComponentStore } from "@/lib/stores/componentInfo.store.lib"
import type { ComponentNode } from "@/lib/types/function.type.lib"

function EndNode({ selected, id }: NodeProps<ComponentNode>) {
  const { setId } = useComponentStore()

  return (
    <FlowNodeShell
      selected={selected}
      outputs={[]}
      onDoubleClick={() => setId(id)}
      className="h-12 w-12 rounded-full bg-foreground/10"
    >
      <span className="font-sans text-xs">End</span>
    </FlowNodeShell>
  )
}

export default EndNode