import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Button, DecimalInput, MoneyInput, NumberInput } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

describe("Button keeps its element", () => {
  let set: (p: object) => void;
  function Live({ initial }: { initial: object }) {
    const [props, setProps] = useState(initial);
    set = setProps;
    return <Button {...props}>Save</Button>;
  }

  test("the focused button stays when blocked, loading and disabled change", async () => {
    // A conditional spread, so the `blocked` key is absent while the button is free.
    const el = await mount(<Live initial={{}} />);
    const button = el.querySelector("button")!;
    button.focus();
    for (const props of [{ blocked: "Busy" }, {}, { loading: true }, { blocked: "Busy" }, { loading: true }, { disabled: false }]) {
      await act(async () => set(props));
      expect(el.querySelector("button")).toBe(button);
      expect(document.activeElement).toBe(button);
    }
  });

  test("a never-blocked button has no extra markup; a freed one keeps none of the blocked state", async () => {
    const el = await mount(<Live initial={{}} />);
    const plain = el.innerHTML;
    await act(async () => set({ blocked: "Busy" }));
    await click(el.querySelector("button")!);
    expect(document.body.querySelector('[role="tooltip"]')).not.toBeNull();
    await act(async () => set({}));
    expect(el.innerHTML).toBe(plain);
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull();
    // Blocked again: the reason does not open by itself.
    await act(async () => set({ blocked: "Busy" }));
    expect(document.body.querySelector('[role="tooltip"]')).toBeNull();
  });

  test("the reason shows on focus and hides on blur and Escape; the app's handlers still run", async () => {
    const seen: string[] = [];
    const el = await mount(
      <Button blocked="Busy" onFocus={() => seen.push("focus")} onBlur={() => seen.push("blur")}>
        Save
      </Button>,
    );
    const button = el.querySelector("button")!;
    const tip = () => document.body.querySelector('[role="tooltip"]');
    await act(async () => button.focus());
    expect(tip()).not.toBeNull();
    await press(button, { key: "Escape" });
    expect(tip()).toBeNull();
    await act(async () => button.blur());
    await act(async () => button.focus());
    expect(tip()).not.toBeNull();
    await act(async () => button.blur());
    expect(tip()).toBeNull();
    expect(seen).toEqual(["focus", "blur", "focus", "blur"]);
  });
});

/** A paste or a drop as the browser does it: the text replaces the selection, then `input` fires with its type. */
async function paste(input: HTMLInputElement, text: string, inputType = "insertFromPaste") {
  const [a, b] = [input.selectionStart ?? input.value.length, input.selectionEnd ?? input.value.length];
  const next = input.value.slice(0, a) + text + input.value.slice(b);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setter.call(input, next);
    input.setSelectionRange(a + text.length, a + text.length);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType }));
  });
}

type Kind = "signed" | "count" | "money" | "decimal3" | "whole";

async function field(kind: Kind, start = "") {
  const log: string[] = [];
  function Field() {
    const [n, setN] = useState<number | null>(start === "" ? null : Number(start));
    const [t, setT] = useState(start);
    const change = (v: string) => {
      log.push(v);
      setT(v);
    };
    if (kind === "signed" || kind === "count")
      return (
        <NumberInput
          value={n}
          min={kind === "count" ? 0 : undefined}
          onValueChange={(v) => {
            log.push(String(v));
            setN(v);
          }}
        />
      );
    if (kind === "money") return <MoneyInput value={t} onValueChange={change} />;
    return <DecimalInput value={t} scale={kind === "whole" ? 0 : 3} onValueChange={change} />;
  }
  const el = await mount(<Field />);
  const input = el.querySelector("input")!;
  input.focus();
  return { input, log };
}

describe("a pasted text that is not a number is refused as a whole", () => {
  const refused: [Kind, string, string[]][] = [
    ["count", "5", ["-3", "1e2", "abc", "1.2.3", "1,2,3", "1.234,50", "12.345", "12%", "$5"]],
    ["signed", "5", ["1e2", "3-", "--3"]],
    ["money", "5", ["100 200", "1 234,50", "100\t200", "-3", "1e2", "12.345", "1,23,456", "USD 5"]],
    ["decimal3", "5", ["-3", "1e2", "1.2345"]],
    ["whole", "5", ["1.5", "10,5", "-3"]],
  ];
  for (const [kind, start, texts] of refused) {
    test(`${kind}: ${texts.join(" | ")}`, async () => {
      const { input, log } = await field(kind, start);
      for (const text of texts) {
        input.select();
        await paste(input, text);
        expect([text, input.value]).toEqual([text, start]);
        await paste(input, text, "insertFromDrop");
        expect([text, input.value]).toEqual([text, start]);
      }
      expect(log).toEqual([]);
    });
  }

  const accepted: [Kind, string, string][] = [
    ["signed", "-3", "-3"],
    ["signed", "−3", "-3"],
    ["count", " ١٬٢٥٠٫٥ ", "1250.5"],
    ["count", "1,250", "1250"],
    ["count", "10,5", "10.5"],
    ["money", "1,234,567", "1234567"],
    ["money", "1\u00a0234,50", "1234.50"],
    ["money", "12.500", "12.50"],
    ["money", "ر.س 1,250.50", "1250.50"],
    ["money", "1,250 SAR", "1250"],
    ["money", `\u{20c1} 75\n`, "75"],
    ["money", `\u{200f}۱۲\u{200e}`, "12"],
    ["decimal3", "1,234", "1.234"],
    ["whole", "1,234", "1234"],
  ];
  for (const [kind, text, value] of accepted) {
    test(`${kind} takes ${JSON.stringify(text)} as ${value}`, async () => {
      const { input, log } = await field(kind, "5");
      input.select();
      await paste(input, text);
      expect(input.value).toBe(value);
      expect(log.at(-1)).toBe(value);
    });
  }

  test("a paste into the middle that spoils the number is refused and the caret stays", async () => {
    const { input, log } = await field("signed", "12");
    input.setSelectionRange(1, 1);
    await paste(input, "-3");
    expect([input.value, input.selectionStart, log]).toEqual(["12", 1, []]);
  });

  test("typed characters the field does not take are still ignored one by one", async () => {
    const { input } = await field("count", "5");
    await paste(input, "e", "insertText");
    expect(input.value).toBe("5");
    await paste(input, "2", "insertText");
    expect(input.value).toBe("52");
  });
});
