import { describe, expect, test } from "bun:test";
import { act, type ReactNode } from "react";
import { Button, ColumnsMenu, Combobox, ContextMenu, DatePicker, DateRangePicker, DropdownMenu, FilterBar, HoverCard, MobileMenu, PercentProvider, Popover, Select, Sheet, Toaster, Tooltip, toast } from "../src";
import { cn } from "../src/lib/cn";
import { click, mount, press, useDom } from "./dom";

useDom();

const app = (node: ReactNode) => <PercentProvider lang="en">{node}</PercentProvider>;
const tick = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const dialog = () => document.querySelector("dialog")!;
const openMenu = () => click(document.querySelector('button[aria-haspopup="dialog"]')!);
const foot = () => dialog().querySelector<HTMLElement>(".p-menu-foot button, .p-menu-foot input, .p-menu-foot [data-area]")!;
const enter = async (el: HTMLElement) => {
  el.focus();
  await press(el, { key: "Enter" });
};
const rightClick = (el: HTMLElement) => act(async () => void el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })));

const PARTS: [name: string, node: ReactNode, floating: string][] = [
  ["DropdownMenu", <DropdownMenu key="m" defaultOpen trigger={<Button>Account</Button>} items={[{ label: "Sign out" }]} />, '[role="menu"]'],
  ["Select", <Select key="s" defaultOpen aria-label="Plan" options={[{ value: "a", label: "A" }]} />, '[role="listbox"]'],
  ["Popover", <Popover key="p" defaultOpen label="Help" trigger={<Button>Help</Button>}>Text</Popover>, '[role="dialog"][aria-label="Help"]'],
  ["Tooltip", <Tooltip key="t" defaultOpen content="Tip"><Button>i</Button></Tooltip>, '[role="tooltip"]'],
  ["HoverCard", <HoverCard key="h" defaultOpen className="card" trigger={<a href="#a">Name</a>}>Card</HoverCard>, ".card"],
];

describe("floating parts and the phone menu", () => {
  for (const [name, node, floating] of PARTS) {
    test(`${name}: inside the dialog in the phone menu`, async () => {
      await mount(app(<MobileMenu links={[]} footer={node} />));
      await openMenu();
      await tick();
      expect(dialog().querySelector(floating)).not.toBeNull();
    });
    test(`${name}: in body outside it`, async () => {
      await mount(app(<><MobileMenu links={[]} />{node}</>));
      await tick();
      expect(dialog().querySelector(floating)).toBeNull();
      expect(document.body.querySelector(floating)).not.toBeNull();
    });
  }

  for (const [name, node, floating, show] of [
    ["blocked button tooltip", <Button key="b" blocked="No seats">Buy</Button>, '[role="tooltip"]', click],
    ["Combobox list", <Combobox key="c" aria-label="City" value="" onValueChange={() => {}} options={[{ value: "a", label: "A" }]} />, '[role="listbox"]', click],
    ["DatePicker calendar", <DatePicker key="d" aria-label="Day" value={null} onValueChange={() => {}} />, '[role="grid"]', click],
    ["DateRangePicker calendar", <DateRangePicker key="r" value={{ from: null, to: null }} onValueChange={() => {}} />, '[role="grid"]', click],
    ["ContextMenu", <ContextMenu key="x" items={[{ label: "Copy" }]}><div data-area="">Area</div></ContextMenu>, '[role="menu"]', rightClick],
    ["ColumnsMenu", <ColumnsMenu key="o" columns={[{ key: "a", header: "A" }]} hidden={[]} onHiddenChange={() => {}} />, '[role="menu"]', enter],
    ["FilterBar menu", <FilterBar key="f" filters={[{ key: "s", label: "State", options: [{ value: "a", label: "A" }] }]} value={{}} onValueChange={() => {}} />, '[role="menu"]', enter],
  ] as const)
    test(`${name}: inside the dialog in the phone menu`, async () => {
      await mount(app(<MobileMenu links={[]} footer={node} />));
      await openMenu();
      await show(foot());
      await tick();
      expect(dialog().querySelector(floating)).not.toBeNull();
    });

  test("after the menu closes, a Select in a Sheet from the footer opens in body", async () => {
    await mount(app(<MobileMenu links={[]} footer={<Sheet title="Edit" trigger={<Button>Edit</Button>}><Select aria-label="Plan" options={[{ value: "a", label: "A" }]} /></Sheet>} />));
    await openMenu();
    await click(foot());
    await act(async () => dialog().close());
    await tick();
    await enter(document.querySelector<HTMLElement>('[role="combobox"]')!);
    await tick();
    const list = document.querySelector('[role="listbox"]');
    expect(list).not.toBeNull();
    expect(dialog().contains(list)).toBe(false);
  });

  test("a DropdownMenu that was open when the menu closed leaves no lock after a press", async () => {
    await mount(app(<MobileMenu links={[]} footer={<DropdownMenu trigger={<Button>Account</Button>} items={[{ label: "Sign out" }]} />} />));
    await openMenu();
    await enter(foot());
    await tick();
    await act(async () => dialog().close());
    await tick();
    expect(dialog().querySelector('[role="menu"]')).toBeNull();
    await act(async () => void document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 })));
    await tick();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.body.style.pointerEvents).toBe("");
    expect(document.body.getAttribute("data-scroll-locked")).toBeNull();
  });

  test("Escape closes the inner menu only, and the focus goes back to its trigger", async () => {
    await mount(app(<MobileMenu links={[]} footer={<DropdownMenu trigger={<Button>Account</Button>} items={[{ label: "Sign out" }]} />} />));
    await openMenu();
    const trigger = dialog().querySelector<HTMLButtonElement>(".p-menu-foot button")!;
    trigger.focus();
    await press(trigger, { key: "Enter" });
    await tick();
    const menu = dialog().querySelector('[role="menu"]')!;
    const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    await act(async () => void menu.dispatchEvent(escape));
    await tick();
    // Prevented: the browser does not also close the modal dialog with this press.
    expect(escape.defaultPrevented).toBe(true);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(dialog().open).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });
});

describe("toast icon", () => {
  const show = async (t: Parameters<typeof toast>[0]) => {
    await mount(app(<Toaster />));
    await act(async () => void toast({ duration: 60_000, ...t }));
    return [...document.querySelectorAll("li")].at(-1)!;
  };
  test("replaces the dot of the tone, as given", async () => {
    const li = await show({ title: "Saved", tone: "success", icon: <svg data-own="" /> });
    expect(li.querySelector("[data-own]")!.getAttribute("class")).toBeNull();
    expect(li.querySelector(".rounded-dot")).toBeNull();
  });
  test("shows on the default tone", async () => {
    expect((await show({ title: "Saved", icon: <svg data-own="" /> })).querySelector("[data-own]")).not.toBeNull();
  });
  test("null: no dot and no icon", async () => {
    expect((await show({ title: "Saved", tone: "danger", icon: null })).querySelector(".rounded-dot")).toBeNull();
  });
});

describe("control text colour", () => {
  const classes = () => new Set([...document.querySelectorAll("button, [role=menuitem]")].map((e) => e.className.split(" ")));

  test("secondary and ghost buttons and menu rows take control-fg and keep their text size", async () => {
    await mount(app(<><Button variant="secondary">Two</Button><Button variant="ghost">Three</Button><DropdownMenu defaultOpen trigger={<Button>One</Button>} items={[{ label: "Row" }, { label: "Delete", danger: true }]} />
</>));
    await tick();
    const [two, three, one, row, danger] = [...classes()];
    for (const c of [two!, three!]) expect(c).toEqual(expect.arrayContaining(["text-control-fg", "text-button-md", "hover:text-fg"]));
    expect(row).toEqual(expect.arrayContaining(["text-control-fg", "text-sm"]));
    expect(one).not.toContain("text-control-fg"); // primary
    expect(danger).toContain("text-danger");
    expect(danger).not.toContain("text-control-fg");
  });
  test("cn: a text colour and control-fg replace each other, a text size stays", () => {
    expect(cn("text-control-fg", "text-fg")).toBe("text-fg");
    expect(cn("text-button-md text-control-fg")).toBe("text-button-md text-control-fg");
    expect(cn("text-control-fg", "text-sm")).toBe("text-control-fg text-sm");
  });
});
