import { useState } from "react";
import {
  Calendar,
  CrInput,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  Field,
  FileDrop,
  IbanInput,
  ImageField,
  isNationalId,
  MoneyInput,
  NationalAddress,
  NationalIdInput,
  NumberInput,
  normalizePhone,
  OtpInput,
  parseAmount,
  parsePlate,
  periodOf,
  rangePreset,
  PeriodPicker,
  PhoneInput,
  PlateInput,
  saudiError,
  Stack,
  Text,
  TimeInput,
  todayPlain,
  useLang,
  VatInput,
  type DateRange,
  type NationalAddressValue,
  type Period,
  type PhoneCountryCode,
  type PlainDate,
} from "@percentsa/ui";
import { useT } from "~/lib/t";

// A stored number from outside the six countries: it shows no issue until it is edited.
const SAVED_PHONE = "+44 20 7946 0958";

export function PhoneInputExample() {
  const t = useT();
  const [draft, setDraft] = useState(SAVED_PHONE);
  const [country, setCountry] = useState<PhoneCountryCode>("SA");
  return (
    <Stack gap={3} className="w-full max-w-sm">
      <Field label={t("Mobile number", "رقم الجوال")}>
        <PhoneInput value={draft} onValueChange={setDraft} savedValue={SAVED_PHONE} country={country} onCountryChange={setCountry} />
      </Field>
      <Text size="sm" tone="subtle">
        {t("Stored as: ", "يُحفظ كالتالي: ")}
        <span dir="ltr">{draft === SAVED_PHONE ? SAVED_PHONE : (normalizePhone(draft, country) ?? "—")}</span>
      </Text>
    </Stack>
  );
}

export function PlateInputExample() {
  const t = useT();
  const [text, setText] = useState("");
  const plate = parsePlate(text);
  return (
    <Stack gap={3} className="w-full max-w-sm">
      <Field label={t("Car plate", "لوحة السيارة")}>
        <PlateInput value={text} onValueChange={setText} name="plate" />
      </Field>
      <Text size="sm" tone="subtle">
        {t("Stored as: ", "يُحفظ كالتالي: ")}
        <span dir="ltr">{plate.ok && !plate.empty ? `${plate.letters} ${plate.digits}` : "—"}</span>
      </Text>
    </Stack>
  );
}

export function OtpInputExample() {
  const t = useT();
  const [code, setCode] = useState("");
  return (
    <Stack gap={3}>
      <Text size="sm" tone="muted">{t("Enter the code we sent to your phone", "أدخل الرمز الذي أرسلناه إلى جوالك")}</Text>
      <OtpInput value={code} onValueChange={setCode} />
    </Stack>
  );
}

export function MoneyInputExample() {
  const t = useT();
  const [amount, setAmount] = useState("");
  const [adjustment, setAdjustment] = useState("-1250.50");
  return (
    <Stack gap={3} className="w-full max-w-xs">
      <Field label={t("Budget", "الميزانية")} hint={t("Arabic digits work too", "تعمل الأرقام العربية أيضًا")}>
        <MoneyInput value={amount} onValueChange={setAmount} />
      </Field>
      <Text size="sm" tone="subtle">parseAmount: {String(parseAmount(amount))}</Text>
      {/* `signed`: an amount below zero. */}
      <Field label={t("Adjustment", "التسوية")}>
        <MoneyInput signed value={adjustment} onValueChange={setAdjustment} />
      </Field>
    </Stack>
  );
}

/** Size lg for the main numbers of a till: 64 px with large digits. */
export function MoneyInputLargeExample() {
  const t = useT();
  const [amount, setAmount] = useState("128.50");
  const [quantity, setQuantity] = useState<number | null>(1);
  return (
    <Stack gap={3} className="w-full max-w-xs">
      <Field label={t("Amount received", "المبلغ المستلم")}>
        <MoneyInput size="lg" value={amount} onValueChange={setAmount} />
      </Field>
      <Field label={t("Quantity", "الكمية")}>
        <NumberInput size="lg" min={0} value={quantity} onValueChange={setQuantity} />
      </Field>
    </Stack>
  );
}

export function IbanInputExample() {
  const t = useT();
  const lang = useLang();
  const [iban, setIban] = useState("");
  const [touched, setTouched] = useState(false);
  return (
    <Field label="IBAN" error={touched ? saudiError("iban", iban, lang) : null} className="w-full max-w-sm">
      <IbanInput value={iban} onValueChange={setIban} onBlur={() => setTouched(true)} aria-label={t("IBAN", "الآيبان")} />
    </Field>
  );
}

export function IdInputsExample() {
  const t = useT();
  const lang = useLang();
  const [id, setId] = useState("");
  // The first digit names the ID (1 national ID, 2 iqama); all 10 digits are checked.
  const idError = id.length === 10 && !isNationalId(id) ? saudiError("nationalId", id, lang) : null;
  const idHint = idError ? null : id[0] === "1" ? t("National ID", "هوية وطنية") : id[0] === "2" ? t("Iqama", "إقامة") : null;
  const [cr, setCr] = useState("");
  const [vat, setVat] = useState("");
  return (
    <Stack gap={6} className="w-full max-w-sm">
      <Field label={t("National ID or iqama", "رقم الهوية أو الإقامة")} hint={idHint} error={idError}>
        <NationalIdInput value={id} onValueChange={setId} />
      </Field>
      <Field label={t("Commercial registration", "السجل التجاري")} error={cr.length === 10 ? saudiError("cr", cr, lang) : null}>
        <CrInput value={cr} onValueChange={setCr} />
      </Field>
      <Field label={t("VAT number", "الرقم الضريبي")} error={vat.length === 15 ? saudiError("vat", vat, lang) : null}>
        <VatInput value={vat} onValueChange={setVat} />
      </Field>
    </Stack>
  );
}

export function NationalAddressExample() {
  const lang = useLang();
  const [address, setAddress] = useState<NationalAddressValue>({});
  const errors = {
    building: saudiError("building", address.building ?? "", lang),
    postalCode: saudiError("postalCode", address.postalCode ?? "", lang),
    additional: saudiError("additional", address.additional ?? "", lang),
    shortAddress: saudiError("shortAddress", address.shortAddress ?? "", lang),
  };
  return <NationalAddress value={address} onValueChange={setAddress} errors={errors} required className="w-full max-w-2xl" />;
}

export function FileDropExample() {
  const t = useT();
  return (
    <Field label={t("Attachments", "المرفقات")} className="w-full max-w-md">
      <FileDrop name="files" accept=".pdf,image/*" multiple maxSizeMb={5} />
    </Field>
  );
}

export function ImageFieldExample() {
  const t = useT();
  const [logo, setLogo] = useState<string | null>(null);
  return (
    <Field label={t("Store logo", "شعار المتجر")} hint={t("Square, PNG or JPG", "مربع، بصيغة PNG أو JPG")} className="w-full max-w-md">
      <ImageField
        value={logo}
        onValueChange={setLogo}
        // A real app sends the file to its storage and returns the file's URL.
        upload={(file) => new Promise((done) => setTimeout(() => done(URL.createObjectURL(file)), 800))}
        alt={t("Store logo", "شعار المتجر")}
        aspect="1 / 1"
        name="logo"
      />
    </Field>
  );
}

export function CalendarExample() {
  const [day, setDay] = useState<PlainDate | null>("2026-02-18");
  return (
    <Stack gap={3}>
      <Calendar value={day} onValueChange={setDay} defaultCalendar="hijri" />
      <Text size="sm" tone="subtle" dir="ltr">value: {day}</Text>
    </Stack>
  );
}

/** `capture` opens the camera of a phone in place of its file list: "environment" is the back camera. */
export function FileDropCameraExample() {
  const t = useT();
  return (
    <Field label={t("Photo of the bill", "صورة الفاتورة")} className="w-full max-w-md">
      <FileDrop name="bill" accept="image/*" capture="environment" />
    </Field>
  );
}

export function DatePickerExample() {
  const t = useT();
  const [day, setDay] = useState<PlainDate | null>(null);
  return (
    <Field label={t("Start date", "تاريخ البدء")} className="w-full max-w-xs">
      <DatePicker value={day} onValueChange={setDay} onClear={() => setDay(null)} name="start" />
    </Field>
  );
}

export function TimeInputExample() {
  const t = useT();
  const [time, setTime] = useState<string | null>("09:00");
  return (
    <Stack gap={3}>
      <Field label={t("Opens at", "يفتح الساعة")}>
        <TimeInput value={time} onValueChange={setTime} name="opens" />
      </Field>
      <Text size="sm" tone="subtle" dir="ltr">value: {time}</Text>
      <Field label={t("Closes at (24 hours)", "يغلق الساعة (24 ساعة)")}>
        <TimeInput value={time} onValueChange={setTime} hourCycle="h23" />
      </Field>
    </Stack>
  );
}

/** It sends a value only when the date and the time are both set. */
export function DateTimePickerExample() {
  const t = useT();
  const [value, setValue] = useState<{ date: PlainDate; time: string } | null>(null);
  return (
    <Stack gap={3}>
      <Field label={t("Appointment", "الموعد")}>
        <DateTimePicker value={value} onValueChange={setValue} name="at" />
      </Field>
      <Text size="sm" tone="subtle" dir="ltr">value: {value ? `${value.date}T${value.time}` : "—"}</Text>
    </Stack>
  );
}

/** mode="range": the first click sets the start, the second the end (they swap when the end is earlier); a third starts again. */
export function CalendarRangeExample() {
  const [range, setRange] = useState<DateRange>({ from: "2026-02-10", to: "2026-02-18" });
  return (
    <Stack gap={3}>
      <Calendar mode="range" value={range} onValueChange={setRange} fixedCalendar />
      <Text size="sm" tone="subtle" dir="ltr">
        value: {JSON.stringify(range)}
      </Text>
    </Stack>
  );
}

/** Two date fields side by side while each has 9rem, else one below the other. `size="sm"` is the height of a toolbar button. */
export function DatePickerPairExample() {
  const t = useT();
  const [from, setFrom] = useState<PlainDate | null>(null);
  const [to, setTo] = useState<PlainDate | null>(null);
  return (
    <div className="grid w-full max-w-md grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
      <Field label={t("From", "من")}>
        <DatePicker value={from} onValueChange={setFrom} />
      </Field>
      <Field label={t("To", "إلى")}>
        <DatePicker value={to} onValueChange={setTo} />
      </Field>
      <DatePicker size="sm" aria-label={t("Due date", "تاريخ الاستحقاق")} value={to} onValueChange={setTo} className="w-44" />
    </div>
  );
}

export function PeriodPickerExample() {
  const [period, setPeriod] = useState<Period>(() => periodOf("month", todayPlain()));
  return (
    <Stack gap={3}>
      <PeriodPicker value={period} onValueChange={setPeriod} />
      <Text size="sm" tone="muted" dir="ltr" className="font-mono">{`${period.from} – ${period.to}`}</Text>
    </Stack>
  );
}

/** A report period: presets in the custom range, a week that starts on Saturday, and a cleared range that goes back to the report's default. */
export function PeriodPickerReportExample() {
  const [period, setPeriod] = useState<Period>(() => ({ kind: "custom", ...rangePreset("last7Days", todayPlain()) }) as Period);
  return (
    <Stack gap={3}>
      <PeriodPicker value={period} onValueChange={setPeriod} presets={["today", "yesterday", "last7Days", "last30Days"]} weekStart={6} clearTo={periodOf("year", todayPlain())} />
      <Text size="sm" tone="muted" dir="ltr" className="font-mono">{`${period.from} – ${period.to}`}</Text>
    </Stack>
  );
}

/** A list filter: a preset closes the popover; a single day is a valid filter too ("From 12/09/2026"). */
export function DateRangePickerExample() {
  const t = useT();
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  return (
    <Field label={t("Order date", "تاريخ الطلب")} className="w-full max-w-xs">
      <DateRangePicker value={range} onValueChange={setRange} />
    </Field>
  );
}

/** `kinds` can add a day and a week. A week is 7 days from `weekStart` (0 Sunday … 6 Saturday). */
export function PeriodPickerDayExample() {
  const [period, setPeriod] = useState<Period>(() => periodOf("week", todayPlain()));
  return (
    <Stack gap={3}>
      <PeriodPicker value={period} onValueChange={setPeriod} kinds={["day", "week", "month"]} />
      <Text size="sm" tone="muted" dir="ltr" className="font-mono">{`${period.from} – ${period.to}`}</Text>
    </Stack>
  );
}
