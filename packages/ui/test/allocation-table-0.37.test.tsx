import { describe, expect, test } from "bun:test";
import { AllocationTable, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();

const rows = [{ id: "a", open: "1250.00", no: "INV-1", date: "12/09" }];
const name = (el: Element) =>
  el
    .getAttribute("aria-labelledby")!
    .split(" ")
    .map((id) => document.getElementById(id)!.textContent)
    .join(" ");

describe("AllocationTable in a narrow box", () => {
  test("each row is a card with a name before each value, by the width of the part", async () => {
    const el = await mount(
      <PercentProvider lang="en">
        <AllocationTable caption="Open" rows={rows} columns={[{ key: "no", header: "Number" }, { key: "date", header: "Date" }]} value={{}} onValueChange={() => {}} applied="0" rest="0" />
      </PercentProvider>,
    );
    expect(el.firstElementChild!.classList.contains("@container")).toBe(true);
    expect(el.querySelector("thead")!.classList.contains("@max-[30rem]:sr-only")).toBe(true);
    const row = el.querySelector("tbody tr")!;
    expect(row.classList.contains("@max-[30rem]:rounded-card")).toBe(true);
    // The last card keeps its border.
    expect(el.querySelector("tbody")!.classList.contains("@max-[30rem]:[&_tr:last-child]:border")).toBe(true);
    const [no, date, open, amount] = [...row.querySelectorAll("td")];
    expect(no!.textContent).toBe("INV-1");
    for (const [cell, label] of [[date!, "Date"], [open!, "Open amount"]] as const) {
      expect(cell.firstElementChild!.textContent).toBe(label);
      expect(cell.firstElementChild!.classList.contains("@max-[30rem]:inline")).toBe(true);
    }
    expect(amount!.firstElementChild!.classList.contains("@max-[30rem]:not-sr-only")).toBe(true);
    // With large text the box goes under its name: it is never too narrow for its amount.
    expect(el.querySelector("input")!.parentElement!.classList.contains("@max-[30rem]:min-w-[min(9rem,100%)]")).toBe(true);
    expect(name(el.querySelector("input")!)).toBe("Amount to apply INV-1");
  });
});
