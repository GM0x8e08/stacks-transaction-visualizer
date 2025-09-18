/**
 * PrimaryFlowEdge Component for StacksTxViz
 * 
 * Represents the main transaction flow between primary nodes.
 */

'use client';

import React from 'react';
import { EdgeProps, getBezierPath } from '@xyflow/react';
import { getEdgeColors } from '@/utils/colorScheme';
import { ANIMATION_PRESETS } from '@/utils/animations';

export function PrimaryFlowEdge({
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
          stroke: getEdgeColors('primary-flow'),
          strokeWidth: 2,
          ...style,
        }}
        className={`react-flow__edge-path ${ANIMATION_PRESETS.edgeEnter}`}
        d={edgePath}
        markerEnd={markerEnd}
      />
      <text>
        <textPath href={`#${id}`} style={{ fontSize: 12 }} startOffset="50%" textAnchor="middle">
          <tspan dy="-5" fill={getEdgeColors('primary-flow')}>Flow</tspan>
        </textPath>
      </text>
    </>
  );
}
