"use client"

import { useCallback, useState, useMemo } from "react"
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  Panel,
  ReactFlow,
  useReactFlow,
  type Connection,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react"
import FunctionNode from "../nodes/function.node.component"
import BranchNode from "../nodes/branch.node.component"
import StartNode from "../nodes/start.node.component"
import EndNode from "../nodes/end.node.component"
import { Button } from "../ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01FreeIcons,
  ArrowDown03Icon,
  ComponentIcon,
  FunctionSquareIcon,
  WorkflowSquare07Icon,
  XVariableSquareFreeIcons,
} from "@hugeicons/core-free-icons"
import { ContextMenu, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuSeparator, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from "../ui/context-menu"

export function FlowEditorBase() {
  // Initialize with a start and end node by default
  const [nodes, setNodes] = useState<Node[]>([
    {
      id: "start",
      type: "startNode",
      position: { x: 100, y: 50 },
      data: { label: "Start", isProtected: true },
    },
    {
      id: "end",
      type: "endNode",
      position: { x: 300, y: 50 },
      data: { label: "End", isProtected: true },
    },
  ])
  const [edges, setEdges] = useState<Edge[]>([])

  const nodeTypes = {
    functionNode: FunctionNode,
    branchNode: BranchNode,
    startNode: StartNode,
    endNode: EndNode,
  }

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => applyNodeChanges(changes, nds))
  }, [])

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((eds) => applyEdgeChanges(changes, eds))
  }, [])

  const onConnect = useCallback((params: Connection) => {
    // Prevent multiple outgoing edges from the start node
    if (params.source === "start") {
      const existing = edges.find((e) => e.source === "start")
      if (existing) {
        console.warn("Start node can only have one outgoing edge.")
        return
      }
    }
    setEdges((eds) => addEdge(params, eds))
  }, [edges])

  const onEdgeDoubleClick = useCallback((_: any, edge: Edge) => {
    setEdges((eds) => eds.filter((e) => e.id !== edge.id))
  }, [])

  const addFunctionNode = () => {
    const newId = `fn${nodes.length + 1}`
    const newNode: Node = {
      id: newId,
      type: "functionNode",
      position: { x: 0, y: 0 },
      data: {
        label: `Function ${nodes.length + 1}`,
        inputs: [{ id: `Fn-${nodes.length + 1}-inp`, type: "any", name: "input" }],
        outputs: [{ id: `Fn-${nodes.length + 1}-oup`, type: "any", name: "output" }],
      },
    }
    setNodes((nds) => [...nds, newNode])
  }

  const addBranchNode = () => {
    const newId = `branch${nodes.length + 1}`
    const newNode: Node = {
      id: newId,
      type: "branchNode",
      position: { x: 0, y: 0 },
      data: {
        label: `Branch ${nodes.length + 1}`,
        inputs: [{ id: `Branch-${nodes.length + 1}-condition`, type: "boolean", name: "Condition" }],
        outputs: [
          { id: `Branch-${nodes.length + 1}-true`, type: "any", name: "True" },
          { id: `Branch-${nodes.length + 1}-false`, type: "any", name: "False" },
        ],
      },
    }
    setNodes((nds) => [...nds, newNode])
  }

  const { screenToFlowPosition } = useReactFlow()
  const addNodeAtCenter = (type: "function" | "branch") => {
    const bounds = document.querySelector(".react-flow")?.getBoundingClientRect()
    const center = bounds
      ? {
          x: (bounds.width / 2 - bounds.left) / window.innerWidth,
          y: (bounds.height / 2 - bounds.top) / window.innerHeight,
        }
      : { x: 0, y: 0 }

    type === "function" ? addFunctionNode() : addBranchNode()
  }

  return (
    <div className="h-screen w-full">
      <ContextMenu>
        <ContextMenuTrigger>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onEdgeDoubleClick={onEdgeDoubleClick}
            selectionOnDrag
            panOnScroll={true}
            zoomOnScroll={false}
            zoomOnPinch={true}
            panOnDrag={[1]}
            fitView
            className="react-flow"
          >
            <Background variant={BackgroundVariant.Dots} />
            <Controls />
            <Panel position="top-right" className="flex flex-row items-center justify-center gap-3">
              <Button onClick={addFunctionNode} variant="outline">
                <HugeiconsIcon icon={FunctionSquareIcon} strokeWidth={2.5} />
                Block
              </Button>
              <Button onClick={addBranchNode} variant="outline">
                <HugeiconsIcon icon={WorkflowSquare07Icon} strokeWidth={2.5} />
                Condition
              </Button>
              <Button onClick={addBranchNode} variant="outline">
                <HugeiconsIcon icon={XVariableSquareFreeIcons} strokeWidth={2.5} />
                Variable
              </Button>
            </Panel>
          </ReactFlow>
        </ContextMenuTrigger>
        <ContextMenuContent className=" cursor-default select-none">
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <HugeiconsIcon icon={Add01FreeIcons} />
              Add Component
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuGroup>
                <ContextMenuItem onClick={addFunctionNode}>
                  <HugeiconsIcon icon={FunctionSquareIcon} strokeWidth={1.2} />
                  Block
                </ContextMenuItem>
                <ContextMenuItem onClick={addBranchNode}>
                  <HugeiconsIcon icon={WorkflowSquare07Icon} strokeWidth={1.2} />
                  Condition
                </ContextMenuItem>
                <ContextMenuItem onClick={addBranchNode}>
                  <HugeiconsIcon icon={XVariableSquareFreeIcons} strokeWidth={1.2} />
                  Variable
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
