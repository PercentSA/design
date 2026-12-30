import { expect, test } from "bun:test";
import { WeekGrid } from "../src";
import { mount, useDom } from "./dom";

useDom();

const DAYS = ["Sun", "Mon", "Tue"].map((label, i) => ({ date: `2026-03-0${i + 1}`, label }));

test("a read-only cell without time shows the dash of the totals, and a screen reader hears 0:00", async () => {
  const el = await mount(
    <WeekGrid
      caption="Week"
      rows={[{ id: "a", label: "Design" }]}
      days={DAYS}
      cells={{ a: { "2026-03-01": { minutes: 0, readOnly: true }, "2026-03-02": { minutes: 450, readOnly: true }, "2026-03-03": { minutes: 0 } } }}
      onChange={() => {}}
    />,
  );
  const [none, some] = el.querySelectorAll("tbody td");
  expect(none!.querySelector("[aria-hidden]")!.textContent).toBe("–");
  expect(none!.querySelector(".sr-only")!.textContent).toBe("0:00");
  expect(some!.textContent).toBe("7:30");
  // A cell that can change keeps the text that was typed.
  expect(el.querySelector("input")!.value).toBe("0:00");
});
