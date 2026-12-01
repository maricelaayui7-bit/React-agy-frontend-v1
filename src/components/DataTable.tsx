import React from 'react';
import { RefreshCw } from 'lucide-react';

export interface TableColumn {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

interface DataTableProps {
  columns: TableColumn[];
  loading: boolean;
  isEmpty: boolean;
  loadingMessage: string;
  emptyMessage: string;
  spinnerColorClass?: string;
  compact?: boolean;
  bordered?: boolean;
  children: React.ReactNode;
}

export const DataTable: React.FC<DataTableProps> = ({
  columns,
  loading,
  isEmpty,
  loadingMessage,
  emptyMessage,
  spinnerColorClass = 'text-indigo-600 dark:text-indigo-400',
  compact = false,
  bordered = false,
  children,
}) => {
  const thPadding = compact ? 'px-4 py-3' : 'px-6 py-3.5';
  const emptyPadding = compact ? 'px-4 py-8' : 'px-6 py-12';

  return (
    <div
      className={`overflow-x-auto ${
        bordered ? 'rounded-xl border border-slate-200 dark:border-slate-800' : ''
      }`}
    >
      <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`${thPadding} ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {loading ? (
            <tr>
              <td
                colSpan={columns.length}
                className={`${emptyPadding} text-center text-slate-400 dark:text-slate-500 text-xs`}
              >
                {!compact && <RefreshCw className={`w-5 h-5 animate-spin mx-auto mb-2 ${spinnerColorClass}`} />}
                {loadingMessage}
              </td>
            </tr>
          ) : isEmpty ? (
            <tr>
              <td
                colSpan={columns.length}
                className={`${emptyPadding} text-center text-slate-400 dark:text-slate-500 text-xs`}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
};
