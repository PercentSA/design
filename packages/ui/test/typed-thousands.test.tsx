import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { DecimalInput, MoneyInput, NumberInput, normalizeAmount, normalizeSignedAmount, parseAmount } from "../src";
import { normalizeDecimal } from "../src/saudi/normalize";
import { mount, useDom } from "./dom";

useDom();

const setText = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
// What the browser does for one edit: replaces the selection, moves the caret, sends "input".
async function change(input: HTMLInputElement, from: number, to: number, text: string, inputType: string) {
  await act(async () => {
    input.focus();
    setText.call(input, input.value.slice(0, from) + text + input.value.slice(to));
    input.setSelectionRange(from + text.length, from + text.length);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType, data: text || null }));
  });
}
const type = async (input: HTMLInputElement, keys: string) => {
  for (const key of keys) await change(input, input.selectionStart!, input.selectionEnd!, key, "insertText");
};
const backspace = (input: HTMLInputElement) => change(input, input.selectionStart! - 1, input.selectionStart!, "", "deleteContentBackward");
const paste = (input: HTMLInputElement, text: string) => change(input, 0, input.value.length, text, "insertFromPaste");

let outside: (value: string) => void;
function Money() {
  const [v, setV] = useState("");
  outside = setV;
  return <MoneyInput value={v} onValueChange={setV} />;
}
let numbers: (number | null)[];
function Num() {
  const [v, setV] = useState<number | null>(null);
  return (
    <NumberInput
      value={v}
      onValueChange={(next) => {
        numbers.push(next);
        setV(next);
      }}
    />
  );
}
function Dec({ scale }: { scale: 2 | 3 | 4 }) {
  const [v, setV] = useState("");
  outside = setV;
  return <DecimalInput scale={scale} value={v} onValueChange={setV} />;
}
const field = async (node: React.ReactNode) => (await mount(node)).querySelector("input")!;

// Typed text, and what a field with 2 decimals shows after the last key.
const TWO_DECIMALS = [
  ["10,5", "10.5"],
  ["10,50", "10.50"],
  ["10,000", "10000"],
  ["10,000.00", "10000.00"],
  ["1,250,000.50", "1250000.50"],
  ["1,250,000", "1250000"],
  ["1,250,50", "1250.50"],
  ["١٠,٥", "10.5"],
  ["١٠,٠٠٠", "10000"],
  ["١٠،٠٠٠", "10000"],
  ["١٬٢٥٠٫٥", "1250.5"],
  ["10.000", "10.00"],
  ["0,500", "0.50"],
  ["١٠،٥", "10.5"],
  ["١٠٫٠٠٠", "10.00"],
] as const;

describe("a typed comma before three digits groups thousands", () => {
  test("MoneyInput, NumberInput and DecimalInput, key by key", async () => {
    for (const [keys, shown] of TWO_DECIMALS)
      for (const node of [<Money />, <Num />, <Dec scale={2} />]) {
        numbers = [];
        const input = await field(node);
        await type(input, keys);
        expect([keys, input.value]).toEqual([keys, shown]);
        expect(input.selectionStart).toBe(shown.length);
      }
  });

  test("NumberInput gives the number, also with a minus sign", async () => {
    numbers = [];
    await type(await field(<Num />), "10,000");
    expect(numbers.at(-1)).toBe(10000);
    const onValueChange: (number | null)[] = [];
    function Signed() {
      const [v, setV] = useState<number | null>(null);
      return <NumberInput value={v} min={-100000} onValueChange={(n) => (onValueChange.push(n), setV(n))} />;
    }
    await type(await field(<Signed />), "-10,000");
    expect(onValueChange.at(-1)).toBe(-10000);
  });

  test("with 3 or 4 decimals one comma stays the decimal mark, until a '.' or a second comma", async () => {
    for (const [keys, shown, scale] of [
      ["1,250", "1.250", 3],
      ["1,250", "1.250", 4],
      ["1,2505", "1.2505", 4],
      ["1,250.5", "1250.5", 3],
      ["1,250.5", "1250.5", 4],
      ["1,250,5", "1250.5", 3],
      ["1,250,000", "1250000", 3],
      ["1,250,000,000", "1250000000", 3],
      ["١,٢٥٠٫٥", "1250.5", 3],
      ["1.250.", "1.250", 3],
      ["1.250,", "1.250", 3],
    ] as const) {
      const input = await field(<Dec scale={scale} />);
      await type(input, keys);
      expect([keys, scale, input.value]).toEqual([keys, scale, shown]);
    }
  });

  test("the caret stays after the typed digit when the comma goes, also in the middle", async () => {
    const input = await field(<Money />);
    await type(input, "10,00");
    input.setSelectionRange(4, 4);
    await type(input, "7");
    expect(input.value).toBe("10070");
    expect(input.selectionStart).toBe(4);
  });

  test("delete after the join works on the joined number", async () => {
    const input = await field(<Money />);
    await type(input, "10,000");
    await backspace(input);
    expect(input.value).toBe("1000");
    await type(input, ".500");
    expect(input.value).toBe("1000.50");
  });

  test("a deleted comma mark is forgotten: a typed '.' then refuses the third decimal", async () => {
    const input = await field(<Money />);
    await type(input, "10,");
    await backspace(input);
    await type(input, ".000");
    expect(input.value).toBe("10.00");
  });

  test("a '.' typed over the whole value is not the old comma", async () => {
    const input = await field(<Money />);
    await type(input, "10,");
    input.setSelectionRange(0, input.value.length);
    await type(input, ".");
    input.setSelectionRange(0, 0);
    await type(input, "10");
    input.setSelectionRange(input.value.length, input.value.length);
    await type(input, "000");
    expect(input.value).toBe("10.00");
  });

  test("a value from outside forgets the comma", async () => {
    for (const node of [<Money />, <Dec scale={2} />]) {
      const input = await field(node);
      await type(input, "10,00");
      await act(async () => outside("12.00"));
      input.setSelectionRange(5, 5);
      await type(input, "0");
      expect(input.value).toBe("12.00");
    }
    // Also a proof of grouping: after a new value one comma is the decimal mark again.
    const input = await field(<Dec scale={3} />);
    await type(input, "1,250,000");
    await act(async () => outside("1250"));
    input.setSelectionRange(4, 4);
    await type(input, ",500");
    expect(input.value).toBe("1250.500");
  });

  test("paste stays as before, and a pasted decimal mark is not a typed comma", async () => {
    const input = await field(<Money />);
    await paste(input, "10,000");
    expect(input.value).toBe("10000");
    await paste(input, "10,5");
    await type(input, "00");
    expect(input.value).toBe("10.50");
  });

  test("normalizeAmount, normalizeSignedAmount, parseAmount and normalizeDecimal read a whole text the same way", () => {
    for (const [text, read] of TWO_DECIMALS) expect([text, normalizeAmount(text)]).toEqual([text, read]);
    expect(normalizeAmount("1,2500")).toBe("1.25");
    expect(normalizeAmount(",500")).toBe(".50");
    expect(normalizeSignedAmount("-10,000", true)).toBe("-10000");
    expect(parseAmount("10,000")).toBe(10000);
    for (const [text, scale, read] of [
      ["10,000", 2, "10000"],
      ["1,250", 3, "1.250"],
      ["1,250", 4, "1.250"],
      ["1,250.5", 3, "1250.5"],
      ["1,250,5", 3, "1250.5"],
      ["1,250,000", 3, "1250000"],
      ["1,250", 1, "1250"],
    ] as const)
      expect([text, scale, normalizeDecimal(text, scale)]).toEqual([text, scale, read]);
  });
});
