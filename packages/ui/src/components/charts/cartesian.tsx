import { bandScale, linearScale, nearest, niceTicks, type Point } from "./scale";

// shortcut: a width estimate for 12 px text (tabular digits ≈ 0.6 em), times the text size of the page; measure the text if long labels clip.
const CHAR = 7;
const longest = (texts: string[], scale: number) => texts.reduce((n, t) => Math.max(n, t.length), 1) * CHAR * scale;

/**
 * Plot box and scales of a chart with a value axis and a category axis. The value axis always includes 0.
 * `swap` puts the categories down the side (horizontal bars). `mirror` runs the across axis right to left.
 * `scale` is the text size of the page (2 at 200 %).
 */
export function cartesian(o: { width: number; height: number; labels: string[]; min: number; max: number; format: (n: number) => string; mirror: boolean; swap?: boolean; scale?: number }) {
  const scale = o.scale ?? 1;
  const ticks = niceTicks(Math.min(0, o.min), Math.max(0, o.max));
  const tickText = ticks.map(o.format);
  const sideW = Math.min(o.width * 0.4, longest(o.swap ? o.labels : tickText, scale) + 12);
  const box = { top: 8, bottom: o.height - 24 * scale, left: o.mirror ? 8 : sideW, right: o.width - (o.mirror ? sideW : 8) };
  const across: [number, number] = o.mirror ? [box.right, box.left] : [box.left, box.right];
  const value = linearScale([ticks[0]!, ticks.at(-1)!], o.swap ? across : [box.bottom, box.top]);
  const band = bandScale(o.labels.length, o.swap ? [box.top, box.bottom] : across);
  const centers = o.labels.map((_, i) => band.center(i));
  return {
    ...o,
    scale,
    box,
    ticks,
    tickText,
    value,
    band,
    hit: (x: number, y: number) => nearest(centers, o.swap ? y : x),
    /** Tooltip anchor of row i: at the far end of its values (`ends` = value positions; none when all are missing). */
    anchor: (i: number, ends: number[]): Point => {
      if (!ends.length) ends = [value(0)];
      if (!o.swap) return [band.center(i), Math.min(...ends)];
      return [o.mirror ? Math.min(...ends) : Math.max(...ends), band.center(i)];
    },
  };
}

export type Cartesian = ReturnType<typeof cartesian>;

/** The plot is dir="ltr": an isolate keeps the word order of a label that mixes Arabic with numbers or Latin text. */
export const isolate = (t: string) => `\u2068${t}\u2069`;
/** The direction of the first strong letter of a label (a number or a unit before it does not count). */
export const strongDir = (t: string) => (/^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(t) ? "rtl" : "ltr");

/** Gridlines (`line`, the zero line `line-strong`), value labels and category labels (`fg-3`, tabular digits). */
export function Axes({ c }: { c: Cartesian }) {
  const { box, ticks, tickText, value, band, labels, swap, mirror, scale } = c;
  const values = ticks.map((t, i) => [value(t), tickText[i]!] as const);
  const cats = labels.map((l, i) => [band.center(i), l] as const);
  const side = swap ? cats : values;
  const bottom = swap ? values : cats;
  const half = bottom.map(([, t]) => longest([t], scale) / 2);
  // A label at an edge (the first, the last) moves inside the drawing.
  const x = bottom.map(([p], i) => Math.min(Math.max(p, half[i]!), c.width - half[i]!));
  // Show every k-th bottom label so they never overlap: two neighbours need the half of each and 8 px between their middles.
  const fits = (k: number) => x.every((p, i) => i % k !== 0 || i < k || Math.abs(p - x[i - k]!) >= half[i]! + half[i - k]! + 8);
  let every = 1;
  while (every < bottom.length && !fits(every)) every++;
  return (
    <g className="fill-fg-3 text-xs tabular-nums">
      {ticks.map((t) => {
        const p = value(t);
        const cls = t === 0 ? "stroke-line-strong" : "stroke-line";
        return swap ? <line key={t} x1={p} x2={p} y1={box.top} y2={box.bottom} className={cls} /> : <line key={t} x1={box.left} x2={box.right} y1={p} y2={p} className={cls} />;
      })}
      {side.map(([p, t], i) => (
        <text key={i} x={mirror ? box.right + 8 : box.left - 8} y={p} textAnchor={mirror ? "start" : "end"} dominantBaseline="middle">
          {isolate(t)}
        </text>
      ))}
      {bottom.map(
        ([, t], i) =>
          i % every === 0 && (
            <text key={i} x={x[i]} y={box.bottom + 16 * scale} textAnchor="middle">
              {isolate(t)}
            </text>
          ),
      )}
    </g>
  );
}
