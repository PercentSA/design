import { useState } from "react";
import { ArrowRight, Bell, Bold, Italic, LayoutGrid, Link2, Plus, Table2, ThumbsUp, Trash2 } from "lucide-react";
import { BackToTop, Button, ButtonGroup, CopyButton, Inline, Kbd, Money, SegmentedControl, Stack, Toggle, ToggleGroup } from "@percentsa/ui";
import { useT } from "~/lib/t";

export function ButtonVariants() {
  const t = useT();
  return (
    <Inline gap={3}>
      <Button>{t("Start a project", "ابدأ مشروعًا")}</Button>
      <Button variant="secondary">{t("See our work", "شاهد أعمالنا")}</Button>
      <Button variant="ghost">{t("Cancel", "إلغاء")}</Button>
      <Button variant="danger">
        <Trash2 aria-hidden />
        {t("Delete", "حذف")}
      </Button>
      <Button variant="link">{t("Read more", "اقرأ المزيد")}</Button>
    </Inline>
  );
}

export function ButtonSizes() {
  const t = useT();
  return (
    <Inline gap={3}>
      <Button size="sm">{t("Small", "صغير")}</Button>
      <Button>{t("Medium", "متوسط")}</Button>
      <Button size="lg">{t("Large", "كبير")}</Button>
    </Inline>
  );
}

/** Size xl for the main actions of a till: 64 px in every density. A pressed secondary button marks the chosen one; a quiet `Kbd` names a key on any colour. */
export function ButtonXlExample() {
  const t = useT();
  const [method, setMethod] = useState("card");
  return (
    <Stack gap={3} className="w-full items-start">
      <Inline gap={3}>
        {[
          ["cash", t("Cash", "نقدًا")],
          ["card", t("Card", "بطاقة")],
        ].map(([value, label]) => (
          <Button key={value} size="xl" variant="secondary" aria-pressed={method === value} onClick={() => setMethod(value!)}>
            {label}
          </Button>
        ))}
        <Button size="xl" variant="secondary" iconOnly aria-label={t("Add", "إضافة")}>
          <Plus aria-hidden />
        </Button>
      </Inline>
      <Button size="xl">
        {t("Pay", "ادفع")}
        <Money amount={128.5} decimals={2} />
        <Kbd tone="quiet">F9</Kbd>
      </Button>
    </Stack>
  );
}

/** `data-density="touch"` on a counter tablet: on a touch screen the small controls grow to 44 px (a mouse keeps the compact sizes). */
export function ButtonTouchExample() {
  const t = useT();
  return (
    <Stack gap={3} data-density="touch" className="w-full">
      <Inline gap={3}>
        <Button size="sm">{t("Hold", "تعليق")}</Button>
        <Button size="sm" variant="secondary">
          {t("Discount", "خصم")}
        </Button>
        <Button size="sm" variant="ghost" iconOnly aria-label={t("Add", "إضافة")}>
          <Plus aria-hidden />
        </Button>
        <Toggle aria-label={t("Bold", "عريض")}>
          <Bold aria-hidden />
        </Toggle>
        <SegmentedControl
          aria-label={t("Price list", "قائمة الأسعار")}
          value="retail"
          onValueChange={() => {}}
          options={[
            { value: "retail", label: t("Retail", "مفرد") },
            { value: "wholesale", label: t("Wholesale", "جملة") },
          ]}
        />
      </Inline>
    </Stack>
  );
}

export function ButtonStates() {
  const t = useT();
  const [loading, setLoading] = useState(false);
  return (
    <Inline gap={3}>
      <Button loading={loading} onClick={() => (setLoading(true), setTimeout(() => setLoading(false), 1500))}>
        {t("Send message", "أرسل الرسالة")}
      </Button>
      <Button disabled>{t("Disabled", "معطّل")}</Button>
      <Button variant="secondary" iconOnly aria-label={t("Add", "إضافة")}>
        <Plus aria-hidden />
      </Button>
      <Button asChild variant="secondary">
        <a href="#contact">
          {t("Talk to us", "تحدّث معنا")}
          <ArrowRight aria-hidden className="rtl:-scale-x-100" />
        </a>
      </Button>
    </Inline>
  );
}

export function ButtonGroupExample() {
  const t = useT();
  return (
    <ButtonGroup aria-label={t("Project actions", "إجراءات المشروع")}>
      <Button variant="secondary">{t("Edit", "تعديل")}</Button>
      <Button variant="secondary">{t("Share", "مشاركة")}</Button>
      <Button>{t("Publish", "نشر")}</Button>
    </ButtonGroup>
  );
}

export function ToggleExample() {
  const t = useT();
  return (
    <Inline gap={1}>
      <Toggle aria-label={t("Bold", "عريض")}>
        <Bold aria-hidden />
      </Toggle>
      <Toggle aria-label={t("Italic", "مائل")} defaultPressed>
        <Italic aria-hidden />
      </Toggle>
    </Inline>
  );
}

export function SegmentedControlExample() {
  const t = useT();
  const [billing, setBilling] = useState("year");
  return (
    <SegmentedControl
      aria-label={t("Billing period", "فترة الفوترة")}
      value={billing}
      onValueChange={setBilling}
      options={[
        { value: "month", label: t("Monthly", "شهري") },
        { value: "year", label: t("Yearly", "سنوي") },
      ]}
    />
  );
}

/** `icon`: the segment shows only the icon; `label` is its accessible name and its tooltip. */
export function SegmentedControlIconExample() {
  const t = useT();
  return (
    <SegmentedControl
      aria-label={t("View", "طريقة العرض")}
      defaultValue="table"
      options={[
        { value: "table", label: t("Table", "جدول"), icon: <Table2 aria-hidden /> },
        { value: "cards", label: t("Cards", "بطاقات"), icon: <LayoutGrid aria-hidden /> },
      ]}
    />
  );
}

export function SegmentedControlWrapExample() {
  const t = useT();
  const [kind, setKind] = useState("all");
  return (
    <div className="max-w-xs">
      <SegmentedControl
        wrap
        aria-label={t("Kind", "النوع")}
        value={kind}
        onValueChange={setKind}
        options={[
          { value: "all", label: t("All 12", "الكل 12") },
          { value: "orders", label: t("Orders 4", "الطلبات 4") },
          { value: "payments", label: t("Payments 3", "المدفوعات 3") },
          { value: "refunds", label: t("Refunds 2", "الاستردادات 2") },
          { value: "stock", label: t("Stock 2", "المخزون 2") },
          { value: "other", label: t("Other 1", "أخرى 1") },
        ]}
      />
    </div>
  );
}

export function ToggleGroupExample() {
  const t = useT();
  return (
    <ToggleGroup
      aria-label={t("Working days", "أيام العمل")}
      defaultValue={["sun", "mon"]}
      options={[
        { value: "sun", label: t("Sun", "الأحد") },
        { value: "mon", label: t("Mon", "الإثنين") },
        { value: "tue", label: t("Tue", "الثلاثاء") },
      ]}
    />
  );
}

export function CopyButtonExample() {
  const t = useT();
  return (
    <Inline gap={3}>
      <code dir="ltr" className="font-mono text-sm">SA03 8000 0000 6080 1016 7519</code>
      <CopyButton value="SA0380000000608010167519" />
      <CopyButton value="SA0380000000608010167519" iconOnly />
      <CopyButton value="SA0380000000608010167519" iconOnly label={t("Copy IBAN", "انسخ رقم الآيبان")} />
    </Inline>
  );
}

export function CopyButtonIconsExample() {
  return <CopyButton value="https://percent.sa" icons={{ copy: <Link2 aria-hidden />, copied: <ThumbsUp aria-hidden /> }} />;
}

export function BackToTopExample() {
  return (
    <Stack>
      <BackToTop />
    </Stack>
  );
}

export function ButtonBlockedExample() {
  const t = useT();
  return <Button blocked={t("A backup runs now.", "نسخة احتياطية قيد التشغيل الآن.")}>{t("Back up now", "انسخ احتياطيًا الآن")}</Button>;
}

/** `wrap`: a long label goes to more lines. `count`: a number on an icon button; it is not read, so `aria-label` says it. */
export function ButtonWrapCountExample() {
  const t = useT();
  return (
    <Stack gap={3} className="w-full max-w-60">
      <Button wrap variant="secondary">{t("Send the statement to the customer by email", "أرسل كشف الحساب إلى العميل بالبريد الإلكتروني")}</Button>
      <Button variant="secondary" iconOnly count={3} aria-label={t("Notifications, 3 new", "الإشعارات، 3 جديدة")}>
        <Bell aria-hidden />
      </Button>
    </Stack>
  );
}

/** `activation="manual"`: the arrows only move the focus; Space or Enter chooses. For a choice that saves at once. */
export function SegmentedControlManualExample() {
  const t = useT();
  const [state, setState] = useState("open");
  return (
    <SegmentedControl
      wrap
      activation="manual"
      aria-label={t("Task state", "حالة المهمة")}
      value={state}
      onValueChange={setState}
      options={[
        { value: "open", label: t("Open", "مفتوحة") },
        { value: "doing", label: t("In progress", "قيد العمل") },
        { value: "done", label: t("Done", "منجزة") },
      ]}
    />
  );
}
