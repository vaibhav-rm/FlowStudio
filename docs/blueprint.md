# **App Name**: FlowSense

## Core Features:

- Immersive Network Simulator: Visualize supply chain nodes as a dynamic graph with live animated package particles and pathfinding visualizations using BFS, DFS, and Dijkstra.
- Throughput Modeler: Simulate global capacity using the Edmonds-Karp Maximum Flow algorithm to determine real-time route saturation and vehicle flow density.
- Minimum-Cut Bottleneck Finder: Automatically detect and highlight the exact transportation routes responsible for network restrictions through the Min-Cut theorem, visualizing throughput impacts.
- Predictive Optimization Tool: A tool that uses generative AI to analyze simulated network states and reason through infrastructure upgrades to improve delivery efficiency by forecasting future congestion risks.
- Network Health Flower Dashboard: Monitor system status via an organic radial 'flower' visualization that blooms based on throughput efficiency and contracts during bottleneck congestion.
- Cinematic Timeline Simulation: Manipulate a simulation slider to rewind or fast-forward network conditions, observing how congestion clusters evolve over time through GSAP-driven truck animations.
- Persistent Logistics Ledger: Save and load custom supply chain topologies and optimization results to a MongoDB database.

## Style Guidelines:

- A light-themed 'Pastel Logistics' palette featuring Powder Blue (#D9F0FF) for core components, Lavender (#E9E2FF) for highlights, and a clean Off-White (#FAFAFA) background for high-end readability.
- Functional status accents include Mint Green (#DFF7E3) for healthy routes and Soft Peach (#FFE6D8) to indicate emerging bottlenecks.
- A pairing of 'Poppins' for elegant, modern headlines and 'PT Sans' for body text, providing a balance of geometric precision and professional warmth.
- Glassmorphism design with 20px–30px rounded corners, frosted glass floating panels, and soft shadows to create depth without visual clutter.
- Clean, pastel SVG iconography for logistics assets and custom truck sprites with package particles traveling along curved transportation paths.
- Fluid, high-performance transitions powered by Framer Motion and GSAP, including smooth path morphing and organic node expansions during simulation state changes.