import { expect, test } from "bun:test";
import { cn } from "../src/lib/cn";

test("cn: a later class wins over the brand shape and weight utilities", () => {
  expect(cn("rounded-control", "rounded-lg")).toBe("rounded-lg");
  expect(cn("rounded-badge", "rounded-none")).toBe("rounded-none");
  expect(cn("font-label", "font-semibold")).toBe("font-semibold");
  expect(cn("font-mono", "font-label")).toBe("font-mono font-label");
});
