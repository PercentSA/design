import { expect, test } from "bun:test";
import { PercentProvider, Select } from "../src";
import { mount, useDom } from "./dom";

useDom();
const box = async (lang: "en" | "ar", props: Partial<Parameters<typeof Select>[0]>) => {
  const el = await mount(
    <PercentProvider lang={lang}>
      <Select aria-label="x" options={[{ value: "a", label: "A long Latin name" }, { value: "b", label: <b>Badge</b> }]} {...props} />
    </PercentProvider>,
  );
  return el.querySelector('[role="combobox"] > span')!;
};

for (const [lang, side] of [
  ["en", "text-left"],
  ["ar", "text-right"],
] as const)
  test(`a text value takes its own direction and the page's side (${lang})`, async () => {
    for (const props of [{ defaultValue: "a" }, { defaultValue: "a", valueText: "AV" }, { emptyLabel: "None" }, { placeholder: "Pick" }]) {
      const b = await box(lang, props);
      expect(b.getAttribute("dir")).toBe("auto");
      expect(b.className.split(" ")).toContain(side);
    }
  });

test("a value that is not text keeps the direction of the page", async () => {
  for (const props of [{ defaultValue: "b" }, { defaultValue: "a", valueText: <b>x</b> }]) {
    const b = await box("ar", props);
    expect(b.getAttribute("dir")).toBeNull();
    expect(b.className.split(" ")).toContain("text-start");
  }
});
