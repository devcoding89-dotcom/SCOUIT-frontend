import Link from "next/link";

export function PreviewDataTable({
  columns,
  rows,
  rowHrefs,
}: {
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  rowHrefs?: readonly (string | undefined)[];
}) {
  if (!rows.length) {
    return (
      <div className="admin-empty-state">
        <span aria-hidden="true" className="admin-empty-symbol">—</span>
        <h2>No sample records to show</h2>
        <p>There are no matching illustrative records in this browser preview.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-frame">
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row[0]}-${index}`}>
                {row.map((cell, cellIndex) => {
                  const href = cellIndex === 0 ? rowHrefs?.[index] : undefined;
                  return (
                    <td key={`${cellIndex}-${cell}`}>
                      {href ? <Link className="preview-record-link" href={href}>{cell}</Link> : cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
