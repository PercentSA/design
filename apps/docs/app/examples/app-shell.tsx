import { useEffect, useRef, useState } from "react";
import { Bell, DatabaseBackup, ScrollText, Server, ChartColumn, Loader2, Copy, CreditCard, KeyRound, Shield, UserRound, Download, FileText, Inbox, LayoutDashboard, Languages, Lock, LogOut, MessageCircle, Moon, Plus, Printer, Search, Send, Settings, Trash2, Upload, Users } from "lucide-react";
import {
  AppShell,
  AttentionList,
  type AttentionItem,
  Button,
  type Command,
  CommandPalette,
  Card,
  Container,
  Dialog,
  DialogClose,
  DropdownMenu,
  Heading,
  Kbd,
  Logo,
  Mark,
  Money,
  PageHeader,
  Popover,
  PrintArea,
  Input,
  SettingsRow,
  SettingsSection,
  Sidebar,
  SideNav,
  type SideNavGroup,
  Switch,
  type SidebarSection,
  StatusBadge,
  StatusDot,
  Badge,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  toast,
  useCommandShortcut,
  useLang,
  usePrint,
  useStrings,
} from "@percentsa/ui";
import { useT } from "~/lib/t";

function useSections(current = "#inbox"): SidebarSection[] {
  const t = useT();
  const sections: SidebarSection[] = [
    {
      title: t("Workspace", "مساحة العمل"),
      items: [
        { href: "#overview", label: t("Overview", "نظرة عامة"), icon: <LayoutDashboard /> },
        { href: "#inbox", label: t("Inbox", "الوارد"), icon: <Inbox />, badge: 4 },
        { href: "#invoices", label: t("Invoices", "الفواتير"), icon: <FileText /> },
        { href: "#reports", label: t("Reports", "التقارير"), icon: <ChartColumn /> },
      ],
    },
    {
      title: t("Team", "الفريق"),
      items: [
        { href: "#members", label: t("Members", "الأعضاء"), icon: <Users /> },
        { href: "#settings", label: t("Settings", "الإعدادات"), icon: <Settings /> },
      ],
    },
  ];
  return sections.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, current: i.href === current })) }));
}

function SidebarLogo({ collapsed }: { collapsed: boolean }) {
  const lang = useLang();
  return collapsed ? <Mark className="mx-auto" /> : <Logo version={lang === "ar" ? "icon-ar" : "icon-en"} />;
}

function User({ collapsed }: { collapsed?: boolean }) {
  const t = useT();
  return (
    <div className="flex items-center gap-3 px-1">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-fg text-xs font-semibold text-bg">
        {t("SA", "سع")}
      </span>
      {/* The name stays readable for screen readers in the icon rail. */}
      <span className={collapsed ? "sr-only" : "truncate text-sm"}>{t("Sara Alotaibi", "سارة العتيبي")}</span>
    </div>
  );
}

function useCommands(): Command[] {
  const t = useT();
  const done = (title: string) => () => toast({ title });
  const actions = t("Actions", "إجراءات");
  const go = t("Go to", "انتقل إلى");
  const settings = t("Settings", "الإعدادات");
  return [
    { id: "new-invoice", group: actions, label: t("Create invoice", "إنشاء فاتورة"), icon: <Plus />, shortcut: "Ctrl N", keywords: ["bill"], onSelect: done(t("New invoice", "فاتورة جديدة")) },
    { id: "invite", group: actions, label: t("Invite a member", "دعوة عضو"), description: t("Send an email invitation", "إرسال دعوة بالبريد"), icon: <Users />, onSelect: done(t("Invitation sent", "أُرسلت الدعوة")) },
    { id: "inbox", group: go, label: t("Inbox", "الوارد"), icon: <Inbox />, onSelect: done(t("Inbox", "الوارد")) },
    { id: "reports", group: go, label: t("Reports", "التقارير"), badge: t("New", "جديد"), icon: <ChartColumn />, keywords: ["charts", "رسوم"], onSelect: done(t("Reports", "التقارير")) },
    { id: "theme", group: settings, label: t("Switch theme", "تبديل المظهر"), icon: <Moon />, keywords: ["dark", "light", "داكن", "فاتح"], onSelect: done(t("Theme switched", "تم تبديل المظهر")) },
    { id: "lang", group: settings, label: t("Change language", "تغيير اللغة"), icon: <Languages />, keywords: ["arabic", "english", "عربي"], onSelect: done(t("Language changed", "تم تغيير اللغة")) },
    { id: "export", group: actions, label: t("Export data", "تصدير البيانات"), disabled: t("Needs the Admin role", "يتطلب دور المشرف"), icon: <Download />, onSelect: done(t("Exported", "تم التصدير")) },
    { id: "sign-out", group: settings, label: t("Sign out", "تسجيل الخروج"), icon: <LogOut />, onSelect: done(t("Signed out", "تم تسجيل الخروج")) },
  ];
}

/**
 * An app fills the page with the shell; here a fixed-height box holds it, inside the docs page's <main>, so it is
 * `embedded` (no second <main>, header landmark or skip link). Below 1024 px the menu button opens the sidebar.
 */
export function AppShellExample() {
  const t = useT();
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState(false);
  return (
    // clip-path: the blurred sticky header would paint over the rounded corners.
    <div className="h-[30rem] w-full overflow-auto rounded-card border border-line [clip-path:inset(0_round_var(--p-radius-card))]">
      <AppShell
        embedded
        mainId="app-shell-example-main"
        className="min-h-full"
        sidebar={
          <Sidebar
            sections={useSections()}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            header={<SidebarLogo collapsed={collapsed} />}
            footer={<User collapsed={collapsed} />}
          />
        }
        header={
          <>
            <Heading level={2} size={6} className="truncate">
              {t("Inbox", "الوارد")}
            </Heading>
            <Button variant="secondary" size="sm" className="ms-auto" onClick={() => setSearch(true)}>
              <Search aria-hidden />
              {t("Search", "بحث")}
            </Button>
          </>
        }
      >
        <div className="grid gap-3 p-4 lg:p-6">
          {[
            t("Payment received from Nakheel Co.", "وصلت دفعة من شركة نخيل"),
            t("Invoice 1042 is due tomorrow", "تستحق الفاتورة 1042 غدًا"),
            t("Huda commented on the Q3 report", "علّقت هدى على تقرير الربع الثالث"),
          ].map((line) => (
            <div key={line} className="rounded-field border border-line bg-surface px-4 py-3">
              <Text size="sm">{line}</Text>
            </div>
          ))}
        </div>
      </AppShell>
      <CommandPalette open={search} onOpenChange={setSearch} commands={useCommands()} />
    </div>
  );
}

/** Click an item: the current-page mark slides to it. */
export function SidebarExample() {
  const [collapsed, setCollapsed] = useState(false);
  const [current, setCurrent] = useState("#inbox");
  return (
    <div
      className="h-[28rem] overflow-hidden rounded-card border border-line"
      onClick={(e) => {
        const href = (e.target as Element).closest("nav a")?.getAttribute("href");
        if (!href) return;
        e.preventDefault(); // an app's router sets `current`; here a click does
        setCurrent(href);
      }}
    >
      <Sidebar
        sections={useSections(current)}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        header={<SidebarLogo collapsed={collapsed} />}
        footer={<User collapsed={collapsed} />}
      />
    </div>
  );
}

/** Items with `children` fold open to their links; the group with the current page starts open. Hosting and System fold from their titles. */
export function SidebarNestedExample() {
  const t = useT();
  const [current, setCurrent] = useState("#al-noor-app");
  const dot = (href: string, label: string) => ({ href, label, current: href === current });
  const group = (href: string, label: string, children: { href: string; label: string }[]) => {
    const kids = children.map((c) => dot(c.href, c.label));
    return { href, label, current: href === current, children: kids };
  };
  const sections: SidebarSection[] = [
    {
      title: t("Clients", "العملاء"),
      items: [
        { ...group("#al-noor", t("Al Noor", "النور"), [
          { href: "#al-noor-app", label: t("Mobile app", "تطبيق الجوال") },
          { href: "#al-noor-site", label: t("Website", "الموقع") },
        ]), icon: <Users />, status: "danger" as const, statusLabel: t("Site down", "الموقع متوقف") },
        { ...group("#sahab", t("Sahab", "سحاب"), [{ href: "#sahab-portal", label: t("Portal", "البوابة") }]), icon: <Users />, status: "warning" as const, statusLabel: t("Restarting", "قيد إعادة التشغيل") },
        { ...group("#private", t("Private client", "عميل خاص"), [{ href: "#private-erp", label: t("ERP", "نظام ERP") }]), icon: <Lock /> },
      ],
    },
    {
      title: t("Hosting", "الاستضافة"),
      collapsible: true,
      id: "docs-hosting",
      badge: "2",
      items: [
        { href: "#servers", label: t("Servers", "الخوادم"), icon: <Server /> },
        { href: "#backups", label: t("Backups", "النسخ الاحتياطية"), icon: <DatabaseBackup /> },
      ],
    },
    {
      title: t("System", "النظام"),
      collapsible: true,
      id: "docs-system",
      badge: "1",
      items: [{ href: "#logs", label: t("Logs", "السجلات"), icon: <ScrollText /> }],
    },
  ];
  return (
    <div
      className="h-[28rem] overflow-hidden rounded-card border border-line"
      onClick={(e) => {
        const href = (e.target as Element).closest("nav a")?.getAttribute("href");
        if (!href) return;
        e.preventDefault();
        setCurrent(href);
      }}
    >
      <Sidebar sections={sections} />
    </div>
  );
}

/** An item without `href` is a plain row: here a loading status. The app puts `role="status"` on the label, so a screen reader announces the text when it changes. */
export function SidebarPlainRowExample() {
  const t = useT();
  const sections: SidebarSection[] = [
    {
      title: t("Clients", "العملاء"),
      items: [
        {
          icon: <Loader2 aria-hidden className="motion-safe:animate-spin" />,
          label: <span role="status">{t("Loading clients…", "جارٍ تحميل العملاء…")}</span>,
        },
      ],
    },
  ];
  return (
    <div className="h-48 overflow-hidden rounded-card border border-line">
      <Sidebar sections={sections} />
    </div>
  );
}

/** Ctrl+K (⌘K on a Mac) opens it anywhere on this page. Try "انشاء فاتوره": Arabic letter forms match. */
export function CommandPaletteExample() {
  const t = useT();
  const [open, setOpen] = useState(false);
  useCommandShortcut(() => setOpen((o) => !o));
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Search aria-hidden />
        {t("Search commands", "ابحث في الأوامر")}
        <Kbd>Ctrl K</Kbd>
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={useCommands()} />
    </>
  );
}

const CUSTOMERS = [
  { en: "Noura Ali", ar: "نورة علي" },
  { en: "Noura Hassan", ar: "نورة حسن" },
  { en: "Khalid Noura", ar: "خالد نورة" },
];

/** Type 2 or more letters, for example "noura" or "نورة": after 400 ms the server rows join the list. */
export function CommandPaletteServerExample() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  // The server's answer: the names it found. The rows are built below, where `t` is at hand.
  const [found, setFound] = useState<typeof CUSTOMERS | null>(null);
  const q = text.trim().toLowerCase();
  const loading = q.length >= 2 && found === null;
  useEffect(() => {
    setFound(null);
    if (q.length < 2) return;
    // A real app asks its server here.
    const timer = setTimeout(() => setFound(CUSTOMERS.filter((c) => c.en.toLowerCase().includes(q) || c.ar.includes(q))), 400);
    return () => clearTimeout(timer);
  }, [q]);
  const rows: Command[] = found
    ? [
        ...found.map((c) => ({ id: `c-${c.en}`, label: t(c.en, c.ar), group: t("Customers", "العملاء"), keywords: [q], onSelect: () => toast({ title: t(c.en, c.ar) }) })),
        {
          id: "pay",
          label: t("Payment 1042", "الدفعة 1042"),
          group: t("Payments", "الدفعات"),
          description: (
            <>
              <Money amount={120} /> · noura@example.com
            </>
          ),
          keywords: [q],
          onSelect: () => toast({ title: t("Payment 1042", "الدفعة 1042") }),
        },
      ]
    : [];
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Search aria-hidden />
        {t("Search customers", "ابحث في العملاء")}
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={rows} onSearchChange={setText} loading={loading} />
    </>
  );
}

/** The palette opens under the button, and as a bottom sheet below 768 px. */
export function CommandPaletteAnchorExample() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const commands: Command[] = [
    { id: "text", label: t("Text field", "حقل نص"), onSelect: () => toast({ title: t("Text field", "حقل نص") }) },
    { id: "number", label: t("Number field", "حقل رقم"), onSelect: () => toast({ title: t("Number field", "حقل رقم") }) },
    { id: "file", label: t("File field", "حقل ملف"), disabled: t("Needs a storage plan", "يحتاج إلى خطة تخزين"), onSelect: () => {} },
  ];
  return (
    <>
      <Button ref={button} variant="secondary" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Plus aria-hidden />
        {t("Add option", "إضافة خيار")}
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} anchor={button} />
    </>
  );
}

function useAttentionItems(): AttentionItem[] {
  const t = useT();
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
  return [
    {
      id: "a",
      level: "critical",
      title: t("Site down", "الموقع متوقف"),
      href: "#a",
      detail: t("No answer for 5 minutes", "لا توجد استجابة منذ 5 دقائق"),
      area: t("Main website", "الموقع الرئيسي"),
      context: <a href="#client">Al Noor</a>,
      openedAt: ago(6),
      action: <Button size="sm" variant="secondary">{t("Restart", "إعادة التشغيل")}</Button>,
    },
    { id: "b", level: "important", title: t("Deploy failed", "فشل النشر"), href: "#b", area: "shop.example.com", openedAt: ago(95), menu: [{ label: t("Dismiss", "تجاهل") }, { label: t("Open log", "فتح السجل") }] },
    { id: "c", level: "important", title: t("Disk almost full", "القرص شبه ممتلئ"), href: "#c", area: t("Main website", "الموقع الرئيسي"), openedAt: ago(300), badge: t("3 days late", "متأخر 3 أيام") },
    { id: "d", level: "other", title: t("Update ready", "تحديث جاهز"), area: "203.0.113.10", openedAt: ago(2000) },
    { id: "e", level: "other", title: t("Certificate renewal", "تجديد الشهادة"), href: "#e", badge: t("Planned", "مخطط"), hideAge: true, openedAt: ago(0) },
  ];
}

/** Five items; the app sorts them. The second has a "⋯" menu. The third has a `badge`. The fourth has no `href`: its title is plain text. The last is planned: a `badge` and no age (`hideAge`). */
export function AttentionListExample() {
  const t = useT();
  return (
    <div className="w-full">
      <AttentionList label={t("Open alerts", "التنبيهات المفتوحة")} items={useAttentionItems()} />
    </div>
  );
}

/** A bell button opens a popover with the short form: the first 5 of 7 items, then a link to the full list. */
export function AttentionListCompactExample() {
  const t = useT();
  return (
    <Popover
      trigger={
        <Button variant="secondary" iconOnly aria-label={t("Open alerts", "التنبيهات المفتوحة")}>
          <Bell aria-hidden />
        </Button>
      }
      className="w-80"
    >
      <AttentionList compact label={t("Open alerts", "التنبيهات المفتوحة")} items={useAttentionItems()} />
      <a href="#all" className="mt-2 block text-sm font-medium">
        {t("Show all 7", "عرض الكل (7)")}
      </a>
    </Popover>
  );
}

// The docs page has its own h1, so the examples use headingLevel={2}.

/** A list page: the title, a count, one primary action, Export and the "⋯" menu. Below 768 px "More actions" opens the rest. */
export function PageHeaderListExample() {
  const t = useT();
  const done = (title: string) => () => toast({ title });
  return (
    <PageHeader
      className="w-full"
      headingLevel={2}
      title={t("Orders", "الطلبات")}
      meta={t("128 orders", "128 طلبًا")}
      primary={
        <Button onClick={done(t("New order", "طلب جديد"))}>
          <Plus aria-hidden />
          {t("New order", "طلب جديد")}
        </Button>
      }
      secondary={
        <Button variant="secondary" onClick={done(t("Export started", "بدأ التصدير"))}>
          <Download aria-hidden />
          {t("Export", "تصدير")}
        </Button>
      }
      menu={[
        { label: t("Import from a file", "استيراد من ملف"), icon: <Upload />, onSelect: done(t("Import", "استيراد")) },
        { label: t("Print the list", "طباعة القائمة"), icon: <Printer />, onSelect: done(t("Print", "طباعة")) },
      ]}
    />
  );
}

/** A project page: `back` takes a list of links, shown as a path. */
export function PageHeaderPathExample() {
  const t = useT();
  const done = (title: string) => () => toast({ title });
  return (
    <PageHeader
      className="w-full"
      headingLevel={2}
      back={[
        { href: "#al-noor", label: t("Al Noor", "النور") },
        { href: "#website", label: t("Website", "الموقع") },
      ]}
      title={t("Main website", "الموقع الرئيسي")}
      badges={
        <>
          <StatusDot status="live">{t("Live", "يعمل")}</StatusDot>
          <Badge>{t("Web app", "تطبيق ويب")}</Badge>
        </>
      }
      meta={<span dir="ltr">owner/main-website · main</span>}
      primary={<Button onClick={done(t("Redeploy started", "بدأت إعادة النشر"))}>{t("Redeploy", "إعادة النشر")}</Button>}
      secondary={
        <Button variant="secondary" onClick={done(t("Opening the site", "جارٍ فتح الموقع"))}>
          {t("Open site", "فتح الموقع")}
        </Button>
      }
      menu={[
        { label: t("New deployment…", "نشر جديد…"), onSelect: done(t("New deployment", "نشر جديد")) },
        { label: t("Delete app…", "حذف التطبيق…"), icon: <Trash2 />, danger: true, onSelect: done(t("Deleted", "حُذف")) },
      ]}
    />
  );
}

/** A record page: back to the list, status badges and a meta line. "Send" opens a dialog; Delete goes last; a disabled item says why. */
export function PageHeaderDocumentExample() {
  const t = useT();
  const done = (title: string) => () => toast({ title });
  return (
    <PageHeader
      className="w-full"
      headingLevel={2}
      back={{ href: "#invoices", label: t("Invoices", "الفواتير") }}
      title="INV-1042"
      badges={
        <>
          <StatusBadge tone="warning">{t("Overdue", "متأخرة")}</StatusBadge>
          <StatusBadge tone="info">{t("Sent", "مرسلة")}</StatusBadge>
        </>
      }
      meta={
        <>
          <span>{t("Nakheel Co.", "شركة نخيل")}</span>
          <span>{t("Due 30 September 2026", "تستحق في 30 سبتمبر 2026")}</span>
          <Money amount={12500} decimals={2} />
        </>
      }
      primary={<Button onClick={done(t("Payment recorded", "سُجّلت الدفعة"))}>{t("Record payment", "تسجيل دفعة")}</Button>}
      secondary={
        <Dialog
          trigger={
            <Button variant="secondary">
              <Send aria-hidden />
              {t("Send", "إرسال")}
            </Button>
          }
          title={t("Send invoice", "إرسال الفاتورة")}
          description={t("Nakheel Co. gets a link to the invoice by email.", "تصل إلى شركة نخيل رسالة بريد فيها رابط الفاتورة.")}
          footer={
            <DialogClose asChild>
              <Button onClick={done(t("Invoice sent", "أُرسلت الفاتورة"))}>{t("Send", "إرسال")}</Button>
            </DialogClose>
          }
        />
      }
      menu={[
        { label: t("Delete", "حذف"), icon: <Trash2 />, danger: true, onSelect: done(t("Deleted", "حُذفت")) },
        { label: t("Duplicate", "تكرار"), icon: <Copy />, onSelect: done(t("Duplicated", "تم التكرار")) },
        {
          label: t("Send by WhatsApp", "إرسال عبر واتساب"),
          icon: <MessageCircle />,
          disabled: true,
          description: t("The customer has no mobile number.", "لا يوجد رقم جوال للعميل."),
        },
      ]}
    />
  );
}

/**
 * "Print the list" prints 30 orders on A4 landscape. The title and the column names repeat on every page, and nothing
 * else on the page prints. Over 500 rows an app turns the button off and says why.
 */
export function PrintAreaExample() {
  const t = useT();
  const s = useStrings();
  const area = useRef<HTMLDivElement>(null);
  const { print, printing } = usePrint();
  const customers = [t("Nakheel Co.", "شركة نخيل"), t("Masar Trading", "مسار التجارية"), t("Sadeem Est.", "مؤسسة سديم")];
  const rows = Array.from({ length: 30 }, (_, i) => ({ number: `ORD-${1001 + i}`, customer: customers[i % 3], total: 450 + i * 125 }));
  const tooMany = rows.length > 500;
  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="secondary" disabled={tooMany || printing} onClick={() => print(area.current)}>
        <Printer aria-hidden />
        {t("Print the list", "طباعة القائمة")}
      </Button>
      {tooMany && (
        <Text size="sm" tone="muted">
          {s.tooManyRowsToPrint(500)}
        </Text>
      )}
      <PrintArea
        ref={area}
        orientation="landscape"
        header={
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
            <Heading level={2} size={5}>
              {t("Orders", "الطلبات")}
            </Heading>
            <Text size="sm" tone="muted">
              {t("30 orders", "30 طلبًا")}
            </Text>
          </div>
        }
      >
        <table className="w-full border-collapse text-sm">
          <TableHeader>
            <TableRow>
              <TableHead>{t("Number", "الرقم")}</TableHead>
              <TableHead>{t("Customer", "العميل")}</TableHead>
              <TableHead align="end">{t("Total", "الإجمالي")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.number}>
                <TableCell>{r.number}</TableCell>
                <TableCell>{r.customer}</TableCell>
                <TableCell align="end">
                  <Money amount={r.total} decimals={2} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </table>
      </PrintArea>
    </div>
  );
}

/** An 80 mm receipt: the page is as long as the receipt, and the header prints once. */
export function PrintAreaReceiptExample() {
  const t = useT();
  const area = useRef<HTMLDivElement>(null);
  const { print, printing } = usePrint();
  const lines = [
    { name: t("Arabic coffee", "قهوة عربية"), quantity: 2, price: 12 },
    { name: t("Dates box", "علبة تمر"), quantity: 1, price: 45 },
    { name: t("Water", "ماء"), quantity: 3, price: 2 },
  ];
  return (
    <>
      <Button variant="secondary" disabled={printing} onClick={() => print(area.current)}>
        <Printer aria-hidden />
        {t("Print the receipt", "طباعة الإيصال")}
      </Button>
      <PrintArea
        ref={area}
        paper="receipt-80"
        header={
          <div className="grid justify-items-center border-b border-dashed border-line-strong pb-2 text-sm">
            <Heading level={2} size={6}>
              {t("Corner shop", "متجر الزاوية")}
            </Heading>
            <span>{t("Receipt 1042", "إيصال 1042")}</span>
          </div>
        }
      >
        <div className="grid gap-1 text-sm">
          {lines.map((l) => (
            <div key={l.name} className="flex justify-between gap-2">
              <span>
                {l.name} × {l.quantity}
              </span>
              <Money amount={l.quantity * l.price} decimals={2} />
            </div>
          ))}
          <div className="flex justify-between gap-2 border-t border-dashed border-line-strong pt-2 font-semibold">
            <span>{t("Total", "الإجمالي")}</span>
            <Money amount={lines.reduce((sum, l) => sum + l.quantity * l.price, 0)} decimals={2} />
          </div>
        </div>
      </PrintArea>
    </>
  );
}

/** A driver app frame: no navigation, so no sidebar. The header row shows at every width; the page centres its content with Container. */
export function AppShellNoSidebarExample() {
  const t = useT();
  const lang = useLang();
  return (
    <div className="h-[28rem] w-full overflow-auto rounded-card border border-line [clip-path:inset(0_round_var(--p-radius-card))]">
      <AppShell
        embedded
        density="comfortable"
        mainId="app-shell-driver-main"
        className="min-h-full"
        header={
          <>
            {/* The app draws its own logo; AppShell only takes the node. */}
            <Logo version={lang === "ar" ? "icon-ar" : "icon-en"} />
            <span className="flex-1" />
            <DropdownMenu
              align="end"
              trigger={
                <Button variant="ghost" iconOnly aria-label={t("Account", "الحساب")}>
                  <Users aria-hidden />
                </Button>
              }
              items={[
                { heading: t("Ahmed, driver", "أحمد السائق") },
                { label: t("Switch theme", "المظهر"), icon: <Moon /> },
                "separator",
                { label: t("Sign out", "تسجيل الخروج"), icon: <LogOut />, danger: true },
              ]}
            />
          </>
        }
      >
        <Container size="sm" className="grid gap-3 py-4">
          <Heading level={2} size={5}>
            {t("Today", "اليوم")}
          </Heading>
          {[
            [t("Toyota Camry 2021", "تويوتا كامري 2021"), t("Brake pads, 9:30", "تيل فرامل، 9:30")],
            [t("Hyundai Sonata 2019", "هيونداي سوناتا 2019"), t("Oil change, 11:00", "تغيير زيت، 11:00")],
          ].map(([title, line]) => (
            <Card key={title} title={title} description={line} density="compact" />
          ))}
        </Container>
      </AppShell>
    </div>
  );
}

function useSettingsGroups(current: string): SideNavGroup[] {
  const t = useT();
  const groups: SideNavGroup[] = [
    {
      label: t("Account", "الحساب"),
      items: [
        { href: "#profile", label: t("Profile", "الملف الشخصي"), description: t("Name, photo and language", "الاسم والصورة واللغة"), icon: <UserRound /> },
        { href: "#security", label: t("Sign-in and security", "تسجيل الدخول والأمان"), description: t("Password and active sessions", "كلمة المرور والجلسات النشطة"), icon: <Shield /> },
        { href: "#keys", label: t("Access keys", "مفاتيح الوصول"), description: t("Keys for other apps", "مفاتيح للتطبيقات الأخرى"), icon: <KeyRound />, badge: 2 },
      ],
    },
    {
      label: t("Workspace", "مساحة العمل"),
      items: [
        { href: "#notifications", label: t("Notifications", "الإشعارات"), description: t("What we send you, and how", "ما نرسله إليك وكيف"), icon: <Bell /> },
        { href: "#billing", label: t("Plan and billing", "الباقة والفوترة"), description: t("Invoices and payment method", "الفواتير وطريقة الدفع"), icon: <CreditCard /> },
      ],
    },
  ];
  return groups.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, current: i.href === current })) }));
}

/** An area with many sections: the column on the start side, the section next to it. The app sets the column width (15rem here). Click an item: it becomes the current page. */
export function SideNavExample() {
  const t = useT();
  const [current, setCurrent] = useState("#profile");
  const groups = useSettingsGroups(current);
  const title = groups.flatMap((g) => g.items).find((i) => i.current)?.label;
  return (
    <div
      className="grid w-full gap-8 md:grid-cols-[15rem_minmax(0,1fr)]"
      onClick={(e) => {
        const href = (e.target as Element).closest("nav a")?.getAttribute("href");
        if (!href) return;
        e.preventDefault(); // an app's router sets `current`; here a click does
        setCurrent(href);
      }}
    >
      {/* Add `sticky` to keep the column in view while the page scrolls. Leave it out in a box that scrolls on its own. */}
      <SideNav groups={groups} label={t("Settings", "الإعدادات")} />
      <SettingsSection title={title} description={t("How this part of your account works.", "كيف يعمل هذا الجزء من حسابك.")} footer={<Button>{t("Save", "حفظ")}</Button>}>
        <SettingsRow label={t("Display name", "الاسم الظاهر")} controlId="side-nav-name" control={<Input id="side-nav-name" defaultValue={t("Sara", "سارة")} />} />
        <SettingsRow label={t("Email me about changes", "راسلني عند حدوث تغييرات")} control={<Switch defaultChecked label={t("On", "مفعّل")} />} />
      </SettingsSection>
    </div>
  );
}

/** The settings home on a phone: the same groups as a full-width list with a description under each label. */
export function SideNavListExample() {
  const t = useT();
  const groups = useSettingsGroups("");
  return (
    <div className="w-full max-w-sm" onClick={(e) => (e.target as Element).closest("nav a") && e.preventDefault()}>
      <SideNav variant="list" groups={groups} label={t("Settings", "الإعدادات")} />
    </div>
  );
}

/** An icon column from 768 px, the full column from 1280 px: two renders, each shown by responsive classes. Below 768 px use `variant="list"`. Resize the window to see it. */
export function SideNavIconsExample() {
  const t = useT();
  const [current, setCurrent] = useState("#profile");
  const groups = useSettingsGroups(current);
  return (
    <div
      className="flex w-full gap-8"
      onClick={(e) => {
        const href = (e.target as Element).closest("nav a")?.getAttribute("href");
        if (!href) return;
        e.preventDefault(); // an app's router sets `current`; here a click does
        setCurrent(href);
      }}
    >
      <SideNav groups={groups} label={t("Settings", "الإعدادات")} iconOnly className="hidden w-11 shrink-0 md:grid xl:hidden" />
      <SideNav groups={groups} label={t("Settings", "الإعدادات")} className="hidden w-60 shrink-0 xl:grid" />
      <p className="text-sm text-fg-3">{t("Narrower than 768 px both columns hide: show the list variant there. From 768 px the icon column shows; from 1280 px the full column.", "تحت 768 بكسل يختفي العمودان: اعرض نمط القائمة هناك. من 768 بكسل يظهر عمود الأيقونات؛ ومن 1280 بكسل العمود الكامل.")}</p>
    </div>
  );
}
