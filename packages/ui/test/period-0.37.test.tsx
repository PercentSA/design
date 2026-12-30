// Day and week periods (0.37.0).
import { describe, expect, test } from "bun:test";
import { addDays, partsOf, periodOf, periodOptions } from "../src";

// Wednesday.
const TODAY = "2026-09-16";

describe("periodOf: day and week", () => {
  test("a day is one day", () => {
    expect(periodOf("day", TODAY)).toEqual({ kind: "day", from: TODAY, to: TODAY });
  });

  test("a week has 7 days from weekStart", () => {
    expect(periodOf("week", TODAY)).toEqual({ kind: "week", from: "2026-09-13", to: "2026-09-19" });
    expect(periodOf("week", TODAY, "gregorian", 6)).toEqual({ kind: "week", from: "2026-09-12", to: "2026-09-18" });
    // The first day of the week is in its own week.
    expect(periodOf("week", "2026-09-12", "gregorian", 6).from).toBe("2026-09-12");
    expect(periodOf("week", "2026-09-12").from).toBe("2026-09-06");
  });

  test("a week over the end of a year", () => {
    expect(periodOf("week", "2027-01-01")).toEqual({ kind: "week", from: "2026-12-27", to: "2027-01-02" });
  });

  test("in the Hijri calendar a week stays 7 days, also over the end of a month", () => {
    const first = periodOf("month", TODAY, "hijri").from;
    const week = periodOf("week", first, "hijri");
    expect(week).toEqual(periodOf("week", first));
    expect(week.to).toBe(addDays(week.from, 6));
    expect(partsOf(first, "hijri").day).toBe(1);
  });
});

describe("periodOptions: day and week", () => {
  test("26 weeks, newest first, with no gap", () => {
    const weeks = periodOptions("week", TODAY, undefined, "gregorian", 6);
    expect(weeks).toHaveLength(26);
    expect(weeks[0]).toEqual(periodOf("week", TODAY, "gregorian", 6));
    for (let i = 1; i < weeks.length; i++) expect(weeks[i]!.to).toBe(addDays(weeks[i - 1]!.from, -1));
  });

  test("31 days back from today", () => {
    const days = periodOptions("day", TODAY);
    expect(days).toHaveLength(31);
    expect([days[0]!.from, days[30]!.from]).toEqual([TODAY, "2026-08-17"]);
  });
});
