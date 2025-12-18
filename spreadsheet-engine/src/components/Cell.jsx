import { useState, useEffect } from "react";

export default function Cell({ id, cell, onChange }) {
  const [input, setInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Sync input when cell updates (dependency recalculation)
  useEffect(() => {
    if (!isEditing) {
      if (cell?.error) {
        setInput(cell.error);
      } else if (cell?.raw?.startsWith("=") && cell?.value !== "") {
        setInput(String(cell.value));
      } else if (cell?.value !== undefined) {
        setInput(String(cell.value));
      } else {
        setInput("");
      }
    }
  }, [cell, isEditing]);

  const commit = () => {
    setIsEditing(false);
    onChange(id, input);
  };

  return (
    <td>
      <input
        value={input}
        onFocus={() => {
          setIsEditing(true);
          setInput(cell?.raw ?? "");
        }}
        onChange={e => setInput(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.target.blur();
          }
        }}
      />
    </td>
  );
}
