import { describe, expect, test } from "bun:test";
import { Button, OnceValueDialog, PercentProvider } from "../src";

import { click, mount, useDom } from "./dom";

useDom();

const open = (actions?: React.ReactNode) =>
  mount(
    <PercentProvider lang="en">
      <OnceValueDialog open title="New code" value="7KQ2-M9XD-44TR" onDone={() => {}} actions={actions} />
    </PercentProvider>,
  );
const button = (name: string) => [...document.querySelectorAll("button")].find((b) => b.textContent === name)!;

describe("OnceValueDialog", () => {
  test("the Copy button goes under a value with less than 9rem", async () => {
    await open();
    const code = document.querySelector("code")!;
    expect(code.className).toContain("min-w-[min(9rem,100%)]");
    expect(code.parentElement!.classList.contains("flex-wrap")).toBe(true);
  });
  test("actions stand before Done, the first focus stays on Copy", async () => {
    let printed = 0;
    await open(<Button onClick={() => printed++}>Print</Button>);
    expect([...button("Done").parentElement!.children].map((b) => b.textContent)).toEqual(["Print", "Done"]);
    expect(button("Done").parentElement!.classList.contains("flex-wrap")).toBe(true);
    expect(document.activeElement?.textContent).toBe("Copy");
    await click(button("Print"));
    expect(printed).toBe(1);
  });
});
