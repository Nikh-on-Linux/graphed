
"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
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
  useViewport,
  type Connection,
  type EdgeChange,
  type Node,
  type NodeChange,
} from "@xyflow/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01FreeIcons,
  ArrowDown03Icon,
  ComponentIcon,
  FunctionSquareIcon,
  WorkflowSquare07Icon,
} from "@hugeicons/core-free-icons"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import FunctionNode from "../nodes/function.node.component"
import BranchNode from "../nodes/branch.node.component"
import { getFunctionGroupStore } from "@/lib/registry/functiongroup.registry.lib";
import { getProjectStore } from "@/lib/registry/project.registry.lib";
import { useFlowEditorStore } from "@/lib/stores/floweditor.store.lib";
import { useStore } from "zustand";
  // Removed Node fs imports – file system access is now handled in the main process
  // via the exposed electronAPI to avoid bundling Node modules in the renderer.
import { Button } from "../ui/button"
import { buildGroupGraphFromStores } from "@/lib/graph/generator.graph.lib"
import { computeExecutionOrder } from "@/lib/graph/compute.order.graph.lib"
import { toast } from "sonner"
import { GraphCycleError } from "@/lib/error/graph.error.lib"
import { GenerateGroupRequest, GenerationContextPayload } from "@/lib/types/graph.type.lib"

export function FlowEditor() {
  const activeProjectId = useFlowEditorStore(
    (state) => state.activeProjectId
  );
  const activeFunctionGroupId = useFlowEditorStore(
    (state) => state.activeFunctionGroupId
  );
  const clearSelection = useFlowEditorStore(
    (state) => state.clearSelection
  );

  useEffect(() => {
    return clearSelection();
  }, [])
  if (!activeProjectId && !activeFunctionGroupId) {
    return <div className="h-full min-h-0 w-full min-w-0" />;
  }

  return (
    <FlowEditorCanvas
      key={`${activeProjectId}:${activeFunctionGroupId}`}
      projectId={activeProjectId}
      groupId={activeFunctionGroupId}
    />
  );
}

function FlowEditorCanvas({
  projectId,
  groupId,
}: {
  projectId: string;
  groupId: string;
}) {
  const fnStore = useMemo(
    () => getFunctionGroupStore(projectId, groupId),
    [projectId, groupId]
  );

  const nodes = useStore(
    fnStore,
    (state) => state.group.nodes
  );
  const edges = useStore(
    fnStore,
    (state) => state.group.edges
  );

  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const flowRef = useRef<HTMLDivElement>(null);
  const { x, y, zoom } = useViewport()
  const {
    deleteElements,
    getViewport,
    setViewport,
    screenToFlowPosition,
    zoomIn,
    zoomOut
  } = useReactFlow();

  const nodeTypes = {
    functionNode: FunctionNode,
    branchNode: BranchNode
  };

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const state = fnStore.getState();

      state.setNodes(
        applyNodeChanges(changes, state.group.nodes)
      );
    },
    [fnStore],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const state = fnStore.getState();

      state.setEdges(
        applyEdgeChanges(changes, state.group.edges)
      );
    },
    [fnStore],
  )

  const onConnect = useCallback(
    (params: Connection) => {
      const state = fnStore.getState();

      state.setEdges(
        addEdge(params, state.group.edges)
      );
    },
    [fnStore],
  )

  const onEdgeDoubleClick = useCallback((e: any, edge: Edge) => {
    deleteElements({ edges: [{ id: edge.id }] });
  }, [deleteElements]);

  const addFunction = () => {
    const flowBounds = flowRef.current?.getBoundingClientRect()
    const flowPosition = flowBounds
      ? {
        x: (flowBounds.width / 2 - x) / zoom,
        y: (flowBounds.height / 2 - y) / zoom,
      }
      : { x: 0, y: 0 }

    const state = fnStore.getState();
    const currentNodes = state.group.nodes;

    let nodeNumber = currentNodes.length + 1;

    while (currentNodes.some((node) => node.id === `fn${nodeNumber}`)) {
      nodeNumber += 1;
    }

    state.setNodes([
      ...currentNodes,
      {
        id: `fn${nodeNumber}`,
        position: flowPosition,
        type: "functionNode",
        data: {
          label: `Function ${nodeNumber}`,
          inputs: [{ id: `Fn-${nodeNumber}-inp`, type: "any", name: "input function" }],
          outputs: [{ id: `Fn-${nodeNumber}-oup`, type: "any", name: "output function" }]
        },
      },
    ])

  }

  // Add's a branch in the diagram
  const addBranch = () => {
    const state = fnStore.getState();
    const currentNodes = state.group.nodes;

    let nodeNumber = currentNodes.length + 1;

    while (
      currentNodes.some(
        (node) => node.id === `branch${nodeNumber}`
      )
    ) {
      nodeNumber++;
    }

    const bounds = flowRef.current?.getBoundingClientRect();

    const position = bounds
      ? {
        x: (bounds.width / 2 - x) / zoom,
        y: (bounds.height / 2 - y) / zoom,
      }
      : { x: 0, y: 0 };

    state.setNodes([
      ...currentNodes,
      {
        id: `branch${nodeNumber}`,
        position,
        type: "branchNode",
        data: {
          label: `Branch ${nodeNumber}`,
          inputs: [
            {
              id: `Branch-${nodeNumber}-condition`,
              type: "boolean",
              name: "Condition",
            },
          ],
          outputs: [
            {
              id: `Branch-${nodeNumber}-true`,
              type: "any",
              name: "True",
            },
            {
              id: `Branch-${nodeNumber}-false`,
              type: "any",
              name: "False",
            },
          ],
        },
      },
    ]);
  };

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodes }: { nodes: Node[] }) => {
      setSelectedNodeIds(
        selectedNodes.map((node) => node.id)
      );
    },
    []
  )

  const displayEdges = useMemo(
    () =>
      edges.map((edge) => {
        const isConnected = selectedNodeIds.some(
          (id) =>
            id === edge.source ||
            id === edge.target
        );

        return {
          ...edge,
          style: {
            ...edge.style,
            stroke: isConnected
              ? "var(--sidebar-primary)"
              : "var(--muted-foreground)",
            strokeWidth: isConnected ? 2 : 1.5,
          },
        };
      }),
    [edges, selectedNodeIds]
  );

  const PINCH_SENSITIVITY = 0.02;

  useEffect(() => {
    const container = flowRef.current;

    if (!container) return;

    const handleWheel = (event: WheelEvent) => {
      // Only intercept pinch gestures
      if (!event.ctrlKey) return;

      event.preventDefault();
      event.stopPropagation();

      const viewport = getViewport();

      // Calculate multiplicative zoom
      const factor = Math.exp(
        -event.deltaY * PINCH_SENSITIVITY
      );

      const newZoom = Math.min(
        2,
        Math.max(0.2, viewport.zoom * factor)
      );

      if (newZoom === viewport.zoom) return;

      // Get the flow coordinate underneath the pointer
      const flowPosition = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Get the pointer position relative to the canvas
      const bounds = container.getBoundingClientRect();

      const pointerX = event.clientX - bounds.left;
      const pointerY = event.clientY - bounds.top;

      // Keep the pointer's flow coordinate stationary
      const newX = pointerX - flowPosition.x * newZoom;
      const newY = pointerY - flowPosition.y * newZoom;

      setViewport(
        {
          x: newX,
          y: newY,
          zoom: newZoom,
        },
        { duration: 0 }
      );
    };

    container.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
    });

    return () => {
      container.removeEventListener(
        "wheel",
        handleWheel,
        true
      );
    };
  }, [getViewport, setViewport, screenToFlowPosition]);

  const initializeGeneration = async() => {
    const unsubscribe = window.electronAPI.onProgressStatus((event) => {
      console.log("[Graphed Progress]", event);
    });
    try {
      const Graph = buildGroupGraphFromStores(projectId, groupId);

      const generationPayload: GenerateGroupRequest = {
        projectContext: Graph.projectContext,
        groupName: Graph.groupName,
        groupId: Graph.groupId,
        groupContext: Graph.groupContext,
        executionOrder: computeExecutionOrder(Graph)
      }


      const ack = await window.electronAPI.executePayload(generationPayload);

    console.log("[Graphed Ack]", ack);

    }
    catch (error) {
      if (error instanceof GraphCycleError) {
        toast.error(error.message)
      }
    }
    finally{
      unsubscribe()
    }


  }

  const saveProject = async (metadata: any) => {
    if (!metadata) {
      console.warn("saveProject called without metadata");
      return;
    }
    // Persist the metadata as a JSON file in the project root
       try {
         // Delegate file writing to the main process via electronAPI
         const result = await window.electronAPI.writeMetadata(
           "metadata.json",
           JSON.stringify(metadata, null, 2)
         );
         console.log("Metadata write result:", result);
       } catch (err) {
         console.error("Failed to write metadata file via electronAPI", err);
         toast.error("Failed to save file")
       }
    // Also log for debugging
    toast.success("File Save successfully")
  };

  // New helper to pull metadata from zustand stores and hand it to saveProject
  const saveMetadata = async () => {
    if (!projectId) {
      console.warn("storeMetadata called without active project");
      return;
    }
    const projectStore = getProjectStore(projectId);
    const projectState = projectStore.getState();
    const project = projectState.project;
    if (!project) {
      console.warn("storeMetadata called but project data is missing");
      return;
    }
    const functionGroups = project.functionGroupIds?.map((id: string) => {
      const fnStore = getFunctionGroupStore(projectId, id);
      return fnStore.getState().group;
    }) ?? [];
    const metadata = {
      project,
      functionGroups,
    };
    await saveProject(metadata);

  };

  return (
    <div ref={flowRef} className="h-full min-h-0 w-full min-w-0">
      <ContextMenu>
        <ContextMenuTrigger>
          <ReactFlow
            nodes={nodes}
            edges={displayEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onEdgeDoubleClick={onEdgeDoubleClick}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            selectionOnDrag
            onSelectionChange={onSelectionChange}
            panOnScroll={true}
            zoomOnScroll={false}
            zoomOnPinch={true}

            panOnDrag={[1]}

            // minZoom={0.2}
            // maxZoom={2}
            fitView
            className="py-0"
          >
            <Background variant={BackgroundVariant.Dots} />
            <Controls />
            <Panel position="top-right" className="flex flex-row items-center justify-center gap-3">
              <Button variant={"outline"} onClick={saveMetadata} >
                <HugeiconsIcon icon={ArrowDown03Icon} strokeWidth={2.5} />
              </Button>
              <Button onClick={initializeGeneration} className="bg-sidebar-primary text-foreground hover:bg-sidebar-primary/60" >Generate</Button>
            </Panel>
            {/* <Panel position="top-center" className="w-full mt-">
              <TopPanel />
            </Panel> */}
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
                <ContextMenuItem className="text-muted-foreground">
                  <HugeiconsIcon icon={ComponentIcon} strokeWidth={1.2} />
                  Group
                </ContextMenuItem>
                <ContextMenuItem
                  className="text-muted-foreground"
                  onClick={addFunction}
                >
                  <HugeiconsIcon
                    icon={FunctionSquareIcon}
                    strokeWidth={1.2}
                  />
                  Function
                </ContextMenuItem>
                <ContextMenuItem className="text-muted-foreground" onClick={addBranch}>
                  <HugeiconsIcon
                    icon={WorkflowSquare07Icon}
                    strokeWidth={1.2}
                  />
                  Branch
                </ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  )
}
