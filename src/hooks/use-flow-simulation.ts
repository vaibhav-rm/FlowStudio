import { useState, useMemo, useEffect } from 'react';
import { Node, Edge, calculateMaxFlow, dijkstra } from '@/lib/algorithms';

const INITIAL_NODES: Node[] = [
  { id: 'S1', name: 'Premium Supplier', type: 'Supplier', x: 100, y: 300 },
  { id: 'F1', name: 'Main Factory', type: 'Factory', x: 300, y: 200 },
  { id: 'F2', name: 'Spare Factory', type: 'Factory', x: 300, y: 400 },
  { id: 'W1', name: 'Central Warehouse', type: 'Warehouse', x: 500, y: 300 },
  { id: 'D1', name: 'North DC', type: 'Distribution Center', x: 700, y: 150 },
  { id: 'D2', name: 'South DC', type: 'Distribution Center', x: 700, y: 450 },
  { id: 'R1', name: 'City Retail A', type: 'Retail Store', x: 900, y: 100 },
  { id: 'R2', name: 'City Retail B', type: 'Retail Store', x: 900, y: 300 },
  { id: 'R3', name: 'City Retail C', type: 'Retail Store', x: 900, y: 500 },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e1', source: 'S1', target: 'F1', capacity: 50, cost: 10, distance: 100, deliveryTime: 4 },
  { id: 'e2', source: 'S1', target: 'F2', capacity: 30, cost: 8, distance: 120, deliveryTime: 6 },
  { id: 'e3', source: 'F1', target: 'W1', capacity: 40, cost: 5, distance: 200, deliveryTime: 8 },
  { id: 'e4', source: 'F2', target: 'W1', capacity: 40, cost: 6, distance: 180, deliveryTime: 7 },
  { id: 'e5', source: 'W1', target: 'D1', capacity: 30, cost: 12, distance: 150, deliveryTime: 5 },
  { id: 'e6', source: 'W1', target: 'D2', capacity: 20, cost: 15, distance: 250, deliveryTime: 9 },
  { id: 'e7', source: 'D1', target: 'R1', capacity: 15, cost: 4, distance: 80, deliveryTime: 2 },
  { id: 'e8', source: 'D1', target: 'R2', capacity: 10, cost: 5, distance: 100, deliveryTime: 3 },
  { id: 'e9', source: 'D2', target: 'R2', capacity: 10, cost: 7, distance: 110, deliveryTime: 4 },
  { id: 'ea', source: 'D2', target: 'R3', capacity: 25, cost: 6, distance: 130, deliveryTime: 5 },
];

export function useFlowSimulation() {
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [time, setTime] = useState(0);
  const [isHeatmap, setIsHeatmap] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string[] | null>(null);

  const flowResults = useMemo(() => {
    // For simplicity, find overall max flow from Supplier to a Retail Store
    return calculateMaxFlow(nodes, edges, 'S1', 'R2');
  }, [nodes, edges]);

  const updateEdgeCapacity = (edgeId: string, delta: number) => {
    setEdges(prev => prev.map(e => 
      e.id === edgeId ? { ...e, capacity: Math.max(0, e.capacity + delta) } : e
    ));
  };

  const addRoute = (source: string, target: string) => {
    const id = `e-new-${Date.now()}`;
    setEdges(prev => [...prev, {
      id, source, target, capacity: 20, cost: 10, distance: 150, deliveryTime: 5
    }]);
  };

  return {
    nodes,
    edges: flowResults.edges,
    minCutEdges: flowResults.minCutEdges,
    maxFlow: flowResults.maxFlow,
    time,
    setTime,
    isHeatmap,
    setIsHeatmap,
    updateEdgeCapacity,
    addRoute,
    selectedRoute,
    setSelectedRoute
  };
}
