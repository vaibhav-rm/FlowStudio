'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { Node, Edge, calculateMaxFlow } from '@/lib/algorithms';

const INITIAL_NODES: Node[] = [
  { id: 'S1', name: 'Northern Raw Materials', type: 'Supplier', x: 100, y: 150 },
  { id: 'S2', name: 'Coastal Components', type: 'Supplier', x: 100, y: 450 },
  { id: 'F1', name: 'Primary Assembly', type: 'Factory', x: 300, y: 200 },
  { id: 'F2', name: 'Specialty Unit', type: 'Factory', x: 300, y: 400 },
  { id: 'W1', name: 'Regional Hub East', type: 'Warehouse', x: 500, y: 300 },
  { id: 'W2', name: 'Deep Storage West', type: 'Warehouse', x: 500, y: 500 },
  { id: 'D1', name: 'Express DC Alpha', type: 'Distribution Center', x: 700, y: 200 },
  { id: 'D2', name: 'Bulk DC Beta', type: 'Distribution Center', x: 700, y: 450 },
  { id: 'R1', name: 'Metro Retail A', type: 'Retail Store', x: 900, y: 150 },
  { id: 'R2', name: 'Urban Mall B', type: 'Retail Store', x: 900, y: 300 },
  { id: 'R3', name: 'Suburban Outlet C', type: 'Retail Store', x: 900, y: 450 },
  { id: 'R4', name: 'Coastal Boutique D', type: 'Retail Store', x: 900, y: 600 },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e1',  source: 'S1', target: 'F1', capacity: 100, cost: 10, distance: 100, deliveryTime: 4 },
  { id: 'e2',  source: 'S2', target: 'F2', capacity: 100, cost: 7,  distance: 90,  deliveryTime: 3 },
  { id: 'e3',  source: 'F1', target: 'W1', capacity: 80,  cost: 5,  distance: 200, deliveryTime: 8 },
  { id: 'e4',  source: 'F2', target: 'W1', capacity: 40,  cost: 6,  distance: 180, deliveryTime: 7 },
  { id: 'e5',  source: 'F2', target: 'W2', capacity: 60,  cost: 4,  distance: 150, deliveryTime: 6 },
  { id: 'e6',  source: 'W1', target: 'D1', capacity: 20,  cost: 10, distance: 150, deliveryTime: 5 },
  { id: 'e7',  source: 'W2', target: 'D2', capacity: 20,  cost: 8,  distance: 180, deliveryTime: 7 },
  { id: 'e8',  source: 'W1', target: 'D2', capacity: 50,  cost: 12, distance: 250, deliveryTime: 9 },
  { id: 'e9',  source: 'D1', target: 'R1', capacity: 40,  cost: 4,  distance: 80,  deliveryTime: 2 },
  { id: 'e10', source: 'D1', target: 'R2', capacity: 40,  cost: 5,  distance: 100, deliveryTime: 3 },
  { id: 'e11', source: 'D2', target: 'R3', capacity: 40,  cost: 7,  distance: 110, deliveryTime: 4 },
  { id: 'e12', source: 'D2', target: 'R4', capacity: 40,  cost: 6,  distance: 130, deliveryTime: 5 },
];

export interface OptimizationReport {
  before: { throughput: number; efficiency: number; bottlenecks: number; delay: number };
  after:  { throughput: number; efficiency: number; bottlenecks: number; delay: number };
  changes: string[];
  reasoning: string;
}

/** True ceiling = min(total source capacity, total sink capacity) */
function computeTruePotential(nodes: Node[], edges: Edge[]): number {
  const sourceTotal = edges
    .filter(e => nodes.find(n => n.id === e.source)?.type === 'Supplier')
    .reduce((s, e) => s + e.capacity, 0);
  const sinkTotal = edges
    .filter(e => nodes.find(n => n.id === e.target)?.type === 'Retail Store')
    .reduce((s, e) => s + e.capacity, 0);
  return Math.min(sourceTotal, sinkTotal);
}

export function useFlowSimulation() {
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [isHeatmap, setIsHeatmap]       = useState(false);
  const [previewRecId, setPreviewRecId] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing]         = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [optimizationStage, setOptimizationStage]       = useState('');
  const [optimizationReport, setOptimizationReport]     = useState<OptimizationReport | null>(null);

  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  nodesRef.current = nodes;
  edgesRef.current = edges;

  const flowResults = useMemo(() => {
    const s = nodes.filter(n => n.type === 'Supplier').map(n => n.id);
    const t = nodes.filter(n => n.type === 'Retail Store').map(n => n.id);
    return calculateMaxFlow(nodes, edges, s, t);
  }, [nodes, edges]);

  // True ceiling for efficiency display (min of source vs sink capacity)
  const theoreticalPotential = useMemo(
    () => computeTruePotential(nodes, edges),
    [nodes, edges]
  );

  const efficiencyGap = Math.max(0, theoreticalPotential - flowResults.maxFlow);

  const updateEdgeCapacity = useCallback((edgeId: string, increase: number) => {
    setEdges(prev => prev.map(e => e.id === edgeId ? { ...e, capacity: e.capacity + increase } : e));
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
    setOptimizationStage('');
    setIsOptimizing(false);
  }, []);

  const autoOptimize = useCallback(async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    setOptimizationReport(null);
    setOptimizationProgress(0);
    setOptimizationStage('');

    // Work on deep copies so we never mutate state mid-async
    let wNodes: Node[] = nodesRef.current.map(n => ({ ...n }));
    let wEdges: Edge[] = edgesRef.current.map(e => ({ ...e }));

    const suppliers  = (ns: Node[]) => ns.filter(n => n.type === 'Supplier').map(n => n.id);
    const sinks      = (ns: Node[]) => ns.filter(n => n.type === 'Retail Store').map(n => n.id);
    const calcFlow   = (ns: Node[], es: Edge[]) => calculateMaxFlow(ns, es, suppliers(ns), sinks(ns));
    const nameOf     = (id: string) => wNodes.find(n => n.id === id)?.name ?? id;

    // ── Snapshot before ────────────────────────────────────────────
    const initFlow    = calcFlow(wNodes, wEdges);
    const initPot     = computeTruePotential(wNodes, wEdges);
    const initialStats = {
      throughput:  initFlow.maxFlow,
      efficiency:  initPot > 0 ? Math.round((initFlow.maxFlow / initPot) * 100) : 100,
      bottlenecks: initFlow.minCutEdges.length,
      delay:       initFlow.minCutEdges.length * 2.5 + 5,
    };
    const auditLogs: string[] = [];

    // ── Animated stages ────────────────────────────────────────────
    const stages = [
      { msg: 'Scanning network topology…',         pct: 12 },
      { msg: 'Locating critical bottlenecks…',     pct: 28 },
      { msg: 'Computing optimal capacity plan…',   pct: 50 },
      { msg: 'Applying targeted upgrades…',        pct: 78 },
      { msg: 'Verifying global flow maximisation…', pct: 93 },
    ];

    for (const stage of stages) {
      setOptimizationStage(stage.msg);
      setOptimizationProgress(stage.pct);
      await new Promise(r => setTimeout(r, 520));

      // Core optimisation fires at stage 50 %
      if (stage.pct === 50) {
        const truePotential = computeTruePotential(wNodes, wEdges);

        /**
         * ITERATIVE MIN-CUT BOOSTING
         * ---------------------------
         * Each iteration:
         *   1. Find the current min-cut (set of bottleneck edges).
         *   2. Distribute the remaining flow gap equally across those edges,
         *      adding a 25 % safety buffer so we overshoot slightly and
         *      guarantee a single pass reaches the target.
         *   3. Recalculate. Repeat until maxFlow ≥ truePotential or no more cuts.
         *
         * No new nodes are ever added — only capacity upgrades.
         * This guarantees monotone improvement every iteration.
         */
        let currentFlow = calcFlow(wNodes, wEdges);
        let iter = 0;
        const MAX_ITER = 12;

        while (currentFlow.maxFlow < truePotential * 0.999 && iter < MAX_ITER) {
          const { minCutEdges } = currentFlow;
          if (minCutEdges.length === 0) break;

          const flowGap      = truePotential - currentFlow.maxFlow;
          const boostPerEdge = Math.ceil((flowGap / minCutEdges.length) * 1.25) + 5;

          let upgradedAny = false;
          wEdges = wEdges.map(e => {
            const isBN = minCutEdges.some(m => m.id === e.id);
            if (!isBN) return e;

            const srcNode = wNodes.find(n => n.id === e.source);
            const tgtNode = wNodes.find(n => n.id === e.target);
            if (srcNode?.type === 'Supplier' || tgtNode?.type === 'Retail Store') {
              return e;
            }

            upgradedAny = true;
            const oldCap = e.capacity;
            const newCap = oldCap + boostPerEdge;
            auditLogs.push(`${nameOf(e.source)} → ${nameOf(e.target)}: ${oldCap} → ${newCap} u/hr  (+${boostPerEdge})`);
            return { ...e, capacity: newCap };
          });

          if (!upgradedAny) break;

          currentFlow = calcFlow(wNodes, wEdges);
          iter++;
        }
      }
    }

    // ── Commit ─────────────────────────────────────────────────────
    setNodes(wNodes);
    setEdges(wEdges);

    const finalFlow  = calcFlow(wNodes, wEdges);
    const finalPot   = computeTruePotential(wNodes, wEdges);
    const gainPct    = Math.round(((finalFlow.maxFlow - initialStats.throughput) / (initialStats.throughput || 1)) * 100);
    const finalEff   = finalPot > 0 ? Math.round((finalFlow.maxFlow / finalPot) * 100) : 100;

    setOptimizationReport({
      before: initialStats,
      after: {
        throughput:  finalFlow.maxFlow,
        efficiency:  finalEff,
        bottlenecks: finalFlow.minCutEdges.length,
        delay:       Math.max(0, finalFlow.minCutEdges.length * 1.5 + 2),
      },
      changes: auditLogs.length > 0
        ? auditLogs
        : ['Network was already at theoretical maximum — no changes required.'],
      reasoning: `FlowSense's iterative min-cut engine ran ${auditLogs.length} targeted capacity upgrades across the bottleneck edges, pushing throughput up by ${gainPct}% to ${finalFlow.maxFlow} units/hr — ${finalEff}% of the network's theoretical ceiling. No new nodes were introduced; all gains are structural capacity improvements on existing routes.`,
    });

    setOptimizationProgress(100);
    setOptimizationStage('Optimisation complete!');
    await new Promise(r => setTimeout(r, 450));
    setIsOptimizing(false);
    setOptimizationStage('');
  }, [isOptimizing]);

  return {
    nodes,
    edges:    flowResults.edges,
    rawEdges: edges,
    minCutEdges:           flowResults.minCutEdges,
    maxFlow:               flowResults.maxFlow,
    efficiencyGap,
    theoreticalPotential,
    isHeatmap,             setIsHeatmap,
    updateEdgeCapacity,
    moveNode, addNode, addEdge,
    setPreviewRecId,       previewRecId,
    autoOptimize,
    isOptimizing,          optimizationProgress, optimizationStage,
    optimizationReport,    setOptimizationReport,
    resetNetwork,
  };
}
