import type { NodeProps } from "@xyflow/react"
import { FlowNodeShell } from "@/components/flow/nodeshell.flow.component"
import { useComponentStore } from "@/lib/stores/componentInfo.store.lib"
import type { ComponentNode } from "@/lib/types/function.type.lib"

function BlockNode({ data, selected, id }: NodeProps<ComponentNode>) {
  const { setId } = useComponentStore()

  return (
    <FlowNodeShell
      selected={selected}
      onDoubleClick={() => setId(id)}
      className="min-h-12 w-40 rounded-md bg-card px-3 py-2"
    >
      <span className="text-center font-sans text-xs">{String(data.label)}</span>
    </FlowNodeShell>
  )
}

export default BlockNode