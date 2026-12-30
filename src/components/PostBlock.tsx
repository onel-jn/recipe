import type { Block } from "../types";

export function PostBlock({ block }: { block: Block }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("list" in block) return <ul>{block.list.map((x) => <li key={x}>{x}</li>)}</ul>;
  if ("steps" in block) return <ol className="steps">{block.steps.map((x) => <li key={x}>{x}</li>)}</ol>;
  if ("flow" in block) return <div className="flow">{block.flow.map((x) => <span key={x}>{x}</span>)}</div>;
  if ("key" in block) return <p className="key">{block.key}</p>;

  const [head, ...rows] = block.table;
  return (
    <table className={head.length > 2 ? "stack" : undefined}>
      <thead>
        <tr>{head.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([first, ...cells]) => (
          <tr key={first}>
            <th scope="row">{first}</th>
            {cells.map((x, i) => (
              <td key={i} data-label={head[i + 1].replace(/\(.*?\)/g, "")}>{x}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
