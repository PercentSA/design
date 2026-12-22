// Combobox loads more rows on scroll (0.35.0).
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Combobox, PercentProvider, type ComboboxOption } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();
const noop = () => {};

let observers: FakeObserver[] = [];
class FakeObserver {
  root: Element | null;
  rootMargin: string;
  targets: Element[] = [];
  constructor(
    private callback: IntersectionObserverCallback,
    options: IntersectionObserverInit = {},
  ) {
    this.root = (options.root as Element) ?? null;
    this.rootMargin = options.rootMargin ?? "";
    observers.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  disconnect() {
    observers = observers.filter((o) => o !== this);
  }
  fire(isIntersecting = true) {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as never);
  }
}
const real = globalThis.IntersectionObserver;
beforeEach(() => {
  observers = [];
  globalThis.IntersectionObserver = FakeObserver as never;
});
afterEach(() => {
  globalThis.IntersectionObserver = real;
});
/** The end of the list comes into view. */
const reachEnd = () => act(async () => observers.forEach((o) => o.fire()));
const leaveEnd = () => act(async () => observers.forEach((o) => o.fire(false)));

const rows = (n: number, prefix = "Name") => Array.from({ length: n }, (_, i) => ({ value: `${prefix}${i + 1}`, label: `${prefix} ${i + 1}` }));
const input = () => document.querySelector<HTMLInputElement>('[role="combobox"]')!;
const list = () => document.querySelector('[role="listbox"]')!;
const optionTexts = () => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);
const highlighted = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.textContent ?? null;
const type = (value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input(), value);
    input().dispatchEvent(new Event("input", { bubbles: true }));
  });

let set: (p: { options?: ComboboxOption[]; hasMore?: boolean; loading?: boolean; loadingMore?: boolean }) => Promise<void>;
let calls = 0;
type State = { options: ComboboxOption[]; hasMore: boolean; loading?: boolean; loadingMore?: boolean };
function Pages({ first, onCreate, limit }: { first: State; onCreate?: (q: string) => void; limit?: number }) {
  const [state, setState] = useState(first);
  set = (p) => act(async () => setState((s) => ({ ...s, ...p })));
  return <Combobox aria-label="Name" {...state} value={null} onValueChange={noop} onQueryChange={noop} onLoadMore={() => calls++} onCreate={onCreate} limit={limit} />;
}
const open = async (first: State, props: Omit<Parameters<typeof Pages>[0], "first"> = {}) => {
  calls = 0;
  await mount(<Pages first={first} {...props} />);
  await click(input());
};

describe("Combobox loads more", () => {
  test("the end within one row of the visible part asks once for each number of options", async () => {
    await open({ options: rows(20), hasMore: true });
    expect(observers).toHaveLength(1);
    expect(observers[0]!.root).toBe(list());
    expect(observers[0]!.rootMargin).toBe("0px 0px 48px 0px");
    expect(calls).toBe(0);
    await reachEnd();
    await reachEnd();
    expect(calls).toBe(1);
    await set({ loadingMore: true });
    await reachEnd();
    // A load that brought nothing is not asked again.
    await set({ loadingMore: false });
    await reachEnd();
    expect(calls).toBe(1);
    await set({ options: rows(40) });
    await reachEnd();
    expect(calls).toBe(2);
    await set({ options: rows(60), hasMore: false });
    await reachEnd();
    expect(calls).toBe(2);
    expect(observers).toHaveLength(0);
  });

  test("not while loading; a new first page of the same length is asked again", async () => {
    await open({ options: rows(20), hasMore: true });
    await reachEnd();
    await set({ loading: true });
    await reachEnd();
    expect(calls).toBe(1);
    await set({ loading: false, options: rows(20, "Other") });
    await reachEnd();
    expect(calls).toBe(2);
  });

  test("loading more: one last row, the rows, the highlight stay; the words in both languages", async () => {
    await open({ options: rows(3), hasMore: true });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    const first = document.querySelector('[role="option"]');
    await set({ loadingMore: true });
    const last = list().lastElementChild!;
    expect(last.textContent).toBe("Loading more…");
    expect(last.getAttribute("role")).toBe("presentation");
    expect(last.getAttribute("aria-hidden")).toBe("false");
    expect(document.querySelector('[role="option"]')).toBe(first);
    expect(highlighted()).toBe("Name 2");
  });

  test("Arabic words", async () => {
    await mount(
      <PercentProvider lang="ar">
        <Combobox aria-label="Name" options={rows(2)} value={null} onValueChange={noop} hasMore loadingMore />
      </PercentProvider>,
    );
    await click(input());
    expect(list().textContent).toContain("جارٍ تحميل المزيد…");
  });

  test("ArrowDown on the last row asks and stays; the next one goes to the first new row", async () => {
    await open({ options: rows(2), hasMore: true });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    expect(highlighted()).toBe("Name 2");
    expect(calls).toBe(1);
    await set({ options: rows(4) });
    expect(highlighted()).toBe("Name 2");
    await press(input(), { key: "ArrowDown" });
    expect(highlighted()).toBe("Name 3");
    await set({ hasMore: false });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    expect(highlighted()).toBe("Name 1");
  });

  test("the Add row is last, after Loading more, and keeps the highlight when rows come", async () => {
    await open({ options: rows(2), hasMore: true, loadingMore: true }, { onCreate: noop });
    await type("x");
    const children = [...list().children].map((c) => c.textContent).filter(Boolean);
    expect(children).toEqual(["Name 1", "Name 2", "Loading more…", 'Add "x"']);
    await press(input(), { key: "ArrowUp" });
    await press(input(), { key: "ArrowUp" });
    await press(input(), { key: "ArrowUp" });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowUp" });
    await press(input(), { key: "ArrowUp" });
    while (highlighted() !== 'Add "x"') await press(input(), { key: "ArrowUp" });
    await set({ options: rows(4), loadingMore: false });
    expect(highlighted()).toBe('Add "x"');
  });

  test("a first page that fails is not asked again by the list", async () => {
    await open({ options: [], hasMore: true, loading: true });
    await set({ loading: false });
    await reachEnd();
    await press(input(), { key: "ArrowDown" });
    expect(calls).toBe(0);
  });

  test("a later page that fails: ArrowDown or a scroll away and back asks one more time", async () => {
    await open({ options: rows(2), hasMore: true });
    await reachEnd();
    const fail = async () => {
      await set({ loadingMore: true });
      // An action during the load does not use up the next try.
      await press(input(), { key: "ArrowDown" });
      await leaveEnd();
      await set({ loadingMore: false });
      await reachEnd();
    };
    await fail();
    expect(calls).toBe(1);
    await leaveEnd();
    await reachEnd();
    await reachEnd();
    expect(calls).toBe(2);
    await fail();
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    await press(input(), { key: "ArrowDown" });
    expect(highlighted()).toBe("Name 2");
    expect(calls).toBe(3);
  });

  test("a screen reader hears that the list is busy and that its length is not known", async () => {
    await open({ options: rows(2), hasMore: true, loadingMore: true });
    expect(list().getAttribute("aria-busy")).toBe("true");
    expect(document.querySelector('[role="option"]')!.getAttribute("aria-setsize")).toBe("-1");
    await set({ hasMore: false, loadingMore: false });
    expect(list().hasAttribute("aria-busy")).toBe(false);
    expect(document.querySelector('[role="option"]')!.hasAttribute("aria-setsize")).toBe(false);
  });

  test("limit cuts first: no load behind a limit", async () => {
    await open({ options: rows(5), hasMore: true }, { limit: 3 });
    expect(observers).toHaveLength(0);
    await press(input(), { key: "ArrowUp" });
    await press(input(), { key: "ArrowDown" });
    expect(highlighted()).toBe("Name 1");
    expect(calls).toBe(0);
  });

  test("without the new props the list holds the rows only", async () => {
    await mount(<Combobox aria-label="Name" options={rows(2)} value={null} onValueChange={noop} />);
    await click(input());
    expect([...list().children].map((c) => c.getAttribute("role"))).toEqual(["option", "option"]);
    expect(optionTexts()).toEqual(["Name 1", "Name 2"]);
    expect(observers).toHaveLength(0);
  });
});

describe("Combobox onCreate: Enter takes the first match after an empty list", () => {
  for (const [name, server] of [
    ["local list", false],
    ["server search", true],
  ] as const)
    test(name, async () => {
      let picked = "";
      let created = "";
      const city = [{ value: "riyadh", label: "Riyadh" }];
      let show: (options: ComboboxOption[], loading?: boolean) => Promise<void> = async () => {};
      function Host() {
        const [state, setState] = useState<{ options: ComboboxOption[]; loading?: boolean }>({ options: server ? [] : city });
        show = (options, loading) => act(async () => setState({ options, loading }));
        return <Combobox aria-label="City" {...state} value={null} onValueChange={(v) => (picked = v)} onCreate={(q) => (created = q)} onQueryChange={server ? noop : undefined} />;
      }
      await mount(<Host />);
      await click(input());
      await type(server ? "riy" : "riyx");
      if (server) {
        await show([], true);
        await show(city);
      } else await type("riy");
      await press(input(), { key: "Enter" });
      expect({ picked, created }).toEqual({ picked: "riyadh", created: "" });
    });
});
