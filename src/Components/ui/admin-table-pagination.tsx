"use client";

import { useId } from "react";

import { Label } from "@/Components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
} from "@/Components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export interface TableRange {
  start: number;
  end: number;
  total: number;
  totalPages: number;
  safePage: number;
}

export function getTableRange(
  total: number,
  page: number,
  pageSize: number,
): TableRange {
  const safeTotal = Math.max(0, Math.floor(total));
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const safePage = Math.max(1, Math.min(Math.floor(page), totalPages));

  if (safeTotal === 0) {
    return { start: 0, end: 0, total: 0, totalPages: 1, safePage: 1 };
  }

  return {
    start: (safePage - 1) * safePageSize + 1,
    end: Math.min(safePage * safePageSize, safeTotal),
    total: safeTotal,
    totalPages,
    safePage,
  };
}

export interface AdminTableSummaryBarProps {
  total: number;
  page: number;
  pageSize: number;
  itemLabel: string;
  onPageSizeChange: (nextSize: number) => void;
  pageSizeOptions?: readonly number[];
}

export function AdminTableSummaryBar({
  total,
  page,
  pageSize,
  itemLabel,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: AdminTableSummaryBarProps) {
  const selectId = useId();
  const range = getTableRange(total, page, pageSize);
  const items = Object.fromEntries(
    pageSizeOptions.map((option) => [String(option), String(option)]),
  );

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground tabular-nums">
        {range.total === 0
          ? `0 ${itemLabel}`
          : `Showing ${range.start}–${range.end} of ${range.total} ${itemLabel}`}
      </p>
      <div className="flex items-center gap-2">
        <Label
          htmlFor={selectId}
          className="text-sm font-normal text-muted-foreground"
        >
          Rows per page
        </Label>
        <Select
          value={String(pageSize)}
          items={items}
          onValueChange={(value) => {
            if (!value) return;
            const nextSize = Number(value);
            if (Number.isInteger(nextSize) && nextSize > 0) {
              onPageSizeChange(nextSize);
            }
          }}
        >
          <SelectTrigger
            id={selectId}
            aria-label="Rows per page"
            className="h-8 w-20 px-2.5 text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {pageSizeOptions.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export interface AdminTablePaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  ariaLabel?: string;
}

export function AdminTablePagination({
  page,
  totalPages,
  onPageChange,
  ariaLabel = "Table pagination",
}: AdminTablePaginationProps) {
  const safeTotalPages = Math.max(1, Math.floor(totalPages));
  const safePage = Math.max(1, Math.min(Math.floor(page), safeTotalPages));
  const paginationRange = getPaginationRange(safePage, safeTotalPages);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
      <p className="text-sm text-muted-foreground tabular-nums">
        Page {safePage} of {safeTotalPages}
      </p>
      <Pagination aria-label={ariaLabel} className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              disabled={safePage <= 1}
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
            />
          </PaginationItem>
          {paginationRange.map((entry, index) => (
            <PaginationItem
              key={
                entry === "ellipsis" ? `ellipsis-${index}` : `page-${entry}`
              }
            >
              {entry === "ellipsis" ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  isActive={entry === safePage}
                  onClick={() => onPageChange(entry)}
                >
                  {entry}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              disabled={safePage >= safeTotalPages}
              onClick={() =>
                onPageChange(Math.min(safeTotalPages, safePage + 1))
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
