// Form gaps (0.31.0): LineItemsEditor removeLabel, TagInput onDraftChange, Tag ring gap, PhoneInput country,
// ActionDialog reason error, FieldsSheet error and no change.
import { describe, expect, mock, test } from "bun:test";
import { act, useState } from "react";
import { ActionDialog, FieldsSheet, LineItemsEditor, PhoneInput, TagInput, type PhoneCountryCode } from "../src";
import { click, mount, stubMatchMedia, useDom } from "./dom";

useDom();

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 20)));
const type = (input: HTMLInputElement | HTMLTextAreaElement, text: string) =>
  act(async () => {
    const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const button = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent === text)!;

describe("LineItemsEditor removeLabel", () => {
  const render = (removeLabel?: (n: number) => string) =>
    mount(
      <LineItemsEditor
        caption="Facts"
        lines={[{ id: "a" }, { id: "b" }]}
        getKey={(l) => l.id}
        columns={[{ key: "t", header: "Text", cell: () => <span>x</span> }]}
        onRemove={() => {}}
        removeLabel={removeLabel}
      />,
    );
  const names = () => [...document.querySelectorAll("[data-line-action]")].map((b) => b.getAttribute("aria-label"));
  test("names the remove button with the app's words", async () => {
    await render((n) => `Remove fact ${n}`);
    expect(names()).toContain("Remove fact 2");
  });
  test("default: Remove line n", async () => {
    await render();
    expect(names()).toContain("Remove line 2");
  });
});

describe("TagInput onDraftChange", () => {
  test("reports the draft while typing and empty after Enter adds the tag", async () => {
    const drafts: string[] = [];
    function Box() {
      const [values, setValues] = useState<string[]>([]);
      return <TagInput aria-label="People" suggestions={[]} values={values} onValuesChange={setValues} onDraftChange={(d) => drafts.push(d)} />;
    }
    await mount(<Box />);
    const input = document.querySelector<HTMLInputElement>('[role="combobox"]')!;
    await type(input, "abc");
    expect(drafts.at(-1)).toBe("abc");
    await act(async () => void input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
    expect(drafts.at(-1)).toBe("");
  });
  test("the tag remove button has a gap from the label", async () => {
    await mount(<TagInput aria-label="People" suggestions={[]} values={["Sara"]} onValuesChange={() => {}} />);
    expect(document.querySelector("button[aria-label]")!.className).toContain("ms-1");
  });
});

describe("PhoneInput country", () => {
  const blur = (input: HTMLInputElement) => act(async () => input.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
  const pick = async (el: Element, name: string) => {
    await click(el.querySelector('[role="combobox"]')!);
    await click([...document.querySelectorAll('[role="option"]')].find((o) => o.textContent?.includes(name))!);
  };
  function Box({ saved, savedCountry, start = "SA" }: { saved?: string; savedCountry?: PhoneCountryCode; start?: PhoneCountryCode }) {
    const [country, setCountry] = useState<PhoneCountryCode>(start);
    return <PhoneInput value="0501234567" onValueChange={() => {}} country={country} onCountryChange={setCountry} savedValue={saved} savedCountry={savedCountry} aria-label="Phone" />;
  }
  test("a country change alone does not touch the field: the issue shows after blur", async () => {
    const el = await mount(<Box saved="0501234567" savedCountry="SA" />);
    const input = el.querySelector<HTMLInputElement>("input[type=tel]")!;
    await pick(el, "Kuwait");
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
    await blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
  test("blur first (quiet), then another country with the same text shows the issue", async () => {
    const el = await mount(<Box saved="0501234567" savedCountry="SA" />);
    const input = el.querySelector<HTMLInputElement>("input[type=tel]")!;
    await blur(input);
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
    await pick(el, "Kuwait");
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
  test("a new savedCountry (saved with another country, form stays open) is quiet again", async () => {
    function Host() {
      const [sc, setSc] = useState<PhoneCountryCode>("SA");
      return (
        <>
          <button onClick={() => setSc("KW")}>Saved</button>
          <Box saved="0501234567" savedCountry={sc} start="KW" />
        </>
      );
    }
    const el = await mount(<Host />);
    const input = el.querySelector<HTMLInputElement>("input[type=tel]")!;
    await blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    await click(button("Saved"));
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
  });
  test("stored data that loads after the first render stays quiet", async () => {
    function Host() {
      const [loaded, setLoaded] = useState(false);
      return (
        <>
          <button onClick={() => setLoaded(true)}>Load</button>
          <Box saved={loaded ? "0501234567" : undefined} savedCountry={loaded ? "KW" : undefined} start={loaded ? "KW" : "SA"} />
        </>
      );
    }
    const el = await mount(<Host />);
    await click(button("Load"));
    const input = el.querySelector<HTMLInputElement>("input[type=tel]")!;
    await blur(input);
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
  });
});

describe("ActionDialog reason error", () => {
  test("a press with an empty required reason shows the error, focuses the field, and does not act", async () => {
    const onAction = mock(() => {});
    await mount(
      <ActionDialog open onOpenChange={() => {}} title="Cancel" subject={{ title: "Site" }} effects={["It stops."]} reason={{ label: "Reason", required: true }} action="Go" onAction={onAction} />,
    );
    await settle();
    await click(button("Go"));
    await settle();
    expect(document.body.textContent).toContain("This field is required.");
    expect(document.activeElement).toBe(document.querySelector("[data-dialog-reason]"));
    expect(onAction).not.toHaveBeenCalled();
    const reasonEl = document.querySelector<HTMLTextAreaElement>("[data-dialog-reason]")!;
    expect(reasonEl.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(reasonEl.getAttribute("aria-describedby")!.split(" ").pop()!)?.textContent).toContain("This field is required.");
    await type(reasonEl, "Because");
    expect(document.body.textContent).not.toContain("This field is required.");
    await click(button("Go"));
    expect(onAction).toHaveBeenCalledWith("Because");
  });
});

describe("FieldsSheet error and requireChange", () => {
  function Host({ onSubmit, error, requireChange, check }: { onSubmit: () => void; error?: string; requireChange?: boolean; check?: (t: string) => string | undefined }) {
    return <FieldsSheet title="Edit" fields={[{ key: "a", label: "Name", value: "x", check }]} open onOpenChange={() => {}} onSubmit={onSubmit} error={error} requireChange={requireChange} />;
  }
  const sheet = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
  const save = () => sheet().querySelector<HTMLButtonElement>('button[type="submit"]')!;
  test("error shows in the sheet, directly above the footer (after the fields)", async () => {
    stubMatchMedia(true);
    await mount(<Host onSubmit={() => {}} error="Server said no." />);
    await settle();
    const alert = [...sheet().querySelectorAll('[role="alert"]')].find((a) => a.textContent?.includes("Server said no."))!;
    expect(alert).toBeTruthy();
    expect(sheet().querySelector("input")!.compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  test("without requireChange an unchanged Save calls onSubmit", async () => {
    stubMatchMedia(true);
    const onSubmit = mock(() => {});
    await mount(<Host onSubmit={onSubmit} />);
    await settle();
    await click(save());
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(sheet().textContent).not.toContain("No change yet.");
  });
  test("requireChange: unchanged Save says so and does not submit; after a change it submits", async () => {
    stubMatchMedia(true);
    const onSubmit = mock(() => {});
    await mount(<Host onSubmit={onSubmit} requireChange />);
    await settle();
    await click(save());
    expect(sheet().textContent).toContain("No change yet.");
    expect(onSubmit).not.toHaveBeenCalled();
    await type(sheet().querySelector("input")!, "y");
    await click(save());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  test("requireChange: a failed check shows its error, not the no-change text", async () => {
    stubMatchMedia(true);
    await mount(<Host onSubmit={() => {}} requireChange check={() => "Bad value."} />);
    await settle();
    await click(save());
    expect(sheet().textContent).toContain("Bad value.");
    expect(sheet().textContent).not.toContain("No change yet.");
  });
});
