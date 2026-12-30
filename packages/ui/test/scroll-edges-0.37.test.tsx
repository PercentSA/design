// useScrollEdges: which sides of a scroll box have more to show. happy-dom has no layout, so the sizes are set on the box.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "react";
import { useScrollEdges } from "../src/lib/scroll-edges";
import { mount, useDom } from "./dom";

useDom();

function Box({ axis }: { axis: "x" | "y" }) {
  const ref = useScrollEdges<HTMLDivElement>(axis);
  return (
    <div ref={ref} id="box">
      <div />
    </div>
  );
}

async function scrolled(axis: "x" | "y", sizes: Partial<Record<"scrollWidth" | "clientWidth" | "scrollHeight" | "clientHeight" | "scrollLeft" | "scrollTop", number>>) {
  const el = (await mount(<Box axis={axis} />)).querySelector<HTMLElement>("#box")!;
  return async (next: typeof sizes) => {
    for (const [name, value] of Object.entries({ ...sizes, ...next })) Object.defineProperty(el, name, { configurable: true, value });
    await act(async () => void el.dispatchEvent(new Event("scroll")));
    return el.getAttribute("data-more");
  };
}

describe("useScrollEdges", () => {
  test("x: the sides with more, with 1 px of tolerance", async () => {
    const at = await scrolled("x", { scrollWidth: 500, clientWidth: 300 });
    expect(await at({ scrollLeft: 0 })).toBe("end");
    expect(await at({ scrollLeft: 100 })).toBe("start end");
    expect(await at({ scrollLeft: 199 })).toBe("start");
    expect(await at({ scrollLeft: 1 })).toBe("end");
    expect(await at({ scrollWidth: 301, scrollLeft: 0 })).toBeNull();
  });

  test("x in Arabic: the scroll position is below 0", async () => {
    const at = await scrolled("x", { scrollWidth: 500, clientWidth: 300 });
    expect(await at({ scrollLeft: -100 })).toBe("start end");
    expect(await at({ scrollLeft: -200 })).toBe("start");
  });

  test("y: top and bottom", async () => {
    const at = await scrolled("y", { scrollHeight: 500, clientHeight: 300 });
    expect(await at({ scrollTop: 0 })).toBe("bottom");
    expect(await at({ scrollTop: 200 })).toBe("top");
  });

  test("p-edges fades the sides on a screen, and not under the focus ring", () => {
    const css = readFileSync(resolve(import.meta.dir, "../styles.css"), "utf8");
    expect(css).toMatch(/@media screen \{\n    \.p-edges \{[^}]*\}\n    \.p-edges\[data-more\]:not\(:focus-visible\) \{/);
    expect(css).toContain("mask-image: linear-gradient(to var(--p-edge-to), transparent, #000 var(--p-edge-first), #000 calc(100% - var(--p-edge-last)), transparent);");
  });
});
