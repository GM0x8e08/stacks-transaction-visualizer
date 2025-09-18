/**
 * DataFlowEdge Component for StacksTxViz
 * 
 * Represents data flow between related nodes.
 */

'use client';

import React from 'react';
import { EdgeProps, getBezierPath } from '@xyflow/react';

export function DataFlowEdge({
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
          stroke: '#3b82f6',
          strokeWidth: 1,
          strokeDasharray: '5,5',
          ...style,
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      <text>
        <textPath href={`#${id}`} style={{ fontSize: 10 }} startOffset="50%" textAnchor="middle">
          <tspan dy="-5" fill="#3b82f6">Data</tspan>
        </textPath>
      </text>
    </>
  );
}
