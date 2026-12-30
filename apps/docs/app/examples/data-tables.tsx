import { useEffect, useState } from "react";
import { FileText, Globe, LayoutDashboard, Plus, Receipt, Smartphone } from "lucide-react";
import { AllocationTable, Badge, Button, Card, ColumnsMenu, CopyButton, DataTable, type DataTableColumn, type DataTableSort, DescriptionList, EmptyState, FilterBar, type FilterValue, formatDate, Grid, List, ListItem, Money, PhoneText, RiyalSign, StatusBadge, StatusDot, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text, Thumbnail, toast, TreeTable, useLang } from "@percentsa/ui";
import { useT } from "~/lib/t";

export function CardExample() {
  const t = useT();
  return (
    <Grid min="14rem" gap={4} className="w-full">
      <Card
        title={t("Masar", "مسار")}
        description={t("Booking app for clinics", "تطبيق حجوزات للعيادات")}
        action={<Badge>{t("Mobile", "جوال")}</Badge>}
        footer={<StatusDot status="live">{t("Live", "يعمل")}</StatusDot>}
      >
        <Text size="sm" tone="muted">{t("12,400 bookings in the first month.", "12,400 حجز في الشهر الأول.")}</Text>
      </Card>
      <Card
        href="#"
        title={t("Sadeem dashboard", "لوحة سديم")}
        description={t("The whole card is one link. The copy button still works.", "البطاقة كلها رابط واحد. وزر النسخ يعمل أيضًا.")}
        action={<CopyButton value="https://percent.sa" iconOnly />}
        footer={t("Updated 2 days ago", "حُدّثت قبل يومين")}
      />
    </Grid>
  );
}

/** A form table: `scope="row"` for the line labels (the look of a body cell), `wrap` for long column titles. */
export function TableRowHeadersExample() {
  const t = useT();
  const lines = [
    { label: t("Standard rated sales", "المبيعات الخاضعة للنسبة الأساسية"), base: 120000, vat: 18000 },
    { label: t("Zero rated sales", "المبيعات الخاضعة لنسبة الصفر"), base: 30000, vat: 0 },
  ];
  return (
    <Table caption={t("VAT return", "الإقرار الضريبي")} className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>{t("Line", "البند")}</TableHead>
          <TableHead wrap align="end">{t("Amount (", "المبلغ (")}<RiyalSign />)</TableHead>
          <TableHead wrap align="end">{t("VAT amount (", "مبلغ الضريبة (")}<RiyalSign />)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((l) => (
          <TableRow key={l.label}>
            <TableHead scope="row">{l.label}</TableHead>
            <TableCell align="end">
              <Money amount={l.base} />
            </TableCell>
            <TableCell align="end">
              <Money amount={l.vat} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function TableExample() {
  const t = useT();
  const lines = [
    { item: t("Design sprint", "مرحلة التصميم"), qty: 1, amount: 18000 },
    { item: t("Development (hours)", "التطوير (ساعات)"), qty: 120, amount: 54000 },
    { item: t("Hosting (1 year)", "الاستضافة (سنة)"), qty: 1, amount: 2400 },
  ];
  return (
    <Table caption={t("Invoice lines", "بنود الفاتورة")} className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>{t("Item", "البند")}</TableHead>
          <TableHead align="end">{t("Quantity", "الكمية")}</TableHead>
          <TableHead align="end">{t("Amount", "المبلغ")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((l) => (
          <TableRow key={l.item}>
            <TableCell>{l.item}</TableCell>
            <TableCell align="end">{l.qty}</TableCell>
            <TableCell align="end">
              <Money amount={l.amount} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

type Invoice = { id: string; client: readonly [string, string]; status: "paid" | "due" | "overdue"; amount: number };

const CLIENTS = [
  ["Masar", "مسار"],
  ["Nakhla Foods", "نخلة للأغذية"],
  ["Raha Clinics", "عيادات راحة"],
  ["Sadeem", "سديم"],
  ["Wadi Tech", "وادي التقنية"],
  ["Bayt Coffee", "قهوة بيت"],
  ["Najm Logistics", "نجم للخدمات اللوجستية"],
] as const;
const STATUSES = ["paid", "due", "overdue"] as const;
const INVOICES: Invoice[] = Array.from({ length: 23 }, (_, i) => ({
  id: `INV-${1040 + i}`,
  client: CLIENTS[i % CLIENTS.length]!,
  status: STATUSES[(i * 5) % 3]!,
  amount: 1500 + ((i * 7919) % 40) * 250,
}));

function useInvoiceColumns(): DataTableColumn<Invoice>[] {
  const t = useT();
  const lang = useLang();
  const status = { paid: t("Paid", "مدفوعة"), due: t("Due", "مستحقة"), overdue: t("Overdue", "متأخرة") };
  const client = (r: Invoice) => r.client[lang === "ar" ? 1 : 0];
  return [
    { key: "id", header: t("Invoice", "الفاتورة"), sortable: true, cell: (r) => <span dir="ltr" className="font-mono text-xs">{r.id}</span> },
    { key: "client", header: t("Client", "العميل"), sortable: true, cell: client, sortValue: client },
    { key: "status", header: t("Status", "الحالة"), cell: (r) => <Badge variant={r.status === "overdue" ? "solid" : r.status === "due" ? "outline" : "subtle"}>{status[r.status]}</Badge> },
    { key: "amount", header: t("Amount", "المبلغ"), sortable: true, align: "end", cell: (r) => <Money amount={r.amount} /> },
  ];
}

export function DataTableExample() {
  const t = useT();
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div className="grid w-full grid-cols-1 gap-3">
      <DataTable
        columns={useInvoiceColumns()}
        rows={INVOICES}
        getRowId={(r) => r.id}
        caption={t("Invoices", "الفواتير")}
        hideCaption
        defaultSort={{ key: "id", direction: "desc" }}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        pageSize={5}
      />
      {selected.length > 0 && (
        <Button size="sm" variant="secondary" className="justify-self-start" onClick={() => setSelected([])}>
          {t("Clear selection", "إلغاء التحديد")}
        </Button>
      )}
    </div>
  );
}

/** A list: each row opens its invoice, "⋯" holds the row actions, and below 768 px the rows are cards. */
export function DataTableListExample() {
  const t = useT();
  const done = (title: string) => () => toast({ title });
  return (
    <DataTable
      className="w-full"
      columns={useInvoiceColumns()}
      rows={INVOICES}
      getRowId={(r) => r.id}
      caption={t("Invoices", "الفواتير")}
      hideCaption
      selectable
      pageSize={5}
      cards
      rowHref={(r) => `#${r.id}`}
      rowActions={(r) => [
        { label: t("Duplicate", "تكرار"), onSelect: done(t("Invoice duplicated", "كُرّرت الفاتورة")) },
        {
          label: t("Send a reminder", "إرسال تذكير"),
          disabled: r.status === "paid",
          description: r.status === "paid" ? t("This invoice is paid.", "هذه الفاتورة مدفوعة.") : undefined,
          onSelect: done(t("Reminder sent", "أُرسل التذكير")),
        },
        "separator",
        { label: t("Delete", "حذف"), danger: true, onSelect: done(t("Invoice deleted", "حُذفت الفاتورة")) },
      ]}
    />
  );
}

/** A report: the invoices grouped by status (sorted inside each group), a subtotal per group and a total row. */
export function DataTableReportExample() {
  const t = useT();
  const status = { paid: t("Paid", "مدفوعة"), due: t("Due", "مستحقة"), overdue: t("Overdue", "متأخرة") };
  const sum = (rows: Invoice[]) => <Money amount={rows.reduce((n, r) => n + r.amount, 0)} />;
  const rows = INVOICES.slice(0, 10);
  return (
    <DataTable
      className="w-full"
      columns={useInvoiceColumns().filter((c) => c.key !== "status")}
      rows={rows}
      getRowId={(r) => r.id}
      caption={t("Invoices by status", "الفواتير حسب الحالة")}
      hideCaption
      defaultSort={{ key: "amount", direction: "desc" }}
      groupBy={(r) => r.status}
      groupHeader={(key, group) => `${status[key as Invoice["status"]]} (${group.length})`}
      groupTotals={(_, group) => ({ amount: sum(group) })}
      totals={{ amount: sum(rows) }}
    />
  );
}

/** A print copy: small cells, wrapping headers, no scroll box, no cards. The caller leaves out pages and row links. */
export function DataTablePrintExample() {
  const t = useT();
  const status = { paid: t("Paid", "مدفوعة"), due: t("Due", "مستحقة"), overdue: t("Overdue", "متأخرة") };
  const sum = (rows: Invoice[]) => <Money amount={rows.reduce((n, r) => n + r.amount, 0)} />;
  const rows = INVOICES.slice(0, 8);
  return (
    <DataTable
      className="w-full"
      density="print"
      columns={useInvoiceColumns().map((c) => (c.key === "amount" ? { ...c, header: <>{t("Amount including VAT (", "المبلغ شاملًا الضريبة (")}<RiyalSign />)</> } : c))}
      rows={rows}
      getRowId={(r) => r.id}
      caption={t("Tax documents", "المستندات الضريبية")}
      groupBy={(r) => r.status}
      groupHeader={(key, group) => `${status[key as Invoice["status"]]} (${group.length})`}
      groupTotals={(_, group) => ({ amount: sum(group) })}
      totals={{ amount: sum(rows) }}
    />
  );
}

/** ColumnsMenu hides columns (Invoice stays), with a rows-per-page choice and a header that stays in view. */
export function ColumnsMenuExample() {
  const t = useT();
  const columns = useInvoiceColumns().map((c) => (c.key === "id" ? { ...c, hideable: false } : c));
  const [hidden, setHidden] = useState<string[]>([]);
  const [size, setSize] = useState(10);
  return (
    <div className="grid w-full grid-cols-1 gap-3">
      <ColumnsMenu className="justify-self-end" columns={columns} hidden={hidden} onHiddenChange={setHidden} />
      <DataTable
        columns={columns}
        rows={INVOICES}
        getRowId={(r) => r.id}
        caption={t("Invoices", "الفواتير")}
        hideCaption
        hiddenColumns={hidden}
        pageSize={size}
        pageSizeOptions={[5, 10, 25]}
        onPageSizeChange={setSize}
        stickyHeader
      />
    </div>
  );
}

const PAGE_SIZE = 5;

// Stands in for the server: it sorts and slices, and the table shows the rows as given.
function fetchInvoices(sort: DataTableSort, page: number) {
  const sign = sort.direction === "asc" ? 1 : -1;
  const sorted = [...INVOICES].sort((a, b) => sign * (sort.key === "amount" ? a.amount - b.amount : a.id.localeCompare(b.id)));
  return sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
}

export function DataTableServerExample() {
  const t = useT();
  const columns = useInvoiceColumns().map((c) => (c.key === "client" ? { ...c, sortable: false } : c));
  const [query, setQuery] = useState<{ sort: DataTableSort; page: number }>({ sort: { key: "id", direction: "asc" }, page: 1 });
  const [loading, setLoading] = useState(true);
  // A pretend request: 600 ms of loading after each sort or page change.
  useEffect(() => {
    setLoading(true);
    const id = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(id);
  }, [query]);
  return (
    <DataTable
      className="w-full"
      columns={columns}
      rows={fetchInvoices(query.sort, query.page)}
      getRowId={(r) => r.id}
      caption={t("Invoices", "الفواتير")}
      hideCaption
      sort={query.sort}
      onSortChange={(sort) => setQuery({ sort, page: 1 })}
      page={query.page}
      pageCount={Math.ceil(INVOICES.length / PAGE_SIZE)}
      onPageChange={(page) => setQuery({ ...query, page })}
      loading={loading}
    />
  );
}

type AppRow = { id: string; name: [string, string]; domain: string; status: "live" | "stopped"; owner: [string, string] };
const OWNERS = { sara: ["Sara", "سارة"], omar: ["Omar", "عمر"], lina: ["Lina", "لينا"] } as const;
const APPS: AppRow[] = (
  [
    [["Main website", "الموقع الرئيسي"], "shop.example.com", "live", "sara"],
    [["Al Noor store", "متجر النور"], "alnoor.example.com", "live", "omar"],
    [["Help center", "مركز المساعدة"], "help.example.com", "stopped", "lina"],
    [["Booking portal", "بوابة الحجز"], "book.example.com", "live", "sara"],
    [["Staff directory", "دليل الموظفين"], "staff.example.com", "stopped", "omar"],
    [["Event pages", "صفحات الفعاليات"], "events.example.com", "live", "lina"],
    [["Customer blog", "مدونة العملاء"], "blog.example.com", "live", "sara"],
    [["Partner area", "منطقة الشركاء"], "partners.example.com", "stopped", "omar"],
  ] as const
).map(([name, domain, status, owner], i) => ({ id: `app-${i}`, name: [...name], domain, status, owner: [...OWNERS[owner]] }));

function useAppColumns(): DataTableColumn<AppRow>[] {
  const t = useT();
  const lang = useLang();
  const k = lang === "ar" ? 1 : 0;
  const status = { live: t("Live", "يعمل"), stopped: t("Not running", "متوقف") };
  return [
    { key: "name", header: t("App", "التطبيق"), cell: (r) => r.name[k], sortable: true, sortValue: (r) => r.name[k] },
    { key: "domain", header: t("Address", "العنوان"), cell: (r) => <span dir="ltr" className="font-mono text-xs">{r.domain}</span> },
    { key: "status", header: t("Status", "الحالة"), cell: (r) => <StatusBadge tone={r.status === "live" ? "success" : "danger"}>{status[r.status]}</StatusBadge> },
    { key: "owner", header: t("Owner", "المسؤول"), cell: (r) => r.owner[k] },
  ];
}

/** `viewKey` adds a Table and Cards switch at the end of the `toolbar` row; the choice is kept in the browser. */
export function DataTableViewExample() {
  const t = useT();
  const k = useLang() === "ar" ? 1 : 0;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>({});
  const rows = APPS.filter((r) => r.name[k].toLowerCase().includes(query.toLowerCase()) && (!filter.status?.length || filter.status.includes(r.status)));
  return (
    <DataTable
      className="w-full"
      columns={useAppColumns()}
      rows={rows}
      getRowId={(r) => r.id}
      caption={t("Apps", "التطبيقات")}
      hideCaption
      cards
      viewKey="docs-apps"
      toolbar={
        <FilterBar
          search={{ value: query, onValueChange: setQuery, placeholder: t("Search apps", "ابحث في التطبيقات") }}
          value={filter}
          onValueChange={setFilter}
          filters={[
            {
              key: "status",
              label: t("Status", "الحالة"),
              multiple: true,
              options: [
                { value: "live", label: t("Live", "يعمل") },
                { value: "stopped", label: t("Not running", "متوقف") },
              ],
            },
          ]}
        />
      }
    />
  );
}

/** The first column is a level badge and the title is in the second: `titleColumn` makes the second the row link and the card title; `rowLabel` keeps the links inside the title. */
export function DataTableTitleExample() {
  const t = useT();
  const rows = [
    { id: "1", level: "critical", at: "10:05", title: t("Disk full on", "القرص ممتلئ على"), site: "shop.example.com" },
    { id: "2", level: "other", at: "09:40", title: t("Update ready for", "تحديث جاهز لـ"), site: "Al Noor" },
  ];
  const columns: DataTableColumn<(typeof rows)[number]>[] = [
    { key: "level", header: t("Level", "المستوى"), cell: (r) => <StatusBadge tone={r.level === "critical" ? "danger" : "neutral"}>{r.level === "critical" ? t("Critical", "حرج") : t("Other", "أخرى")}</StatusBadge> },
    { key: "title", header: t("Event", "الحدث"), cell: (r) => <span>{r.title} <a href="#" className="underline">{r.site}</a></span> },
    { key: "at", header: t("Time", "الوقت") },
  ];
  return (
    <DataTable
      className="w-full"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      caption={t("Events", "الأحداث")}
      hideCaption
      cards
      rowHref={(r) => `#event-${r.id}`}
      titleColumn="title"
      rowLabel={(r) => `${r.title} ${r.site}`}
      rowActions={() => [{ label: t("Open", "فتح") }]}
    />
  );
}

/** `cardTitle` gives each card its own title: the order and the customer, while the customer column is hidden on cards. */
export function DataTableCardTitleExample() {
  const t = useT();
  const rows = [
    { id: "1042", customer: t("Al Noor", "النور"), total: "49" },
    { id: "1043", customer: t("Al Amal", "الأمل"), total: "120" },
  ];
  const columns: DataTableColumn<(typeof rows)[number]>[] = [
    { key: "id", header: t("Order", "الطلب"), cell: (r) => `${t("Order", "الطلب")} ${r.id}` },
    { key: "customer", header: t("Customer", "العميل"), hideOnCard: true },
    { key: "total", header: t("Total", "الإجمالي"), align: "end" },
  ];
  return (
    <DataTable
      className="w-full"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      caption={t("Orders", "الطلبات")}
      hideCaption
      cards
      cardTitle={(r) => `${t("Order", "الطلب")} ${r.id} · ${r.customer}`}
    />
  );
}

/** The table can shrink inside a grid box: below 768 px only the table scrolls, not the page. */
export function DataTableInGridExample() {
  const t = useT();
  const columns: DataTableColumn<AppRow>[] = [
    ...useAppColumns(),
    { key: "c5", header: t("Region", "المنطقة"), cell: () => t("Riyadh", "الرياض") },
    { key: "c6", header: t("Plan", "الباقة"), cell: () => t("Standard", "قياسية") },
    { key: "c7", header: t("Created", "أُنشئ"), cell: () => "2026-01-15" },
    { key: "c8", header: t("Notes", "ملاحظات"), cell: () => t("No notes", "لا ملاحظات") },
  ];
  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-[1fr_12rem]">
      <DataTable columns={columns} rows={APPS.slice(0, 4)} getRowId={(r) => r.id} caption={t("Apps", "التطبيقات")} hideCaption />
      <Card className="p-4">
        <Text size="sm">{t("A side box in the same grid.", "صندوق جانبي في الشبكة نفسها.")}</Text>
      </Card>
    </div>
  );
}

export function DataTableEmptyExample() {
  const t = useT();
  return (
    <DataTable
      className="w-full"
      columns={useInvoiceColumns()}
      rows={[]}
      getRowId={(r) => r.id}
      caption={t("Invoices", "الفواتير")}
      hideCaption
      empty={
        <EmptyState
          className="border-0"
          icon={<Receipt aria-hidden />}
          title={t("No invoices yet", "لا توجد فواتير بعد")}
          description={t("Invoices you send appear here.", "تظهر هنا الفواتير التي ترسلها.")}
          action={
            <Button size="sm">
              <Plus aria-hidden />
              {t("New invoice", "فاتورة جديدة")}
            </Button>
          }
        />
      }
    />
  );
}

export function ListExample() {
  const t = useT();
  return (
    <List className="w-full max-w-md">
      <ListItem
        href="#"
        leading={<Smartphone aria-hidden />}
        title={t("Masar", "مسار")}
        description={t("Booking app · 2026", "تطبيق حجوزات · 2026")}
        trailing={<StatusDot status="live">{t("Live", "يعمل")}</StatusDot>}
      />
      <ListItem
        href="#"
        leading={<LayoutDashboard aria-hidden />}
        title={t("Sadeem", "سديم")}
        description={t("Operations dashboard · 2025", "لوحة عمليات · 2025")}
        trailing={<Money amount={180000} />}
      />
      <ListItem
        leading={<Globe aria-hidden />}
        title={t("Bayt Coffee", "قهوة بيت")}
        description={t("Online store · in progress", "متجر إلكتروني · قيد التنفيذ")}
        trailing={<Button size="sm" variant="ghost">{t("Open", "فتح")}</Button>}
      />
      <ListItem leading={<FileText aria-hidden />} title={t("Project proposal", "عرض المشروع")} description={<span dir="ltr">PDF · 2.4 MB</span>} />
    </List>
  );
}

/** An ordered list: `move` adds the up and down buttons. The app reorders; rows have stable keys and `data-flip` so they glide. */
export function ListMoveExample() {
  const t = useT();
  const [rows, setRows] = useState([
    { id: "a", en: "Delivery", ar: "التوصيل" },
    { id: "b", en: "Returns", ar: "المرتجعات" },
    { id: "c", en: "Warranty", ar: "الضمان" },
  ]);
  return (
    <List className="w-full max-w-md">
      {rows.map((r, i) => (
        <ListItem
          key={r.id}
          data-flip={r.id}
          title={t(r.en, r.ar)}
          move={{
            index: i,
            count: rows.length,
            onMove: (from, to) =>
              setRows((x) => {
                const n = [...x];
                n.splice(to, 0, ...n.splice(from, 1));
                return n;
              }),
          }}
        />
      ))}
    </List>
  );
}

const PADS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 6"><rect width="8" height="6" fill="#888"/><circle cx="4" cy="3" r="1.8" fill="#ccc"/></svg>');
const PRODUCTS = [
  { id: "bp-01", en: "Front brake pads", ar: "فحمات أمامية", stock: 12, price: 230 },
  { id: "of-22", en: "Oil filter", ar: "فلتر زيت", stock: 40, price: 35 },
  { id: "sp-08", en: "Spark plug set", ar: "طقم شمعات", stock: 0, price: 120 },
  { id: "wb-03", en: "Wiper blades", ar: "مساحات زجاج", stock: 7, price: 60 },
];

/** A product list for a counter tablet: `data-density="touch"` gives finger-sized controls on a touch screen, and each row is one button. */
export function ListPickExample() {
  const t = useT();
  const [cart, setCart] = useState<string[]>([]);
  return (
    <div data-density="touch" className="grid w-full max-w-md gap-3">
      <List className="rounded-card border border-line">
        {PRODUCTS.map((p) => (
          <ListItem
            key={p.id}
            title={t(p.en, p.ar)}
            description={<span dir="ltr">{p.id.toUpperCase()}</span>}
            trailing={<Money amount={p.price} />}
            disabled={p.stock <= 0}
            onSelect={() => setCart((c) => [...c, p.id])}
          />
        ))}
      </List>
      <div className="flex items-center justify-between gap-3">
        <Text size="sm" tone="muted" aria-live="polite">
          {t(`${cart.length} in the cart`, `${cart.length} في السلة`)}
        </Text>
        <Button size="sm" variant="secondary" onClick={() => setCart([])} disabled={cart.length === 0}>
          {t("Clear", "مسح")}
        </Button>
      </div>
    </div>
  );
}

/** A pickable tile: the image fills the width, the whole card is one button, a sold-out product is dim and does nothing. */
export function CardPickExample() {
  const t = useT();
  const [picked, setPicked] = useState<string>();
  return (
    <div className="grid w-full gap-3">
      <Grid min="11rem" gap={3}>
        {PRODUCTS.map((p) => (
          <Card
            key={p.id}
            density="compact"
            media={<Thumbnail src={PADS} alt="" size="fill" />}
            title={t(p.en, p.ar)}
            description={<span dir="ltr">{p.id.toUpperCase()}</span>}
            disabled={p.stock <= 0}
            onSelect={() => setPicked(t(p.en, p.ar))}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Money amount={p.price} />
              <StatusBadge tone={p.stock > 0 ? "success" : "neutral"}>{p.stock > 0 ? t(`In stock: ${p.stock}`, `متوفر: ${p.stock}`) : t("Out of stock", "نفد")}</StatusBadge>
            </div>
          </Card>
        ))}
      </Grid>
      <Text size="sm" tone="muted" aria-live="polite">
        {picked ? t(`Added: ${picked}`, `أُضيف: ${picked}`) : t("Pick a product.", "اختر منتجًا.")}
      </Text>
    </div>
  );
}

export function DescriptionListExample() {
  const t = useT();
  const lang = useLang();
  return (
    <DescriptionList
      className="w-full max-w-lg"
      layout="columns"
      items={[
        { term: t("Client", "العميل"), details: t("Masar", "مسار") },
        { term: t("Services", "الخدمات"), details: t("Product design, mobile app, hosting", "تصميم المنتج، تطبيق جوال، استضافة") },
        { term: t("Start date", "تاريخ البدء"), details: formatDate(new Date("2026-03-01T00:00:00+03:00"), { lang }) },
        { term: t("Budget", "الميزانية"), details: <Money amount={240000} /> },
        { term: t("Status", "الحالة"), details: <StatusDot status="live">{t("Live", "يعمل")}</StatusDot> },
      ]}
    />
  );
}

export function DescriptionListAutoExample() {
  const t = useT();
  const items = [
    { term: t("Client", "العميل"), details: t("Masar", "مسار") },
    { term: t("Services", "الخدمات"), details: t("Product design, mobile app, hosting", "تصميم المنتج، تطبيق جوال، استضافة") },
    { term: t("Budget", "الميزانية"), details: <Money amount={240000} /> },
  ];
  return (
    <div className="grid w-full gap-6 sm:grid-cols-[16rem_1fr]">
      <DescriptionList layout="auto" density="compact" items={items} />
      <DescriptionList layout="auto" density="compact" items={items} />
    </div>
  );
}

export function DescriptionListColsExample() {
  const t = useT();
  const row = (term: string, termAr: string, amount: number) => ({ term: t(term, termAr), details: <Money amount={amount} /> });
  const items = [
    row("Opening", "الافتتاحي", 500),
    row("Cash sales", "مبيعات نقدية", 9120),
    row("Cash in", "إيداع", 300),
    row("Cash out", "سحب", 150),
    row("Refunds", "المرتجعات", 180),
    row("Expected", "المتوقع", 9590),
    row("Counted", "المعدود", 9570),
    row("Difference", "الفرق", 20),
  ];
  return (
    <div className="grid w-full gap-6 sm:grid-cols-[1fr_16rem]">
      <Card title={t("Cash, 2 columns", "النقد، عمودان")} headingLevel={4} density="compact">
        <DescriptionList cols={2} density="compact" items={items} />
      </Card>
      <Card title={t("The same list in a narrow card", "القائمة نفسها في بطاقة ضيقة")} headingLevel={4} density="compact">
        <DescriptionList cols={2} density="compact" items={items.slice(0, 4)} />
      </Card>
      <Card title={t("2 columns, term beside details", "عمودان، المصطلح بجانب تفاصيله")} headingLevel={4} density="compact" className="sm:col-span-2">
        <DescriptionList cols={2} layout="columns" density="compact" items={items} />
      </Card>
    </div>
  );
}

/** `tone="marked"` draws a 2 px bar at the start edge. */
export function CardMarkedExample() {
  const t = useT();
  return (
    <Grid min="14rem" gap={4} className="w-full">
      <Card title={t("Needs attention", "يحتاج متابعة")} description={t("Marked", "معلَّمة")} tone="marked">
        <Text size="sm" tone="muted">{t("A bar at the start edge.", "شريط عند حافة البداية.")}</Text>
      </Card>
      <Card title={t("Normal", "عادية")} description={t("Default", "افتراضية")}>
        <Text size="sm" tone="muted">{t("No bar.", "بلا شريط.")}</Text>
      </Card>
    </Grid>
  );
}

export function CardCompactExample() {
  const t = useT();
  return (
    <Grid min="14rem" gap={4} className="w-full">
      <Card title={t("Default", "افتراضي")} description={t("p-6, title text-lg.", "حشوة p-6، والعنوان text-lg.")}>
        <Text size="sm" tone="muted">{t("The usual card.", "البطاقة المعتادة.")}</Text>
      </Card>
      <Card density="compact" title={t("Compact", "مضغوط")} description={t("p-4, title text-base.", "حشوة p-4، والعنوان text-base.")}>
        <Text size="sm" tone="muted">{t("For dense records.", "للسجلات الكثيفة.")}</Text>
      </Card>
    </Grid>
  );
}

/** `rowTone` marks a row with a 2 px bar at the start edge; `cardLabel` shows the header before the value on the cards. */
export function DataTableMarkedExample() {
  const t = useT();
  type Row = { id: string; name: string; state: string; due: string };
  const rows: Row[] = [
    { id: "1", name: t("Invoice 1042", "فاتورة 1042"), state: t("Overdue", "متأخرة"), due: "2026-01-05" },
    { id: "2", name: t("Invoice 1043", "فاتورة 1043"), state: t("Open", "مفتوحة"), due: "2026-02-10" },
  ];
  const columns: DataTableColumn<Row>[] = [
    { key: "name", header: t("Invoice", "الفاتورة") },
    { key: "state", header: t("State", "الحالة"), cardSlot: "meta", cardLabel: true },
    { key: "due", header: t("Due", "الاستحقاق") },
  ];
  return <DataTable className="w-full" cards columns={columns} rows={rows} getRowId={(r) => r.id} rowTone={(r) => (r.id === "1" ? "marked" : undefined)} caption={t("Invoices", "الفواتير")} hideCaption />;
}

/** A dense list: `density="compact"`, a muted line under the customer (a phone, with a link in it), and the card slots below 768 px. */
export function DataTableDenseExample() {
  const t = useT();
  type Order = { id: string; number: string; name: string; phone: string; total: number; comment: string };
  const rows: Order[] = [
    { id: "1", number: "INV-1042", name: t("Sara Al-Qahtani", "سارة القحطاني"), phone: "0551234567", total: 1850, comment: t("Deliver after 5 pm. Call before arriving.", "التسليم بعد الخامسة مساءً. الاتصال قبل الوصول.") },
    { id: "2", number: "INV-1043", name: t("Omar Al-Harbi", "عمر الحربي"), phone: "0507654321", total: 320, comment: "" },
    { id: "3", number: "INV-1044", name: t("Lina Al-Otaibi", "لينا العتيبي"), phone: "0561112233", total: 12400, comment: t("Gift wrap.", "تغليف هدية.") },
  ];
  const columns: DataTableColumn<Order>[] = [
    // The first cell is the row link; the description comes after it, and the phone stays a working link.
    { key: "name", header: t("Customer", "العميل"), description: (r) => <PhoneText value={r.phone} /> },
    { key: "number", header: t("Invoice", "الفاتورة"), description: () => t("Simplified tax invoice", "فاتورة ضريبية مبسطة"), cardSlot: "meta" },
    { key: "total", header: t("Total", "المجموع"), cell: (r) => <Money amount={r.total} />, align: "end", cardSlot: "end" },
    { key: "comment", header: t("Comment", "ملاحظة"), cardSlot: "block", hideable: false },
  ];
  return <DataTable className="w-full" density="compact" cards columns={columns} rows={rows} getRowId={(r) => r.id} caption={t("Orders", "الطلبات")} hideCaption rowHref={(r) => `#${r.id}`} />;
}

/** `cardDescription: "block"`: below 768 px, the long description of the title column is a full-width block after the meta line. */
export function DataTableCardBlockExample() {
  const t = useT();
  type Site = { id: string; name: string; plan: string; note: string };
  const rows: Site[] = [
    { id: "1", name: t("Main website", "الموقع الرئيسي"), plan: "Pro", note: t("Serves shop.example.com from the Riyadh region and keeps a daily backup.", "يخدم shop.example.com من منطقة الرياض ويحتفظ بنسخة احتياطية يومية.") },
    { id: "2", name: t("Blog", "المدونة"), plan: "Basic", note: t("Static pages for blog.example.com.", "صفحات ثابتة لـ blog.example.com.") },
  ];
  const columns: DataTableColumn<Site>[] = [
    { key: "name", header: t("Site", "الموقع"), description: (r) => r.note, cardDescription: "block" },
    { key: "plan", header: t("Plan", "الباقة"), cardSlot: "meta" },
  ];
  return <DataTable className="w-full" cards columns={columns} rows={rows} getRowId={(r) => r.id} caption={t("Sites", "المواقع")} hideCaption />;
}

export function AllocationTableExample() {
  const t = useT();
  const PAYMENT = 17250; // halalas
  const invoices = [
    { id: "inv-1", open: "115.00", number: "INV-1", date: "2026-01-05", due: "2026-02-04" },
    { id: "inv-2", open: "57.50", number: "INV-2", date: "2026-01-20", due: "2026-02-19" },
    { id: "inv-3", open: "300.00", number: "INV-3", date: "2026-02-02", due: "2026-03-04" },
  ];
  const [value, setValue] = useState<Record<string, string>>({});
  const halalas = (text: string) => {
    const [whole = "0", frac = ""] = text.split(".");
    return Number(whole || "0") * 100 + Number(frac.padEnd(2, "0").slice(0, 2));
  };
  const money = (h: number) => `${h < 0 ? "-" : ""}${Math.floor(Math.abs(h) / 100)}.${String(Math.abs(h) % 100).padStart(2, "0")}`;
  const applied = invoices.reduce((sum, r) => sum + halalas(value[r.id] ?? ""), 0);
  const fill = () => {
    let left = PAYMENT;
    const next: Record<string, string> = {};
    for (const r of invoices) {
      const take = Math.min(left, halalas(r.open));
      next[r.id] = money(take);
      left -= take;
    }
    setValue(next);
  };
  return (
    <div className="w-full max-w-3xl">
      <p className="mb-3 text-sm text-fg-2">
        {t("Payment: ", "الدفعة: ")}
        <Money amount={PAYMENT / 100} decimals={2} />
      </p>
      <AllocationTable
        caption={t("Open invoices", "الفواتير المفتوحة")}
        rows={invoices}
        columns={[
          { key: "number", header: t("Number", "الرقم") },
          { key: "date", header: t("Date", "التاريخ") },
          { key: "due", header: t("Due date", "تاريخ الاستحقاق") },
        ]}
        value={value}
        onValueChange={setValue}
        applied={money(applied)}
        rest={money(PAYMENT - applied)}
        onFill={fill}
      />
    </div>
  );
}

export function TreeTableExample() {
  const t = useT();
  const [expanded, setExpanded] = useState<string[]>(["drinks"]);
  const rows = [
    { id: "drinks", parentId: null, name: t("Drinks", "المشروبات"), items: 24 },
    { id: "juice", parentId: "drinks", name: t("Juice", "العصائر"), items: 9 },
    { id: "water", parentId: "drinks", name: t("Water", "المياه"), items: 5 },
    { id: "orange", parentId: "juice", name: t("Orange", "برتقال"), items: 3 },
    { id: "snacks", parentId: null, name: t("Snacks", "الوجبات الخفيفة"), items: 12 },
  ];
  return (
    <TreeTable
      caption={t("Categories", "التصنيفات")}
      rows={rows}
      expanded={expanded}
      onExpandedChange={setExpanded}
      columns={[
        { key: "name", header: t("Name", "الاسم") },
        { key: "items", header: t("Items", "العناصر"), align: "end" },
      ]}
      rowActions={() => [{ label: t("Rename", "إعادة التسمية") }, { label: t("Delete", "حذف"), danger: true }]}
    />
  );
}

/** `size="lg"`: a larger title. `id` and `data-*` go to the `li`. */
export function ListLargeExample() {
  const t = useT();
  return (
    <List className="w-full max-w-md">
      <ListItem
        size="lg"
        id="order-2041"
        data-state="new"
        href="#"
        leading={<Receipt aria-hidden />}
        title={t("Order 2041", "الطلب 2041")}
        description={t("3 items · delivery today", "3 أصناف · التوصيل اليوم")}
        trailing={<Money amount={420} />}
      />
      <ListItem
        size="lg"
        href="#"
        leading={<Receipt aria-hidden />}
        title={t("Order 2040", "الطلب 2040")}
        description={t("1 item · picked up", "صنف واحد · استلمه العميل")}
        trailing={<Money amount={85.5} />}
      />
    </List>
  );
}

/** `density="compact"` for a dense list, `hideCaption` when a heading already names the table. */
export function TreeTableCompactExample() {
  const t = useT();
  const [expanded, setExpanded] = useState<string[]>(["assets"]);
  return (
    <TreeTable
      density="compact"
      hideCaption
      caption={t("Accounts", "الحسابات")}
      rows={[
        { id: "assets", parentId: null, name: t("Assets", "الأصول"), code: "1" },
        { id: "cash", parentId: "assets", name: t("Cash", "النقدية"), code: "11" },
        { id: "bank", parentId: "assets", name: t("Bank", "البنك"), code: "12" },
        { id: "debts", parentId: null, name: t("Liabilities", "الخصوم"), code: "2" },
      ]}
      expanded={expanded}
      onExpandedChange={setExpanded}
      columns={[
        { key: "name", header: t("Account", "الحساب") },
        { key: "code", header: t("Code", "الرمز"), align: "end" },
      ]}
    />
  );
}

/** `stickyFirstColumn`: the first column stays in view while the table scrolls sideways. */
export function DataTableStickyExample() {
  const t = useT();
  const money = (key: "q1" | "q2" | "q3" | "q4", header: string) => ({ key, header, align: "end" as const, cell: (r: { q1: number; q2: number; q3: number; q4: number }) => <Money amount={r[key]} /> });
  return (
    <div className="w-full max-w-md">
      <DataTable
        stickyFirstColumn
        caption={t("Sales by branch", "المبيعات حسب الفرع")}
        getRowId={(r) => r.id}
        rowHref={() => "#"}
        rows={[
          { id: "riyadh", branch: t("Riyadh", "الرياض"), q1: 184250, q2: 201400, q3: 176900, q4: 232100 },
          { id: "jeddah", branch: t("Jeddah", "جدة"), q1: 142800, q2: 138650, q3: 161200, q4: 170450 },
          { id: "dammam", branch: t("Dammam", "الدمام"), q1: 96400, q2: 104300, q3: 99750, q4: 118900 },
        ]}
        columns={[
          { key: "branch", header: t("Branch", "الفرع"), cell: (r) => r.branch },
          money("q1", t("First quarter", "الربع الأول")),
          money("q2", t("Second quarter", "الربع الثاني")),
          money("q3", t("Third quarter", "الربع الثالث")),
          money("q4", t("Fourth quarter", "الربع الرابع")),
        ]}
      />
    </div>
  );
}

/** `selectBlocked` gives the reason that a row cannot be chosen; "Select all" leaves that row out. `selectAll={false}` takes the head box away. */
export function DataTableBlockedExample() {
  const t = useT();
  const [selected, setSelected] = useState<string[]>([]);
  const [all, setAll] = useState(true);
  return (
    <div className="grid w-full grid-cols-1 gap-3">
      <DataTable
        caption={t("Orders to send", "طلبات للإرسال")}
        getRowId={(r) => r.id}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        selectAll={all}
        selectBlocked={(r) => (r.paid ? undefined : t("Not paid yet", "لم يُدفع بعد"))}
        rows={[
          { id: "2041", customer: t("Nakhla Foods", "نخلة للأغذية"), paid: true },
          { id: "2042", customer: t("Raha Clinics", "عيادات راحة"), paid: false },
          { id: "2043", customer: t("Wadi Tech", "وادي التقنية"), paid: true },
        ]}
        columns={[
          { key: "id", header: t("Order", "الطلب"), cell: (r) => r.id },
          { key: "customer", header: t("Customer", "العميل"), cell: (r) => r.customer },
        ]}
      />
      <Button size="sm" variant="secondary" className="justify-self-start" onClick={() => setAll(!all)}>
        {all ? t("Hide Select all", "أخفِ تحديد الكل") : t("Show Select all", "أظهر تحديد الكل")}
      </Button>
    </div>
  );
}
