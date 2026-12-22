// Large parts for a till (0.35.0).
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShell, Button, buttonClass, Display, Input, Kbd, MoneyInput, NumberInput, StatusDot } from "../src";
import { mount, useDom } from "./dom";

useDom();
const noop = () => {};
const classes = (el: Element) => el.className.split(" ");

describe("Button size xl", () => {
  test("64 px, 18 px text, 20 px icon; icon only is square", () => {
    const xl = buttonClass("primary", "xl").split(" ");
    for (const c of ["h-16", "px-8", "text-lg"]) expect(xl).toContain(c);
    expect(xl.join(" ")).toContain("size-5");
    expect(xl.join(" ")).not.toContain("size-4");
    expect(buttonClass("primary", "xl", true).split(" ")).toContain("size-16");
    expect(buttonClass("link", "xl").split(" ")).toContain("text-lg");
  });
});

describe("Button aria-pressed, secondary", () => {
  test("the look of a pressed Toggle, also in high contrast mode", async () => {
    const el = await mount(
      <Button variant="secondary" aria-pressed>
        Cash
      </Button>,
    );
    const c = classes(el.querySelector("button")!);
    for (const name of ["aria-pressed:border-fg", "aria-pressed:bg-surface-2", "aria-pressed:text-fg", "forced-colors:aria-pressed:bg-[Highlight]", "forced-colors:aria-pressed:text-[HighlightText]"]) expect(c).toContain(name);
    expect(buttonClass("ghost")).not.toContain("aria-pressed");
  });
});

describe("size lg of the number fields", () => {
  const LG = ["h-16", "text-2xl", "font-semibold", "tabular-nums"];
  const box = (el: Element) => el.querySelector("input:not([type=hidden])")!.closest("div") ?? el.querySelector("input")!;

  test("Input, with no native size attribute", async () => {
    const el = await mount(<Input aria-label="Code" size="lg" />);
    const input = el.querySelector("input")!;
    for (const c of LG) expect(classes(input)).toContain(c);
    expect(input.hasAttribute("size")).toBe(false);
    expect((await mount(<Input aria-label="Code" />)).querySelector("input")!.className).not.toContain("h-16");
  });

  test("MoneyInput: the box grows; the Riyal sign follows the text size", async () => {
    const el = await mount(<MoneyInput aria-label="Amount" size="lg" value="12" onValueChange={noop} />);
    for (const c of LG) expect(classes(box(el))).toContain(c);
    expect(el.querySelector("svg")!.getAttribute("class")).toContain("h-[0.72em]");
  });

  test("NumberInput: 48 px step buttons; the default does not change", async () => {
    const lg = await mount(<NumberInput aria-label="Quantity" size="lg" value={1} onValueChange={noop} />);
    for (const c of LG) expect(classes(box(lg))).toContain(c);
    for (const b of lg.querySelectorAll("button")) expect(classes(b)).toContain("size-12");
    const md = await mount(<NumberInput aria-label="Quantity" value={1} onValueChange={noop} />);
    expect(box(md).className).not.toContain("h-16");
    for (const b of md.querySelectorAll("button")) expect(classes(b)).toContain("size-(--p-control-h-xs)");
  });
});

describe("small marks", () => {
  test("Kbd quiet takes the colour around it", () => {
    const quiet = renderToStaticMarkup(<Kbd tone="quiet">F2</Kbd>);
    expect(quiet).toContain("border-[color-mix(in_srgb,currentColor_60%,transparent)]");
    // The text is not faded (AA on every button colour).
    expect(quiet).toContain("text-current");
    expect(quiet).toContain("bg-transparent");
    expect(quiet).not.toContain("bg-surface");
    expect(renderToStaticMarkup(<Kbd>F2</Kbd>)).toContain("border-line-strong bg-surface");
  });

  test("Display numeric", () => {
    const out = renderToStaticMarkup(<Display numeric>1,250.00</Display>);
    expect(out).toContain("tabular-nums");
    expect(out).toContain("tracking-normal");
    expect(out).not.toContain('numeric=""');
    expect(renderToStaticMarkup(<Display>Total</Display>)).not.toContain("tabular-nums");
  });

  test("StatusDot still does not move", () => {
    expect(renderToStaticMarkup(<StatusDot status="live">Online</StatusDot>)).toContain("animate-ping");
    expect(renderToStaticMarkup(<StatusDot status="live" still>Online</StatusDot>)).not.toContain("animate-ping");
  });

  test('AppShell density="till"', () => {
    expect(renderToStaticMarkup(<AppShell density="till">x</AppShell>)).toContain('data-density="till"');
  });
});
