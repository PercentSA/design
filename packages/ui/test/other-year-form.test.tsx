import { describe, expect, test } from "bun:test";
import { PercentProvider, TimeText, formatDateTime } from "../src";
import { mount, useDom } from "./dom";

useDom();

const now = new Date("2026-09-27T12:45:00Z");

describe("otherYearForm", () => {
  test("words: a day and an instant of another year", () => {
    expect(formatDateTime("2027-02-28", { now, otherYearForm: "words" })).toBe("28 February 2027");
    expect(formatDateTime("2025-09-12T12:45:00Z", { now, otherYearForm: "words" })).toBe("12 September 2025");
    expect(formatDateTime("2027-02-28", { now, lang: "ar", otherYearForm: "words" })).toMatch(/^28 .+ 2027$/);
  });
  test("numeric is the default and gives 0.26.4 text", () => {
    expect(formatDateTime("2027-02-28", { now })).toBe("28/02/2027");
    expect(formatDateTime("2025-09-12T12:45:00Z", { now, otherYearForm: "numeric" })).toBe("12/09/2025");
  });
  test("this year, Today, Yesterday, Tomorrow, full and numeric do not change", () => {
    const o = { now, otherYearForm: "words" as const };
    expect(formatDateTime("2026-12-15", o)).toBe("15 December");
    expect(formatDateTime("2026-09-27T12:45:00Z", o)).toBe("3:45 PM");
    expect(formatDateTime("2026-09-26T12:45:00Z", o)).toBe("Yesterday 3:45 PM");
    expect(formatDateTime("2026-09-28", o)).toBe("Tomorrow");
    expect(formatDateTime("2027-02-28", { ...o, style: "numeric" })).toBe("28/02/2027");
    expect(formatDateTime("2027-02-28", { ...o, style: "export" })).toBe("2027-02-28");
  });
  test("provider and TimeText prop, prop wins, nested keeps outer", async () => {
    const el = await mount(
      <PercentProvider lang="en" otherYearForm="words">
        <PercentProvider lang="en">
          <TimeText value="2027-02-28" now={now} />
          <TimeText value="2027-02-28" now={now} otherYearForm="numeric" />
        </PercentProvider>
      </PercentProvider>,
    );
    const t = [...el.querySelectorAll("time")].map((x) => x.textContent);
    expect(t).toEqual(["28 February 2027", "28/02/2027"]);
    const d = await mount(<TimeText value="2027-02-28" now={now} />);
    expect(d.textContent).toBe("28/02/2027");
  });
});
