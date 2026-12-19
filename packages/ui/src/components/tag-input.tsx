"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { searchKey } from "../saudi/normalize";
import { useStrings } from "../provider";
import { Autocomplete, type AutocompleteProps } from "./autocomplete";
import { Tag } from "./feedback";
import { fieldContext } from "./field";

export type TagInputProps = Pick<AutocompleteProps, "id" | "aria-describedby" | "aria-invalid" | "aria-label" | "aria-labelledby" | "disabled" | "placeholder" | "onBlur" | "suggestions" | "required"> & {
  values: string[];
  onValuesChange: (values: string[]) => void;
  /** The text typed and not yet added as a value (empty after an add). For an app that must not lose it on save. */
  onDraftChange?: (draft: string) => void;
  /** At this many values the text input is read-only (tell why in the field hint). */
  max?: number;
  /** Longest one value. */
  maxLength?: number;
  /** Posts one hidden input per value. */
  name?: string;
  className?: string;
};

// The same rule as the suggestion search: case, accents and Arabic letter forms do not count.
const same = (a: string, b: string) => searchKey(a) === searchKey(b);

/**
 * A field for a short list of free-text values with suggestions. Enter (no highlighted row), a chosen
 * suggestion, or leaving the field adds the draft; the values show as removable tags under the input.
 * Passes input props, so it works in `Field` as `Autocomplete` does.
 */
export function TagInput({ values, onValuesChange, onDraftChange, suggestions, max, maxLength, name, className, onBlur, ...props }: TagInputProps) {
  const s = useStrings();
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState("");
  const inputEl = useRef<HTMLInputElement | null>(null);
  const refocus = useRef(false);
  const field = useContext(fieldContext);
  const full = max !== undefined && values.length >= max;

  useEffect(() => {
    if (refocus.current) {
      refocus.current = false;
      inputEl.current?.focus();
    }
  }, [values]);
  // Required means at least one value: the native check sits on the text input only while the list is empty.
  const required = props.required ?? field?.required;

  const changeDraft = (text: string) => {
    setDraft(text);
    onDraftChange?.(text);
  };
  const add = (raw: string) => {
    const v = raw.trim();
    changeDraft("");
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
        onValueChange={changeDraft}
        suggestions={open}
        maxLength={maxLength}
        required={values.length > 0 ? false : required}
        aria-required={required || undefined}
        // At max the input is read-only, not disabled, so the keyboard focus stays; the list does not open.
        readOnly={full}
        openOnFocus
        onSuggestionSelect={(r) => add(r.value)}
        onKeyDown={(e) => {
          // Only an Enter with no highlighted row reaches here; an empty draft is left to submit the form.
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === "Enter" && draft.trim()) {
            e.preventDefault();
            add(draft);
          }
        }}
        onBlur={(e) => {
          // A move into the suggestion list, or the window losing focus, is not a leave.
          const list = document.getElementById(e.currentTarget.getAttribute("aria-controls") ?? "");
          if (!(e.relatedTarget && list?.contains(e.relatedTarget as Node)) && document.activeElement !== e.currentTarget) add(draft);
          onBlur?.(e);
        }}
      />
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((v, i) => (
            <Tag key={`${i}:${v}`} className="h-auto min-h-8 max-w-full py-1 [overflow-wrap:anywhere]" onRemove={props.disabled ? undefined : () => remove(i)}>
              {v}
            </Tag>
          ))}
        </div>
      )}
      {name && values.map((v, i) => <input key={`${i}:${v}`} type="hidden" name={name} value={v} disabled={props.disabled} />)}
      <span role="status" aria-live="polite" data-tag-input-status="" className="sr-only">
        {said}
      </span>
    </div>
  );
}
