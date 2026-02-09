'use client';

import { useState, useCallback, type ReactNode } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { clsx } from 'clsx';

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

type SortDirection = 'asc' | 'desc';

interface SortState {
  key: string;
  direction: SortDirection;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No data to display',
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(null);

  const handleSort = useCallback(
    (key: string) => {
      setSort((prev) => {
        if (prev?.key === key) {
          return prev.direction === 'asc'
            ? { key, direction: 'desc' }
            : null;
        }
        return { key, direction: 'asc' };
      });
    },
    [],
  );

  const sortedData = (() => {
    if (!sort) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sort.key];
      const bVal = b[sort.key];

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return sort.direction === 'asc' ? comparison : -comparison;
    });
  })();

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-800">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-[#1a1a1a]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'p-3 text-xs font-medium uppercase tracking-wider text-zinc-400',
                  col.sortable && 'cursor-pointer select-none transition-colors hover:text-zinc-200',
                )}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    <span className="inline-flex flex-col">
                      {sort?.key === col.key ? (
                        sort.direction === 'asc' ? (
                          <ChevronUp className="h-3.5 w-3.5 text-[#0E61FC]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-[#0E61FC]" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 text-zinc-600" />
                      )}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/50">
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-3 py-12 text-center text-zinc-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={clsx(
                  'bg-[#111111] transition-colors',
                  rowIndex % 2 === 1 && 'bg-[#111111]/80',
                  onRowClick && 'cursor-pointer',
                  'hover:bg-[#1a1a1a]',
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className="p-3 text-zinc-300">
                    {col.render
                      ? col.render(row)
                      : (row[col.key] as ReactNode) ?? '\u2014'}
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
