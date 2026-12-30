// The bars at the bottom (FormBar, the footer of FormSheet and of ActionDialog) pad their scroll box.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { ActionDialog, Button, FormBar, FormSheet, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();

// happy-dom has no layout: each element is 60 px high, and no style makes one a scroll box, so the page is it.
const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight");
beforeAll(() => void Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get: () => 60 }));
afterAll(() => {
  if (own) Object.defineProperty(HTMLElement.prototype, "offsetHeight", own);
  else delete (HTMLElement.prototype as { offsetHeight?: number }).offsetHeight;
});

const padded = () => document.documentElement.style.getPropertyValue("--p-bottom-bar");
const sheet = (open: boolean) => (
  <FormSheet open={open} onOpenChange={() => {}} title="t" onSubmit={() => {}}>
    x
  </FormSheet>
);
const dialog = (open: boolean) => <ActionDialog open={open} onOpenChange={() => {}} title="t" subject={{ title: "s" }} effects={["e"]} action="Do" onAction={() => {}} />;

async function page(node: (open: boolean) => React.ReactNode) {
  const { createRoot } = await import("react-dom/client");
  const { act } = await import("react");
  const el = document.createElement("div");
  document.body.append(el);
  const root = createRoot(el);
  const show = (open: boolean) => act(async () => root.render(<PercentProvider lang="en">{node(open)}</PercentProvider>));
  await show(true);
  return { show, gone: () => act(async () => root.unmount()) };
}

describe("bars at the bottom", () => {
  test("a sticky FormBar pads the page", async () => {
    const p = await page(() => <FormBar>x</FormBar>);
    expect(padded()).toBe("68px");
    await p.gone();
    expect(padded()).toBe("");
  });

  test("a FormBar that is not sticky is no bar", async () => {
    await mount(<FormBar sticky={false}>x</FormBar>);
    expect(padded()).toBe("");
  });

  for (const [name, node] of [["FormSheet", sheet], ["ActionDialog", dialog]] as const) {
    test(`the footer of ${name} pads its box, and stops when it closes`, async () => {
      const p = await page(node);
      expect(padded()).toBe("68px");
      await p.show(false);
      expect(padded()).toBe("");
      await p.gone();
    });
  }
});
