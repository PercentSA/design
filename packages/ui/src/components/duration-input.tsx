"use client";

import { useId, useState, type ComponentProps } from "react";
import { flushSync } from "react-dom";
import { cn } from "../lib/cn";
import { formatDuration, parseDuration } from "../lib/duration";
import { useStrings } from "../provider";
import { Input } from "./inputs";

/**
 * A time spent, as minutes. The text is read when the field loses the focus, and on Enter: "7:30", "7.5", "7,5", "730"
 * and "7" all work (see `parseDuration`), also with Arabic digits, and the field then shows "7:30". A text that cannot be
 * read, or is longer than `max`, stays with an error: `onValueChange` is not called, and a form does not submit.
 * `className` goes to the box around the field and its error.
 */
export function DurationInput({
  value,
  onValueChange,
  max = 1440,
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "type" | "max"> & {
  /** Minutes; null while the field is empty. */
  value: number | null;
  onValueChange: (minutes: number | null) => void;
  /** The longest duration, in minutes. Default 1440 (24 hours). */
  max?: number;
}) {
  const s = useStrings();
  const errorId = useId();
  const show = (minutes: number | null) => (minutes === null ? "" : formatDuration(minutes));
  const [draft, setDraft] = useState(show(value));
  const [bad, setBad] = useState(false);
  // The person has typed and the field still has the focus.
  const [typing, setTyping] = useState(false);
  // A value from outside (a reset, another record) replaces the text, but not while a person types it.
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (!typing) {
      setDraft(show(value));
      setBad(false);
    }
  }
  const message = bad ? s.durationError(formatDuration(max)) : "";
  /** False: the text cannot be read. */
  const read = () => {
    const text = draft.trim();
    const next = text === "" ? null : parseDuration(text, max);
    setBad(text !== "" && next === null);
    if (text !== "" && next === null) return false;
    setDraft(show(next));
    if (next !== value) onValueChange(next);
    return true;
  };
  return (
    <div className={cn("grid content-start gap-2.5", className)}>
      <Input
        {...props}
        ref={(el) => {
          el?.setCustomValidity(message);
          if (typeof props.ref === "function") return props.ref(el);
          if (props.ref) props.ref.current = el;
        }}
        dir="ltr"
        inputMode="decimal"
        autoComplete={props.autoComplete ?? "off"}
        value={draft}
        aria-invalid={bad ? true : props["aria-invalid"]}
        aria-describedby={[props["aria-describedby"], bad ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        onChange={(e) => {
          e.target.setCustomValidity("");
          setBad(false);
          setTyping(true);
          setDraft(e.target.value);
        }}
        onBlur={(e) => {
          // Only typed text is read: a value that the field only shows is not.
          if (typing && !props.readOnly) read();
          setTyping(false);
          props.onBlur?.(e);
        }}
        onKeyDown={(e) => {
          props.onKeyDown?.(e);
          if (e.key !== "Enter" || props.readOnly) return;
          // Read before a form submits; a text that cannot be read holds the form.
          let ok = true;
          flushSync(() => {
            ok = typing ? read() : !bad;
            if (ok) setTyping(false);
          });
          if (!ok) e.preventDefault();
          else e.currentTarget.select();
        }}
      />
      {bad && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
