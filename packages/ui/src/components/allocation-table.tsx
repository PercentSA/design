"use client";

import { useId, type ReactNode } from "react";
import { useStrings, useText } from "../provider";
import { Money } from "../saudi/money";
import { compareDecimal } from "../saudi/normalize";
import { cn } from "../lib/cn";
import { Button } from "./actions";
import type { DataTableColumn } from "./data-table";
import { EmptyState } from "./feedback";
import { MoneyInput } from "./special-inputs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

const FIRST = "@max-[30rem]:p-0 @max-[30rem]:font-medium";
const FIELD = "@max-[30rem]:flex @max-[30rem]:flex-wrap @max-[30rem]:items-center @max-[30rem]:justify-between @max-[30rem]:gap-x-3 @max-[30rem]:p-0";
const LABEL = "hidden text-xs text-fg-3 @max-[30rem]:inline";
const VALUE = "@max-[30rem]:ms-auto @max-[30rem]:min-w-0 @max-[30rem]:wrap-anywhere";

export type AllocationTableColumn<Row> = Pick<DataTableColumn<Row>, "key" | "header" | "cell" | "align" | "width">;

/**
 * Open documents with an amount box for each row, to apply one payment to many invoices. Give the descriptive columns; the part adds
 * the open amount and the amount box, and shows the applied sum and the rest under the table. `value` maps a row id to its amount text
 * (a missing id is empty); `onValueChange` gets the full next record.
 * The part computes no amount: its only compare is each box with its open amount (marked invalid when above). The app computes
 * `applied`, `rest` and the fill (`onFill`) with its own money code, gives them as text, and blocks its submit when the rest is below zero.
 * The fill button shows only with `onFill`. Each word can be given as a prop; without one, the built-in strings are used.
 */
export function AllocationTable<Row extends { id: string; open: string }>({
  caption,
  rows,
  columns,
  value,
  onValueChange,
  applied,
  rest,
  onFill,
  disabled,
  empty,
  openLabel,
  amountLabel,
  fillLabel,
  appliedLabel,
  restLabel,
}: {
  caption: ReactNode;
  rows: Row[];
  columns: AllocationTableColumn<Row>[];
  value: Record<string, string>;
  onValueChange: (next: Record<string, string>) => void;
  applied: string;
  rest: string;
  onFill?: () => void;
  disabled?: boolean;
  empty?: ReactNode;
  openLabel?: ReactNode;
  amountLabel?: ReactNode;
  fillLabel?: ReactNode;
  appliedLabel?: ReactNode;
  restLabel?: ReactNode;
}) {
  const s = useStrings();
  const t = useText();
  const uid = useId();
  const amountWord = amountLabel ?? t(s.allocation.amount);
  const over = rest.startsWith("-");
  const cell = (c: AllocationTableColumn<Row>, row: Row) => (c.cell ? c.cell(row) : ((row as Record<string, unknown>)[c.key] as ReactNode));

  return (
    <div className="@container grid gap-4">
      <Table caption={caption} className="@max-[30rem]:[&>table]:block @max-[30rem]:[&>table>caption]:block">
        <TableHeader className="@max-[30rem]:sr-only">
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key} align={c.align} style={c.width ? { width: c.width } : undefined}>
                {c.header}
              </TableHead>
            ))}
            <TableHead align="end">{openLabel ?? t(s.allocation.open)}</TableHead>
            <TableHead align="end">{amountWord}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="@max-[30rem]:grid @max-[30rem]:gap-3 @max-[30rem]:[&_tr:last-child]:border">
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length + 2}>{empty ?? <EmptyState variant="plain" title={t(s.noResults)} />}</TableCell>
            </TableRow>
          ) : (
            rows.map((row, i) => {
              const text = value[row.id] ?? "";
              return (
                <TableRow key={row.id} className="@max-[30rem]:grid @max-[30rem]:gap-2 @max-[30rem]:rounded-card @max-[30rem]:border @max-[30rem]:border-line @max-[30rem]:p-4">
                  {columns.map((c, k) => (
                    <TableCell key={c.key} align={c.align} className={k === 0 ? FIRST : FIELD}>
                      {k > 0 && <span className={LABEL}>{c.header}</span>}
                      {k === 0 ? <span id={`${uid}c${i}`}>{cell(c, row)}</span> : <span className={VALUE}>{cell(c, row)}</span>}
                    </TableCell>
                  ))}
                  <TableCell align="end" className={FIELD}>
                    <span className={LABEL}>{openLabel ?? t(s.allocation.open)}</span>
                    <Money amount={Number(row.open)} decimals={2} />
                  </TableCell>
                  <TableCell align="end" className={FIELD}>
                    <span id={`${uid}t${i}`} className="sr-only @max-[30rem]:not-sr-only @max-[30rem]:text-xs @max-[30rem]:text-fg-3">
                      {amountWord}
                    </span>
                    <MoneyInput
                      // With large text there is no room beside the name: the box goes under it, and the amount stays in view.
                      className="@max-[30rem]:max-w-48 @max-[30rem]:min-w-[min(9rem,100%)] @max-[30rem]:flex-1 rtl:[&_input]:text-right"
                      value={text}
                      onValueChange={(next) => onValueChange({ ...value, [row.id]: next })}
                      aria-labelledby={`${uid}t${i} ${uid}c${i}`}
                      aria-invalid={text !== "" && compareDecimal(text, row.open) > 0 ? true : undefined}
                      disabled={disabled}
                    />
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onFill && (
          <Button variant="secondary" size="sm" disabled={disabled} onClick={onFill}>
            {fillLabel ?? t(s.allocation.fill)}
          </Button>
        )}
        <dl className="ms-auto grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1">
          <div data-part="applied" className="col-span-2 grid grid-cols-subgrid items-baseline">
            <dt className="text-fg-2">{appliedLabel ?? t(s.allocation.applied)}</dt>
            <dd className="text-end rtl:text-right">
              <Money amount={Number(applied)} decimals={2} />
            </dd>
          </div>
          <div data-part="rest" data-state={over ? "over" : undefined} className={cn("col-span-2 grid grid-cols-subgrid items-baseline", over && "text-danger")}>
            <dt className={over ? undefined : "text-fg-2"}>{restLabel ?? t(s.allocation.rest)}</dt>
            <dd className="text-end rtl:text-right">
              <Money amount={Number(rest)} decimals={2} />
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
