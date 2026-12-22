import { describe, expect, test } from "bun:test";
import { brandCss } from "../src";
import { themeCss, tokensCss } from "../scripts/generate";

describe("button text, status dots and menu motion", () => {
  test("theme.css reads each value with its fallback; tokens.css writes none", () => {
    const theme = themeCss();
    for (const line of [
      "--radius-dot: var(--p-radius-dot, var(--p-radius-pill));",
      "--text-button-sm: var(--p-text-button, var(--text-xs));",
      "--text-button-sm--line-height: var(--text-xs--line-height);",
      "--text-button-md: var(--p-text-button, 13px);",
      "--text-button-lg: var(--p-text-button, var(--text-sm));",
      "--text-button-lg--line-height: var(--text-sm--line-height);",
    ])
      expect(theme).toContain(line);
    for (const name of ["text-button", "radius-dot", "duration-menu", "rise-menu"]) expect(tokensCss()).not.toContain(`--p-${name}:`);
  });
  test("brandCss writes the values", () => {
    const css = brandCss({ vars: { "text-button": "15px", "radius-dot": "0", "duration-menu": "150ms", "rise-menu": "8px" } });
    for (const line of ["--p-text-button: 15px;", "--p-radius-dot: 0;", "--p-duration-menu: 150ms;", "--p-rise-menu: 8px;"]) expect(css).toContain(line);
  });
});
