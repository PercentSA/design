"use client";

import { useContext, useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, Minus, Plus, Search } from "lucide-react";
import { unstable_OneTimePasswordField as Otp } from "radix-ui";
import { cn } from "../lib/cn";
import { useLang, useStrings } from "../provider";
import { toWesternDigits } from "../saudi/digits";
import { RiyalSign } from "../saudi/money";
import { compareDecimal, normalizeDecimal, normalizeDigits, normalizeIban, normalizeSignedAmount, parseAmount, plainNumber, stepNumber, ungroup, westernMarks } from "../saudi/normalize";
import { formatIban } from "../saudi/validators";
import { GCC_PHONE_COUNTRIES, getPhoneCountry, getPhoneIssue, type PhoneCountryCode } from "../saudi/phone";
import { phoneIssueMessage } from "../saudi/errors";
import { lineCellScope, useFieldControl, useFieldLabelId } from "./field";
import { Input, InputBox, Select } from "./inputs";

type InputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type" | "start" | "end">;
const ADORN_BTN =
  "grid size-(--p-control-h-xs) place-items-center rounded-control text-fg-3 transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

/**
 * For inputs that reformat as you type: returns clean(text) and writes show(clean(text)) into the input now,
 * so React finds nothing to change and the caret stays after the same kept character. `show` may only add spaces.
 * An edit that would push kept characters past the limit of `clean` is refused: `prev` and the caret stay.
 */
export function reformat(input: HTMLInputElement, prev: string, clean: (raw: string) => string, show = (value: string) => value) {
  const raw = input.value;
  const caret = input.selectionStart;
  const value = clean(raw);
  // The two sides cleaned apart keep more than the whole: the limit cut a character.
  if (caret != null && clean(raw.slice(0, caret)).length + clean(raw.slice(caret)).length > value.length) {
    const old = show(prev);
    input.value = old;
    const at = Math.max(0, caret - (raw.length - old.length));
    input.setSelectionRange(at, at);
    return prev;
  }
  const text = show(value);
  if (text === raw) return value;
  input.value = text;
  if (caret != null && input === input.ownerDocument.activeElement) {
    let kept = clean(raw.slice(0, caret)).length;
    let i = 0;
    while (kept > 0 && i < text.length) if (text[i++] !== " ") kept--;
    input.setSelectionRange(i, i);
  }
  return value;
}

/**
 * A paste or a drop into a number field, before `reformat`: the whole new text must be one plain number, else the field
 * keeps `prev` and this returns false. Signs and grouping go, so that `clean` cannot read them as other digits.
 */
function pasteNumber(e: ChangeEvent<HTMLInputElement>, prev: string, terms: Parameters<typeof plainNumber>[1]) {
  const type = (e.nativeEvent as InputEvent).inputType;
  if (type !== "insertFromPaste" && type !== "insertFromDrop") return true;
  const input = e.target;
  const raw = input.value;
  const number = plainNumber(raw, terms);
  if (number === null) {
    const at = Math.max(0, (input.selectionStart ?? raw.length) - (raw.length - prev.length));
    input.value = prev;
    input.setSelectionRange(at, at);
    return false;
  }
  // Unchanged text keeps its caret.
  if (number !== raw) input.value = number;
  return true;
}

/**
 * The change of a number field: the paste check, then `reformat`. A typed comma shows as "." at once, so the field remembers
 * that its "." was a comma: when the third digit follows, "10,000" is ten thousand and not 10.00.
 */
function useNumberChange(prev: string, terms: Parameters<typeof plainNumber>[1], clean: (raw: string) => string) {
  // `comma`: the "." of `value` was typed as a comma. `grouped`: a comma already proved to group thousands.
  const memory = useRef<{ value: string; comma: boolean; grouped: boolean } | null>(null);
  // A value from outside has no memory.
  useEffect(() => {
    if (memory.current?.value !== prev) memory.current = null;
  }, [prev]);
  /** The new text, or null when a paste was refused. */
  return (e: ChangeEvent<HTMLInputElement>) => {
    if (!pasteNumber(e, prev, terms)) return null;
    const input = e.target;
    const { inputType, data } = e.nativeEvent as InputEvent;
    const pasted = inputType === "insertFromPaste" || inputType === "insertFromDrop";
    const before = !pasted && memory.current?.value === prev ? memory.current : null;
    const raw = westernMarks(input.value);
    // The "." is the old comma, unless the only "." now is one that was just typed.
    const comma = !!before?.comma && !((data === "." || data === "٫") && raw.indexOf(".") === raw.lastIndexOf("."));
    const text = comma ? raw.replace(".", ",") : raw;
    const joined = ungroup(text, terms.scale <= 2 || !!before?.grouped);
    const join = joined !== text;
    if (join) {
      const caret = input.selectionStart;
      input.value = joined;
      if (caret != null) {
        const at = caret - Math.min(text.length - joined.length, text.slice(0, caret).split(",").length - 1);
        input.setSelectionRange(at, at);
      }
    }
    const shown = join ? joined : raw;
    const value = reformat(input, prev, clean);
    memory.current = {
      value,
      comma: value.includes(".") && ((comma && !join) || (shown.includes(",") && !shown.includes("."))),
      grouped: (!!before?.grouped || join) && /^-?\d{4}/.test(value),
    };
    return value;
  };
}

export function PasswordInput(props: Omit<ComponentProps<"input">, "type" | "size">) {
  const s = useStrings();
  const [shown, setShown] = useState(false);
  return (
    <Input
      type={shown ? "text" : "password"}
      autoComplete="current-password"
      end={
        <button type="button" className={ADORN_BTN} aria-label={shown ? s.hidePassword : s.showPassword} onClick={() => setShown(!shown)}>
          {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </button>
      }
      {...props}
      className={cn("pe-1.5", props.className)}
    />
  );
}

/** The defaults of a search field: type, key hint, icon, and the name "Search" only when no Field label and no aria-labelledby names it (aria-label would hide those). Shared by `SearchInput` and the suggestions field of `FilterBar`. */
export function useSearchInputProps<P extends Omit<ComponentProps<"input">, "size">>(props: P) {
  const s = useStrings();
  const named = useFieldLabelId() || props["aria-labelledby"];
  return { type: "search", enterKeyHint: "search", "aria-label": named ? undefined : s.search, start: <Search aria-hidden />, ...props } as const;
}

export function SearchInput(props: Omit<ComponentProps<"input">, "type" | "size">) {
  return <Input {...useSearchInputProps(props)} />;
}

/** Number with step buttons. Accepts Arabic digits; `value` is null while the field is empty. `format` shows a set value ("05"). */
export function NumberInput({
  value,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  format = String,
  disabled,
  ...props
}: Omit<InputProps, "min" | "max" | "step"> & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
}) {
  const s = useStrings();
  const [draft, setDraft] = useState(value == null ? "" : format(value));
  // Follow changes from outside (a reset) without fighting the draft while typing "1.".
  useEffect(() => {
    if (parseAmount(draft) !== value) setDraft(value == null ? "" : format(value));
  }, [value]);
  const change = useNumberChange(draft, { scale: 2, negative: min < 0 }, (raw) => normalizeSignedAmount(raw, min < 0));
  const stepButton = cn(ADORN_BTN, props.size === "lg" && "size-12 [&_:where(svg:not([data-riyal]))]:size-6");
  // At a limit the step button stays focusable (aria-disabled): a disabled button would drop focus.
  const atMin = (value ?? 0) <= min;
  const atMax = (value ?? 0) >= max;
  const set = (direction: 1 | -1) => {
    const v = stepNumber(value ?? 0, step, direction, { min, max });
    setDraft(format(v));
    onValueChange(v);
  };
  return (
    <Input
      {...props}
      dir="ltr"
      inputMode="decimal"
      value={draft}
      disabled={disabled}
      className={cn("ps-1.5 pe-1.5 [&_input]:text-center", props.className)}
      onChange={(e) => {
        const d = change(e);
        if (d === null) return;
        setDraft(d);
        onValueChange(parseAmount(d));
      }}
      start={
        <button type="button" className={stepButton} aria-label={s.decrease} disabled={disabled || props.readOnly} aria-disabled={atMin || undefined} onClick={() => !atMin && set(-1)}>
          <Minus aria-hidden />
        </button>
      }
      end={
        <button type="button" className={stepButton} aria-label={s.increase} disabled={disabled || props.readOnly} aria-disabled={atMax || undefined} onClick={() => !atMax && set(1)}>
          <Plus aria-hidden />
        </button>
      }
    />
  );
}

/** A number with its unit (a time, a size) in one box. `onValueChange` gets the number and the unit together. */
export function UnitInput({
  unit,
  units,
  unitLabel,
  onValueChange,
  className,
  disabled,
  ...props
}: Omit<ComponentProps<typeof NumberInput>, "onValueChange" | "size"> & {
  unit: string;
  units: { value: string; label: string }[];
  /** Accessible name of the unit menu. */
  unitLabel: string;
  onValueChange: (value: number | null, unit: string) => void;
}) {
  const selectId = useId();
  return (
    <div
      className={cn(
        "flex h-(--p-control-h) w-full min-w-0 items-center rounded-field border border-line-strong bg-field transition-colors hover:border-fg-3 has-[[aria-invalid=true]]:border-danger has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-fg",
        // The number box and the unit menu dim themselves when disabled: no dimming here.
        disabled && "cursor-not-allowed",
        className,
      )}
    >
      <NumberInput
        {...props}
        disabled={disabled}
        onValueChange={(v) => onValueChange(v, unit)}
        className="h-full flex-1 border-0 bg-transparent hover:border-0 has-[input:focus-visible]:outline-0"
      />
      <Select
        id={selectId}
        aria-label={unitLabel}
        value={unit}
        disabled={disabled || props.readOnly}
        onValueChange={(u) => onValueChange(props.value, u)}
        options={units}
        className="h-full w-auto shrink-0 rounded-s-none border-0 border-s border-line-strong bg-transparent hover:border-line-strong"
      />
    </div>
  );
}

/**
 * A decimal quantity and its unit in one box, as text (a `numeric` column): the text form of `UnitInput`. `value` is text, never a number.
 * The unit gives the scale: 0 decimals for a unit with `wholeOnly`, else 3. A unit change keeps the typed text and does not call
 * `onValueChange` (the next typed edit takes the new scale); a value with more significant decimals than the unit allows (trailing zeros do not count) is marked invalid, as one
 * outside `min` and `max` (texts too). One unit shows as text with no choice; no units show no unit part.
 * `unitName` names the unit in a form post.
 */
export function QuantityInput({
  unit,
  units,
  unitName,
  onUnitChange,
  className,
  ...props
}: Omit<ComponentProps<typeof DecimalInput>, "scale" | "size"> & {
  unit: string;
  onUnitChange: (unit: string) => void;
  units: { value: string; label: ReactNode; wholeOnly: boolean }[];
  unitName?: string;
}) {
  const s = useStrings();
  const selectId = useId();
  const suffix = useContext(lineCellScope)?.suffix;
  const scale = units.find((u) => u.value === unit)?.wholeOnly ? 0 : 3;
  const tooFine = (props.value.split(".")[1] ?? "").replace(/0+$/, "").length > scale;
  const locked = props.disabled || props.readOnly;
  return (
    <div
      className={cn(
        "flex h-(--p-control-h) w-full min-w-0 items-center rounded-field border border-line-strong bg-field transition-colors hover:border-fg-3 has-[[aria-invalid=true]]:border-danger has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-fg",
        props.disabled && "cursor-not-allowed",
        className,
      )}
    >
      <DecimalInput
        {...props}
        scale={scale}
        aria-invalid={tooFine ? true : props["aria-invalid"]}
        className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent hover:border-0 focus-visible:outline-0"
      />
      {units.length > 1 ? (
        <Select
          id={selectId}
          name={unitName}
          aria-label={suffix ? `${s.unit}, ${suffix}` : s.unit}
          value={unit}
          disabled={locked}
          onValueChange={onUnitChange}
          options={units}
          className="h-full w-auto shrink-0 rounded-s-none border-0 border-s border-line-strong bg-transparent hover:border-line-strong"
        />
      ) : units.length === 1 ? (
        <>
          <span className="shrink-0 border-s border-line-strong px-3 text-fg-2 whitespace-nowrap">{units[0].label}</span>
          {unitName && <input type="hidden" name={unitName} value={unit} form={props.form} disabled={props.disabled} />}
        </>
      ) : null}
    </div>
  );
}

/**
 * A decimal number as text, for prices and quantities (a `numeric` column): the value is never a `number`, and the app sends it as text.
 * `scale` is the number of decimals (0 to 4); `min` and `max` are texts too and are compared without floats. No minus sign.
 * Arabic and Persian digits and the Arabic decimal mark are accepted; a leading "." gets its 0 and a trailing "." goes on blur.
 * `start` is a sign or a unit before the number.
 */
export function DecimalInput({
  value,
  onValueChange,
  scale,
  min,
  max,
  ...props
}: Omit<InputProps, "min" | "max" | "inputMode"> & { value: string; onValueChange: (text: string) => void; scale: 0 | 1 | 2 | 3 | 4; min?: string; max?: string; start?: ReactNode }) {
  const outside = value !== "" && value !== "." && ((min !== undefined && compareDecimal(value, min) < 0) || (max !== undefined && compareDecimal(value, max) > 0));
  const change = useNumberChange(value, { scale }, (raw) => normalizeDecimal(raw, scale));
  return (
    <Input
      {...props}
      dir="ltr"
      inputMode={scale === 0 ? "numeric" : "decimal"}
      autoComplete={props.autoComplete ?? "off"}
      // With a sign the whole box is left to right, as in MoneyInput: the sign stays before the number in Arabic too.
      className={cn(props.start && "[direction:ltr]", props.className)}
      aria-invalid={outside ? true : props["aria-invalid"]}
      value={value}
      onChange={(e) => {
        const text = change(e);
        if (text !== null) onValueChange(text);
      }}
      onBlur={(e) => {
        // A lone "." is no number; a leading "." gets its 0, a trailing "." goes.
        const done = value === "." ? "" : value.replace(/^\./, "0.").replace(/\.$/, "");
        if (done !== value) onValueChange(done);
        props.onBlur?.(e);
      }}
    />
  );
}

// A scanner sends a key every few milliseconds; a person types slower.
const SCAN_KEY_GAP = 30;
const SCAN_END = 80;
const SCAN_MIN = 4;

/**
 * A field for a barcode scanner. Enter, or a fast series of keys (at most 30 ms apart, at least 4 characters) that stops,
 * ends a scan (so does a paste of 4 or more characters): `onScan` gets the code, the field clears and keeps the focus. Enter never submits the form around it.
 */
export function ScanInput({ onScan, ...props }: Omit<InputProps, "defaultValue"> & { onScan: (code: string) => void }) {
  const [text, setText] = useState("");
  const live = useRef({ text: "", fast: true, last: 0, timer: 0 as ReturnType<typeof setTimeout> | 0 });
  const send = useRef(onScan);
  send.current = onScan;
  useEffect(() => () => clearTimeout(live.current.timer || undefined), []);
  const scan = () => {
    const code = live.current.text.trim();
    clearTimeout(live.current.timer || undefined);
    live.current = { text: "", fast: true, last: 0, timer: 0 };
    setText("");
    if (code) send.current(code);
  };
  return (
    <Input
      {...props}
      dir="ltr"
      spellCheck={false}
      autoComplete="off"
      value={text}
      onChange={(e) => {
        const l = live.current;
        const next = toWesternDigits(e.target.value);
        const now = performance.now();
        if (!l.text) l.fast = true;
        else if (now - l.last > SCAN_KEY_GAP) l.fast = false;
        l.last = now;
        l.text = next;
        setText(next);
        clearTimeout(l.timer || undefined);
        l.timer = setTimeout(() => {
          if (l.fast && l.text.length >= SCAN_MIN) scan();
        }, SCAN_END);
      }}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        if (e.key !== "Enter") return;
        e.preventDefault();
        scan();
      }}
    />
  );
}

/**
 * Amount in riyals. `value` is the draft text (Western digits, "."); read the number with parseAmount(). `signed` allows an amount below zero.
 * While the field has no focus it shows "1,250,000.50"; the input's value, and what a form posts, stay "1250000.50".
 */
export const MoneyInput = ({ value, onValueChange, signed = false, ...props }: InputProps & { value: string; onValueChange: (draft: string) => void; signed?: boolean }) => {
  const change = useNumberChange(value, { scale: 2, currency: true, negative: signed }, (raw) => normalizeSignedAmount(raw, signed));
  const grouped = value.replace(/^(-?)(\d{4,})/, (_, sign: string, whole: string) => sign + whole.replace(/\B(?=(\d{3})+$)/g, ","));
  return (
    <InputBox
      {...props}
      shown={grouped === value ? null : grouped}
      dir="ltr"
      // The number pad of a phone may have no minus key.
      inputMode={signed ? "text" : "decimal"}
      autoComplete={props.autoComplete ?? "off"}
      value={value}
      onChange={(e) => {
        const draft = change(e);
        if (draft !== null) onValueChange(draft);
      }}
      start={<RiyalSign label={useStrings().riyal} className="text-fg" />}
      // The whole box is left to right, so the Riyal sign stays left of the number in Arabic too.
      className={cn("[direction:ltr]", props.className)}
    />
  );
};

/** Saudi IBAN, shown in groups of 4. `onValueChange` gets the compact value ("SA03…"). */
export const IbanInput = ({ value, onValueChange, ...props }: InputProps & { value: string; onValueChange: (iban: string) => void }) => (
  <Input
    placeholder="SA00 0000 0000 0000 0000 0000"
    {...props}
    dir="ltr"
    autoComplete={props.autoComplete ?? "off"}
    spellCheck={false}
    value={formatIban(value)}
    onChange={(e) => onValueChange(reformat(e.target, value, normalizeIban, formatIban))}
    className={cn("font-mono uppercase", props.className)}
  />
);

function DigitsInput({ length, value, onValueChange, ...props }: InputProps & { length: number; value: string; onValueChange: (digits: string) => void }) {
  return (
    <Input
      {...props}
      dir="ltr"
      inputMode="numeric"
      autoComplete={props.autoComplete ?? "off"}
      value={value}
      onChange={(e) => onValueChange(reformat(e.target, value, (raw) => normalizeDigits(raw, length)))}
      className={cn("font-mono tracking-wider", props.className)}
    />
  );
}

type DigitsProps = InputProps & { value: string; onValueChange: (digits: string) => void };
/** National ID or iqama number (10 digits). Check with isNationalId(), or getSaudiIdType() for "citizen" / "resident". */
export const NationalIdInput = (p: DigitsProps) => <DigitsInput length={10} {...p} />;
/** Commercial registration number (10 digits). */
export const CrInput = (p: DigitsProps) => <DigitsInput length={10} {...p} />;
/** VAT registration number (15 digits). */
export const VatInput = (p: DigitsProps) => <DigitsInput length={15} {...p} />;
export { DigitsInput };

/** One box per digit; pasting or SMS autofill fills all. Digits read left to right in Arabic too. */
export function OtpInput({
  length = 6,
  className,
  ...props
}: Omit<ComponentProps<typeof Otp.Root>, "children" | "dir"> & { length?: number }) {
  const s = useStrings();
  const labelledBy = useFieldLabelId();
  const field = useFieldControl({ id: undefined as string | undefined, "aria-describedby": props["aria-describedby"], "aria-invalid": props["aria-invalid"] });
  return (
    <Otp.Root
      dir="ltr"
      validationType="none"
      sanitizeValue={(v) => toWesternDigits(v).replace(/\D/g, "")}
      autoComplete="one-time-code"
      // Radix reads dir for arrow keys but does not render it; the class sets the box order.
      className={cn("flex min-w-0 gap-2 [direction:ltr]", className)}
      aria-labelledby={props["aria-label"] ? undefined : labelledBy}
      {...props}
      aria-describedby={field["aria-describedby"]}
    >
      {Array.from({ length }, (_, i) => (
        <Otp.Input
          key={i}
          // The field label points at the first box (a click on it starts there); the group carries the name.
          id={i === 0 ? field.id : undefined}
          inputMode="numeric"
          aria-label={s.otpDigit(i + 1, length)}
          aria-invalid={field["aria-invalid"]}
          // Radix checks typed characters only for its own validation types, so digits are kept here.
          // A refused key is default-prevented, which makes Radix skip its handler.
          onChange={(e) => {
            const d = toWesternDigits(e.target.value).replace(/\D/g, "");
            if (e.target.value && !d) e.preventDefault();
            else e.target.value = d;
          }}
          // In a filled box whose digit is not selected, Radix writes the raw key into the next box without onChange.
          onKeyDown={(e) => {
            const t = e.currentTarget;
            const filled = t.value && !(t.selectionStart === 0 && (t.selectionEnd ?? 0) > 0);
            if (filled && e.key.length === 1 && !/[0-9]/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
          }}
          className="h-12 w-12 min-w-0 rounded-field border border-line-strong bg-field text-center font-mono text-xl text-fg transition-colors hover:border-fg-3 focus-visible:border-fg aria-invalid:border-danger"
        />
      ))}
      <Otp.HiddenInput />
    </Otp.Root>
  );
}

/**
 * GCC phone number with a country menu. `value` is the raw draft (Arabic digits, spaces, +code allowed);
 * store normalizePhone(value, country). Shows what to fix after the field loses focus.
 * With a `name`, the form also posts the country code as `countryName` (default `${name}-country`).
 */
export function PhoneInput({
  value,
  onValueChange,
  country,
  onCountryChange,
  countryName,
  savedValue,
  savedCountry,
  className,
  ...props
}: InputProps & {
  value: string;
  /** The stored number: while `value` equals it, no issue shows (a stored number outside the six countries stays quiet until it is edited). */
  savedValue?: string;
  /** The stored country, used with `savedValue`: no issue shows while the text and the country both equal the stored ones. Without it, only the text counts. */
  savedCountry?: PhoneCountryCode;
  onValueChange: (draft: string) => void;
  country: PhoneCountryCode;
  onCountryChange: (code: PhoneCountryCode) => void;
  countryName?: string;
}) {
  const s = useStrings();
  const lang = useLang();
  const selectId = useId();
  const issueId = useId();
  const [touched, setTouched] = useState(false);
  const c = getPhoneCountry(country);
  const saved = value === savedValue && (savedCountry === undefined || country === savedCountry);
  const issue = touched && !saved ? getPhoneIssue(value, c) : null;
  const countryField = countryName ?? (props.name && `${props.name}-country`);
  return (
    <div className={cn("grid content-start gap-2.5", className)}>
      {/* A phone number reads left to right in both languages: the country code first (left), then the number. */}
      <div className="flex gap-2" dir="ltr">
        {/* A plain input, so the country posts without JavaScript too (the menu needs JavaScript). */}
        {countryField && <input type="hidden" name={countryField} value={country} form={props.form} disabled={props.disabled} />}
        <Select
          id={selectId}
          aria-label={s.country}
          value={country}
          onValueChange={(code) => onCountryChange(code as PhoneCountryCode)}
          disabled={props.disabled}
          // Radix puts the page dir on the trigger; the class keeps "SA +966 ⌄" as in English. The list keeps the page dir.
          className="w-auto shrink-0 [direction:ltr]"
          valueText={<span dir="ltr">{c.code} +{c.dialCode}</span>}
          // dir="ltr" isolates the code, so Arabic shows "(+966)", not "(966+)".
          options={GCC_PHONE_COUNTRIES.map((g) => ({
            value: g.code,
            label: (
              <>
                {s.countries[g.code]} <span dir="ltr">(+{g.dialCode})</span>
              </>
            ),
          }))}
        />
        <Input
          {...props}
          type="tel"
          inputMode="tel"
          autoComplete={props.autoComplete ?? "tel"}
          dir="ltr"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onBlur={(e) => {
            setTouched(true);
            props.onBlur?.(e);
          }}
          aria-invalid={issue ? true : props["aria-invalid"]}
          aria-describedby={[props["aria-describedby"], issue ? issueId : undefined].filter(Boolean).join(" ") || undefined}
        />
      </div>
      {issue && (
        <p id={issueId} className="text-sm text-danger">
          {phoneIssueMessage(issue, lang, s)}
        </p>
      )}
    </div>
  );
}
