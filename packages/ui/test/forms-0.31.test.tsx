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
  test("another country with the same text shows the issue after touch", async () => {
    function Box() {
      const [country, setCountry] = useState<PhoneCountryCode>("SA");
      return <PhoneInput value="0501234567" onValueChange={() => {}} country={country} onCountryChange={setCountry} savedValue="0501234567" aria-label="Phone" />;
    }
    const el = await mount(<Box />);
    const input = el.querySelector<HTMLInputElement>("input[type=tel]")!;
    await act(async () => input.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
    await click(el.querySelector('[role="combobox"]')!);
    await click([...document.querySelectorAll('[role="option"]')].find((o) => o.textContent?.includes("Kuwait"))!);
    await act(async () => input.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    expect(input.getAttribute("aria-invalid")).toBe("true");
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
    await type(document.querySelector<HTMLTextAreaElement>("[data-dialog-reason]")!, "Because");
    await click(button("Go"));
    expect(onAction).toHaveBeenCalledWith("Because");
  });
});

describe("FieldsSheet error and no change", () => {
  function Host({ onSubmit, error }: { onSubmit: () => void; error?: string }) {
    return <FieldsSheet title="Edit" fields={[{ key: "a", label: "Name", value: "x" }]} open onOpenChange={() => {}} onSubmit={onSubmit} error={error} />;
  }
  const sheet = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
  test("error shows in the sheet", async () => {
    stubMatchMedia(true);
    await mount(<Host onSubmit={() => {}} error="Server said no." />);
    await settle();
    expect(sheet().textContent).toContain("Server said no.");
  });
  test("Save with no change says so and does not submit; after a change it submits", async () => {
    stubMatchMedia(true);
    const onSubmit = mock(() => {});
    await mount(<Host onSubmit={onSubmit} />);
    await settle();
    const save = () => sheet().querySelector<HTMLButtonElement>('button[type="submit"]')!;
    await click(save());
    expect(sheet().textContent).toContain("No change yet.");
    expect(onSubmit).not.toHaveBeenCalled();
    await type(sheet().querySelector("input")!, "y");
    await click(save());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
