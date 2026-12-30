// The shared strings and classes of 0.37.0.
import { describe, expect, test } from "bun:test";
import { STRINGS } from "../src";
import { DROPDOWN_CONTENT, MENU_CONTENT } from "../src/components/input-classes";

describe("strings", () => {
  test("a size limit for one file has no \"each\"", () => {
    expect(STRINGS.en.fileLimit(10)).toBe("Up to 10 MB each");
    expect(STRINGS.en.fileLimit(10, true)).toBe("Up to 10 MB");
    expect(STRINGS.ar.fileLimit(10)).toBe("حتى 10 ميغابايت لكل ملف");
    expect(STRINGS.ar.fileLimit(10, true)).toBe("حتى 10 ميغابايت");
  });

  test("one file, a day and a week have their words", () => {
    expect([STRINGS.en.dropFile, STRINGS.en.day, STRINGS.en.weekPeriod]).toEqual(["Drop a file here or choose one", "Day", "Week"]);
    expect([STRINGS.ar.dropFile, STRINGS.ar.day, STRINGS.ar.weekPeriod]).toEqual(["أفلت ملفا هنا أو اختره", "يوم", "أسبوع"]);
  });
});

describe("menus", () => {
  test("a long line wraps inside the screen", () => {
    for (const panel of [MENU_CONTENT, DROPDOWN_CONTENT]) expect(panel).toContain("max-w-[min(20rem,calc(100vw-2rem))]");
  });
});
