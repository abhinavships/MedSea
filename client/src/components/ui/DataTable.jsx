import React from 'react';
import Loading from './Loading';
import EmptyState from './EmptyState';

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyIcon,
  emptyTitle = 'No data found',
  emptyDescription,
  onRowClick,
  rowKey = 'id'
}) {
  if (loading) {
    return (
      <div className="table-loading">
        <Loading size="md" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} style={col.style}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={row[rowKey]}
              onClick={() => onRowClick?.(row)}
              className={onRowClick ? 'clickable' : ''}
            >
              {columns.map((col, idx) => (
                <td key={idx} style={col.cellStyle}>
                  {col.render ? col.render(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}