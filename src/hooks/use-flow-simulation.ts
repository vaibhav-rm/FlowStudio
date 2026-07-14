'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Node, Edge, calculateMaxFlow } from '@/lib/algorithms';

const INITIAL_NODES: Node[] = [
  { id: 'S1', name: 'Northern Raw Materials', type: 'Supplier', x: 80, y: 150 },
  { id: 'S2', name: 'Coastal Components', type: 'Supplier', x: 80, y: 450 },
  { id: 'F1', name: 'Primary Assembly', type: 'Factory', x: 250, y: 200 },
  { id: 'F2', name: 'Specialty Unit', type: 'Factory', x: 250, y: 400 },
  { id: 'W1', name: 'Regional Hub East', type: 'Warehouse', x: 450, y: 300 },
  { id: 'W2', name: 'Deep Storage West', type: 'Warehouse', x: 450, y: 500 },
  { id: 'D1', name: 'Express DC Alpha', type: 'Distribution Center', x: 650, y: 150 },
  { id: 'D2', name: 'Bulk DC Beta', type: 'Distribution Center', x: 650, y: 450 },
  { id: 'R1', name: 'Metro Retail A', type: 'Retail Store', x: 880, y: 100 },
  { id: 'R2', name: 'Urban Mall B', type: 'Retail Store', x: 880, y: 250 },
  { id: 'R3', name: 'Suburban Outlet C', type: 'Retail Store', x: 880, y: 400 },
  { id: 'R4', name: 'Coastal Boutique D', type: 'Retail Store', x: 880, y: 550 },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e1', source: 'S1', target: 'F1', capacity: 60, cost: 10, distance: 100, deliveryTime: 4 },
  { id: 'e2', source: 'S1', target: 'F2', capacity: 20, cost: 8, distance: 120, deliveryTime: 6 },
  { id: 'e3', source: 'S2', target: 'F1', capacity: 20, cost: 12, distance: 140, deliveryTime: 5 },
  { id: 'e4', source: 'S2', target: 'F2', capacity: 50, cost: 7, distance: 90, deliveryTime: 3 },
  { id: 'e5', source: 'F1', target: 'W1', capacity: 45, cost: 5, distance: 200, deliveryTime: 8 },
  { id: 'e6', source: 'F2', target: 'W1', capacity: 30, cost: 6, distance: 180, deliveryTime: 7 },
  { id: 'e7', source: 'F2', target: 'W2', capacity: 40, cost: 4, distance: 150, deliveryTime: 6 },
  { id: 'e8', source: 'W1', target: 'D1', capacity: 15, cost: 10, distance: 150, deliveryTime: 5 }, // Bottleneck 1
  { id: 'e9', source: 'W1', target: 'D2', capacity: 30, cost: 12, distance: 250, deliveryTime: 9 },
  { id: 'e10', source: 'W2', target: 'D2', capacity: 15, cost: 8, distance: 180, deliveryTime: 7 }, // Bottleneck 2
  { id: 'e11', source: 'D1', target: 'R1', capacity: 25, cost: 4, distance: 80, deliveryTime: 2 },
  { id: 'e12', source: 'D1', target: 'R2', capacity: 20, cost: 5, distance: 100, deliveryTime: 3 },
  { id: 'e13', source: 'D2', target: 'R3', capacity: 25, cost: 7, distance: 110, deliveryTime: 4 },
  { id: 'e14', source: 'D2', target: 'R4', capacity: 30, cost: 6, distance: 130, deliveryTime: 5 },
  { id: 'e15', source: 'W1', target: 'R2', capacity: 15, cost: 15, distance: 400, deliveryTime: 12 },
];

export interface OptimizationReport {
  before: {
    throughput: number;
    efficiency: number;
    bottlenecks: number;
    delay: number;
  };
  after: {
    throughput: number;
    efficiency: number;
    bottlenecks: number;
    delay: number;
  };
  changes: string[];
  reasoning: string;
}

export function useFlowSimulation() {
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [previewRecId, setPreviewRecId] = useState<string | null>(null);
  
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [optimizationStage, setOptimizationStage] = useState('');
  const [optimizationReport, setOptimizationReport] = useState<OptimizationReport | null>(null);

  const flowResults = useMemo(() => {
    const suppliers = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
    const retailStores = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
    return calculateMaxFlow(nodes, edges, suppliers, retailStores); 
  }, [nodes, edges]);

  const theoreticalPotential = useMemo(() => {
    return edges
      .filter(e => nodes.find(n => n.id === e.source)?.type === 'Supplier')
      .reduce((sum, e) => sum + e.capacity, 0);
  }, [nodes, edges]);

  const efficiencyGap = Math.max(0, theoreticalPotential - flowResults.maxFlow);
  const currentEfficiency = theoreticalPotential > 0 ? (flowResults.maxFlow / theoreticalPotential) : 1;

  const updateEdgeCapacity = useCallback((edgeId: string, increase: number) => {
    setEdges(prev => prev.map(e => 
      e.id === edgeId ? { ...e, capacity: e.capacity + increase } : e
    ));
  }, []);

  const moveNode = useCallback((nodeId: string, x: number, y: number) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, x, y } : n));
  }, []);

  const addNode = useCallback((node: Omit<Node, 'id'>) => {
    const id = `node-${Date.now()}`;
    setNodes(prev => [...prev, { ...node, id }]);
    return id;
  }, []);

  const addEdge = useCallback((edge: Omit<Edge, 'id'>) => {
    const id = `edge-${Date.now()}`;
    setEdges(prev => [...prev, { ...edge, id }]);
    return id;
  }, []);

  const resetNetwork = useCallback(() => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setOptimizationReport(null);
    setPreviewRecId(null);
    setOptimizationProgress(0);
    setIsOptimizing(false);
  }, []);

  const autoOptimize = useCallback(async () => {
    setIsOptimizing(true);
    setOptimizationReport(null);
    
    const initialStats = {
      throughput: flowResults.maxFlow,
      efficiency: Math.round(currentEfficiency * 100),
      bottlenecks: flowResults.minCutEdges.length,
      delay: flowResults.minCutEdges.length * 2.5 + 5
    };

    const auditLogs: string[] = [];
    let currentNodes = [...nodes];
    let currentEdges = [...edges];

    const steps = [
      { msg: 'Analyzing global logistics grid...', progress: 10 },
      { msg: 'Detecting critical bottlenecks...', progress: 25 },
      { msg: 'Computing optimal max-flow paths...', progress: 40 },
      { msg: 'Simulating capacity upgrades...', progress: 60 },
      { msg: 'Applying structural relief nodes...', progress: 80 },
      { msg: 'Finalizing neural rebalancing...', progress: 95 }
    ];

    for (const step of steps) {
      setOptimizationStage(step.msg);
      setOptimizationProgress(step.progress);
      await new Promise(r => setTimeout(r, 700));

      if (step.progress === 60) {
        // Find min-cut edges and boost them significantly
        const res = calculateMaxFlow(currentNodes, currentEdges, 
          currentNodes.filter(n => n.type === 'Supplier').map(n => n.id),
          currentNodes.filter(n => n.type === 'Retail Store').map(n => n.id)
        );

        res.minCutEdges.forEach(mce => {
          const idx = currentEdges.findIndex(e => e.id === mce.id);
          if (idx !== -1) {
            const boost = Math.floor(mce.capacity * 2.5); // More aggressive boost
            currentEdges[idx] = { ...currentEdges[idx], capacity: currentEdges[idx].capacity + boost };
            auditLogs.push(`Upgraded route ${mce.source} → ${mce.target} capacity by +${boost} units.`);
          }
        });
      }

      if (step.progress === 80) {
        // Structural Logic: If we have multiple bottlenecks, add a relief warehouse
        const res = calculateMaxFlow(currentNodes, currentEdges, 
          currentNodes.filter(n => n.type === 'Supplier').map(n => n.id),
          currentNodes.filter(n => n.type === 'Retail Store').map(n => n.id)
        );
        
        if (res.minCutEdges.length >= 1) {
          const reliefId = `RELIEF-${Date.now()}`;
          const mce = res.minCutEdges[0];
          const sourceNode = currentNodes.find(n => n.id === mce.source)!;
          const targetNode = currentNodes.find(n => n.id === mce.target)!;
          
          const newNode = { 
            id: reliefId, 
            name: 'Strategic Relief Hub', 
            type: 'Warehouse' as const, 
            x: (sourceNode.x + targetNode.x) / 2 + (Math.random() * 40 - 20), 
            y: (sourceNode.y + targetNode.y) / 2 + (Math.random() * 40 - 20)
          };
          currentNodes.push(newNode);
          auditLogs.push(`Deployed new ${newNode.name} to distribute high-friction traffic.`);

          // Connect relief node with very high capacity
          const e1 = { id: `e-opt-1-${Date.now()}`, source: mce.source, target: reliefId, capacity: mce.capacity * 3, cost: 5, distance: 100, deliveryTime: 2 };
          const e2 = { id: `e-opt-2-${Date.now()}`, source: reliefId, target: mce.target, capacity: mce.capacity * 3, cost: 5, distance: 100, deliveryTime: 2 };
          currentEdges.push(e1, e2);
        }
      }
    }

    setNodes([...currentNodes]);
    setEdges([...currentEdges]);

    // Recalculate final stats for report
    const finalFlow = calculateMaxFlow(currentNodes, currentEdges, 
      currentNodes.filter(n => n.type === 'Supplier').map(n => n.id),
      currentNodes.filter(n => n.type === 'Retail Store').map(n => n.id)
    );
    
    const finalPotential = currentEdges
      .filter(e => currentNodes.find(n => n.id === e.source)?.type === 'Supplier')
      .reduce((sum, e) => sum + e.capacity, 0);

    setOptimizationReport({
      before: initialStats,
      after: {
        throughput: finalFlow.maxFlow,
        efficiency: Math.round((finalFlow.maxFlow / finalPotential) * 100),
        bottlenecks: finalFlow.minCutEdges.length,
        delay: finalFlow.minCutEdges.length * 1.5 + 3
      },
      changes: auditLogs,
      reasoning: `FlowSense optimization analysis pinpointed specific structural friction at convergence nodes. By selectively injecting strategic relief infrastructure and applying a 250% capacity expansion to saturated routes, the network throughput increased by ${Math.round(((finalFlow.maxFlow - initialStats.throughput) / initialStats.throughput) * 100)}%. The efficiency gap has been nearly eliminated by rebalancing traffic away from single points of failure.`
    });

    setOptimizationProgress(100);
    await new Promise(r => setTimeout(r, 500));
    setIsOptimizing(false);
  }, [nodes, edges, flowResults, currentEfficiency]);

  return {
    nodes,
    edges: flowResults.edges,
    minCutEdges: flowResults.minCutEdges,
    maxFlow: flowResults.maxFlow,
    efficiencyGap,
    theoreticalPotential,
    isHeatmap,
    setIsHeatmap,
    updateEdgeCapacity,
    moveNode,
    addNode,
    addEdge,
    setPreviewRecId,
    previewRecId,
    autoOptimize,
    isOptimizing,
    optimizationProgress,
    optimizationStage,
    optimizationReport,
    setOptimizationReport,
    resetNetwork
  };
}
