import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { act, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Alert, Button, ChoiceCardGroup, CopyButton, PercentProvider, RadioGroup, SegmentedControl, Sidebar, StatusBadge, StatusDot, Timeline, Toaster, Toggle, ToggleGroup, toast } from "../src";
import { cn } from "../src/lib/cn";
import { click, mount, useDom } from "./dom";

useDom();

const html = (node: ReactNode) => renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>);
const classesOf = (markup: string) => [...markup.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(" "));
const options = [{ value: "a", label: "A" }];

describe("button text size", () => {
  test("each size and the link variant take text-button-*, and keep the text colour", () => {
    for (const size of ["sm", "md", "lg"] as const)
      for (const variant of ["primary", "link"] as const) {
        const classes = classesOf(html(<Button size={size} variant={variant}>Go</Button>));
        expect(classes).toContain(`text-button-${size}`);
        expect(classes).toContain(variant === "primary" ? "text-primary-fg" : "text-fg");
      }
  });
  test("toggles and segmented control items take text-button-md and keep their line height", () => {
    for (const node of [<Toggle key="t">B</Toggle>, <ToggleGroup key="g" options={options} />, <SegmentedControl key="s" options={options} />]) {
      const classes = classesOf(html(node));
      expect(classes).toContain("text-button-md");
      expect(classes).toContain("leading-tight");
      expect(classes).toContain("text-fg-2");
      expect(classes).not.toContain("text-[13px]");
    }
  });
  test("cn: a later size class wins over text-button-*, and text-button-* over an earlier one", () => {
    expect(cn("text-button-sm", "text-base")).toBe("text-base");
    expect(cn("text-sm", "text-button-lg")).toBe("text-button-lg");
    expect(cn("text-button-md", "text-danger-fg")).toBe("text-button-md text-danger-fg");
  });
});

describe("status dots and single-choice marks", () => {
  test("cn: a later class wins over rounded-dot", () => {
    expect(cn("rounded-dot", "rounded-none")).toBe("rounded-none");
  });
  for (const [name, node, count] of [
    ["StatusDot with its ping", <StatusDot key="a" status="live">Up</StatusDot>, 2],
    ["StatusBadge", <StatusBadge key="b">Draft</StatusBadge>, 1],
    ["Timeline", <Timeline key="c" items={[{ id: "1", title: "One" }]} />, 1],
    ["sidebar item dot", <Sidebar key="d" sections={[{ items: [{ label: "A", href: "/a", status: "danger" }] }]} />, 1],
    ["sidebar rail badge dot", <Sidebar key="e" collapsed sections={[{ items: [{ label: "A", href: "/a", badge: 2 }] }]} />, 1],
  ] as const)
    test(`${name}: rounded-dot`, () => {
      expect(classesOf(html(node)).filter((c) => c === "rounded-dot")).toHaveLength(count);
    });
  test("the toast dot: rounded-dot", async () => {
    await mount(
      <PercentProvider lang="en">
        <Toaster />
      </PercentProvider>,
    );
    await act(async () => void toast({ title: "Saved", tone: "success" }));
    expect(document.querySelector(".bg-live")!.classList.contains("rounded-dot")).toBe(true);
  });
  for (const [name, node, count] of [
    ["RadioGroup: item and inner dot", <RadioGroup key="r" options={options} defaultValue="a" />, 2],
    ["ChoiceCardGroup: tick circle", <ChoiceCardGroup key="c" type="radio" name="n" options={options} />, 1],
  ] as const)
    test(`${name} are always circles`, async () => {
      const el = await mount(<PercentProvider lang="en">{node}</PercentProvider>);
      expect(el.querySelectorAll(".rounded-full")).toHaveLength(count);
      expect(el.querySelector(".rounded-pill")).toBeNull();
    });
});

describe("own icons", () => {
  const alert = (icon?: ReactNode) => html(<Alert title="T" icon={icon} />);
  test("Alert: no prop shows the icon of the tone; a node replaces it; null shows none", () => {
    expect(alert()).toContain("<svg");
    expect(alert(<i data-own />)).toContain('<i data-own="true"></i>');
    expect(alert(<i data-own />)).not.toContain("<svg");
    expect(alert(null)).not.toContain("<svg");
    expect(alert(null)).not.toContain("data-own");
  });
  test("a folded Alert without an icon gives the title both columns before the button", () => {
    const folded = (icon?: ReactNode) => html(<Alert collapsible title="T" icon={icon}>x</Alert>);
    expect(folded(null)).toContain("max-md:col-span-2");
    expect(folded()).not.toContain("max-md:col-span-2");
  });
  test("CopyButton shows `copy`, and `copied` after a press", async () => {
    const own = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } });
    try {
      const el = await mount(
        <PercentProvider lang="en">
          <CopyButton value="v" icons={{ copy: <i data-copy />, copied: <i data-copied /> }} />
        </PercentProvider>,
      );
      expect(el.querySelector("[data-copy]")).not.toBeNull();
      expect(el.querySelector("svg")).toBeNull();
      await click(el.querySelector("button")!);
      expect(el.querySelector("[data-copied]")).not.toBeNull();
      expect(el.querySelector("[data-copy]")).toBeNull();
    } finally {
      if (own) Object.defineProperty(navigator, "clipboard", own);
      else delete (navigator as { clipboard?: unknown }).clipboard;
    }
  });
});

test("the phone menu reads the brand's duration and rise, with today's values as the fallback", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const menu = css.slice(css.indexOf(".p-menu[open] :is(nav > *, .p-menu-foot)"), css.indexOf("html:has(dialog[open])"));
  expect(menu).toContain("animation: p-rise var(--p-duration-menu, 600ms) calc(var(--p-duration-menu, 600ms) / 6) var(--p-ease-out) both;");
  // 160, 220, 280, 340 and 360 ms of 600 ms.
  for (const [selector, part] of [
    ["nav > :nth-child(2)", "4 / 15"],
    ["nav > :nth-child(3)", "11 / 30"],
    ["nav > :nth-child(4)", "7 / 15"],
    ["nav > :nth-child(n + 5)", "17 / 30"],
    [".p-menu-foot", "3 / 5"],
  ])
    expect(menu).toContain(`.p-menu[open] ${selector} {\n    animation-delay: calc(var(--p-duration-menu, 600ms) * ${part});`);
  expect(menu).toContain("translate: 0 var(--p-rise-menu, 1.25rem);");
});
