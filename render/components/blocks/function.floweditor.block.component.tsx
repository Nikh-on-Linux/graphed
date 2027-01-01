"use client"

import { useCallback, useRef, useState } from "react"
import {
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  useReactFlow,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01FreeIcons,
  FunctionSquareIcon,
  WorkflowSquare07Icon,
  XVariableSquareFreeIcons,
} from "@hugeicons/core-free-icons"
import BlockNode from "../nodes/block.node.component"
import ConditionNode from "../nodes/condition.node.component"
import StartNode from "../nodes/start.node.component"
import EndNode from "../nodes/end.node.component"
import { defaultEdgeOptions, edgeTypes, useFlowRules } from "@/components/flow/rules.flow.component"
import { Button } from "../ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../ui/context-menu"

// Outside the component, so React Flow gets the same object every render
const nodeTypes = {
  blockNode: BlockNode,
  conditionNode: ConditionNode,
  startNode: StartNode,
  endNode: EndNode,
}

const initialNodes: Node[] = [
  { id: "start", type: "startNode", position: { x: 160, y: 48 }, data: { label: "Start" }, deletable: false },
  { id: "end", type: "endNode", position: { x: 160, y: 384 }, data: { label: "End" }, deletable: false },
]

export function FlowEditorBase() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes)
  const [edges, setEdges] = useState<Edge[]>([])
  const { screenToFlowPosition } = useReactFlow()
  const { onConnect, isValidConnection } = useFlowRules()
  const wrapper = useRef<HTMLDivElement>(null)
  const menuPoint = useRef({ x: 0, y: 0 })

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => applyNodeChanges(changes, nds))
  }, [])

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((eds) => applyEdgeChanges(changes, eds))
  }, [])

  const onEdgeDoubleClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    setEdges((eds) => eds.filter((e) => e.id !== edge.id))
  }, [])

  const addNode = (type: "blockNode" | "conditionNode", at: { x: number; y: number }) => {
    const id = crypto.randomUUID()
    setNodes((nds) => {
      const count = nds.filter((n) => n.type === type).length + 1
      const isBlock = type === "blockNode"
      return [...nds, {
        id,
        type,
        position: screenToFlowPosition(at),
        data: {
          label: `${isBlock ? "Block" : "Condition"} ${count}`,
          inputs: [],
          outputs: [],
        },
      }]
    })
  }

  const addAtCenter = (type: "blockNode" | "conditionNode") => {
    const r = wrapper.current!.getBoundingClientRect()
    addNode(type, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  return (
    <div ref={wrapper} className="h-full min-h-0 w-full min-w-0">
      <ContextMenu>
        <ContextMenuTrigger>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            isValidConnection={isValidConnection}
            onEdgeDoubleClick={onEdgeDoubleClick}
            onPaneContextMenu={(e) => { menuPoint.current = { x: e.clientX, y: e.clientY } }}
            deleteKeyCode={["Backspace", "Delete"]}
            snapToGrid
            snapGrid={[16, 16]}
            selectionOnDrag
            panOnScroll
            zoomOnScroll={false}
            zoomOnPinch
            panOnDrag={[1]}
            fitView
            fitViewOptions={{ maxZoom: 1 }}
          >
            <Background variant={BackgroundVariant.Dots} />
            <Controls />
            <Panel position="top-right" className="flex items-center gap-3">
              <Button onClick={() => addAtCenter("blockNode")} variant="outline">
                <HugeiconsIcon icon={FunctionSquareIcon} strokeWidth={2.5} />
                Block
              </Button>
              <Button onClick={() => addAtCenter("conditionNode")} variant="outline">
                <HugeiconsIcon icon={WorkflowSquare07Icon} strokeWidth={2.5} />
                Condition
              </Button>
              {/* Variables belong in a side panel, not on the canvas */}
              <Button variant="outline" disabled>
                <HugeiconsIcon icon={XVariableSquareFreeIcons} strokeWidth={2.5} />
                Variable
              </Button>
            </Panel>
          </ReactFlow>
        </ContextMenuTrigger>
        <ContextMenuContent className="cursor-default select-none">
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <HugeiconsIcon icon={Add01FreeIcons} />
              Add Component
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuGroup>
                <ContextMenuItem onClick={() => addNode("blockNode", menuPoint.current)}>
                  <HugeiconsIcon icon={FunctionSquareIcon} strokeWidth={1.2} />
                  Block
                </ContextMenuItem>
                <ContextMenuItem onClick={() => addNode("conditionNode", menuPoint.current)}>
                  <HugeiconsIcon icon={WorkflowSquare07Icon} strokeWidth={1.2} />
                  Condition
                </ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  )
}

export default FlowEditorBase