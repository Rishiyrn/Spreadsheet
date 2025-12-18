import { useState } from "react";
import Cell from "./components/Cell";
import { recalculate } from "./utils/evaluator";

const ROWS = 10;
const COLS = 10;

const columns = Array.from({ length: COLS }, (_, i) =>
  String.fromCharCode(65 + i)
);

export default function App() {
  const [cells, setCells] = useState({});

  const handleChange = (id, value) => {
    const updated = {
      ...cells,
      [id]: { raw: value }
    };

    const evaluated = recalculate(updated);
    setCells(evaluated);
  };

  return (
    <div className="container">
      <table>
        <thead>
          <tr>
            <th></th>
            {columns.map(col => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: ROWS }, (_, r) => (
            <tr key={r}>
              <th>{r + 1}</th>
              {columns.map(col => {
                const id = `${col}${r + 1}`;
                return (
                  <Cell
                    key={id}
                    id={id}
                    cell={cells[id]}
                    onChange={handleChange}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
