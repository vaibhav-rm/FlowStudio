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
