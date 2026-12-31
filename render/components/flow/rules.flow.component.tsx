import { useCallback } from "react"
import {
  addEdge, getOutgoers, MarkerType, useReactFlow,
  type Connection, type Edge, type Node,
} from "@xyflow/react"
import { FlowEdge } from "@/components/flow/edge.flow.component"

export const edgeTypes = { flow: FlowEdge }
export const defaultEdgeOptions = { type: "flow", markerEnd: { type: MarkerType.ArrowClosed } }

export function useFlowRules() {
  const { getNodes, getEdges, setEdges } = useReactFlow()

  // No self-links, no cycles
  const isValidConnection = useCallback((c: Connection | Edge) => {
    if (c.source === c.target) return false
    const nodes = getNodes()
    const edges = getEdges()
    const seen = new Set<string>()
    const reachesSource = (n: Node): boolean =>
      getOutgoers(n, nodes, edges).some((next) => {
        if (next.id === c.source) return true
        if (seen.has(next.id)) return false
        seen.add(next.id)
        return reachesSource(next)
      })
    const target = nodes.find((n) => n.id === c.target)
    return !!target && !reachesSource(target)
  }, [getNodes, getEdges])

  // One edge per output: a new one replaces the old
  const onConnect = useCallback((c: Connection) => {
    setEdges((es) =>
      addEdge(c, es.filter((e) => !(e.source === c.source && e.sourceHandle === c.sourceHandle)))
    )
  }, [setEdges])

  return { isValidConnection, onConnect }
}