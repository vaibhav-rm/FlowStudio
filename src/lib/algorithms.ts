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
 * Calculates the maximum flow between a source and a sink.
 */
export function calculateMaxFlow(nodes: Node[], edges: Edge[], sourceId: string, sinkId: string) {
  const n = nodes.length;
  const nodeToIndex = new Map(nodes.map((node, i) => [node.id, i]));
  const capacityMatrix = Array.from({ length: n }, () => new Array(n).fill(0));
  const flowMatrix = Array.from({ length: n }, () => new Array(n).fill(0));

  edges.forEach(edge => {
    const u = nodeToIndex.get(edge.source)!;
    const v = nodeToIndex.get(edge.target)!;
    capacityMatrix[u][v] += edge.capacity;
  });

  let maxFlow = 0;
  const source = nodeToIndex.get(sourceId)!;
  const sink = nodeToIndex.get(sinkId)!;

  while (true) {
    const parent = new Array(n).fill(-1);
    const queue = [source];
    parent[source] = source;

    while (queue.length > 0 && parent[sink] === -1) {
      const u = queue.shift()!;
      for (let v = 0; v < n; v++) {
        if (parent[v] === -1 && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
          parent[v] = u;
          queue.push(v);
        }
      }
    }

    if (parent[sink] === -1) break;

    let pathFlow = Infinity;
    for (let v = sink; v !== source; v = parent[v]) {
      const u = parent[v];
      pathFlow = Math.min(pathFlow, capacityMatrix[u][v] - flowMatrix[u][v]);
    }

    for (let v = sink; v !== source; v = parent[v]) {
      const u = parent[v];
      flowMatrix[u][v] += pathFlow;
      flowMatrix[v][u] -= pathFlow;
    }

    maxFlow += pathFlow;
  }

  // Update edges with flow values
  const updatedEdges = edges.map(edge => {
    const u = nodeToIndex.get(edge.source)!;
    const v = nodeToIndex.get(edge.target)!;
    return { ...edge, flow: Math.max(0, flowMatrix[u][v]) };
  });

  // Find Min-Cut (Edges where residual capacity is 0 and they connect reachable to unreachable)
  const visited = new Array(n).fill(false);
  const queue = [source];
  visited[source] = true;
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (let v = 0; v < n; v++) {
      if (!visited[v] && capacityMatrix[u][v] - flowMatrix[u][v] > 0) {
        visited[v] = true;
        queue.push(v);
      }
    }
  }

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
