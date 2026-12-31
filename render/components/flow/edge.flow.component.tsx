import {
  BaseEdge, getSmoothStepPath, Position, useInternalNode,
  type EdgeProps, type InternalNode,
} from "@xyflow/react"

function box(n: InternalNode) {
  const { x, y } = n.internals.positionAbsolute
  const w = n.measured.width ?? 0
  const h = n.measured.height ?? 0
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }
}

// Midpoint of one side. `shift` slides along it (-0.25 = a quarter left/up)
function anchor(b: ReturnType<typeof box>, side: Position, shift = 0) {
  if (side === Position.Top) return { x: b.cx + b.w * shift, y: b.y }
  if (side === Position.Bottom) return { x: b.cx + b.w * shift, y: b.y + b.h }
  if (side === Position.Left) return { x: b.x, y: b.cy + b.h * shift }
  return { x: b.x + b.w, y: b.cy + b.h * shift }
}

export function FlowEdge({ id, source, target, sourceHandleId, markerEnd, style }: EdgeProps) {
  const s = useInternalNode(source)
  const t = useInternalNode(target)
  if (!s || !t) return null

  const a = box(s)
  const b = box(t)
  const dx = b.cx - a.cx
  const dy = b.cy - a.cy
  const gapX = Math.abs(dx) - (a.w + b.w) / 2
  const gapY = Math.abs(dy) - (a.h + b.h) / 2
  // Prefer top/bottom (flowcharts read downward); go sideways only if needed
  const vertical = gapY >= 24 || gapY > gapX

  const from = vertical
    ? (dy > 0 ? Position.Bottom : Position.Top)
    : (dx > 0 ? Position.Right : Position.Left)
  const to = vertical
    ? (dy > 0 ? Position.Top : Position.Bottom)
    : (dx > 0 ? Position.Left : Position.Right)

  // Keep Yes and No from starting at the same point
  const shift = sourceHandleId === "yes" ? -0.25 : sourceHandleId === "no" ? 0.25 : 0
  const p = anchor(a, from, shift)
  const q = anchor(b, to)

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: p.x, sourceY: p.y, sourcePosition: from,
    targetX: q.x, targetY: q.y, targetPosition: to,
    borderRadius: 8,
  })
  const label = sourceHandleId === "yes" ? "Yes" : sourceHandleId === "no" ? "No" : undefined

  return (
    <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style}
      label={label} labelX={labelX} labelY={labelY} />
  )
}