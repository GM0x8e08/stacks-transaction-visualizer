/**
 * StatusFlowEdge Component for StacksTxViz
 * 
 * Represents status flow between nodes.
 */

'use client';

import React from 'react';
import { EdgeProps, getBezierPath } from '@xyflow/react';

export function StatusFlowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <path
        id={id}
        style={{
          stroke: '#10b981',
          strokeWidth: 1,
          strokeDasharray: '2,2',
          ...style,
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      <text>
        <textPath href={`#${id}`} style={{ fontSize: 10 }} startOffset="50%" textAnchor="middle">
          <tspan dy="-5" fill="#10b981">Status</tspan>
        </textPath>
      </text>
    </>
  );
}
