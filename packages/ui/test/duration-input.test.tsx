import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Field, PercentProvider } from "../src";
import { DurationInput } from "../src/components/duration-input";
import { parseDuration } from "../src/lib/duration";
import { mount, press, useDom } from "./dom";

useDom();

const type = (input: HTMLInputElement, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const leave = (input: HTMLInputElement) =>
  act(async () => {
    input.focus();
    input.blur();
  });

describe("parseDuration", () => {
  test("parseDuration reads each form", () => {
    const read: [string, number][] = [
      ["7:30", 450],
      ["0:45", 45],
      ["24:00", 1440],
      ["7.5", 450],
      ["7,5", 450],
      ["7.25", 435],
      [".5", 30],
      ["730", 450],
      ["1015", 615],
      ["2400", 1440],
      ["7", 420],
      ["07", 420],
      ["24", 1440],
      ["0", 0],
      [" 7:30 ", 450],
      // Arabic-Indic and Persian digits, the Arabic decimal mark.
      ["٧:٣٠", 450],
      ["۷:۳۰", 450],
      ["٧٫٥", 450],
      ["٧٣٠", 450],
    ];
    for (const [text, minutes] of read) expect([text, parseDuration(text)]).toEqual([text, minutes]);
    for (const text of ["760", "7:60", "24:01", "25", "-1", "abc", "", "7:5", "7:", ":30", "7h", "7 30", "12345", "1.2.3", "1,000.5"]) expect([text, parseDuration(text)]).toEqual([text, null]);
  });

  test("max sets the longest duration", () => {
    expect(parseDuration("40", 6000)).toBe(2400);
    expect(parseDuration("40")).toBeNull();
    expect(parseDuration("9", 480)).toBeNull();
  });
});

function Host({ calls, initial = null, lang = "en", max }: { calls: (number | null)[]; initial?: number | null; lang?: "en" | "ar"; max?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <PercentProvider lang={lang}>
      <form>
        <Field label="Time" hint="Hours and minutes">
          <DurationInput
            value={value}
            max={max}
            onValueChange={(v) => {
              calls.push(v);
              setValue(v);
            }}
          />
        </Field>
        <button type="button" data-reset onClick={() => setValue(60)}>
          Reset
        </button>
      </form>
    </PercentProvider>
  );
}

const field = (el: Element) => el.querySelector("input")!;

describe("DurationInput", () => {
  test("shows 7:30 after leaving the field", async () => {
    const calls: (number | null)[] = [];
    const el = await mount(<Host calls={calls} />);
    await type(field(el), "730");
    expect(field(el).value).toBe("730");
    expect(calls).toEqual([]);
    await leave(field(el));
    expect(field(el).value).toBe("7:30");
    expect(calls).toEqual([450]);
    // Leaving again with the same value calls nothing.
    await leave(field(el));
    expect(calls).toEqual([450]);
    await type(field(el), "");
    await leave(field(el));
    expect(calls).toEqual([450, null]);
  });

  test("Enter reads the text too", async () => {
    const calls: (number | null)[] = [];
    const el = await mount(<Host calls={calls} initial={60} />);
    expect(field(el).value).toBe("1:00");
    await type(field(el), "2,5");
    await press(field(el), { key: "Enter" });
    expect(calls).toEqual([150]);
    expect(field(el).value).toBe("2:30");
  });

  test("a text that cannot be read stays with an error", async () => {
    const calls: (number | null)[] = [];
    const el = await mount(<Host calls={calls} initial={60} />);
    await type(field(el), "7:60");
    await leave(field(el));
    expect(calls).toEqual([]);
    expect(field(el).value).toBe("7:60");
    expect(field(el).getAttribute("aria-invalid")).toBe("true");
    const described = field(el).getAttribute("aria-describedby")!.split(" ");
    expect(described.map((id) => document.getElementById(id)!.textContent)).toEqual(["Hours and minutes", "Enter hours and minutes up to 24:00, like 7:30."]);
    // A form cannot send the old value in its place.
    expect(el.querySelector("form")!.checkValidity()).toBe(false);
    // Typing again takes the error away.
    await type(field(el), "7:45");
    expect(field(el).getAttribute("aria-invalid")).toBeNull();
    expect(el.querySelector("form")!.checkValidity()).toBe(true);
    await leave(field(el));
    expect(calls).toEqual([465]);
  });

  test("a value from outside replaces a text that cannot be read", async () => {
    const calls: (number | null)[] = [];
    const el = await mount(<Host calls={calls} />);
    await type(field(el), "abc");
    await leave(field(el));
    await act(async () => el.querySelector<HTMLButtonElement>("[data-reset]")!.click());
    expect(field(el).value).toBe("1:00");
    expect(field(el).getAttribute("aria-invalid")).toBeNull();
    expect(el.querySelector("form")!.checkValidity()).toBe(true);
  });

  test("Arabic: the error is in Arabic and names the longest duration", async () => {
    const el = await mount(<Host calls={[]} lang="ar" max={480} />);
    await type(field(el), "٩");
    await leave(field(el));
    expect(el.textContent).toContain("أدخل الساعات والدقائق حتى 8:00، مثل 7:30.");
  });
});
