/**
 * Tooltip Component for StacksTxViz
 * 
 * A reusable tooltip component with smooth animations and accessibility support.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  disabled?: boolean;
  className?: string;
  maxWidth?: number;
  arrow?: boolean;
}

export function Tooltip({ 
  content, 
  children, 
  position = 'top', 
  delay = 300,
  disabled = false,
  className = '',
  maxWidth = 300,
  arrow = true
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showTooltip = () => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsVisible(false);
  };

  const updatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = 0;
    let y = 0;

    switch (position) {
      case 'top':
        x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        y = triggerRect.top - tooltipRect.height - 8;
        break;
      case 'bottom':
        x = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        y = triggerRect.bottom + 8;
        break;
      case 'left':
        x = triggerRect.left - tooltipRect.width - 8;
        y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        break;
      case 'right':
        x = triggerRect.right + 8;
        y = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        break;
    }

    // Keep tooltip within viewport
    if (x < 8) x = 8;
    if (x + tooltipRect.width > viewportWidth - 8) {
      x = viewportWidth - tooltipRect.width - 8;
    }
    if (y < 8) y = 8;
    if (y + tooltipRect.height > viewportHeight - 8) {
      y = viewportHeight - tooltipRect.height - 8;
    }

    setTooltipPosition({ x, y });
  };

  useEffect(() => {
    if (isVisible) {
      updatePosition();
    }
  }, [isVisible, position]);

  useEffect(() => {
    const handleScroll = () => {
      if (isVisible) {
        updatePosition();
      }
    };

    const handleResize = () => {
      if (isVisible) {
        updatePosition();
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isVisible]);

  const getArrowClasses = () => {
    const baseClasses = 'absolute w-2 h-2 bg-gray-900 transform rotate-45';
    
    switch (position) {
      case 'top':
        return `${baseClasses} -bottom-1 left-1/2 -translate-x-1/2`;
      case 'bottom':
        return `${baseClasses} -top-1 left-1/2 -translate-x-1/2`;
      case 'left':
        return `${baseClasses} -right-1 top-1/2 -translate-y-1/2`;
      case 'right':
        return `${baseClasses} -left-1 top-1/2 -translate-y-1/2`;
      default:
        return baseClasses;
    }
  };

  return (
    <div 
      ref={triggerRef}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
      className="inline-block"
    >
      {children}
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className={`
            fixed z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg
            transition-all duration-200 ease-in-out
            ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
            ${className}
          `}
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y,
            maxWidth,
          }}
          role="tooltip"
        >
          {arrow && <div className={getArrowClasses()} />}
          <div className="relative z-10">
            {content}
          </div>
        </div>
      )}
    </div>
  );
}

// Specialized tooltip components for common use cases
export function FieldTooltip({ 
  label, 
  value, 
  description, 
  children, 
  ...props 
}: Omit<TooltipProps, 'content'> & {
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <Tooltip
      content={
        <div className="space-y-1">
          <div className="font-semibold">{label}</div>
          <div className="text-gray-300 break-all">{value}</div>
          {description && (
            <div className="text-xs text-gray-400">{description}</div>
          )}
        </div>
      }
      {...props}
    >
      {children}
    </Tooltip>
  );
}

export function AddressTooltip({ 
  address, 
  addressType, 
  children, 
  ...props 
}: Omit<TooltipProps, 'content'> & {
  address: string;
  addressType?: string;
}) {
  return (
    <Tooltip
      content={
        <div className="space-y-1">
          <div className="font-semibold">Address</div>
          <div className="text-gray-300 break-all font-mono text-xs">{address}</div>
          {addressType && (
            <div className="text-xs text-gray-400">Type: {addressType}</div>
          )}
        </div>
      }
      {...props}
    >
      {children}
    </Tooltip>
  );
}

export function TransactionTypeTooltip({ 
  type, 
  description, 
  children, 
  ...props 
}: Omit<TooltipProps, 'content'> & {
  type: string;
  description: string;
}) {
  return (
    <Tooltip
      content={
        <div className="space-y-1">
          <div className="font-semibold">{type.replace('_', ' ').toUpperCase()}</div>
          <div className="text-xs text-gray-300">{description}</div>
        </div>
      }
      {...props}
    >
      {children}
    </Tooltip>
  );
}

export function StatusTooltip({ 
  status, 
  details, 
  children, 
  ...props 
}: Omit<TooltipProps, 'content'> & {
  status: string;
  details?: string;
}) {
  return (
    <Tooltip
      content={
        <div className="space-y-1">
          <div className="font-semibold">{status.toUpperCase()}</div>
          {details && (
            <div className="text-xs text-gray-300">{details}</div>
          )}
        </div>
      }
      {...props}
    >
      {children}
    </Tooltip>
  );
}
