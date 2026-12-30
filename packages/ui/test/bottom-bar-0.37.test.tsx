// The bars at the bottom of the screen: the gap that they take, and the scroll padding of their scroll box.
// happy-dom has no layout, so the sizes are set on the elements.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "react";
import { useBottomBar } from "../src";
import { useBottomGap } from "../src/lib/bottom-bar";
import { mount, useDom } from "./dom";

useDom();

const resizes = new Set<() => void>();
const Native = globalThis.ResizeObserver;
beforeAll(() => {
  globalThis.ResizeObserver = class {
    constructor(private run: () => void) {}
    observe() {
      resizes.add(this.run);
    }
    unobserve() {}
    disconnect() {
      resizes.delete(this.run);
    }
  } as unknown as typeof ResizeObserver;
});
afterAll(() => void (globalThis.ResizeObserver = Native));

/** Lays the bar out: `height` px, its lower edge `below` px above the bottom of the screen. */
function lay(el: HTMLElement, height: number, below = 0) {
  Object.defineProperty(el, "offsetHeight", { configurable: true, value: height });
  el.getBoundingClientRect = () => new DOMRect(0, innerHeight - below - height, 320, height);
}
const settle = () => act(async () => resizes.forEach((run) => run()));

function Bar({ id, height, below }: { id: string; height: number; below?: number }) {
  const bar = useBottomBar();
  return (
    <div
      id={id}
      ref={(el) => {
        if (el) lay(el, height, below);
        return bar(el);
      }}
    />
  );
}
const Gap = () => <output>{useBottomGap()}</output>;

function Page({ first, second, below }: { first?: number; second?: number; below?: number }) {
  return (
    <>
      <div id="box" style={{ overflowY: "auto" }}>
        <div>
          {first !== undefined && <Bar id="a" height={first} below={below} />}
          {second !== undefined && <Bar id="b" height={second} below={below} />}
        </div>
      </div>
      <Gap />
    </>
  );
}

async function page(node: React.ReactNode) {
  const el = await mount(node);
  await settle();
  return el;
}

const box = (el: HTMLElement) => el.querySelector<HTMLElement>("#box")!;
const pad = (el: HTMLElement) => [box(el).hasAttribute("data-bottom-bar"), box(el).style.getPropertyValue("--p-bottom-bar")];
const gap = (el: HTMLElement) => el.querySelector("output")!.textContent;

describe("useBottomBar", () => {
  test("a bar pads its scroll box, and the gap is its height", async () => {
    const el = await page(<Page first={60} />);
    expect(pad(el)).toEqual([true, "68px"]);
    expect(gap(el)).toBe("60");
  });

  test("a bar that stands higher than the bottom edge takes no gap", async () => {
    const el = await page(<Page first={60} below={200} />);
    expect(gap(el)).toBe("0");
    expect(pad(el)).toEqual([true, "68px"]);
  });

  test("two bars: the larger wins, and the other keeps its place when it goes", async () => {
    const { createRoot } = await import("react-dom/client");
    const el = document.createElement("div");
    document.body.append(el);
    const root = createRoot(el);
    const show = async (node: React.ReactNode) => {
      await act(async () => root.render(node));
      await settle();
    };
    await show(<Page first={60} second={90} />);
    expect(pad(el)).toEqual([true, "98px"]);
    expect(gap(el)).toBe("90");

    await show(<Page first={60} />);
    expect(pad(el)).toEqual([true, "68px"]);
    expect(gap(el)).toBe("60");
    // The bar that stays still follows the page: its listeners did not go with the other one.
    lay(el.querySelector<HTMLElement>("#a")!, 60, 200);
    await act(async () => void dispatchEvent(new Event("scroll")));
    expect(gap(el)).toBe("0");

    await show(<Page />);
    expect(pad(el)).toEqual([false, ""]);
    expect(gap(el)).toBe("0");
    await act(async () => root.unmount());
  });

  test("a bar that is not shown pads nothing", async () => {
    const el = await page(<Page first={0} />);
    expect(pad(el)).toEqual([false, ""]);
    expect(gap(el)).toBe("0");
  });

  test("a bar in a sheet that slides up is measured again when the animation ends", async () => {
    const el = await page(<Page first={60} below={-60} />);
    expect(gap(el)).toBe("0");
    lay(el.querySelector<HTMLElement>("#a")!, 60);
    await act(async () => void el.querySelector("#a")!.dispatchEvent(new Event("animationend", { bubbles: true })));
    expect(gap(el)).toBe("60");
  });

  test("the padding goes while a list or a menu is open", () => {
    const css = readFileSync(resolve(import.meta.dir, "../styles.css"), "utf8");
    expect(css).toContain("[data-bottom-bar] {\n    scroll-padding-bottom: var(--p-bottom-bar);");
    // An open list scrolls to its options: with the padding the page would move and the list would leave the screen.
    // A list that is part of the page (LogViewer, aria-readonly) does not count.
    expect(css).toMatch(/html:has\(\[role="listbox"\]:not\(\[aria-readonly\]\), \[role="menu"\]\) \[data-bottom-bar\]/);
  });
});
