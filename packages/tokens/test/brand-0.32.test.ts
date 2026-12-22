import { describe, expect, test } from "bun:test";
import { brandCss, checkBrand } from "../src";
import { themeCss, tokensCss } from "../scripts/generate";

describe("shape, fill and label weight", () => {
  test("theme.css reads each value with its fallback; tokens.css writes none", () => {
    const theme = themeCss();
    for (const line of [
      "--radius-control: var(--p-radius-control, var(--p-radius-pill));",
      "--radius-badge: var(--p-radius-badge, var(--p-radius-pill));",
      "--font-weight-label: var(--p-weight-label, var(--font-weight-medium));",
      "--color-field: var(--p-field, var(--p-surface));",
      "--color-raised: var(--p-raised, var(--p-surface-2));",
    ])
      expect(theme).toContain(line);
    for (const name of ["radius-control", "radius-badge", "weight-label", "field", "raised"]) expect(tokensCss()).not.toContain(`--p-${name}:`);
  });
  test("brandCss writes the values; a colour set for one mode is initial in the other", () => {
    const css = brandCss({ light: { field: "#ffffff" }, dark: { raised: "#101010" }, vars: { "radius-control": "8px", "radius-badge": "6px", "weight-label": "400" } });
    const [dark, light] = [css.slice(0, css.indexOf('[data-theme="light"]')), css.slice(css.indexOf('[data-theme="light"]'))];
    expect(dark).toContain("--p-field: initial;");
    expect(dark).toContain("--p-raised: #101010;");
    expect(dark).toContain("--p-raised-hover: color-mix(in srgb, var(--p-fg) 10%, transparent);");
    expect(light).toContain("--p-field: #ffffff;");
    expect(light).toContain("--p-raised: initial;");
    expect(light).toContain("--p-raised-hover: initial;");
    for (const line of ["--p-radius-control: 8px;", "--p-radius-badge: 6px;", "--p-weight-label: 400;"]) expect(css).toContain(line);
    expect(brandCss({ dark: { primary: "#3ecf8e" } })).not.toContain("raised");
  });
  test("checkBrand: text on a set field or raised colour needs 4.5", () => {
    const fails = checkBrand({ light: { field: "#777777", raised: "#888888" } });
    expect(fails.every((f) => f.mode === "light" && (f.bg === "field" || f.bg === "raised") && f.min === 4.5)).toBe(true);
    expect(fails.length).toBeGreaterThanOrEqual(4);
    expect(checkBrand({ light: { field: "#ffffff", raised: "#ffffff" } })).toEqual([]);
  });
});
