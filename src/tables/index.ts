import { type ReactNode } from 'react';

// ---------------------------------------------------------------------------
// Config-Driven Table Column Builder
// ---------------------------------------------------------------------------

export type ColumnFormat = 'text' | 'number' | 'currency' | 'date' | 'datetime' | 'boolean' | 'custom';

export interface ColumnConfig<T = Record<string, unknown>> {
  key: (keyof T & string) | (string & {});
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  hidden?: boolean;
  width?: string | number;
  minWidth?: string | number;
  align?: 'left' | 'center' | 'right';
  format?: ColumnFormat;
  formatOptions?: {
    currency?: string;   // e.g. 'USD', 'INR'
    locale?: string;     // e.g. 'en-IN'
    dateFormat?: string;  // e.g. 'dd/MM/yyyy'
  };
  render?: (value: unknown, row: T) => ReactNode;
  className?: string;
}

export interface TableConfig<T = Record<string, unknown>> {
  columns: ColumnConfig<T>[];
  rowKey: keyof T & string;
  selectable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  searchable?: boolean;
  searchFields?: (keyof T & string)[];
  emptyMessage?: string;
  className?: string;
}

// ---------------------------------------------------------------------------
// Factory Functions
// ---------------------------------------------------------------------------

export function createTableColumns<T = Record<string, unknown>>(columns: ColumnConfig<T>[]): ColumnConfig<T>[] {
  return columns.map((col) => ({
    sortable: false,
    filterable: false,
    hidden: false,
    align: 'left' as const,
    format: 'text' as ColumnFormat,
    ...col,
  }));
}

export function createTableConfig<T = Record<string, unknown>>(
  columns: ColumnConfig<T>[],
  rowKey: keyof T & string,
  options?: Partial<Omit<TableConfig<T>, 'columns' | 'rowKey'>>,
): TableConfig<T> {
  return {
    columns: createTableColumns(columns),
    rowKey,
    selectable: options?.selectable ?? false,
    pagination: options?.pagination ?? true,
    pageSize: options?.pageSize ?? 10,
    pageSizeOptions: options?.pageSizeOptions ?? [10, 25, 50, 100],
    searchable: options?.searchable ?? false,
    searchFields: options?.searchFields,
    emptyMessage: options?.emptyMessage ?? 'No data available',
    className: options?.className,
  };
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

export function formatCellValue<T>(value: unknown, column: ColumnConfig<T>): string {
  if (value === null || value === undefined) return '—';

  switch (column.format) {
    case 'currency': {
      const num = typeof value === 'number' ? value : Number(value);
      return new Intl.NumberFormat(column.formatOptions?.locale ?? 'en-US', {
        style: 'currency',
        currency: column.formatOptions?.currency ?? 'USD',
      }).format(num);
    }
    case 'number': {
      const num = typeof value === 'number' ? value : Number(value);
      return new Intl.NumberFormat(column.formatOptions?.locale ?? 'en-US').format(num);
    }
    case 'date':
    case 'datetime': {
      const date = value instanceof Date ? value : new Date(value as string);
      return column.format === 'date'
        ? date.toLocaleDateString(column.formatOptions?.locale ?? 'en-US')
        : date.toLocaleString(column.formatOptions?.locale ?? 'en-US');
    }
    case 'boolean':
      return value ? 'Yes' : 'No';
    default:
      return String(value);
  }
}
