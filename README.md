# FlowSense Studio: Intelligent Supply Chain Optimization

FlowSense is a high-fidelity logistics simulation engine designed to visualize, analyze, and optimize supply chain friction using advanced graph theory.

## 🚀 Presentation-Ready Summary

### 1. The Core Problem
Global supply chains are often opaque. A single congested route between a factory and a distribution center can reduce the entire network's efficiency. FlowSense transforms abstract logistics data into a physics-based, interactive simulation where bottlenecks are visible, measurable, and solvable.

### 2. Intelligent Features
- **Dynamic Physics Simulation**: Small truck icons travel along routes. Their speed is tied to real-time congestion; when a bottleneck occurs, trucks slow down and cluster, providing an intuitive "visual cue" for network friction.
- **Max-Flow / Min-Cut Engine**: The system identifies the absolute maximum throughput of the network and pinpoints the exact "bottleneck" routes that limit growth.
- **One-Click Auto-Optimization**: An AI-driven heuristic that iteratively identifies critical congestion points (Min-Cut) and upgrades capacities to narrow the **Efficiency Gap**.
- **Interactive Topology Builder**: Users can drag nodes to rearrange regional clusters, add new Suppliers/Factories/Retailers, and establish supply routes in real-time.
- **Global Context**: The simulation is grounded over a grayscale logistics map (Dresden Street Map) and a stylized terrain background.

### 3. Data Algorithms Used
#### **Maximum Flow (Edmonds-Karp Implementation)**
The backbone of the simulation. It uses the Ford-Fulkerson method implemented with Breadth-First Search (BFS) to find the maximum possible units that can flow from source nodes (Suppliers) to sink nodes (Retailers).
- **Time Complexity**: $O(VE^2)$, where $V$ is nodes and $E$ is edges.
- **Purpose**: Determines the network's current operational limit.

#### **Min-Cut Theorem**
According to the Max-Flow Min-Cut Theorem, the maximum flow in a network is equal to the capacity of the minimum cut.
- **Purpose**: The system finds edges where residual capacity is zero. These are the **Bottlenecks**. Upgrading any edge *outside* this set yields zero improvement to the overall max flow, making this algorithm critical for cost-effective infrastructure upgrades.

#### **Dijkstra’s Algorithm**
Used for analyzing the shortest-path delivery times across the topology.
- **Purpose**: Helps in determining the most efficient routes for time-sensitive "Express" deliveries.

#### **Optimization Heuristic**
The "Auto-Optimize" feature uses an iterative approach:
1. Calculate Max-Flow.
2. Identify the Min-Cut (Bottlenecks).
3. Increase capacity of Min-Cut edges by 25%.
4. Repeat for $N$ cycles or until the Efficiency Gap is minimized.

### 4. Technical Architecture
- **Framework**: Next.js 15 (App Router).
- **State Management**: Custom React Hooks (`useFlowSimulation`) for deterministic state across SSR and Hydration.
- **Visuals**: Framer Motion for SVG path animations and interactive node dragging.
- **Styling**: Tailwind CSS with a "Soft Tech" design language (Outfit & Sora typography).
- **Hydration**: Fully hydration-safe components with client-side rendering for complex simulation logic.

### 5. Key Metrics Explained
- **Throughput**: Actual units moving through the network per hour.
- **Potential**: The theoretical maximum flow if the network had zero friction.
- **Efficiency Gap**: The delta between Potential and Throughput. Optimization focuses on reducing this gap to 0.

---
**FlowSense Studio** – *Visualizing logistics friction with physics-based network intelligence.*
