/**
 * Graph structure and algorithms for FlowSense
 */

export interface Node {
  id: string;
  name: string;
  type: 'Supplier' | 'Factory' | 'Warehouse' | 'Distribution Center' | 'Retail Store';
  x: number;
  y: number;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  capacity: number;
  cost: number;
  distance: number;
  deliveryTime: number;
  flow?: number; // Calculated by Edmonds-Karp
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

/**
 * Edmonds-Karp Maximum Flow Algorithm
 * Supports multiple sources and sinks via virtual super-source/sink.
 */
export function calculateMaxFlow(nodes: Node[], edges: Edge[], sourceIds: string[], sinkIds: string[]) {
  if (sourceIds.length === 0 || sinkIds.length === 0) {
    return { maxFlow: 0, edges: edges.map(e => ({ ...e, flow: 0 })), minCutEdges: [] };
  }

  // Create virtual nodes and indices
  const V_SOURCE_IDX = nodes.length;
  const V_SINK_IDX = nodes.length + 1;
  const totalNodes = nodes.length + 2;

  const nodeToIndex = new Map(nodes.map((node, i) => [node.id, i]));
  const capacityMatrix = Array.from({ length: totalNodes }, () => new Array(totalNodes).fill(0));
  const flowMatrix = Array.from({ length: totalNodes }, () => new Array(totalNodes).fill(0));

  // Map original edges
  edges.forEach(edge => {
    const u = nodeToIndex.get(edge.source);
    const v = nodeToIndex.get(edge.target);
    if (u !== undefined && v !== undefined) {
      capacityMatrix[u][v] += edge.capacity;
    }
  });

  // Connect virtual source to all real sources
  sourceIds.forEach(id => {
    const idx = nodeToIndex.get(id);
    if (idx !== undefined) {
      capacityMatrix[V_SOURCE_IDX][idx] = 999999; // Effectively infinite
    }
  });

  // Connect all real sinks to virtual sink
  sinkIds.forEach(id => {
    const idx = nodeToIndex.get(id);
    if (idx !== undefined) {
      capacityMatrix[idx][V_SINK_IDX] = 999999; // Effectively infinite
    }
  });

  let maxFlow = 0;

  while (true) {
    const parent = new Array(totalNodes).fill(-1);
    const queue = [V_SOURCE_IDX];
    parent[V_SOURCE_IDX] = V_SOURCE_IDX;

    while (queue.length > 0 && parent[V_SINK_IDX] === -1) {
      const u = queue.shift()!;
      for (let v = 0; v < totalNodes; v++) {
        if (parent[v] === -1 && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
          parent[v] = u;
          queue.push(v);
        }
      }
    }

    if (parent[V_SINK_IDX] === -1) break;

    let pathFlow = Infinity;
    for (let v = V_SINK_IDX; v !== V_SOURCE_IDX; v = parent[v]) {
      const u = parent[v];
      pathFlow = Math.min(pathFlow, capacityMatrix[u][v] - flowMatrix[u][v]);
    }

    for (let v = V_SINK_IDX; v !== V_SOURCE_IDX; v = parent[v]) {
      const u = parent[v];
      flowMatrix[u][v] += pathFlow;
      flowMatrix[v][u] -= pathFlow;
    }

    maxFlow += pathFlow;
  }

  // Map flows back to original edges
  const updatedEdges = edges.map(edge => {
    const u = nodeToIndex.get(edge.source)!;
    const v = nodeToIndex.get(edge.target)!;
    return { ...edge, flow: Math.max(0, flowMatrix[u][v]) };
  });

  // Find Min-Cut (reachable from virtual source in residual graph)
  const visited = new Array(totalNodes).fill(false);
  const queue = [V_SOURCE_IDX];
  visited[V_SOURCE_IDX] = true;
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (let v = 0; v < totalNodes; v++) {
      if (!visited[v] && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
        visited[v] = true;
        queue.push(v);
      }
    }
  }

  // Min-cut edges are original edges that connect reachable to unreachable nodes
  const minCutEdges = updatedEdges.filter(edge => {
    const u = nodeToIndex.get(edge.source)!;
    const v = nodeToIndex.get(edge.target)!;
    return visited[u] && !visited[v];
  });

  return { maxFlow, edges: updatedEdges, minCutEdges };
}

export interface FlowStep {
  stepIndex: number;
  type: 'init' | 'augmenting' | 'finished';
  edges: Edge[];
  maxFlow: number;
  path: string[] | null; // Real node IDs (without virtual super source/sink)
  bottleneck: number | null;
  description: string;
  minCutEdges: Edge[];
}

/**
 * Edmonds-Karp Max-Flow Step-by-Step Generator
 * Runs the algorithm and logs every augmenting path search/flow update as a distinct step.
 */
export function getEdmondsKarpSteps(nodes: Node[], edges: Edge[], sourceIds: string[], sinkIds: string[]): FlowStep[] {
  const steps: FlowStep[] = [];
  
  if (sourceIds.length === 0 || sinkIds.length === 0) {
    return [{
      stepIndex: 0,
      type: 'finished',
      edges: edges.map(e => ({ ...e, flow: 0 })),
      maxFlow: 0,
      path: null,
      bottleneck: null,
      description: "No suppliers or retail stores defined in the network.",
      minCutEdges: []
    }];
  }

  const V_SOURCE_IDX = nodes.length;
  const V_SINK_IDX = nodes.length + 1;
  const totalNodes = nodes.length + 2;

  const nodeToIndex = new Map(nodes.map((node, i) => [node.id, i]));
  const indexToId = new Map<number, string>();
  nodes.forEach((node, i) => indexToId.set(i, node.id));
  indexToId.set(V_SOURCE_IDX, 'V_SOURCE');
  indexToId.set(V_SINK_IDX, 'V_SINK');

  const capacityMatrix = Array.from({ length: totalNodes }, () => new Array(totalNodes).fill(0));
  const flowMatrix = Array.from({ length: totalNodes }, () => new Array(totalNodes).fill(0));

  // Map original edges
  edges.forEach(edge => {
    const u = nodeToIndex.get(edge.source);
    const v = nodeToIndex.get(edge.target);
    if (u !== undefined && v !== undefined) {
      capacityMatrix[u][v] += edge.capacity;
    }
  });

  // Connect virtual source to all real sources
  sourceIds.forEach(id => {
    const idx = nodeToIndex.get(id);
    if (idx !== undefined) {
      capacityMatrix[V_SOURCE_IDX][idx] = 999999;
    }
  });

  // Connect all real sinks to virtual sink
  sinkIds.forEach(id => {
    const idx = nodeToIndex.get(id);
    if (idx !== undefined) {
      capacityMatrix[idx][V_SINK_IDX] = 999999;
    }
  });

  const getUpdatedEdges = () => {
    return edges.map(edge => {
      const u = nodeToIndex.get(edge.source)!;
      const v = nodeToIndex.get(edge.target)!;
      return { ...edge, flow: Math.max(0, flowMatrix[u][v]) };
    });
  };

  const getMinCut = (visited: boolean[]) => {
    const currentEdges = getUpdatedEdges();
    return currentEdges.filter(edge => {
      const u = nodeToIndex.get(edge.source)!;
      const v = nodeToIndex.get(edge.target)!;
      return visited[u] && !visited[v];
    });
  };

  let maxFlow = 0;
  
  // Add initial step (Step 0)
  steps.push({
    stepIndex: 0,
    type: 'init',
    edges: getUpdatedEdges(),
    maxFlow: 0,
    path: null,
    bottleneck: null,
    description: "Initializing network flows to 0 u/hr. Beginning search for augmenting paths using Breadth-First Search (BFS)...",
    minCutEdges: []
  });

  let stepCount = 1;

  while (true) {
    const parent = new Array(totalNodes).fill(-1);
    const queue = [V_SOURCE_IDX];
    parent[V_SOURCE_IDX] = V_SOURCE_IDX;

    while (queue.length > 0 && parent[V_SINK_IDX] === -1) {
      const u = queue.shift()!;
      for (let v = 0; v < totalNodes; v++) {
        if (parent[v] === -1 && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
          parent[v] = u;
          queue.push(v);
        }
      }
    }

    if (parent[V_SINK_IDX] === -1) {
      // Find visited nodes in the final residual graph to compute Min-Cut
      const visited = new Array(totalNodes).fill(false);
      const lastQueue = [V_SOURCE_IDX];
      visited[V_SOURCE_IDX] = true;
      while (lastQueue.length > 0) {
        const u = lastQueue.shift()!;
        for (let v = 0; v < totalNodes; v++) {
          if (!visited[v] && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
            visited[v] = true;
            lastQueue.push(v);
          }
        }
      }

      const finalMinCut = getMinCut(visited);
      steps.push({
        stepIndex: stepCount,
        type: 'finished',
        edges: getUpdatedEdges(),
        maxFlow,
        path: null,
        bottleneck: null,
        description: `Search completed. No more augmenting paths with residual capacity can be found from Suppliers to Retail Stores. Maximum flow achieved: ${maxFlow} units/hr. The min-cut bottlenecks are highlighted in red.`,
        minCutEdges: finalMinCut
      });
      break;
    }

    // Trace back the augmenting path
    let pathFlow = Infinity;
    const pathIndices: number[] = [];
    for (let v = V_SINK_IDX; v !== V_SOURCE_IDX; v = parent[v]) {
      const u = parent[v];
      pathFlow = Math.min(pathFlow, capacityMatrix[u][v] - flowMatrix[u][v]);
      pathIndices.push(v);
    }
    pathIndices.push(V_SOURCE_IDX);
    pathIndices.reverse();

    // Map path indices to real node IDs (filtering out virtual source/sink)
    const pathIds = pathIndices
      .map(idx => indexToId.get(idx)!)
      .filter(id => id !== 'V_SOURCE' && id !== 'V_SINK');

    // Update flows along the path
    for (let v = V_SINK_IDX; v !== V_SOURCE_IDX; v = parent[v]) {
      const u = parent[v];
      flowMatrix[u][v] += pathFlow;
      flowMatrix[v][u] -= pathFlow;
    }

    maxFlow += pathFlow;

    const pathNames = pathIds.map(id => {
      const n = nodes.find(node => node.id === id);
      return n ? n.name : id;
    }).join(' → ');

    steps.push({
      stepIndex: stepCount,
      type: 'augmenting',
      edges: getUpdatedEdges(),
      maxFlow,
      path: pathIds,
      bottleneck: pathFlow,
      description: `BFS found augmenting path: ${pathNames}. The bottleneck capacity is ${pathFlow} units/hr. Pushed ${pathFlow} units/hr of flow along this path. Cumulative Max Flow is now ${maxFlow} units/hr.`,
      minCutEdges: []
    });

    stepCount++;
  }

  return steps;
}

/**
 * Dijkstra's Shortest Path Algorithm
 */
export function dijkstra(nodes: Node[], edges: Edge[], startId: string, endId: string) {
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  nodes.forEach(node => {
    distances[node.id] = node.id === startId ? 0 : Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  });

  while (unvisited.size > 0) {
    let currentId = Array.from(unvisited).reduce((min, node) => 
      distances[node] < distances[min] ? node : min, Array.from(unvisited)[0]);

    if (distances[currentId] === Infinity || currentId === endId) break;

    unvisited.delete(currentId);

    const neighbors = edges.filter(e => e.source === currentId);
    for (const edge of neighbors) {
      const alt = distances[currentId] + edge.deliveryTime; // Using deliveryTime as weight
      if (alt < distances[edge.target]) {
        distances[edge.target] = alt;
        previous[edge.target] = currentId;
      }
    }
  }

  const path: string[] = [];
  let curr: string | null = endId;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  return { path, distance: distances[endId] };
}

/**
 * Disjoint Set Union (DSU) for cycle detection in Kruskal's MST algorithm.
 */
class DSU {
  parent: Record<string, string> = {};
  rank: Record<string, number> = {};

  constructor(nodeIds: string[]) {
    nodeIds.forEach(id => {
      this.parent[id] = id;
      this.rank[id] = 0;
    });
  }

  find(id: string): string {
    if (this.parent[id] !== id) {
      this.parent[id] = this.find(this.parent[id]);
    }
    return this.parent[id];
  }

  union(id1: string, id2: string): boolean {
    const root1 = this.find(id1);
    const root2 = this.find(id2);
    if (root1 !== root2) {
      if (this.rank[root1] > this.rank[root2]) {
        this.parent[root2] = root1;
      } else if (this.rank[root1] < this.rank[root2]) {
        this.parent[root1] = root2;
      } else {
        this.parent[root2] = root1;
        this.rank[root1]++;
      }
      return true;
    }
    return false;
  }
}

/**
 * Kruskal's Algorithm to find the Minimum Spanning Tree (MST) based on physical Euclidean distance.
 */
export function getKruskalMST(nodes: Node[], edges: Edge[]): Edge[] {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  const getWeight = (edge: Edge) => {
    const u = nodeMap.get(edge.source);
    const v = nodeMap.get(edge.target);
    if (!u || !v) return Infinity;
    return Math.sqrt(Math.pow(u.x - v.x, 2) + Math.pow(u.y - v.y, 2));
  };

  // Sort edges by physical distance
  const sortedEdges = [...edges].sort((a, b) => getWeight(a) - getWeight(b));

  const dsu = new DSU(nodes.map(n => n.id));
  const mstEdges: Edge[] = [];

  for (const edge of sortedEdges) {
    if (dsu.union(edge.source, edge.target)) {
      mstEdges.push(edge);
    }
  }

  return mstEdges;
}

