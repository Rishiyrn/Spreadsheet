export function detectCycle(node, graph, visited = new Set(), stack = new Set()) {
  if (stack.has(node)) return true;
  if (visited.has(node)) return false;

  visited.add(node);
  stack.add(node);

  for (const dep of graph[node] || []) {
    if (detectCycle(dep, graph, visited, stack)) {
      return true;
    }
  }

  stack.delete(node);
  return false;
}
