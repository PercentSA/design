import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Checkbox, ChoiceCardGroup, PercentProvider, RadioGroup, Switch } from "../src";

const why = "Why it is blocked";
for (const [name, node] of [
  ["Checkbox", <Checkbox key="c" label="L" description={why} disabled />],
  ["Switch", <Switch key="s" label="L" description={why} disabled />],
  ["RadioGroup", <RadioGroup key="r" options={[{ value: "a", label: "L", description: why, disabled: true }]} />],
  ["ChoiceCardGroup", <ChoiceCardGroup key="k" type="radio" name="n" options={[{ value: "a", label: "L", description: why, disabled: true }]} />],
] as const)
  test(`a disabled ${name} fades the box and the label, not the description`, () => {
    const el = document.createElement("div");
    el.innerHTML = renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>);
    const description = [...el.querySelectorAll("span")].find((s) => s.textContent === why && !s.firstElementChild)!;
    for (let at: Element | null = description; at; at = at.parentElement) expect(at.className.split(" ").filter((c) => c === "opacity-50" || c === "has-disabled:opacity-50")).toEqual([]);
    expect(el.innerHTML).toContain("opacity-50");
  });
