# Visual Diagram Design - StacksTxViz

## Overview

This document outlines the comprehensive design for the visual diagram component of StacksTxViz, which will provide interactive, detailed visualizations of Stacks transactions using React Flow.

## 1. Transaction Components to Visual Elements Mapping

### 1.1 Core Transaction Structure

Every Stacks transaction follows a consistent structure that maps to visual elements:

```
BaseTransaction → Visual Diagram
├── Header Section (Always Present)
│   ├── Transaction ID
│   ├── Sender Address
│   ├── Fee Information
│   ├── Nonce
│   └── Status
├── Type-Specific Payload (Dynamic)
│   ├── Token Transfer Data
│   ├── Smart Contract Data
│   └── Contract Call Data
├── Block Information (Always Present)
│   ├── Block Height
│   ├── Block Hash
│   ├── Timestamp
│   └── Canonical Status
└── Post-Transaction Data (Always Present)
    ├── Execution Status
    ├── Gas Usage (if applicable)
    └── Return Values (if applicable)
```

### 1.2 Visual Element Categories

#### Primary Nodes (Main Components)
- **Header Node**: Contains core transaction metadata
- **Payload Node**: Contains type-specific transaction data
- **Block Node**: Contains blockchain context information
- **Result Node**: Contains execution results and status

#### Secondary Nodes (Supporting Information)
- **Address Nodes**: Individual addresses (sender, recipient, contract)
- **Value Nodes**: Amounts, fees, and other numeric values
- **Status Nodes**: Transaction status and execution results
- **Metadata Nodes**: Additional information (memos, timestamps, etc.)

#### Connection Elements
- **Primary Flow**: Main transaction flow (Header → Payload → Result)
- **Data Flow**: Information flow between related nodes
- **Reference Flow**: Links to external data (block, addresses)

## 2. Node Types Design

### 2.1 Header Node
**Purpose**: Display core transaction metadata
**Visual Style**: Large, prominent, top of diagram
**Content**:
- Transaction ID (truncated with copy button)
- Sender Address (with address type indicator)
- Fee (formatted with STX conversion)
- Nonce (with sequence indicator)
- Status (with color coding)

**Interactive Features**:
- Click to expand/collapse detailed view
- Hover for full transaction ID
- Copy buttons for addresses and IDs

### 2.2 Payload Node
**Purpose**: Display type-specific transaction data
**Visual Style**: Medium size, center of diagram, type-specific styling
**Content** (varies by transaction type):

#### Token Transfer Payload
- Recipient Address
- Amount (with asset identifier)
- Memo (if present)
- Asset Information

#### Smart Contract Payload
- Contract ID
- Source Code (truncated with expand option)
- Clarity Version
- Contract ABI (collapsible)

#### Contract Call Payload
- Contract ID
- Function Name
- Function Signature
- Arguments (with type information)

**Interactive Features**:
- Type-specific color coding
- Expandable sections for large data
- Copy functionality for important fields
- Syntax highlighting for code

### 2.3 Block Node
**Purpose**: Display blockchain context
**Visual Style**: Medium size, right side of diagram
**Content**:
- Block Height
- Block Hash (truncated)
- Timestamp (human-readable)
- Canonical Status
- Microblock Information (if applicable)

**Interactive Features**:
- Click to view block details
- Hover for full block hash
- Status indicators for canonical status

### 2.4 Result Node
**Purpose**: Display execution results
**Visual Style**: Medium size, bottom of diagram
**Content**:
- Execution Status (Success/Failed/Pending)
- Gas Used (if applicable)
- Return Values (if applicable)
- Error Messages (if failed)

**Interactive Features**:
- Status color coding
- Expandable error details
- Copy functionality for return values

### 2.5 Address Nodes
**Purpose**: Display individual addresses
**Visual Style**: Small, connected to relevant nodes
**Content**:
- Address (truncated)
- Address Type (STX, Contract, etc.)
- Balance (if available)

**Interactive Features**:
- Click to copy full address
- Hover for full address
- Link to address explorer

### 2.6 Value Nodes
**Purpose**: Display numeric values and amounts
**Visual Style**: Small, connected to relevant nodes
**Content**:
- Formatted value
- Unit (STX, microSTX, etc.)
- Conversion (if applicable)

**Interactive Features**:
- Click to copy value
- Hover for additional context

## 3. Connection Flow Design

### 3.1 Primary Flow (Vertical)
```
Header Node
    ↓
Payload Node
    ↓
Block Node
    ↓
Result Node
```

### 3.2 Data Flow (Horizontal)
```
Address Nodes ← Header Node → Value Nodes
    ↓              ↓              ↓
Payload Node ← Type Data → Supporting Nodes
    ↓              ↓              ↓
Block Node ← Context Data → Result Node
```

### 3.3 Reference Flow (Diagonal)
- Address nodes connect to their usage points
- Value nodes connect to their sources
- Status nodes connect to their related data

## 4. Visual Hierarchy by Transaction Type

### 4.1 Token Transfer Hierarchy
```
1. Header (Sender, Fee, Nonce, Status)
2. Transfer Details (Recipient, Amount, Asset, Memo)
3. Block Context (Height, Hash, Time)
4. Execution Result (Status, Gas)
```

### 4.2 Smart Contract Hierarchy
```
1. Header (Deployer, Fee, Nonce, Status)
2. Contract Details (ID, Source, Version, ABI)
3. Block Context (Height, Hash, Time)
4. Deployment Result (Status, Gas, Contract Address)
```

### 4.3 Contract Call Hierarchy
```
1. Header (Caller, Fee, Nonce, Status)
2. Call Details (Contract, Function, Arguments)
3. Block Context (Height, Hash, Time)
4. Execution Result (Status, Gas, Return Value)
```

## 5. Color Coding Scheme

### 5.1 Transaction Type Colors
- **Token Transfer**: Green (#10B981) - Represents value movement
- **Smart Contract**: Blue (#3B82F6) - Represents code deployment
- **Contract Call**: Purple (#8B5CF6) - Represents function execution

### 5.2 Status Colors
- **Success**: Green (#10B981)
- **Failed**: Red (#EF4444)
- **Pending**: Yellow (#F59E0B)

### 5.3 Node Type Colors
- **Header**: Gray (#6B7280) - Neutral, foundational
- **Payload**: Type-specific color (inherits from transaction type)
- **Block**: Blue (#3B82F6) - Represents blockchain context
- **Result**: Status-specific color (inherits from execution status)

### 5.4 Accessibility Considerations
- All colors meet WCAG 2.1 AA contrast requirements
- Color is not the only indicator of information
- High contrast mode support
- Colorblind-friendly palette

## 6. Node Sizing and Spacing Guidelines

### 6.1 Node Sizes
- **Header Node**: 400px × 120px (large, prominent)
- **Payload Node**: 350px × 200px (medium, content-focused)
- **Block Node**: 300px × 100px (medium, contextual)
- **Result Node**: 300px × 100px (medium, outcome-focused)
- **Address Nodes**: 150px × 60px (small, supporting)
- **Value Nodes**: 120px × 40px (small, data-focused)

### 6.2 Spacing Guidelines
- **Vertical Spacing**: 80px between primary nodes
- **Horizontal Spacing**: 60px between related nodes
- **Group Spacing**: 120px between node groups
- **Edge Padding**: 20px minimum from diagram edges

### 6.3 Responsive Sizing
- **Desktop**: Full sizes as specified
- **Tablet**: 80% of desktop sizes
- **Mobile**: 60% of desktop sizes with adjusted spacing

## 7. Interaction Patterns

### 7.1 Hover Interactions
- **Node Hover**: Subtle glow effect, show additional info
- **Edge Hover**: Highlight connection, show relationship type
- **Field Hover**: Show full value, copy button appears

### 7.2 Click Interactions
- **Node Click**: Toggle expanded/collapsed state
- **Field Click**: Copy to clipboard with feedback
- **Address Click**: Open in explorer (if available)

### 7.3 Selection Interactions
- **Single Selection**: Highlight selected node
- **Multi-Selection**: Highlight multiple nodes (Ctrl+Click)
- **Area Selection**: Select nodes within area (drag)

### 7.4 Keyboard Navigation
- **Tab Navigation**: Move between interactive elements
- **Arrow Keys**: Navigate between nodes
- **Enter/Space**: Activate selected element
- **Escape**: Clear selection

## 8. Layout Algorithms

### 8.1 Primary Layout (Vertical Flow)
```
Header Node
    ↓ (80px)
Payload Node
    ↓ (80px)
Block Node
    ↓ (80px)
Result Node
```

### 8.2 Secondary Layout (Horizontal Distribution)
```
Address Nodes ← Header Node → Value Nodes
    ↓ (60px)      ↓ (60px)      ↓ (60px)
Payload Node ← Type Data → Supporting Nodes
    ↓ (60px)      ↓ (60px)      ↓ (60px)
Block Node ← Context Data → Result Node
```

### 8.3 Auto-Layout Considerations
- Use React Flow's auto-layout for complex diagrams
- Maintain consistent spacing
- Avoid node overlaps
- Optimize for readability

## 9. Performance Considerations

### 9.1 Node Rendering
- Lazy load complex content
- Virtualize large datasets
- Memoize expensive calculations
- Use React.memo for static nodes

### 9.2 Interaction Performance
- Debounce hover events
- Throttle scroll/zoom events
- Use requestAnimationFrame for animations
- Implement efficient selection algorithms

### 9.3 Memory Management
- Clean up event listeners
- Dispose of unused nodes
- Implement proper cleanup in useEffect
- Monitor memory usage

## 10. Accessibility Features

### 10.1 Screen Reader Support
- Proper ARIA labels on all nodes
- Semantic HTML structure
- Descriptive alt text for visual elements
- Focus management for keyboard navigation

### 10.2 Keyboard Navigation
- Full keyboard accessibility
- Logical tab order
- Keyboard shortcuts for common actions
- Focus indicators

### 10.3 Visual Accessibility
- High contrast mode support
- Scalable text and icons
- Colorblind-friendly design
- Reduced motion support

## 11. Export and Sharing

### 11.1 Export Formats
- **PNG**: High-resolution image export
- **SVG**: Vector format for scalability
- **PDF**: Document format with metadata
- **JSON**: Diagram data for sharing

### 11.2 Sharing Features
- Generate shareable links
- Embed in other applications
- Social media sharing
- Print-friendly layouts

## 12. Implementation Notes

### 12.1 React Flow Integration
- Use @xyflow/react for React 19 compatibility
- Implement custom node types
- Configure edge types and styles
- Set up proper event handling

### 12.2 State Management
- Use React Context for diagram state
- Implement proper state updates
- Handle loading and error states
- Manage user interactions

### 12.3 Styling Approach
- Use Tailwind CSS for consistent styling
- Implement CSS custom properties for theming
- Create reusable component styles
- Ensure responsive design

This design provides a comprehensive foundation for implementing the visual diagram component while maintaining consistency with the existing application architecture and ensuring excellent user experience across all supported transaction types.
