import { expect, test } from "bun:test";
import { act } from "react";
import { ContextMenu, DropdownMenu, PercentProvider } from "../src";
import { mount, press, useDom } from "./dom";

useDom();
const items = [{ label: "One" }];
const content = () => document.querySelector<HTMLElement>('[role="menu"]')!.className.split(" ");

test("a long dropdown menu keeps to the screen and scrolls", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <DropdownMenu trigger={<button type="button">Menu</button>} items={items} />
    </PercentProvider>,
  );
  await press(el.querySelector("button")!, { key: "Enter" });
  expect(content()).toEqual(expect.arrayContaining(["overflow-y-auto", "max-h-(--radix-dropdown-menu-content-available-height)"]));
});

test("a long context menu too", async () => {
  const el = await mount(
    <PercentProvider lang="en">
      <ContextMenu items={items}>
        <div>Area</div>
      </ContextMenu>
    </PercentProvider>,
  );
  await act(async () => {
    el.querySelector("div")!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  });
  expect(content()).toEqual(expect.arrayContaining(["overflow-y-auto", "max-h-(--radix-context-menu-content-available-height)"]));
});
