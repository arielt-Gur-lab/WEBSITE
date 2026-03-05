"use client"

import React from "react"
import ForceGraph2D from "react-force-graph-2d"

type ForceGraph2DProps = React.ComponentProps<typeof ForceGraph2D>

export interface ForceGraph2DWithRefProps extends Omit<ForceGraph2DProps, "ref"> {
  graphRef: React.RefObject<unknown>
}

export default function ForceGraph2DWithRef({ graphRef, ...props }: ForceGraph2DWithRefProps) {
  return <ForceGraph2D ref={graphRef as never} {...props} />
}
