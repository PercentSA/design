"use client";

import { useId, useMemo, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "../lib/cn";
import { useStrings, useText } from "../provider";
import { buttonClass } from "./button-class";
import type { DataTableColumn } from "./data-table";
import { EmptyState } from "./feedback";
import { DropdownMenu, type MenuItem } from "./menus";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type TreeTableColumn<Row> = Pick<DataTableColumn<Row>, "key" | "header" | "cell" | "align" | "width">;

/**
 * A table whose rows form a tree (categories, accounts). Each row has `id` and `parentId`; a row whose `parentId` is null or
 * not in `rows` is a top row. `expanded` lists the open rows: the children of a row show when the row and all its ancestors
 * are in it. Keep parents free of loops (rows in a loop do not show). The first column is indented by level and holds the
 * open and close button. A plain table, not a treegrid.
 */
export function TreeTable<Row extends { id: string; parentId: string | null }>({
  caption,
  rows,
  columns,
  expanded,
  onExpandedChange,
  rowActions,
  empty,
  density = "default",
  hideCaption,
}: {
  caption: ReactNode;
  rows: Row[];
  columns: TreeTableColumn<Row>[];
  expanded: string[];
  onExpandedChange: (ids: string[]) => void;
  rowActions?: (row: Row) => MenuItem[];
  empty?: ReactNode;
  /** `compact` for dense lists, as in DataTable: cell py-2, header row h-9. Default `default`. */
  density?: "default" | "compact";
  /** Keeps the caption for screen readers only. */
  hideCaption?: boolean;
}) {
  const s = useStrings();
  const t = useText();
  const uid = useId();
  const open = useMemo(() => new Set(expanded), [expanded]);
  const shown = useMemo(() => {
    const ids = new Set(rows.map((r) => r.id));
    const kids = new Map<string | null, Row[]>();
    for (const r of rows) {
      const key = r.parentId !== null && ids.has(r.parentId) ? r.parentId : null;
      const list = kids.get(key);
      if (list) list.push(r);
      else kids.set(key, [r]);
    }
    const out: { row: Row; level: number; parent: boolean }[] = [];
    const walk = (parent: string | null, level: number) => {
      for (const row of kids.get(parent) ?? []) {
        out.push({ row, level, parent: kids.has(row.id) });
        if (open.has(row.id)) walk(row.id, level + 1);
      }
    };
    walk(null, 1);
    return out;
  }, [rows, open]);
  const compact = density === "compact";
  const headH = compact ? "h-9" : undefined;
  const toggle = (id: string) => onExpandedChange(expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id]);
  const cell = (c: TreeTableColumn<Row>, row: Row) => (c.cell ? c.cell(row) : ((row as Record<string, unknown>)[c.key] as ReactNode));

  return (
    <Table caption={caption} hideCaption={hideCaption}>
      <TableHeader>
        <TableRow>
          {columns.map((c) => (
            <TableHead key={c.key} align={c.align} className={headH} style={c.width ? { width: c.width } : undefined}>
              {c.header}
            </TableHead>
          ))}
          {rowActions && (
            <TableHead className={cn("w-10", headH)}>
              <span className="sr-only">{s.rowActions}</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {shown.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length + (rowActions ? 1 : 0)}>{empty ?? <EmptyState variant="plain" title={t(s.noResults)} />}</TableCell>
          </TableRow>
        ) : (
          shown.map(({ row, level, parent }, i) => {
            const isOpen = open.has(row.id);
            const actions = rowActions?.(row) ?? [];
            return (
              <TableRow key={row.id} data-level={level}>
                {columns.map((c, k) => (
                  <TableCell key={c.key} align={c.align} className={k === 0 ? "py-1.5" : compact ? "py-2" : undefined} style={k === 0 ? { paddingInlineStart: `${(level - 1) * 1.25 + 0.5}rem` } : undefined}>
                    {k === 0 ? (
                      <span className="flex items-center gap-1.5">
                        {parent ? (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-labelledby={`${uid}t${i} ${uid}c${i}`}
                            className={buttonClass("ghost", "sm", true)}
                            onClick={() => toggle(row.id)}
                          >
                            <span id={`${uid}t${i}`} className="sr-only">
                              {isOpen ? s.collapse : s.expand}
                            </span>
                            {isOpen ? <ChevronDown aria-hidden /> : <ChevronRight aria-hidden className="rtl:-scale-x-100" />}
                          </button>
                        ) : (
                          <span aria-hidden className="size-(--p-control-h-xs) shrink-0" />
                        )}
                        <span id={`${uid}c${i}`}>{cell(c, row)}</span>
                      </span>
                    ) : (
                      cell(c, row)
                    )}
                  </TableCell>
                ))}
                {rowActions && (
                  <TableCell className="w-10 py-1.5">
                    {actions.length > 0 && (
                      <DropdownMenu
                        align="end"
                        items={actions}
                        trigger={
                          <button type="button" aria-labelledby={`${uid}a${i} ${uid}c${i}`} className={buttonClass("ghost", "sm", true)}>
                            <span id={`${uid}a${i}`} className="sr-only">
                              {s.rowActions}
                            </span>
                            <Ellipsis aria-hidden />
                          </button>
                        }
                      />
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
