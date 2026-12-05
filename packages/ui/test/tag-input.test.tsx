// TagInput: free-text values with suggestions (0.27.0).
import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Field, PercentProvider, TagInput, type AutocompleteSuggestion } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const type = (input: HTMLInputElement, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const input = () => document.querySelector<HTMLInputElement>('[role="combobox"]')!;
const optionTexts = () => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);
const live = () => document.querySelector("[data-tag-input-status]")!.textContent;
const hidden = () => [...document.querySelectorAll<HTMLInputElement>('input[type="hidden"]')].map((i) => `${i.name}=${i.value}`);

const PEOPLE: AutocompleteSuggestion[] = [{ value: "Sara Ahmed" }, { value: "Omar Khalid" }];

function Box({ initial = [], onSubmit, ...props }: Partial<React.ComponentProps<typeof TagInput>> & { initial?: string[]; onSubmit?: () => void }) {
  const [values, setValues] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <TagInput aria-label="People" suggestions={PEOPLE} {...props} values={values} onValuesChange={setValues} />
    </form>
  );
}
const tagTexts = () => [...document.querySelectorAll("form > div > div span")].filter((s) => s.querySelector("button")).map((s) => s.textContent);

describe("TagInput", () => {
  test("Enter adds the trimmed draft and clears it; Enter on an empty draft submits", async () => {
    let submits = 0;
    await mount(<Box onSubmit={() => submits++} />);
    await type(input(), "  Lina  ");
    const ev = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    await act(async () => void input().dispatchEvent(ev));
    expect(ev.defaultPrevented).toBe(true);
    expect(tagTexts()).toEqual(["Lina"]);
    expect(input().value).toBe("");
    const ev2 = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    await act(async () => void input().dispatchEvent(ev2));
    expect(ev2.defaultPrevented).toBe(false);
  });

  test("choosing a suggestion adds it", async () => {
    await mount(<Box />);
    await type(input(), "sara");
    await click(document.querySelector('[role="option"]')!);
    expect(tagTexts()).toEqual(["Sara Ahmed"]);
    expect(input().value).toBe("");
  });

  test("leaving the field adds the draft; a press in the suggestion list does not", async () => {
    await mount(<Box />);
    await act(async () => void input().focus());
    await type(input(), "Lina");
    await act(async () => void input().blur());
    expect(tagTexts()).toEqual(["Lina"]);
    await act(async () => void input().focus());
    await type(input(), "omar");
    // a press in the list keeps the focus in the input (no blur), so the draft is not added
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    await act(async () => void document.querySelector('[role="option"]')!.dispatchEvent(down));
    expect(down.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(input());
    expect(tagTexts()).toEqual(["Lina"]);
    expect(input().value).toBe("omar");
  });

  test("a duplicate (no case, trimmed) is not added again and the draft clears", async () => {
    await mount(<Box initial={["Lina"]} />);
    await type(input(), " lina ");
    await press(input(), { key: "Enter" });
    expect(tagTexts()).toEqual(["Lina"]);
    expect(input().value).toBe("");
  });

  test("a duplicate with another Arabic letter form or accent is not added again", async () => {
    await mount(<Box initial={["احمد", "Rene"]} />);
    await type(input(), "أحمد");
    await press(input(), { key: "Enter" });
    await type(input(), "René");
    await press(input(), { key: "Enter" });
    expect(tagTexts()).toEqual(["احمد", "Rene"]);
    expect(input().value).toBe("");
  });

  test("at max the input is read-only and no value is added", async () => {
    await mount(<Box initial={["a"]} max={2} />);
    expect(input().disabled).toBe(false);
    await type(input(), "b");
    await press(input(), { key: "Enter" });
    expect(tagTexts()).toEqual(["a", "b"]);
    expect(input().readOnly).toBe(true);
    await type(input(), "c");
    await press(input(), { key: "Enter" });
    expect(tagTexts()).toEqual(["a", "b"]);
  });

  test("remove drops the value and moves the focus to the input", async () => {
    await mount(<Box initial={["a", "b"]} max={2} />);
    await click(document.querySelector('button[aria-label="Remove a"]')!);
    expect(tagTexts()).toEqual(["b"]);
    expect(document.activeElement).toBe(input());
    expect(live()).toBe("Removed a");
  });

  test("name posts one hidden input per value", async () => {
    await mount(<Box initial={["a", "b"]} name="people" />);
    expect(hidden()).toEqual(["people=a", "people=b"]);
  });

  test("the live region exists before it speaks, in English and Arabic", async () => {
    await mount(<Box />);
    expect(live()).toBe("");
    await type(input(), "Lina");
    await press(input(), { key: "Enter" });
    expect(live()).toBe("Added Lina");
  });

  test("Arabic live text", async () => {
    await mount(
      <PercentProvider lang="ar">
        <Box />
      </PercentProvider>,
    );
    await type(input(), "لينا");
    await press(input(), { key: "Enter" });
    expect(live()).toBe("أُضيف لينا");
  });

  test("suggestions leave out chosen values", async () => {
    await mount(<Box initial={[" sara ahmed"]} />);
    await type(input(), "a");
    expect(optionTexts()).toEqual(["Omar Khalid"]);
  });

  test("Field names and describes the text input", async () => {
    await mount(
      <Field label="People" hint="Up to five" error="Required">
        <TagInput values={[]} onValuesChange={() => {}} suggestions={PEOPLE} />
      </Field>,
    );
    expect(input().labels?.[0]?.textContent).toContain("People");
    expect(input().getAttribute("aria-describedby")).toBeTruthy();
    expect(input().getAttribute("aria-invalid")).toBe("true");
  });

  test("required means at least one value: 0 blocks the form, 1 submits; aria-required stays", async () => {
    const form = (values: string[]) => (
      <form>
        <Field label="People" required>
          <TagInput values={values} onValuesChange={() => {}} suggestions={PEOPLE} />
        </Field>
      </form>
    );
    await mount(form([]));
    expect(document.querySelector("form")!.checkValidity()).toBe(false);
    document.body.innerHTML = "";
    await mount(form(["Lina"]));
    expect(document.querySelector("form")!.checkValidity()).toBe(true);
    expect(input().required).toBe(false);
    expect(input().getAttribute("aria-required")).toBe("true");
  });

  test("Enter during IME composition adds nothing", async () => {
    await mount(<Box />);
    await type(input(), "たなか");
    const ev = new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true });
    await act(async () => void input().dispatchEvent(ev));
    expect(ev.defaultPrevented).toBe(false);
    expect(tagTexts()).toEqual([]);
    expect(input().value).toBe("たなか");
  });

  test("a focus move to another listbox on the page is still a leave", async () => {
    await mount(
      <>
        <Box />
        <div role="listbox" tabIndex={0} id="other" />
      </>,
    );
    await act(async () => void input().focus());
    await type(input(), "Lina");
    await act(async () => void document.getElementById("other")!.focus());
    expect(tagTexts()).toEqual(["Lina"]);
  });

  test("at max the input keeps the focus (read-only) and the list stays closed", async () => {
    await mount(<Box initial={["a"]} max={2} />);
    await act(async () => void input().focus());
    await type(input(), "b");
    await press(input(), { key: "Enter" });
    expect(input().disabled).toBe(false);
    expect(input().readOnly).toBe(true);
    expect(document.activeElement).toBe(input());
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  });

  test("a disabled TagInput disables its hidden inputs; at max they still post", async () => {
    await mount(<Box initial={["a"]} name="people" disabled />);
    expect(document.querySelector<HTMLInputElement>('input[type="hidden"]')!.disabled).toBe(true);
    document.body.innerHTML = "";
    await mount(<Box initial={["a"]} name="people" max={1} />);
    expect(document.querySelector<HTMLInputElement>('input[type="hidden"]')!.disabled).toBe(false);
  });

  test("a long value wraps inside the tag", async () => {
    await mount(<Box initial={["averyveryverylongvalue"]} />);
    const tag = [...document.querySelectorAll("form span")].find((x) => x.querySelector("button"))!;
    expect(tag.className).toContain("h-auto");
    expect(tag.className).toContain("max-w-full");
    expect(tag.className).toContain("overflow-wrap:anywhere");
  });

  test("duplicate values from the app give no duplicate key warning", async () => {
    const errors: unknown[] = [];
    const orig = console.error;
    console.error = (...a: unknown[]) => void errors.push(a);
    try {
      await mount(<Box initial={["Lina", "Lina"]} name="p" />);
    } finally {
      console.error = orig;
    }
    expect(errors).toEqual([]);
  });

  test("a window blur (the input keeps the focus) does not add the draft", async () => {
    await mount(<Box />);
    await act(async () => void input().focus());
    await type(input(), "Lina");
    await act(async () => void input().dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    expect(tagTexts()).toEqual([]);
    expect(input().value).toBe("Lina");
  });
});
