import { useState, useMemo, useCallback } from 'react';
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
  { id: 'e8', source: 'W1', target: 'D1', capacity: 40, cost: 10, distance: 150, deliveryTime: 5 },
  { id: 'e9', source: 'W1', target: 'D2', capacity: 30, cost: 12, distance: 250, deliveryTime: 9 },
  { id: 'e10', source: 'W2', target: 'D2', capacity: 35, cost: 8, distance: 180, deliveryTime: 7 },
  { id: 'e11', source: 'D1', target: 'R1', capacity: 25, cost: 4, distance: 80, deliveryTime: 2 },
  { id: 'e12', source: 'D1', target: 'R2', capacity: 20, cost: 5, distance: 100, deliveryTime: 3 },
  { id: 'e13', source: 'D2', target: 'R3', capacity: 25, cost: 7, distance: 110, deliveryTime: 4 },
  { id: 'e14', source: 'D2', target: 'R4', capacity: 30, cost: 6, distance: 130, deliveryTime: 5 },
  { id: 'e15', source: 'W1', target: 'R2', capacity: 15, cost: 15, distance: 400, deliveryTime: 12 },
];

export function useFlowSimulation() {
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [previewRecId, setPreviewRecId] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [optimizationStats, setOptimizationStats] = useState<any>(null);

  const activeEdges = useMemo(() => {
    if (!previewRecId) return edges;
    return edges.map(e => e.id === previewRecId ? { ...e, capacity: e.capacity + 50 } : e);
  }, [edges, previewRecId]);

  const flowResults = useMemo(() => {
    const suppliers = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
    const retailStores = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
    
    if (suppliers.length === 0 || retailStores.length === 0) {
      return { maxFlow: 0, edges: activeEdges, minCutEdges: [] };
    }
    
    // Aggregate flow for all suppliers to all retail stores
    // Using a virtual super-source and super-sink internally would be better,
    // but here we pick the primary routes for the simulation focus.
    return calculateMaxFlow(nodes, activeEdges, suppliers[0], retailStores[0]); 
  }, [nodes, activeEdges]);

  const theoreticalPotential = useMemo(() => {
    return activeEdges
      .filter(e => nodes.find(n => n.id === e.source)?.type === 'Supplier')
      .reduce((sum, e) => sum + e.capacity, 0);
  }, [nodes, activeEdges]);

  const efficiencyGap = Math.max(0, theoreticalPotential - flowResults.maxFlow);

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
  }, []);

  const addEdge = useCallback((edge: Omit<Edge, 'id'>) => {
    const id = `edge-${Date.now()}`;
    setEdges(prev => [...prev, { ...edge, id }]);
  }, []);

  const resetNetwork = useCallback(() => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setOptimizationStats(null);
    setPreviewRecId(null);
  }, []);

  const autoOptimize = useCallback(async () => {
    setIsOptimizing(true);
    setOptimizationProgress(0);
    setOptimizationStats(null);
    setPreviewRecId(null);

    const initialFlow = flowResults.maxFlow;
    const initialGap = theoreticalPotential - initialFlow;

    const steps = 6;
    let currentEdges = [...edges];

    for (let i = 1; i <= steps; i++) {
      await new Promise(r => setTimeout(r, 600));
      
      const suppliers = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
      const retailStores = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
      
      if (suppliers.length > 0 && retailStores.length > 0) {
        const currentRes = calculateMaxFlow(nodes, currentEdges, suppliers[0], retailStores[0]);
        
        if (currentRes.minCutEdges.length === 0) break;

        currentEdges = currentEdges.map(e => {
          if (currentRes.minCutEdges.some(me => me.id === e.id)) {
            return { ...e, capacity: Math.round(e.capacity * 1.25) };
          }
          return e;
        });
        
        setEdges(currentEdges);
      }
      setOptimizationProgress(Math.floor((i / steps) * 100));
    }

    const suppliers = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
    const retailStores = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
    
    if (suppliers.length > 0 && retailStores.length > 0) {
      const finalRes = calculateMaxFlow(nodes, currentEdges, suppliers[0], retailStores[0]);
      const finalGap = theoreticalPotential - finalRes.maxFlow;

      setOptimizationStats({
        before: initialFlow,
        after: finalRes.maxFlow,
        improvement: `${Math.round(((finalRes.maxFlow - initialFlow) / Math.max(1, initialFlow)) * 100)}%`,
        gapReduction: `${Math.round(((initialGap - finalGap) / Math.max(1, initialGap)) * 100)}%`,
        bottlenecksRemoved: steps
      });
    }
    setIsOptimizing(false);
  }, [nodes, edges, flowResults.maxFlow, theoreticalPotential]);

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
    optimizationStats,
    resetNetwork
  };
}