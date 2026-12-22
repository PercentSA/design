import { describe, expect, test } from "bun:test";
import { act, type ReactNode } from "react";
import { Button, Combobox, DatePicker, DropdownMenu, MobileMenu, PercentProvider, Popover, Select, Toaster, Tooltip, toast } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const app = (node: ReactNode) => <PercentProvider lang="en">{node}</PercentProvider>;
const tick = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const dialog = () => document.querySelector("dialog")!;

const PARTS: [name: string, node: ReactNode, floating: string][] = [
  ["DropdownMenu", <DropdownMenu key="m" defaultOpen trigger={<Button>Account</Button>} items={[{ label: "Sign out" }]} />, '[role="menu"]'],
  ["Select", <Select key="s" defaultOpen aria-label="Plan" options={[{ value: "a", label: "A" }]} />, '[role="listbox"]'],
  ["Popover", <Popover key="p" defaultOpen label="Help" trigger={<Button>Help</Button>}>Text</Popover>, '[role="dialog"][aria-label="Help"]'],
  ["Tooltip", <Tooltip key="t" defaultOpen content="Tip"><Button>i</Button></Tooltip>, '[role="tooltip"]'],
];

describe("floating parts and the phone menu", () => {
  for (const [name, node, floating] of PARTS) {
    test(`${name}: inside the dialog in the phone menu`, async () => {
      await mount(app(<MobileMenu links={[]} footer={node} />));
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

  for (const [name, node, floating] of [
    ["blocked button tooltip", <Button key="b" blocked="No seats">Buy</Button>, '[role="tooltip"]'],
    ["Combobox list", <Combobox key="c" aria-label="City" value="" onValueChange={() => {}} options={[{ value: "a", label: "A" }]} />, '[role="listbox"]'],
    ["DatePicker calendar", <DatePicker key="d" aria-label="Day" value={null} onValueChange={() => {}} />, '[role="grid"]'],
  ] as const)
    test(`${name}: inside the dialog in the phone menu`, async () => {
      await mount(app(<MobileMenu links={[]} footer={node} />));
      await click(dialog().querySelector(".p-menu-foot button, .p-menu-foot input")!);
      await tick();
      expect(dialog().querySelector(floating)).not.toBeNull();
    });

  test("Escape closes the inner menu only, and the focus goes back to its trigger", async () => {
    await mount(app(<MobileMenu links={[]} footer={<DropdownMenu trigger={<Button>Account</Button>} items={[{ label: "Sign out" }]} />} />));
    await click(document.querySelector("button")!); // the Menu button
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
