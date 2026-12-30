"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
import { useDir, useStrings, useText } from "../provider";
import { searchKey } from "../saudi/normalize";
import { FieldList } from "./field-list";
import { Input } from "./inputs";
import { MENU_ITEM, inView } from "./input-classes";

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean;
  /** A muted second line under the label. The local filter searches it too; the input, `valueLabel` and `onCreate` use the label only. */
  description?: string;
  /** Words that find the option and do not show (the name in the other language). The local filter searches them. */
  keywords?: string[];
};

/**
 * A select you can type into (long lists: cities, banks, countries). Matching ignores case,
 * accents and Arabic letter forms. `name` posts the chosen value with the form. The list is a
 * popover layer: it is not clipped by its parents, and Escape inside a dialog closes only the list.
 * Server search: `onQueryChange` gets each typed query and `options` are its results, shown as given
 * (the app debounces). `onLoadMore` with `hasMore` loads more rows on scroll. `limit` shows the first matches only; `onCreate` adds an "Add" option last.
 * Tab after a typed text takes the marked row (never the "Add" row; with a server search only a row that contains the text) and moves on.
 */
export function Combobox({
  options,
  value,
  onValueChange,
  name,
  onQueryChange,
  loading,
  valueLabel,
  onLoadMore,
  hasMore,
  loadingMore,
  limit,
  onCreate,
  size = "md",
  className,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "name" | "size"> & {
  /** "sm": the toolbar height (`--p-control-h-sm`, as Button size md and DatePicker size sm), for a filter row. Default "md": the field height. */
  size?: "sm" | "md";
  options: ComboboxOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  name?: string;
  /** Server search: each typed query is passed on, and `options` are the results (no local filter). */
  onQueryChange?: (query: string) => void;
  /** Shows a "Searching" row and sets aria-busy on the list. */
  loading?: boolean;
  /** The label of the chosen value when it is not in `options` (server search). */
  valueLabel?: string;
  /** Asks for the next rows: the end of the list is close, or ArrowDown is on the last row. Called once for each new number of options; after a load without new rows, again when the person scrolls away and back or presses ArrowDown. The first page is the task of the app. */
  onLoadMore?: () => void;
  /** There are more rows than `options` holds. */
  hasMore?: boolean;
  /** Shows a last "Loading more" row under the rows that are there. */
  loadingMore?: boolean;
  /** Shows the first `limit` matches and a row that says how many more there are. Leave it out with `hasMore`. */
  limit?: number;
  /** Adds a last option, Add «query», when no option has the typed text as its label. */
  onCreate?: (query: string) => void;
}) {
  const s = useStrings();
  const t = useText();
  const listId = useId();
  const rtl = useDir() === "rtl";
  const anchor = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  // Server search: the option chosen last keeps its label in the input when new results do not contain it.
  const [chosen, setChosen] = useState<ComboboxOption | null>(null);
  const label = options.find((o) => o.value === value)?.label ?? (onQueryChange && chosen?.value === value ? chosen.label : valueLabel) ?? "";
  const key = searchKey(query);
  const finds = (o: ComboboxOption | undefined) => !!o && [o.label, o.description ?? "", ...(o.keywords ?? [])].some((word) => searchKey(word).includes(key));
  const matches = key && !onQueryChange ? options.filter(finds) : options;
  const shown = limit === undefined ? matches : matches.slice(0, limit);
  const create = onCreate && key && !loading && !options.some((o) => searchKey(o.label) === key) ? query.trim() : null;
  // Rows the arrows reach: the shown options, then the Add option.
  const count = shown.length + (create ? 1 : 0);
  // The chosen name takes its own direction, so it is cut at its end. It stays on the side of the page (as in Select).
  const named = !open && label !== "";
  // Rows that load: rows cut by `limit` are not asked for.
  const more = !!hasMore && matches.length === shown.length;
  // The Add row stays highlighted when a page comes in above it. From 0 rows the highlight is the first match.
  const [rowsBefore, setRowsBefore] = useState(shown.length);
  if (rowsBefore !== shown.length) {
    setRowsBefore(shown.length);
    if (create && hasMore !== undefined && rowsBefore > 0 && active === rowsBefore) setActive(shown.length);
  }

  // One call for each new number of options. The first value tells a new first page of the same length apart.
  const page = `${options.length} ${options[0]?.value}`;
  const asked = useRef<string | null>(null);
  if (!open || (loading && !options.length)) asked.current = null;
  // A load that ended without new rows (an error): the person can ask again, the list does not by itself.
  const ran = useRef(false);
  if (loadingMore) ran.current = true;
  const retry = () => {
    if (loadingMore || !ran.current) return;
    ran.current = false;
    asked.current = null;
  };
  const loadMore = () => {
    if (loading || loadingMore || !options.length || asked.current === page) return;
    asked.current = page;
    onLoadMore?.();
  };
  const latest = useRef(loadMore);
  latest.current = loadMore;
  const left = useRef(retry);
  left.current = retry;
  // The list mounts in a portal after the first commit, so its end is state, not a ref.
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  // A new observer after each page: it reports at once when the end is still in view (rows that do not fill the list).
  useEffect(() => {
    if (!end || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => (entries.some((e) => e.isIntersecting) ? latest.current() : left.current()), {
      root: end.parentElement,
      rootMargin: "0px 0px 48px 0px",
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, page, loadingMore]);

  const close = () => {
    setOpen(false);
    setQuery("");
    if (query) onQueryChange?.("");
  };
  const choose = (o: ComboboxOption | undefined) => {
    if (!o || o.disabled) return;
    setChosen(o);
    onValueChange(o.value);
    close();
  };
  // A closed list opens on the chosen item, else from the arrow keys on the first (ArrowUp: the last) item;
  // a click highlights nothing, so Enter does not pick an item the person did not point at.
  const openList = (by?: number) => {
    const chosen = shown.findIndex((o) => o.value === value);
    setActive(chosen >= 0 ? chosen : by === undefined ? -1 : by < 0 ? shown.length - 1 : 0);
    setOpen(true);
  };
  const move = (by: number) => {
    if (!open) return openList(by);
    // On the last row with more to come: ask, and stay. No wrap to the first row.
    if (by > 0 && more && shown.length > 0 && active === shown.length - 1) {
      retry();
      end?.scrollIntoView?.({ block: "nearest" });
      return loadMore();
    }
    // From no highlight, ArrowDown goes to the first item and ArrowUp to the last.
    setActive((i) => (count ? ((i < 0 && by < 0 ? 0 : i) + by + count) % count : 0));
  };

  return (
    <>
      <div ref={anchor} className={cn("relative", className)}>
        <Input
          {...props}
          className={cn("[&_input]:text-ellipsis", named && (rtl ? "[&_input]:text-right" : "[&_input]:text-left"), size === "sm" && "h-(--p-control-h-sm)")}
          dir={named ? "auto" : props.dir}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 && active < count ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={open ? query : label}
          onChange={(e) => {
            setQuery(e.target.value);
            asked.current = null;
            setActive(e.target.value ? 0 : -1);
            setOpen(true);
            onQueryChange?.(e.target.value);
          }}
          onClick={() => !open && openList()}
          onBlur={(e) => {
            close();
            props.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") move(1);
            else if (e.key === "ArrowUp") move(-1);
            else if (e.key === "Enter" && open && create && active === shown.length) {
              onCreate?.(create);
              close();
            } else if (e.key === "Enter" && open && !query && !shown[active]) {
              // No text and no highlighted item: Enter clears the value.
              if (value) onValueChange("");
              close();
            } else if (e.key === "Enter" && open) choose(shown[active]);
            else if (e.key === "Escape" && open) close();
            else {
              // Tab takes the marked row of a typed text (spaces are no text), and the focus moves on as usual. The rows of a
              // server search can be those of an older text, also before the app says `loading`: a row without the text stays.
              if (e.key === "Tab" && open && key && !(onQueryChange && (loading || !finds(shown[active])))) choose(shown[active]);
              return props.onKeyDown?.(e);
            }
            e.preventDefault();
          }}
          end={<ChevronDown aria-hidden className={cn("transition-transform", open && "rotate-180")} />}
        />
        {name && <input type="hidden" name={name} value={value ?? ""} form={props.form} disabled={props.disabled} />}
      </div>
      {open && (
        <FieldList anchor={anchor} onClose={close} id={listId} role="listbox" aria-busy={loading || loadingMore || undefined} className="max-h-72">
          {loading ? (
            <div className="px-3 py-2 text-sm text-fg-3">{t(s.searching)}</div>
          ) : (
            shown.length === 0 && !create && <div className="px-3 py-2 text-sm text-fg-3">{t(s.noResults)}</div>
          )}
          {shown.map((o, i) => (
            <div
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              aria-setsize={more ? -1 : undefined}
              aria-disabled={o.disabled || undefined}
              data-highlighted={i === active ? "" : undefined}
              data-disabled={o.disabled ? "" : undefined}
              ref={i === active ? inView : undefined}
              className={cn(MENU_ITEM, o.disabled && o.description && "data-disabled:opacity-100")}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(o)}
            >
              {o.description ? (
                <span className="grid min-w-0">
                  <span className={o.disabled ? "opacity-50" : undefined}>{o.label}</span>
                  <span className="text-xs text-fg-3">{o.description}</span>
                </span>
              ) : (
                o.label
              )}
              {o.value === value && <Check aria-hidden className="absolute end-3 size-4" />}
            </div>
          ))}
          {matches.length > shown.length && <div className="px-3 py-2 text-sm text-fg-3">{t(s.typeToNarrow(matches.length - shown.length))}</div>}
          {more && !loading && (
            <div ref={setEnd} role="presentation" aria-hidden={!loadingMore} className={cn("px-3 py-2 text-sm text-fg-3", !loadingMore && "invisible")}>
              {t(s.loadingMore)}
            </div>
          )}
          {create && (
            <div
              id={`${listId}-${shown.length}`}
              role="option"
              aria-selected={false}
              data-highlighted={active === shown.length ? "" : undefined}
              ref={active === shown.length ? inView : undefined}
              className={MENU_ITEM}
              onMouseMove={() => setActive(shown.length)}
              onClick={() => {
                onCreate?.(create);
                close();
              }}
            >
              {t(s.addNew(create))}
            </div>
          )}
        </FieldList>
      )}
    </>
  );
}
