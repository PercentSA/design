// Faults fixed in 0.35.0.
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, Button, buttonClass, Dialog, Input, Money, NumberInput, OtpInput, Sheet } from "../src";
import { mount, useDom } from "./dom";

useDom();
const noop = () => {};

describe("an icon size does not reach the Riyal sign", () => {
  test("Button with Money: the sign keeps its own height and width", async () => {
    const el = await mount(
      <Button>
        <Money amount={12} />
      </Button>,
    );
    const sign = el.querySelector("svg")!;
    expect(sign.hasAttribute("data-riyal")).toBe(true);
    expect(sign.getAttribute("class")).toContain("h-[0.72em] w-auto");
    // The button's size rules skip the sign, and keep the weight of a plain `svg` rule, so a caller's [&_svg]:size-* still wins.
    const sized = buttonClass().split(" ").filter((c) => c.includes("svg") && c.includes("size-"));
    expect(sized).toEqual(["[&_:where(svg:not([data-riyal]))]:size-4"]);
    expect(sign.matches(":not([data-riyal])")).toBe(false);
  });

  test("no component sets a size on every svg", async () => {
    const { Glob } = await import("bun");
    const src = new URL("../src/", import.meta.url).pathname;
    const found: string[] = [];
    for (const file of new Glob("**/*.{ts,tsx}").scanSync(src)) {
      if ((await Bun.file(src + file).text()).includes("[&_svg]:size-")) found.push(file);
    }
    expect(found).toEqual([]);
  });

  test("Input start and Badge", () => {
    const out = renderToStaticMarkup(
      <>
        <Input aria-label="x" start={<Money amount={1} />} />
        <Badge>
          <Money amount={1} />
        </Badge>
      </>,
    );
    expect(out).not.toContain("[&amp;_svg]:size-");
  });
});

describe("close button of a dialog and a sheet", () => {
  const FINGER = ["in-data-[density=till]:size-(--p-control-h-sm)", "pointer-coarse:in-data-[density=touch]:size-(--p-control-h-sm)", "size-9"];
  for (const [name, node] of [
    ["Sheet", <Sheet key="s" open onOpenChange={noop} title="Cart">x</Sheet>],
    ["Dialog", <Dialog key="d" open onOpenChange={noop} title="Cart">x</Dialog>],
  ] as const) {
    test(name, async () => {
      await mount(node);
      const close = document.querySelector('[aria-label="Close"]')!;
      for (const c of FINGER) expect(close.classList.contains(c)).toBe(true);
    });
  }
});

test("OtpInput: the boxes shrink on a narrow screen, also with large text, and are 48 px when there is room", async () => {
  const el = await mount(<OtpInput aria-label="Code" />);
  const box = el.querySelector('input:not([type="hidden"])')!;
  for (const c of ["h-12", "w-12", "min-w-0"]) expect(box.classList.contains(c)).toBe(true);
  expect(box.closest('[role="group"]')!.classList.contains("min-w-0")).toBe(true);
});

test("NumberInput: the number is centred on the input, not on the box only", async () => {
  const el = await mount(<NumberInput aria-label="Quantity" value={1} onValueChange={noop} />);
  expect(el.querySelector("input")!.parentElement!.classList.contains("[&_input]:text-center")).toBe(true);
});
