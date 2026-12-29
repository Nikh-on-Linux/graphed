import { Handle, Position, type NodeProps, type Node } from "@xyflow/react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Delete02Icon,
  Edit01Icon,
  FunctionSquareIcon,
} from "@hugeicons/core-free-icons"
import { cn } from "cn"
import { useComponentStore } from "@/lib/stores/componentInfo.store.lib"
import { ComponentNode } from "@/lib/types/function.type.lib"
import { useReactFlow } from "@xyflow/react"

function StartNode({ data, selected, id }: NodeProps<ComponentNode>) {
  const { deleteElements } = useReactFlow()
  const { setId, setPanelOpen } = useComponentStore()

    return (
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            className={cn(
              "relative w-12 h-12 rounded-full flex items-center justify-center",
              selected ? "border-2 border-sidebar-primary" : "border-2 border-border",
              "bg-foreground/10 text-foreground"
            )}
          >
            <span className="font-sans text-xs">Start</span>
            <Handle
              type="source"
              position={Position.Right}
              id="output-right"
              className="!h-2 !w-2 !border-0 !bg-primary"
            />
            <Handle
              type="source"
              position={Position.Bottom}
              id="output-bottom"
              className="!h-2 !w-2 !border-0 !bg-primary"
            />
          </div>
        </ContextMenuTrigger>
      </ContextMenu>
    )
  //           Delete Start
  //         </ContextMenuItem>
  //       </ContextMenuGroup>
  //     </ContextMenuContent>
  //   </ContextMenu>
  // )
}

export default StartNode
