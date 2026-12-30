import { describe, expect, test } from "bun:test";
import { FilterBar } from "../src";
import { click, mount, useDom } from "./dom";

useDom();
const noop = () => {};
const classes = (el: Element) => el.className.split(" ");
const box = async (search: Partial<NonNullable<Parameters<typeof FilterBar>[0]["search"]>> = {}) => {
  const el = await mount(<FilterBar search={{ value: "", onValueChange: noop, ...search }} filters={[]} value={{}} onValueChange={noop} />);
  return el.querySelector("input")!.parentElement!;
};

describe("search field", () => {
  test.each([
    ["plain", {}],
    ["with suggestions", { suggestions: ["Riyadh"] }],
  ])("%s: 16rem as before, and a long example text ends with an ellipsis", async (_, search) => {
    const field = await box(search);
    expect(classes(field)).toContain("sm:w-64");
    expect(classes(field)).not.toContain("sm:w-96");
    expect(classes(field)).toContain("[&_input]:text-ellipsis");
  });

  test.each([
    ["plain", {}],
    ["with suggestions", { suggestions: ["Riyadh"] }],
  ])("%s: width wide is 24rem, never wider than the bar", async (_, search) => {
    const field = await box({ ...search, width: "wide" });
    expect(classes(field)).toEqual(expect.arrayContaining(["w-full", "sm:w-96", "sm:max-w-full"]));
    expect(classes(field)).not.toContain("sm:w-64");
  });
});

test("'Clear filters' has a 44 px press area on a touch screen, on the bar and in the sheet", async () => {
  const el = await mount(
    <FilterBar collapseOnPhone filters={[{ key: "branch", label: "Branch", options: [{ value: "a", label: "Olaya" }] }]} value={{ branch: ["a"] }} onValueChange={noop} />,
  );
  const clear = () => [...document.querySelectorAll("button")].filter((b) => b.textContent === "Clear filters");
  expect(clear()).toHaveLength(1);
  expect(classes(clear()[0]!)).toContain("p-touch");
  await click(el.querySelector('button[aria-label="Filters, 1 chosen"]') ?? [...el.querySelectorAll("button")].find((b) => b.textContent!.startsWith("Filters"))!);
  expect(clear()).toHaveLength(2);
  for (const button of clear()) expect(classes(button)).toContain("p-touch");
});
