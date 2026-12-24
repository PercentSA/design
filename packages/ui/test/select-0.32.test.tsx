import { expect, test } from "bun:test";
import { Field, PercentProvider, Select } from "../src";
import { mount, useDom } from "./dom";

useDom();
const options = [{ value: "a", label: "A very long choice that does not fit" }];

for (const [name, props, shown] of [
  ["the chosen item", { defaultValue: "a" }, "A very long choice that does not fit"],
  ["valueText", { defaultValue: "a", valueText: "AV" }, "AV"],
  ["emptyLabel", { emptyLabel: "None" }, "None"],
  ["a placeholder", { placeholder: "Pick one" }, "Pick one"],
] as const)
  test(`a long text stays on one line inside the box: ${name}`, async () => {
    const el = await mount(
      <PercentProvider lang="en">
        <Field label="Kind">
          <Select options={options} {...props} />
        </Field>
      </PercentProvider>,
    );
    const trigger = el.querySelector('[role="combobox"]')!;
    const box = trigger.querySelector(":scope > span")!;
    expect(box.className).toContain("min-w-0");
    expect(box.textContent).toBe(shown);
    // The name still comes from the field label only.
    expect(el.querySelector(`label[for="${trigger.id}"]`)!.textContent).toBe("Kind");
    expect(trigger.getAttribute("aria-label")).toBeNull();
  });
