"use client";

import { useEffect, useId, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, Ellipsis, LayoutGrid, Table2 } from "lucide-react";
import { cn } from "../lib/cn";
import { useLang, useLinkComponent, useStrings, useText } from "../provider";
import { SegmentedControl } from "./actions";
import { blockedProps, buttonClass } from "./button-class";
import { ABOVE_STRETCHED_LINK, STRETCHED_LINK } from "./card";
import { Checkbox } from "./choices";
import { EmptyState, Skeleton } from "./feedback";
import { Select } from "./inputs";
import { DropdownMenu, type MenuItem } from "./menus";
import { Pagination } from "./navigation";
import { Tooltip } from "./overlays";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableAlign } from "./table";
import { Text } from "./text";
import { LiveRegion, useMediaQuery } from "./utility";

export type DataTableColumn<Row> = {
  key: string;
  header: ReactNode;
  /** Default: the row's field named `key`. */
  cell?: (row: Row) => ReactNode;
  /** Title column of a row with `rowHref` (default: the first column): content after the row link, outside it (links and buttons here stay clickable). */
  afterLink?: (row: Row) => ReactNode;
  /** Default: the row's field named `key`. */
  sortValue?: (row: Row) => string | number;
  sortable?: boolean;
  align?: TableAlign;
  /** CSS width of the column, for example "8rem". */
  width?: string;
  /** With `cards`: not shown on the cards (below 768 px, and in the cards view). */
  hideOnCard?: boolean;
  /** ColumnsMenu can hide the column. Default true. */
  hideable?: boolean;
  /** A muted second line under the cell (the phone under a name, the type under a number). null, undefined and "" show nothing.
   *  In the title column of a row with `rowHref` it comes after the link, outside it (links in it stay clickable). */
  description?: (row: Row) => ReactNode;
  /** With `cards`, on the cards: below 768 px and in the cards view (the table rows do not change). "end": at the end of the title line, without the header.
   *  "meta": in one wrapped line under the title, without the header. "block": full width under the meta, without the header
   *  (long text). A cell with no value shows nothing. Default: a "header … value" line. Not for the title column. "end" columns belong after the title column in `columns`: on the card they show in column order on the title line. */
  cardSlot?: "end" | "meta" | "block";
  /** The title column only, with `cards`: "block" shows `description` on the cards as a full-width block after the meta line, not under the title. Default "title". The table view does not change.
   *  The description renders two times (one copy for each view): use no fixed id in it. */
  cardDescription?: "title" | "block";
  /** With `cards` and a `cardSlot`: the header shows before the value on the cards ("Statement 12"). Slots show no header by default. */
  cardLabel?: boolean;
};

export type DataTableSort = { key: string; direction: "asc" | "desc" };

export type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** The table's name for screen readers. */
  caption: ReactNode;
  hideCaption?: boolean;
  /** Controlled sort (`null`: not sorted). */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  selectable?: boolean;
  /** False: no "Select all" box, the head cell is empty. Default true. */
  selectAll?: boolean;
  /** With `selectable`: why this row cannot be chosen now. Its box stays, refuses the press and says why (on hover, focus and tap),
   *  and "Select all" leaves the row out. A row that is already chosen stays chosen and can be cleared. */
  selectBlocked?: (row: Row) => string | undefined;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Client-side pages. */
  pageSize?: number;
  /** Server side: give `page` and `pageCount`; the table then shows `rows` as given (already sorted and sliced). */
  page?: number;
  pageCount?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  /** Shown when there are no rows. Default: EmptyState with "No results". */
  empty?: ReactNode;
  /** The whole row opens the record: the title cell (default: the first) becomes a link to this URL. `undefined`: a plain row. */
  rowHref?: (row: Row) => string | undefined;
  /** A "⋯" menu per row, in a last column. An empty array gives no button. */
  rowActions?: (row: Row) => MenuItem[];
  /** The key of the column that holds the row link and is the card title. Default: the first column. The row checkbox and the row menu take their names from it, unless `rowLabel` is set.
   *  Use it when the first column is a small value (a level badge, a time) and the title is in a later column. */
  titleColumn?: string;
  /** With `rowHref`: the row link is an empty link named by this text, and the title cell keeps its own content, so links inside it stay usable
   *  (a title that is a sentence with links). Default: the title cell's content is the link. It also names the row checkbox and the row menu. */
  rowLabel?: (row: Row) => string;
  /** Below 768 px, and in the cards view (`viewKey`), each row is a card: the title cell (default: the first) is its title, and the other cells show their header. Default false. */
  cards?: boolean;
  /** With `cards`: the title of each card, in place of the title cell (the table view keeps the title cell). For example the order and the customer when the customer column is hidden on cards.
   *  The title renders two times (one copy for each view): use no fixed id in it. */
  cardTitle?: (row: Row) => ReactNode;
  /** `compact` for dense lists: cell py-2, header row h-9, card rows p-3 with gap-y-1. `print` for a printed report: cells
   *  text-xs px-1 py-1, header row h-8 px-1 with wrapping text, no scroll box (overflow visible), no cards, no sticky header;
   *  totals and group rows follow. The caller leaves out pages and row links. Default `default`. */
  density?: "default" | "compact" | "print";
  /** Keys of columns not shown (from ColumnsMenu). */
  hiddenColumns?: string[];
  /** Shows a "Rows per page" choice. Controlled: set `pageSize` in `onPageSizeChange`. A change goes to page 1. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
  /** The table scrolls in its own box (up to 70% of the screen height), and the header row stays in view. */
  stickyHeader?: boolean;
  /** The first column stays in view while the table scrolls sideways (the box column of `selectable` scrolls away). Not on cards, not in print. */
  stickyFirstColumn?: boolean;
  /** A total row at the foot: values by column key. The first column shows "Total" unless it has a value. */
  totals?: Partial<Record<string, ReactNode>>;
  /** Reports: the rows in groups by this key, in the order the groups first appear in `rows`. A sort works inside each group. Client pages are off. */
  groupBy?: (row: Row) => string;
  /** The group's header row. Default: the key. */
  groupHeader?: (key: string, rows: Row[]) => ReactNode;
  /** A subtotal row after each group: values by column key, as `totals`. */
  groupTotals?: (key: string, rows: Row[]) => Partial<Record<string, ReactNode>>;
  /** Shows a Table | Cards switch (needs `cards`). The choice is kept in the browser under this key. */
  viewKey?: string;
  /** The view before a kept choice. Default `table`. */
  defaultView?: "table" | "cards";
  /** One row above the table: the toolbar (it grows), then the view switch. */
  toolbar?: ReactNode;
  /** "marked" gives the row a 2 px bar at the start edge (right in Arabic), in the table and on the cards. A selected row also keeps its background. */
  rowTone?: (row: Row) => "marked" | undefined;
  className?: string;
};

const field = (row: unknown, key: string) => (row as Record<string, unknown>)[key];

// Cards: below 768 px (and in the cards view) the rows are cards, by CSS only (variant p-cards, styles.css), so there is one copy of the rows.
const CARD_ROW = "p-cards:flex p-cards:flex-wrap p-cards:items-start p-cards:gap-x-3 p-cards:gap-y-1.5 p-cards:rounded-card p-cards:border p-cards:border-line p-cards:p-4";
// The cells after the title: one line each, the header at the start and the value at the end. order-1 puts them
// under the first line, so the checkbox, the title and "⋯" share it.
const CARD_FIELD = "p-cards:order-1 p-cards:flex p-cards:basis-full p-cards:flex-wrap p-cards:items-center p-cards:justify-between p-cards:gap-x-3 p-cards:p-0";
// Card slots (a column's `cardSlot`). With a slot the cards use margins in place of the row gap, so the empty line that
// breaks the title line (::before, only with "meta") adds no space. Order: title line 0, meta 1, block 2, fields 3.
const SLOT_BREAK = "p-cards:before:order-1 p-cards:before:h-0 p-cards:before:basis-full p-cards:before:content-['']";
const SLOT_END = "p-cards:min-w-0 p-cards:shrink-0 p-cards:p-0";
const SLOT_META = "p-cards:min-w-0 p-cards:order-1 p-cards:p-0 p-cards:text-start p-cards:text-sm p-cards:text-fg-2";
const SLOT_BLOCK = "p-cards:min-w-0 p-cards:order-2 p-cards:basis-full p-cards:p-0 p-cards:text-start";
const hasValue = (v: ReactNode) => v !== null && v !== undefined && v !== false && v !== "";
const ACTIONS_KEY = "p-row-actions";
// The column that holds (stickyFirstColumn). Opaque, in the colour of its row, and changes it with the row (transition); z-2: above the row controls that scroll under it (z-1).
// With cards it holds only from 768 px, where the table shows.
const STICKY = {
  table: "sticky start-0 z-2 transition-colors bg-(--p-held,var(--p-bg)) in-data-[state=selected]:bg-surface-2",
  cards: "md:sticky md:start-0 md:z-2 md:transition-colors md:bg-(--p-held,var(--p-bg)) md:in-data-[state=selected]:bg-surface-2",
};
// A row has no colour of its own: the cell takes the one of the surface it stands on (a card, a sheet), else of the page.
const ON_SURFACE = "in-[.bg-raised]:[--p-held:var(--p-raised)] in-[.bg-surface]:[--p-held:var(--p-surface)] in-[.bg-surface-2]:[--p-held:var(--p-surface-2)]";
const STICKY_HOVER = { table: "in-[tr:hover]:bg-surface-2", cards: "md:in-[tr:hover]:bg-surface-2" };

// The box of a row in a table with `selectBlocked`: one markup in both states, so it keeps the focus when the reason comes or goes.
function RowBox({ reason, ...props }: ComponentProps<typeof Checkbox> & { reason: string | undefined }) {
  const id = useId();
  const [tip, setTip] = useState(false);
  if (tip && !reason) setTip(false);
  const off = reason ? blockedProps(id, () => setTip(true)) : undefined;
  return (
    // z-1: over a row link; the layer that shows the reason lies over the box inside it.
    <span className="relative z-1 inline-flex align-middle">
      <Checkbox
        {...props}
        {...(off && {
          "aria-disabled": true,
          "aria-describedby": id,
          onClick: off.onClick,
          onFocus: () => setTip(true),
          onBlur: () => setTip(false),
          className: cn(props.className, "cursor-not-allowed [&>[role=checkbox]]:cursor-not-allowed [&>[role=checkbox]]:opacity-50"),
        })}
      />
      {off && (
        <>
          {/* hidden, not sr-only: aria-describedby reads it, and it stays out of the row's text. */}
          <span id={id} hidden>{reason}</span>
          <Tooltip content={reason} open={tip} onOpenChange={setTip}>
            <span aria-hidden="true" className="absolute inset-0 z-2 cursor-not-allowed" onClick={off.onClick} />
          </Tooltip>
        </>
      )}
    </span>
  );
}

/** A table with sorting, row selection, pages, loading and empty states. Client-side by default; server-side with `pageCount`. */
export function DataTable<Row>({
  columns: allColumns,
  rows,
  getRowId,
  caption,
  hideCaption,
  sort,
  defaultSort,
  onSortChange,
  selectable,
  selectAll = true,
  selectBlocked,
  selected,
  defaultSelected,
  onSelectedChange,
  pageSize,
  page,
  pageCount,
  onPageChange,
  loading,
  empty,
  rowHref,
  rowTone,
  rowActions,
  titleColumn,
  rowLabel,
  cardTitle,
  cards: cardsProp,
  density = "default",
  hiddenColumns,
  pageSizeOptions,
  onPageSizeChange,
  stickyHeader,
  stickyFirstColumn,
  totals,
  groupBy,
  groupHeader,
  groupTotals,
  viewKey,
  defaultView = "table",
  toolbar,
  className,
}: DataTableProps<Row>) {
  const columns = hiddenColumns ? allColumns.filter((c) => !hiddenColumns.includes(c.key)) : allColumns;
  const s = useStrings();
  const t = useText();
  const lang = useLang();
  const L = useLinkComponent();
  const uid = useId();
  const [innerSort, setInnerSort] = useState(defaultSort ?? null);
  const [innerSelected, setInnerSelected] = useState(defaultSelected ?? []);
  const [innerPage, setInnerPage] = useState(1);
  const [view, setView] = useState<"table" | "cards">(defaultView);
  const server = pageCount !== undefined;
  const order = sort === undefined ? innerSort : sort;
  // Client side, `rows` holds every row: forget ids of rows that are gone. Server side, other pages keep theirs.
  const rowIds = new Set(rows.map(getRowId));
  const chosen = (selected ?? innerSelected).filter((id) => server || rowIds.has(id));
  const chosenSet = new Set(chosen);

  // A hidden column keeps its sort.
  const sortColumn = allColumns.find((c) => c.key === order?.key);
  const direction = order?.direction;
  const collator = useMemo(() => new Intl.Collator(lang, { numeric: true }), [lang]);
  // Sorted again only when the rows, the sort or the column change, not on every selection click.
  const sorted = useMemo(() => {
    if (!direction || !sortColumn || server) return rows;
    const value = (row: Row) => (sortColumn.sortValue ? sortColumn.sortValue(row) : field(row, sortColumn.key));
    const sign = direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = value(a);
      const y = value(b);
      return sign * (typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x ?? ""), String(y ?? "")));
    });
  }, [rows, sortColumn, direction, server, collator]);

  // Reports (groupBy) show all rows: no client pages.
  const clientPages = !server && !groupBy && pageSize;
  const pages = server ? pageCount : clientPages ? Math.ceil(sorted.length / clientPages) : 1;
  const current = Math.max(1, Math.min(page ?? innerPage, pages));
  const visible = clientPages ? sorted.slice((current - 1) * clientPages, current * clientPages) : sorted;
  // Groups keep the order in which they first appear in `rows`; the rows inside keep the sort.
  const groups = groupBy ? new Map(rows.map((row) => [groupBy(row), [] as Row[]])) : undefined;
  if (groups) for (const row of visible) groups.get(groupBy!(row))!.push(row);
  const goTo = (n: number) => {
    setInnerPage(n);
    onPageChange?.(n);
  };

  const toggleSort = (key: string) => {
    const next: DataTableSort = { key, direction: order?.key === key && order.direction === "asc" ? "desc" : "asc" };
    setInnerSort(next);
    goTo(1);
    onSortChange?.(next);
  };

  const select = (ids: string[]) => {
    setInnerSelected(ids);
    onSelectedChange?.(ids);
  };
  // "Select all" acts on the rows on screen (this page) that are not blocked.
  const ids = (selectBlocked ? visible.filter((row) => !selectBlocked(row)) : visible).map(getRowId);
  const count = ids.filter((id) => chosenSet.has(id)).length;
  const all = count > 0 && count === ids.length ? true : count > 0 ? "indeterminate" : false;

  const colSpan = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  // The actions cell joins the column cells (no new child slot), so tables without rowActions render as before.
  const withActions = (cells: ReactNode[], cell: () => ReactNode) => (rowActions ? [...cells, cell()] : cells);
  const print = density === "print";
  const compact = density === "compact";
  // A printed table is one block of rows: no cards.
  const cards = cardsProp && !print;
  const switchShown = !!viewKey && cards;
  const cardsView = switchShown && view === "cards";
  // Where the header row is visually hidden (cards view, or cards below 768 px as p-cards): Tab skips its controls, screen readers still reach them.
  const phone = useMediaQuery("(width < 48rem)");
  const headTab = cardsView || (cards && phone) ? -1 : undefined;
  const cellY = compact ? "py-2" : print ? "px-1 py-1 text-xs" : undefined;
  const headH = compact ? "h-9" : print ? "h-8 px-1" : undefined;
  // The title column: the row link, the card title and the name of the checkbox and the row menu. A key that is not shown falls back to the first column.
  const titleAt = Math.max(0, columns.findIndex((c) => c.key === titleColumn));
  const slotted = (k: number, c: DataTableColumn<Row>) => (cards && k !== titleAt ? c.cardSlot : undefined);
  const blockNote = cards && columns[titleAt]?.cardDescription === "block";
  const hasSlots = blockNote || columns.some((c, k) => slotted(k, c));
  const hasMeta = columns.some((c, k) => slotted(k, c) === "meta");
  const slotGap = compact ? "p-cards:mt-1" : "p-cards:mt-1.5";
  const rowClass = cn(
    cards && CARD_ROW,
    cards && compact && "p-cards:gap-y-1 p-cards:p-3",
    hasSlots && "p-cards:gap-y-0",
    hasMeta && SLOT_BREAK,
  );
  const held = stickyFirstColumn && !print && !cardsView ? (cards ? "cards" : "table") : undefined;
  const hold = (k: number) => k === 0 && held && cn(STICKY[held], ON_SURFACE);
  // As many cards in a row as fit, each at least 18rem (one on a phone). The column minimum is a length, so a wide group
  // or total row cannot make a column, and so every card, wider than the box; those rows take the full row.
  const bodyClass = cn(cards && "p-cards:grid p-cards:grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] p-cards:gap-3 p-cards:[&_tr:last-child]:border");
  const fullRow = cards ? "p-cards:col-span-full" : undefined;

  // The kept choice is read after mount, so the server and the first render use `defaultView`.
  useEffect(() => {
    if (!viewKey) return;
    try {
      const v = localStorage.getItem(`p-view:${viewKey}`);
      if (v === "table" || v === "cards") setView(v);
    } catch {
      // Storage is blocked: keep the default.
    }
  }, [viewKey]);
  const changeView = (v: string) => {
    if (v !== "table" && v !== "cards") return;
    setView(v);
    try {
      localStorage.setItem(`p-view:${viewKey}`, v);
    } catch {
      // Storage is blocked: the choice lasts until the page closes.
    }
  };

  // A copy of the title column's description for the cards, as its own flex item (the table view hides it). It is the last cell of the row,
  // so no other cell moves to another column header.
  const blockCopy = (row: Row) => {
    const text = columns[titleAt]?.description?.(row);
    return blockNote && hasValue(text) ? (
      <TableCell className={cn("hidden p-cards:block", SLOT_BLOCK, slotGap)}>
        <Text as="span" size="sm" tone="muted" className="block font-normal">
          {text}
        </Text>
      </TableCell>
    ) : null;
  };

  // `i` makes the row's ids (for the checkbox and "⋯" names) unique in the table.
  const renderRow = (row: Row, i: number | string) => {
    const id = getRowId(row);
    const isSelected = chosenSet.has(id);
    const href = rowHref?.(row);
    const actions = rowActions?.(row) ?? [];
    const tone = rowTone?.(row);
    return (
      <TableRow
        key={id}
        data-state={isSelected ? "selected" : undefined}
        data-tone={tone}
        // The title cell's link covers the row; the checkbox and "⋯" sit above it.
        className={cn(href && cn("relative hover:bg-surface-2", ABOVE_STRETCHED_LINK), tone === "marked" && "p-marked", rowClass)}
      >
        {selectable && (
          <TableCell className={cn(cellY, cards && "p-cards:p-0")}>
            {(() => {
              const box = {
                className: "gap-0 align-middle",
                // Named "Select row" + the title cell, so each checkbox says which row it selects.
                "aria-labelledby": `${uid}s${i} ${uid}${rowLabel ? "n" : "c"}${i}`,
                label: (
                  <span id={`${uid}s${i}`} className="sr-only">
                    {s.selectRow}
                  </span>
                ),
                checked: isSelected,
                onCheckedChange: (v: boolean | "indeterminate") => select(v === true ? [...chosen, id] : chosen.filter((x) => x !== id)),
              };
              return selectBlocked ? <RowBox {...box} reason={isSelected ? undefined : selectBlocked(row)} /> : <Checkbox {...box} />;
            })()}
          </TableCell>
        )}
        {withActions(
          columns.map((c, k) => {
            const plain = c.cell ? c.cell(row) : (field(row, c.key) as ReactNode);
            // With `cardTitle` the title cell has one copy for the table and one for the cards.
            const value =
              cards && cardTitle && k === titleAt ? (
                <>
                  <span className="p-cards:hidden">{plain}</span>
                  <span className="hidden p-cards:inline">{cardTitle(row)}</span>
                </>
              ) : (
                plain
              );
            const text = c.description?.(row);
            const toBlock = blockNote && k === titleAt && hasValue(text);
            const note = hasValue(text) ? (
              <Text as="span" size="sm" tone="muted" className={cn("block font-normal", toBlock && "p-cards:hidden")}>
                {text}
              </Text>
            ) : null;
            const slot = slotted(k, c);
            // The link of a row lies over the whole row, but a cell that holds keeps its own link to itself, and lies over
            // the link of a later column. There a second link, for the pointer only, opens the row.
            const over = !!held && !!href && (titleAt === 0 ? k > 0 : k === 0);
            const fieldClass = slot === "end" ? SLOT_END : slot === "meta" ? cn(SLOT_META, slotGap) : slot === "block" ? cn(SLOT_BLOCK, slotGap) : cn(CARD_FIELD, hasSlots && "p-cards:order-3", hasSlots && slotGap);
            const cell = (
              <TableCell
                key={c.key}
                id={k === titleAt ? `${uid}c${i}` : undefined}
                align={c.align}
                className={cn(
                  cellY,
                  k === titleAt && href && "font-medium",
                  cards && (k === titleAt ? "p-cards:min-w-0 p-cards:flex-1 p-cards:p-0 p-cards:font-medium" : fieldClass),
                  cards && (c.hideOnCard || (slot && !hasValue(value) && !note)) && "p-cards:hidden",
                  // No column to line up on a card: the value and its description stand at the end edge; a meta or block slot starts its line.
                  cards && c.align === "end" && slot !== "meta" && slot !== "block" && "p-cards:text-end",
                  hold(k),
                  k === 0 && held && href && STICKY_HOVER[held],
                  // With a selectable table the bar of the row is at the box column.
                  k === 0 && held && tone === "marked" && !selectable && "p-marked",
                  over && k > 0 && (cards ? "md:relative" : "relative"),
                )}
              >
                {/* A hidden text names the row for the checkbox and the row menu (the cell also holds the link's own name). */}
                {k === titleAt && rowLabel && <span id={`${uid}n${i}`} hidden>{rowLabel(row)}</span>}
                {k === titleAt && href ? (
                  // -outline-offset keeps the row's focus ring inside the table's scroll box.
                  <>
                    {rowLabel ? (
                      <>
                        <L href={href} data-stretched="" aria-label={rowLabel(row)} className={cn(STRETCHED_LINK, "focus-visible:after:-outline-offset-2", cards && "p-cards:after:rounded-card")} />
                        {value}
                      </>
                    ) : (
                      <L href={href} data-stretched="" className={cn(STRETCHED_LINK, "focus-visible:after:-outline-offset-2", cards && "p-cards:after:rounded-card")}>
                        {value}
                      </L>
                    )}
                    {note}
                    {c.afterLink?.(row)}
                  </>
                ) : slot ? (
                  <>
                    {c.cardLabel && (
                      <span className="hidden text-fg-3 p-cards:inline">
                        {c.header}
                        {typeof c.header === "string" && c.header.trimEnd().endsWith(":") ? " " : ": "}
                      </span>
                    )}
                    {value}
                    {note}
                  </>
                ) : cards && k !== titleAt ? (
                  <>
                    <span className="hidden text-xs text-fg-3 p-cards:inline">{c.header}</span>
                    <span className="p-cards:ms-auto p-cards:min-w-0 p-cards:wrap-anywhere">
                      {value}
                      {note}
                    </span>
                  </>
                ) : note ? (
                  <>
                    {value}
                    {note}
                  </>
                ) : (
                  value
                )}
                {over && <L href={href!} aria-hidden="true" tabIndex={-1} className={cn("absolute inset-0", cards && "max-md:hidden")} />}
              </TableCell>
            );
            return cell;
          }),
          () => (
            <TableCell key={ACTIONS_KEY} className={cn("w-10 py-1.5", cards && "p-cards:p-0")}>
              {actions.length > 0 && (
                <DropdownMenu
                  align="end"
                  items={actions}
                  trigger={
                    // Named "Row actions" + the title cell, like the select checkbox.
                    <button type="button" aria-labelledby={`${uid}a${i} ${uid}${rowLabel ? "n" : "c"}${i}`} className={buttonClass("ghost", "sm", true)}>
                      <span id={`${uid}a${i}`} className="sr-only">
                        {s.rowActions}
                      </span>
                      <Ellipsis aria-hidden />
                    </button>
                  }
                />
              )}
            </TableCell>
          ),
        )}
        {blockCopy(row)}
      </TableRow>
    );
  };

  // The total and subtotal rows: values under their columns (hidden columns hide theirs); the first column shows the label unless it has a value.
  // On cards a total row is a card too, with the header before each value; a column without a value has no line there.
  const totalRow = (values: Partial<Record<string, ReactNode>>, label: string) => (
    <TableRow className={cn("font-semibold", fullRow, cards && cn(CARD_ROW, "p-cards:bg-surface", compact && "p-cards:gap-y-1 p-cards:p-3"))}>
      {selectable && <TableCell className={cn(cellY, cards && "p-cards:hidden")} />}
      {withActions(
        columns.map((c, k) => {
          const value = values[c.key] ?? (k === 0 ? t(label) : null);
          return (
            <TableCell
              key={c.key}
              align={c.align}
              className={cn(cellY, cards && (k === 0 ? "p-cards:basis-full p-cards:p-0" : CARD_FIELD), cards && k > 0 && (c.hideOnCard || !hasValue(value)) && "p-cards:hidden", hold(k))}
            >
              {cards && k > 0 ? (
                <>
                  <span className="hidden text-xs font-normal text-fg-3 p-cards:inline">{c.header}</span>
                  <span className="p-cards:ms-auto p-cards:min-w-0 p-cards:wrap-anywhere">{value}</span>
                </>
              ) : (
                value
              )}
            </TableCell>
          );
        }),
        () => <TableCell key={ACTIONS_KEY} className={cn(cellY, cards && "p-cards:hidden")} />,
      )}
    </TableRow>
  );

  return (
    <div className={cn("min-w-0", className)} data-view={cardsView ? "cards" : undefined}>
      {(toolbar || switchShown) && (
        // The switch is hidden on a phone: without a toolbar the row would be empty.
        <div className={cn("flex flex-wrap items-center gap-2 pb-4", !toolbar && "max-md:hidden")}>
          <div className="min-w-0 flex-1">{toolbar}</div>
          {switchShown && (
            <div className="max-md:hidden">
              <SegmentedControl
                aria-label={s.viewSwitch}
                value={view}
                onValueChange={changeView}
                options={[
                  { value: "table", label: s.viewTable, icon: <Table2 aria-hidden /> },
                  { value: "cards", label: s.viewCards, icon: <LayoutGrid aria-hidden /> },
                ]}
              />
            </div>
          )}
        </div>
      )}
      <Table
        caption={caption}
        hideCaption={hideCaption}
        aria-busy={loading || undefined}
        className={cn(cards && "p-cards:[&>table]:block p-cards:[&>table>caption]:block p-cards:[&>table>tbody+tbody]:mt-3 p-cards:[&>table>tbody+tbody]:border-t-0", print ? "overflow-visible mask-none" : stickyHeader && "max-h-[70dvh] overflow-auto", held && "[--p-edge-first:0px]")}
      >
        {/* z-sticky: above the row controls that sit over a row link (z-1). */}
        <TableHeader className={cn(stickyHeader && !print && "sticky top-0 z-(--p-z-sticky) bg-bg", cards && "p-cards:sr-only") || undefined}>
          <TableRow>
            {selectable && (
              <TableHead wrap={print} className={cn("w-10", headH)}>
                {selectAll && (
                  <Checkbox
                    className="gap-0 align-middle"
                    tabIndex={headTab}
                    label={<span className="sr-only">{s.selectAll}</span>}
                    checked={all}
                    disabled={loading || ids.length === 0}
                    onCheckedChange={(v) => select(v === true ? [...new Set([...chosen, ...ids])] : chosen.filter((id) => !ids.includes(id)))}
                  />
                )}
              </TableHead>
            )}
            {withActions(
              columns.map((c, k) => {
                const active = order?.key === c.key ? order.direction : undefined;
                const Icon = active === "asc" ? ArrowUp : active === "desc" ? ArrowDown : ChevronsUpDown;
                return (
                  <TableHead
                    key={c.key}
                    align={c.align}
                    wrap={print}
                    className={cn(headH, hold(k)) || undefined}
                    style={c.width ? { width: c.width } : undefined}
                    aria-sort={active === "asc" ? "ascending" : active === "desc" ? "descending" : undefined}
                  >
                    {c.sortable ? (
                      <button type="button" tabIndex={headTab} onClick={() => toggleSort(c.key)} className="-mx-1 inline-flex items-center gap-1 rounded-md px-1 transition-colors hover:text-fg">
                        {c.header}
                        <Icon aria-hidden className={cn("size-3.5 shrink-0", !active && "opacity-50")} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </TableHead>
                );
              }),
              () => (
                <TableHead key={ACTIONS_KEY} wrap={print} className={cn("w-10", headH)}>
                  <span className="sr-only">{s.rowActions}</span>
                </TableHead>
              ),
            )}
          </TableRow>
        </TableHeader>
        {groups && !loading && visible.length > 0 ? (
          [...groups].map(([key, members], g) => (
            <TableBody key={key} className={bodyClass}>
              <TableRow className={fullRow}>
                <TableHead scope="rowgroup" wrap={print} colSpan={colSpan} className={cn("bg-surface text-sm text-fg", print && "text-xs", headH)}>
                  {groupHeader ? groupHeader(key, members) : key}
                </TableHead>
              </TableRow>
              {members.map((row, i) => renderRow(row, `${g}-${i}`))}
              {groupTotals && totalRow(groupTotals(key, members), s.subtotal)}
            </TableBody>
          ))
        ) : (
          <TableBody className={bodyClass}>
            {loading ? (
              Array.from({ length: pageSize ?? (rows.length || 5) }, (_, i) => (
                <TableRow key={i} className={cn(cards && CARD_ROW, cards && compact && "p-cards:gap-y-1 p-cards:p-3")}>
                  {selectable && <TableCell className={cn(cellY, cards && "p-cards:hidden")} />}
                  {withActions(
                    columns.map((c) => (
                      <TableCell key={c.key} className={cn(cellY, cards && "p-cards:basis-full p-cards:p-0")}>
                        <Skeleton className="h-4" />
                      </TableCell>
                    )),
                    () => <TableCell key={ACTIONS_KEY} className={cn(cellY, cards && "p-cards:hidden")} />,
                  )}
                </TableRow>
              ))
            ) : visible.length === 0 ? (
              <TableRow className={cn(cards && "p-cards:block", fullRow)}>
                <TableCell colSpan={colSpan} className={cn(cards && "p-cards:block")}>
                  {empty ?? <EmptyState variant="plain" title={t(s.noResults)} />}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row, i) => renderRow(row, i))
            )}
          </TableBody>
        )}
        {totals && <tfoot className={cn("border-t border-line-strong [&_tr]:border-0", cards && "p-cards:mt-3 p-cards:block p-cards:border-0 p-cards:[&_tr]:border")}>{totalRow(totals, s.total)}</tfoot>}
      </Table>
      <LiveRegion>{loading && s.loading}</LiveRegion>
      {(selectable || pages > 1 || pageSizeOptions) && (
        <div className="flex flex-wrap items-center gap-3 pt-4">
          {selectable && (
            <p role="status" className="text-sm text-fg-2">
              {chosen.length > 0 && t(s.selectedCount(chosen.length))}
            </p>
          )}
          {pages > 1 && <Pagination page={current} total={pages} onPageChange={goTo} className="ms-auto" />}
          {pageSizeOptions && (
            <div className={cn("flex items-center gap-2", pages <= 1 && "ms-auto")}>
              <label htmlFor={`${uid}p`} className="text-sm text-fg-2">
                {t(s.rowsPerPage)}
              </label>
              <Select
                id={`${uid}p`}
                className="h-(--p-control-h-sm) w-20"
                options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
                value={pageSize === undefined ? undefined : String(pageSize)}
                onValueChange={(v) => {
                  onPageSizeChange?.(Number(v));
                  goTo(1);
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
