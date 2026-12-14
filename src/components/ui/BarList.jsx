// A tiny bar chart made of HTML + CSS (no chart library needed).
// rows = [{ label, count, percent }]. The numbers are real text, so a screen
// reader reads "Notes, 4" even though the coloured bar itself is decoration.
export default function BarList({ rows, emptyText }) {
  if (rows.length === 0) {
    return <p className="hint">{emptyText}</p>;
  }

  return (
    <ul className="bar-list">
      {rows.map((row) => (
        <li key={row.label} className="bar-list__row">
          <span className="bar-list__label">{row.label}</span>
          <span className="bar-list__track" aria-hidden="true">
            <span className="bar-list__fill" style={{ width: row.percent + "%" }}></span>
          </span>
          <span className="bar-list__value">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}
