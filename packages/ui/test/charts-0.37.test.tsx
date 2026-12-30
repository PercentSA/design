import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Axes, cartesian } from "../src/components/charts/cartesian";

// The estimate that the chart itself uses: 7 px for a character.
const CHAR = 7;
const bottom = (labels: string[], width: number, mirror = false, scale = 1) => {
  const c = cartesian({ width, height: 200, labels, min: 0, max: 10, format: String, mirror, scale });
  const d = new DOMParser().parseFromString(renderToStaticMarkup(<svg><Axes c={c} /></svg>), "text/html");
  return [...d.querySelectorAll('text[text-anchor="middle"]')].map((t) => {
    const text = t.textContent!.replace(/[\u2068\u2069]/g, "");
    const x = Number(t.getAttribute("x"));
    return { text, from: x - (text.length * CHAR * scale) / 2, to: x + (text.length * CHAR * scale) / 2 };
  });
};
const long = ["First week of January", "Feb", "Mar", "Last week of April"];

describe("bottom labels", () => {
  test.each([false, true])("the first and the last stay inside the drawing (mirror %p)", (mirror) => {
    const texts = bottom(long, 640, mirror);
    expect(texts.map((t) => t.text)).toEqual(long);
    for (const t of texts) {
      expect(t.from).toBeGreaterThanOrEqual(0);
      expect(t.to).toBeLessThanOrEqual(640);
    }
  });
  test("labels do not overlap, after the move too", () => {
    for (const width of [200, 320, 480, 640]) {
      const texts = bottom(long, width).sort((a, b) => a.from - b.from);
      for (let i = 1; i < texts.length; i++) expect(texts[i]!.from).toBeGreaterThan(texts[i - 1]!.to);
    }
  });
  test("with text at 200 % too: they do not overlap and stay inside", () => {
    for (const width of [328, 640]) {
      const texts = bottom(["Riyadh", "Jeddah", "Dammam", "Tabuk"], width, false, 2).sort((a, b) => a.from - b.from);
      for (let i = 1; i < texts.length; i++) expect(texts[i]!.from).toBeGreaterThan(texts[i - 1]!.to);
      expect(texts[0]!.from).toBeGreaterThanOrEqual(0);
      expect(texts.at(-1)!.to).toBeLessThanOrEqual(width);
    }
  });
  test("with text at 200 % the numbers at the side have their room", () => {
    const at = (scale: number) => cartesian({ width: 640, height: 200, labels: ["a"], min: 0, max: 150_000, format: String, mirror: false, scale }).box;
    // 12 px of it is the gap to the numbers.
    expect(at(2).left - 12).toBe(2 * (at(1).left - 12));
    expect(200 - at(2).bottom).toBe(2 * (200 - at(1).bottom));
  });
  test("one long label does not hide the short ones: the width of each neighbour counts", () => {
    const labels = ["a", "b", "c", "d", "A long name of a week", "f", "g", "h", "i", "j"];
    expect(bottom(labels, 1000).length).toBe(labels.length);
  });
});
