// data-density="till" (0.35.0): finger sizes with every pointer.
import { expect, test } from "bun:test";
import { tokensCss } from "../scripts/generate";

test("till: the touch values, outside any pointer query", () => {
  const css = tokensCss();
  const block = css.split("\n\n").find((b) => b.startsWith('[data-density="till"]'))!;
  expect(block).toContain("--p-control-h: 48px;");
  expect(block).toContain("--p-control-h-sm: 44px;");
  expect(block).toContain("--p-control-h-xs: 44px;");
  expect(block).toContain("--p-control-px: 12px;");
});
