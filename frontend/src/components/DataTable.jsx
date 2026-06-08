export default function DataTable({ columns, rows, emptyText = 'Нет данных', getRowClassName }) {
  const hasCustomRows = Boolean(getRowClassName);

  return (
    <div className={`table-wrap ${hasCustomRows ? 'separated-table-wrap' : ''}`}>
      <table>
        <thead>
          <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty-cell">{emptyText}</td></tr>
          ) : (
            rows.map((row) => (
              <tr className={getRowClassName ? getRowClassName(row) : ''} key={row.id || `${row.climber_id}-${row.mountain_id}`}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
