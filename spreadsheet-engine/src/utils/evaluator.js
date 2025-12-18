import { getReferences } from "./formulaParser";
import { detectCycle } from "./dependencyGraph";

export function recalculate(cells) {
  const graph = {};
  const result = {};

  // 1️⃣ Build dependency graph
  for (const id in cells) {
    const raw = cells[id]?.raw ?? "";
    if (raw.startsWith("=")) {
      graph[id] = getReferences(raw);
    }
  }

  // 2️⃣ Detect circular references
  for (const id in graph) {
    if (detectCycle(id, graph)) {
      result[id] = { error: "#CIRCULAR" };
      return { ...cells, ...result };
    }
  }

  // 3️⃣ Recursive evaluator
  const evalCell = (id, stack = new Set()) => {
    if (stack.has(id)) throw new Error(); // safety
    stack.add(id);

    const cell = cells[id];
    if (!cell) return "";

    const raw = cell.raw ?? "";

    // ✅ Empty cell
    if (raw === "") return "";

    // ✅ Non-formula value
    if (!raw.startsWith("=")) {
      const n = Number(raw);
      return isNaN(n) ? raw : n;
    }

    // Formula handling
    let expr = raw.slice(1).trim();

    // ⛔ Incomplete formula ( "=", "=A", "=A1+" etc.)
    if (expr === "") return "";

    // Replace references
    const refs = getReferences(expr);
    for (const ref of refs) {
      const val = evalCell(ref, stack);
      if (val === "") return ""; // dependency incomplete
      expr = expr.replaceAll(ref, val);
    }

    // ⛔ Incomplete expression patterns
    if (
      /[+\-*/(]$/.test(expr) ||   // ends with operator
      /^[+\-*/]/.test(expr)       // starts with operator
    ) {
      return "";
    }

    // ⛔ Still typing (invalid chars like "A", but not error yet)
    if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
      return "";
    }

    // ✅ Safe to evaluate
    try {
      return Function(`return (${expr})`)();
    } catch {
      throw new Error(); // real syntax error
    }
  };

  // 4️⃣ Evaluate all cells
  for (const id in cells) {
    try {
      result[id] = {
        ...cells[id],
        value: evalCell(id)
      };
    } catch {
      result[id] = { error: "#ERROR" };
    }
  }

  return result;
}
