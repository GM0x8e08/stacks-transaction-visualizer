/**
 * Animation Utilities for StacksTxViz
 * 
 * Provides consistent animation classes and utilities for smooth transitions
 * throughout the application.
 */

// Animation duration constants
export const ANIMATION_DURATION = {
  fast: 150,
  normal: 200,
  slow: 300,
  slower: 500,
} as const;

// Animation easing functions
export const ANIMATION_EASING = {
  linear: 'linear',
  ease: 'ease',
  easeIn: 'ease-in',
  easeOut: 'ease-out',
  easeInOut: 'ease-in-out',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
} as const;

// Common animation classes
export const ANIMATION_CLASSES = {
  // Fade animations
  fadeIn: 'animate-fade-in',
  fadeOut: 'animate-fade-out',
  fadeInUp: 'animate-fade-in-up',
  fadeInDown: 'animate-fade-in-down',
  fadeInLeft: 'animate-fade-in-left',
  fadeInRight: 'animate-fade-in-right',
  
  // Scale animations
  scaleIn: 'animate-scale-in',
  scaleOut: 'animate-scale-out',
  scaleUp: 'animate-scale-up',
  scaleDown: 'animate-scale-down',
  
  // Slide animations
  slideInUp: 'animate-slide-in-up',
  slideInDown: 'animate-slide-in-down',
  slideInLeft: 'animate-slide-in-left',
  slideInRight: 'animate-slide-in-right',
  slideOutUp: 'animate-slide-out-up',
  slideOutDown: 'animate-slide-out-down',
  slideOutLeft: 'animate-slide-out-left',
  slideOutRight: 'animate-slide-out-right',
  
  // Rotate animations
  rotateIn: 'animate-rotate-in',
  rotateOut: 'animate-rotate-out',
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
  
  // Hover animations
  hoverScale: 'hover:scale-105',
  hoverScaleUp: 'hover:scale-110',
  hoverScaleDown: 'hover:scale-95',
  hoverRotate: 'hover:rotate-3',
  hoverRotateReverse: 'hover:-rotate-3',
  
  // Transition classes
  transition: 'transition-all',
  transitionFast: 'transition-all duration-150',
  transitionNormal: 'transition-all duration-200',
  transitionSlow: 'transition-all duration-300',
  transitionSlower: 'transition-all duration-500',
  
  // Transform classes
  transform: 'transform',
  transformGpu: 'transform-gpu',
  willChange: 'will-change-transform',
} as const;

// Node-specific animations
export const NODE_ANIMATIONS = {
  // Node appearance
  nodeEnter: 'animate-node-enter',
  nodeExit: 'animate-node-exit',
  nodeHover: 'animate-node-hover',
  nodeSelect: 'animate-node-select',
  
  // Node interactions
  nodeClick: 'animate-node-click',
  nodeExpand: 'animate-node-expand',
  nodeCollapse: 'animate-node-collapse',
  
  // Node states
  nodeLoading: 'animate-node-loading',
  nodeError: 'animate-node-error',
  nodeSuccess: 'animate-node-success',
} as const;

// Edge animations
export const EDGE_ANIMATIONS = {
  // Edge appearance
  edgeEnter: 'animate-edge-enter',
  edgeExit: 'animate-edge-exit',
  edgeHover: 'animate-edge-hover',
  
  // Edge flow
  edgeFlow: 'animate-edge-flow',
  edgePulse: 'animate-edge-pulse',
  edgeGlow: 'animate-edge-glow',
} as const;

// Diagram animations
export const DIAGRAM_ANIMATIONS = {
  // Diagram loading
  diagramLoad: 'animate-diagram-load',
  diagramUnload: 'animate-diagram-unload',
  
  // Diagram interactions
  diagramZoom: 'animate-diagram-zoom',
  diagramPan: 'animate-diagram-pan',
  diagramFit: 'animate-diagram-fit',
  
  // Diagram states
  diagramEmpty: 'animate-diagram-empty',
  diagramError: 'animate-diagram-error',
} as const;

// Animation presets for common use cases
export const ANIMATION_PRESETS = {
  // Button interactions
  buttonHover: `${ANIMATION_CLASSES.transitionNormal} ${ANIMATION_CLASSES.hoverScale}`,
  buttonClick: `${ANIMATION_CLASSES.transitionFast} ${ANIMATION_CLASSES.scaleDown}`,
  buttonActive: `${ANIMATION_CLASSES.transitionFast} ${ANIMATION_CLASSES.scaleUp}`,
  
  // Card interactions
  cardHover: `${ANIMATION_CLASSES.transitionNormal} ${ANIMATION_CLASSES.hoverScale} shadow-lg`,
  cardSelect: `${ANIMATION_CLASSES.transitionNormal} ${ANIMATION_CLASSES.scaleUp} shadow-xl`,
  
  // Modal animations
  modalEnter: `${ANIMATION_CLASSES.fadeIn} ${ANIMATION_CLASSES.scaleIn}`,
  modalExit: `${ANIMATION_CLASSES.fadeOut} ${ANIMATION_CLASSES.scaleOut}`,
  
  // Tooltip animations
  tooltipEnter: `${ANIMATION_CLASSES.fadeIn} ${ANIMATION_CLASSES.scaleIn}`,
  tooltipExit: `${ANIMATION_CLASSES.fadeOut} ${ANIMATION_CLASSES.scaleOut}`,
  
  // Node animations
  nodeEnter: `${ANIMATION_CLASSES.fadeInUp} ${ANIMATION_CLASSES.scaleIn}`,
  nodeExit: `${ANIMATION_CLASSES.fadeOut} ${ANIMATION_CLASSES.scaleOut}`,
  nodeHover: `${ANIMATION_CLASSES.transitionNormal} ${ANIMATION_CLASSES.hoverScale}`,
  nodeSelect: `${ANIMATION_CLASSES.transitionNormal} ${ANIMATION_CLASSES.scaleUp}`,
  
  // Edge animations
  edgeEnter: `${ANIMATION_CLASSES.fadeIn}`,
  edgeExit: `${ANIMATION_CLASSES.fadeOut}`,
  edgeHover: `${ANIMATION_CLASSES.transitionNormal}`,
  
  // Loading animations
  loading: `${ANIMATION_CLASSES.pulse}`,
  spinner: `${ANIMATION_CLASSES.spin}`,
  bounce: `${ANIMATION_CLASSES.bounce}`,
} as const;

// Generate CSS keyframes for custom animations
export const generateKeyframes = () => `
  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes fade-out {
    from { opacity: 1; }
    to { opacity: 0; }
  }
  
  @keyframes fade-in-up {
    from { 
      opacity: 0; 
      transform: translateY(20px); 
    }
    to { 
      opacity: 1; 
      transform: translateY(0); 
    }
  }
  
  @keyframes fade-in-down {
    from { 
      opacity: 0; 
      transform: translateY(-20px); 
    }
    to { 
      opacity: 1; 
      transform: translateY(0); 
    }
  }
  
  @keyframes fade-in-left {
    from { 
      opacity: 0; 
      transform: translateX(-20px); 
    }
    to { 
      opacity: 1; 
      transform: translateX(0); 
    }
  }
  
  @keyframes fade-in-right {
    from { 
      opacity: 0; 
      transform: translateX(20px); 
    }
    to { 
      opacity: 1; 
      transform: translateX(0); 
    }
  }
  
  @keyframes scale-in {
    from { 
      opacity: 0; 
      transform: scale(0.9); 
    }
    to { 
      opacity: 1; 
      transform: scale(1); 
    }
  }
  
  @keyframes scale-out {
    from { 
      opacity: 1; 
      transform: scale(1); 
    }
    to { 
      opacity: 0; 
      transform: scale(0.9); 
    }
  }
  
  @keyframes scale-up {
    from { transform: scale(1); }
    to { transform: scale(1.05); }
  }
  
  @keyframes scale-down {
    from { transform: scale(1); }
    to { transform: scale(0.95); }
  }
  
  @keyframes slide-in-up {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
  
  @keyframes slide-in-down {
    from { transform: translateY(-100%); }
    to { transform: translateY(0); }
  }
  
  @keyframes slide-in-left {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
  
  @keyframes slide-in-right {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
  
  @keyframes slide-out-up {
    from { transform: translateY(0); }
    to { transform: translateY(-100%); }
  }
  
  @keyframes slide-out-down {
    from { transform: translateY(0); }
    to { transform: translateY(100%); }
  }
  
  @keyframes slide-out-left {
    from { transform: translateX(0); }
    to { transform: translateX(-100%); }
  }
  
  @keyframes slide-out-right {
    from { transform: translateX(0); }
    to { transform: translateX(100%); }
  }
  
  @keyframes rotate-in {
    from { 
      opacity: 0; 
      transform: rotate(-180deg); 
    }
    to { 
      opacity: 1; 
      transform: rotate(0deg); 
    }
  }
  
  @keyframes rotate-out {
    from { 
      opacity: 1; 
      transform: rotate(0deg); 
    }
    to { 
      opacity: 0; 
      transform: rotate(180deg); 
    }
  }
  
  @keyframes node-enter {
    from { 
      opacity: 0; 
      transform: translateY(20px) scale(0.9); 
    }
    to { 
      opacity: 1; 
      transform: translateY(0) scale(1); 
    }
  }
  
  @keyframes node-exit {
    from { 
      opacity: 1; 
      transform: translateY(0) scale(1); 
    }
    to { 
      opacity: 0; 
      transform: translateY(-20px) scale(0.9); 
    }
  }
  
  @keyframes node-hover {
    from { transform: scale(1); }
    to { transform: scale(1.02); }
  }
  
  @keyframes node-select {
    from { transform: scale(1); }
    to { transform: scale(1.05); }
  }
  
  @keyframes node-click {
    0% { transform: scale(1); }
    50% { transform: scale(0.95); }
    100% { transform: scale(1); }
  }
  
  @keyframes node-expand {
    from { 
      opacity: 0; 
      max-height: 0; 
      transform: scaleY(0); 
    }
    to { 
      opacity: 1; 
      max-height: 1000px; 
      transform: scaleY(1); 
    }
  }
  
  @keyframes node-collapse {
    from { 
      opacity: 1; 
      max-height: 1000px; 
      transform: scaleY(1); 
    }
    to { 
      opacity: 0; 
      max-height: 0; 
      transform: scaleY(0); 
    }
  }
  
  @keyframes node-loading {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes node-error {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
  
  @keyframes node-success {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  
  @keyframes edge-enter {
    from { 
      opacity: 0; 
      stroke-dasharray: 0 100; 
    }
    to { 
      opacity: 1; 
      stroke-dasharray: 100 0; 
    }
  }
  
  @keyframes edge-exit {
    from { 
      opacity: 1; 
      stroke-dasharray: 100 0; 
    }
    to { 
      opacity: 0; 
      stroke-dasharray: 0 100; 
    }
  }
  
  @keyframes edge-hover {
    from { stroke-width: 2; }
    to { stroke-width: 3; }
  }
  
  @keyframes edge-flow {
    0% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: 20; }
  }
  
  @keyframes edge-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes edge-glow {
    0%, 100% { filter: drop-shadow(0 0 0px currentColor); }
    50% { filter: drop-shadow(0 0 8px currentColor); }
  }
  
  @keyframes diagram-load {
    from { 
      opacity: 0; 
      transform: scale(0.95); 
    }
    to { 
      opacity: 1; 
      transform: scale(1); 
    }
  }
  
  @keyframes diagram-unload {
    from { 
      opacity: 1; 
      transform: scale(1); 
    }
    to { 
      opacity: 0; 
      transform: scale(0.95); 
    }
  }
  
  @keyframes diagram-zoom {
    from { transform: scale(1); }
    to { transform: scale(1.1); }
  }
  
  @keyframes diagram-pan {
    from { transform: translate(0, 0); }
    to { transform: translate(10px, 10px); }
  }
  
  @keyframes diagram-fit {
    from { transform: scale(1.2) translate(50px, 50px); }
    to { transform: scale(1) translate(0, 0); }
  }
  
  @keyframes diagram-empty {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
  }
  
  @keyframes diagram-error {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px); }
    75% { transform: translateX(10px); }
  }
`;

// Animation utility functions
export function createAnimation(
  duration: number = ANIMATION_DURATION.normal,
  easing: string = ANIMATION_EASING.smooth,
  delay: number = 0
): string {
  return `animation-duration: ${duration}ms; animation-timing-function: ${easing}; animation-delay: ${delay}ms;`;
}

export function createTransition(
  properties: string[] = ['all'],
  duration: number = ANIMATION_DURATION.normal,
  easing: string = ANIMATION_EASING.smooth,
  delay: number = 0
): string {
  return `transition: ${properties.join(', ')} ${duration}ms ${easing} ${delay}ms;`;
}

export function getStaggerDelay(index: number, baseDelay: number = 50): number {
  return baseDelay * index;
}

export function getRandomDelay(min: number = 0, max: number = 200): number {
  return Math.random() * (max - min) + min;
}

// Animation hooks for React components
export function useAnimationClasses(
  isVisible: boolean,
  animationType: keyof typeof ANIMATION_PRESETS = 'nodeEnter'
): string {
  return isVisible ? ANIMATION_PRESETS[animationType] : '';
}

export function useStaggeredAnimation(
  items: any[],
  baseDelay: number = 50
): (index: number) => string {
  return (index: number) => {
    const delay = getStaggerDelay(index, baseDelay);
    return `animation-delay: ${delay}ms;`;
  };
}
