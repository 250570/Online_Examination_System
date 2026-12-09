export default function DataTable({ columns, rows, emptyMessage = "No records found." }) {
  return (
    <div className="overflow-x-auto rounded-sm border border-slate-300 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-slate-50/70">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`border-b border-r border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 last:border-r-0 ${
                  col.headerClassName || ""
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-sm text-slate-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={row.id ?? idx}
                className="transition-colors hover:bg-slate-50/70"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`border-b border-r border-slate-300 px-3.5 py-2.5 text-slate-800 last:border-r-0 ${
                      idx === rows.length - 1 ? "border-b-0" : ""
                    } ${col.cellClassName || ""}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
