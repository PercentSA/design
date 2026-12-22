import { expect, test } from "bun:test";
import { Card, Combobox, DropdownMenu, List, ListItem, PageHeader, PercentProvider } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();
const why = "Why it is blocked";
const items = [{ label: "L", description: why, disabled: true, icon: <svg /> }];
const faded = (c: string) => c === "opacity-50" || c === "data-disabled:opacity-50" || c === "disabled:opacity-50";
/** No class that fades on the description or on a parent of it (a `…:opacity-100` cancels the item's own). */
const full = () => {
  const description = [...document.querySelectorAll("span, div")].find((s) => s.textContent === why && !s.firstElementChild)!;
  for (let at: Element | null = description; at; at = at.parentElement) {
    const classes = (at.getAttribute("class") ?? "").split(" ");
    expect(classes.filter(faded)).toEqual([]);
  }
};

test("a disabled menu item keeps its description", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <DropdownMenu trigger={<button type="button">M</button>} items={items} />
    </PercentProvider>,
  );
  await press(el.querySelector("button")!, { key: "Enter" });
  full();
  expect(document.querySelector('[role="menuitem"]')!.className).toContain("data-disabled:opacity-100");
});

test("a disabled Combobox option keeps its description", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <Combobox aria-label="c" value={null} onValueChange={() => {}} options={[{ value: "a", label: "L", description: why, disabled: true }]} />
    </PercentProvider>,
  );
  await click(el.querySelector("input")!);
  full();
  expect(document.querySelector('[role="option"]')!.className).toContain("data-disabled:opacity-100");
});

test("the phone menu of PageHeader too", async () => {
  await mount(
    <PercentProvider lang="en">
      <PageHeader title="T" menu={items} />
    </PercentProvider>,
  );
  await click([...document.querySelectorAll("button")].find((b) => b.textContent === "More actions")!);
  full();
});

test("a disabled ListItem keeps its description; the title fades", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <List>
        <ListItem title="L" description={why} onSelect={() => {}} disabled trailing="T" />
      </List>
    </PercentProvider>,
  );
  full();
  expect(el.querySelector("button")!.parentElement!.className).toContain("opacity-50");
});

test("a disabled Card keeps its description; the title and the body fade", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <Card title="L" description={why} onSelect={() => {}} disabled>
        <p>Body</p>
      </Card>
    </PercentProvider>,
  );
  full();
  expect(el.querySelector("h3")!.className).toContain("opacity-50");
});
