"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { useStrings } from "../provider";
import { Autocomplete, type AutocompleteProps } from "./autocomplete";
import { Tag } from "./feedback";

export type TagInputProps = Pick<AutocompleteProps, "id" | "aria-describedby" | "aria-invalid" | "aria-label" | "aria-labelledby" | "disabled" | "placeholder" | "onBlur" | "suggestions"> & {
  values: string[];
  onValuesChange: (values: string[]) => void;
  /** At this many values the text input is disabled (tell why in the field hint). */
  max?: number;
  /** Longest one value. */
  maxLength?: number;
  /** Posts one hidden input per value. */
  name?: string;
  className?: string;
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * A field for a short list of free-text values with suggestions. Enter (no highlighted row), a chosen
 * suggestion, or leaving the field adds the draft; the values show as removable tags under the input.
 * Passes input props, so it works in `Field` as `Autocomplete` does.
 */
export function TagInput({ values, onValuesChange, suggestions, max, maxLength, name, className, onBlur, ...props }: TagInputProps) {
  const s = useStrings();
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState("");
  const inputEl = useRef<HTMLInputElement | null>(null);
  const refocus = useRef(false);
  const full = max !== undefined && values.length >= max;

  // The input is disabled at max: the focus can move only after the render that enables it.
  useEffect(() => {
    if (refocus.current && !inputEl.current?.disabled) {
      refocus.current = false;
      inputEl.current?.focus();
    }
  }, [values]);

  const add = (raw: string) => {
    const v = raw.trim();
    setDraft("");
    if (!v || full || values.some((x) => same(x, v))) return;
    onValuesChange([...values, v]);
    setSaid(s.tagAdded(v));
  };
  const remove = (i: number) => {
    refocus.current = true;
    onValuesChange(values.filter((_, k) => k !== i));
    setSaid(s.tagRemoved(values[i]!));
  };
  const open = suggestions.filter((r) => !values.some((x) => same(x, r.value)));

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Autocomplete
        {...props}
        ref={inputEl}
        value={draft}
        onValueChange={setDraft}
        suggestions={open}
        maxLength={maxLength}
        disabled={props.disabled || full}
        openOnFocus
        onSuggestionSelect={(r) => add(r.value)}
        onKeyDown={(e) => {
          // Only an Enter with no highlighted row reaches here; an empty draft is left to submit the form.
          if (e.key === "Enter" && draft.trim()) {
            e.preventDefault();
            add(draft);
          }
        }}
        onBlur={(e) => {
          // A move into the suggestion list, or the window losing focus, is not a leave.
          const to = e.relatedTarget as Element | null;
          if (!to?.closest?.('[role="listbox"]') && document.activeElement !== e.currentTarget) add(draft);
          onBlur?.(e);
        }}
      />
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((v, i) => (
            <Tag key={v} onRemove={props.disabled ? undefined : () => remove(i)}>
              {v}
            </Tag>
          ))}
        </div>
      )}
      {name && values.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <span role="status" aria-live="polite" data-tag-input-status="" className="sr-only">
        {said}
      </span>
    </div>
  );
}
