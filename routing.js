"use strict";

function buildNeighbors(graph) {
  const outgoing = new Map(graph.nodes.map(node => [node.id, []]));
  for (const edge of graph.edges) {
    outgoing.get(edge.from).push(edge);
  }
  return outgoing;
}

// Dijkstra with a linear minimum search is sufficient for 20 places.
function fastestRoute(outgoing, start, end) {
  const remaining = new Set(outgoing.keys());
  const minutes = new Map([[start, 0]]);
  const previous = new Map();

  while (remaining.size) {
    let current;
    let bestTime = Infinity;
    for (const id of remaining) {
      const time = minutes.get(id) ?? Infinity;
      if (time < bestTime) {
        current = id;
        bestTime = time;
      }
    }

    if (current === undefined) return null;
    if (current === end) {
      const stops = [end];
      while (stops[0] !== start) {
        stops.unshift(previous.get(stops[0]));
      }
      return { stops, minutes: bestTime };
    }

    remaining.delete(current);
    for (const { to, weight } of outgoing.get(current)) {
      const candidate = bestTime + weight;
      if (candidate < (minutes.get(to) ?? Infinity)) {
        minutes.set(to, candidate);
        previous.set(to, current);
      }
    }
  }
  return null;
}
