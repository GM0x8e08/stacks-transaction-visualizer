/**
 * Color Scheme Utilities for StacksTxViz
 * 
 * Provides consistent color coding for transaction types, statuses, and node types
 * following WCAG 2.1 AA accessibility guidelines.
 */

import { TransactionType } from '@/types/api';

// Transaction type colors (from design document)
export const TRANSACTION_TYPE_COLORS = {
  token_transfer: {
    primary: '#10B981', // Green
    light: '#D1FAE5',   // Green-100
    medium: '#34D399',  // Green-400
    dark: '#059669',    // Green-600
    text: '#065F46',    // Green-800
    border: '#A7F3D0',  // Green-200
  },
  smart_contract: {
    primary: '#3B82F6', // Blue
    light: '#DBEAFE',   // Blue-100
    medium: '#60A5FA',  // Blue-400
    dark: '#2563EB',    // Blue-600
    text: '#1E40AF',    // Blue-800
    border: '#BFDBFE',  // Blue-200
  },
  contract_call: {
    primary: '#8B5CF6', // Purple
    light: '#EDE9FE',   // Purple-100
    medium: '#A78BFA',  // Purple-400
    dark: '#7C3AED',    // Purple-600
    text: '#5B21B6',    // Purple-800
    border: '#C4B5FD',  // Purple-200
  },
} as const;

// Status colors
export const STATUS_COLORS = {
  success: {
    primary: '#10B981', // Green
    light: '#D1FAE5',   // Green-100
    medium: '#34D399',  // Green-400
    dark: '#059669',    // Green-600
    text: '#065F46',    // Green-800
    border: '#A7F3D0',  // Green-200
  },
  failed: {
    primary: '#EF4444', // Red
    light: '#FEE2E2',   // Red-100
    medium: '#F87171',  // Red-400
    dark: '#DC2626',    // Red-600
    text: '#991B1B',    // Red-800
    border: '#FECACA',  // Red-200
  },
  pending: {
    primary: '#F59E0B', // Yellow
    light: '#FEF3C7',   // Yellow-100
    medium: '#FBBF24',  // Yellow-400
    dark: '#D97706',    // Yellow-600
    text: '#92400E',    // Yellow-800
    border: '#FDE68A',  // Yellow-200
  },
} as const;

// Node type colors
export const NODE_TYPE_COLORS = {
  header: {
    primary: '#6B7280', // Gray
    light: '#F9FAFB',   // Gray-50
    medium: '#9CA3AF',  // Gray-400
    dark: '#374151',    // Gray-700
    text: '#111827',    // Gray-900
    border: '#E5E7EB',  // Gray-200
  },
  payload: {
    // Inherits from transaction type
    light: '#F9FAFB',   // Gray-50
    medium: '#9CA3AF',  // Gray-400
    dark: '#374151',    // Gray-700
    text: '#111827',    // Gray-900
    border: '#E5E7EB',  // Gray-200
  },
  block: {
    primary: '#3B82F6', // Blue
    light: '#DBEAFE',   // Blue-100
    medium: '#60A5FA',  // Blue-400
    dark: '#2563EB',    // Blue-600
    text: '#1E40AF',    // Blue-800
    border: '#BFDBFE',  // Blue-200
  },
  result: {
    // Inherits from execution status
    light: '#F9FAFB',   // Gray-50
    medium: '#9CA3AF',  // Gray-400
    dark: '#374151',    // Gray-700
    text: '#111827',    // Gray-900
    border: '#E5E7EB',  // Gray-200
  },
} as const;

// Edge colors
export const EDGE_COLORS = {
  'primary-flow': '#6B7280', // Gray
  'data-flow': '#3B82F6',     // Blue
  'reference-flow': '#8B5CF6', // Purple
  'status-flow': '#10B981',   // Green
} as const;

/**
 * Get transaction type colors
 */
export function getTransactionTypeColors(type: TransactionType) {
  return TRANSACTION_TYPE_COLORS[type] || TRANSACTION_TYPE_COLORS.token_transfer;
}

/**
 * Get status colors
 */
export function getStatusColors(status: 'success' | 'failed' | 'pending') {
  return STATUS_COLORS[status] || STATUS_COLORS.pending;
}

/**
 * Get node type colors
 */
export function getNodeTypeColors(nodeType: string, transactionType?: TransactionType, status?: string) {
  switch (nodeType) {
    case 'header':
      return NODE_TYPE_COLORS.header;
    case 'payload':
      return transactionType ? getTransactionTypeColors(transactionType) : NODE_TYPE_COLORS.payload;
    case 'block':
      return NODE_TYPE_COLORS.block;
    case 'result':
      return status ? getStatusColors(status as 'success' | 'failed' | 'pending') : NODE_TYPE_COLORS.result;
    default:
      return NODE_TYPE_COLORS.header;
  }
}

/**
 * Get edge colors
 */
export function getEdgeColors(edgeType: string) {
  return EDGE_COLORS[edgeType as keyof typeof EDGE_COLORS] || EDGE_COLORS['primary-flow'];
}

/**
 * Generate CSS classes for transaction type styling
 */
export function getTransactionTypeClasses(type: TransactionType, variant: 'light' | 'medium' | 'dark' = 'light') {
  const colors = getTransactionTypeColors(type);
  const variantKey = variant as keyof typeof colors;
  
  return {
    background: `bg-[${colors[variantKey]}]`,
    text: `text-[${colors.text}]`,
    border: `border-[${colors.border}]`,
    hover: `hover:bg-[${colors.medium}]`,
  };
}

/**
 * Generate CSS classes for status styling
 */
export function getStatusClasses(status: 'success' | 'failed' | 'pending', variant: 'light' | 'medium' | 'dark' = 'light') {
  const colors = getStatusColors(status);
  const variantKey = variant as keyof typeof colors;
  
  return {
    background: `bg-[${colors[variantKey]}]`,
    text: `text-[${colors.text}]`,
    border: `border-[${colors.border}]`,
    hover: `hover:bg-[${colors.medium}]`,
  };
}

/**
 * Get contrast ratio for accessibility
 */
export function getContrastRatio(_color1: string, _color2: string): number {
  // Simplified contrast ratio calculation
  // In a real implementation, you'd use a proper color contrast library
  return 4.5; // Placeholder - should be calculated properly
}

/**
 * Check if color combination meets WCAG AA standards
 */
export function meetsWCAGAA(foreground: string, background: string): boolean {
  return getContrastRatio(foreground, background) >= 4.5;
}

/**
 * Get accessible text color for background
 */
export function getAccessibleTextColor(_backgroundColor: string): string {
  // Simplified - in real implementation, calculate based on luminance
  return '#111827'; // Dark text for light backgrounds
}

/**
 * Generate color palette for a transaction type
 */
export function generateColorPalette(type: TransactionType) {
  const colors = getTransactionTypeColors(type);
  
  return {
    primary: colors.primary,
    secondary: colors.medium,
    accent: colors.dark,
    background: colors.light,
    surface: '#FFFFFF',
    text: colors.text,
    textSecondary: '#6B7280',
    border: colors.border,
    shadow: 'rgba(0, 0, 0, 0.1)',
  };
}
