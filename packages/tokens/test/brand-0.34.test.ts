import { describe, expect, test } from "bun:test";
import { brandCss, checkBrand } from "../src";
import { themeCss, tokensCss } from "../scripts/generate";

describe("control text colour", () => {
  test("theme.css reads it with fg-2 as the fallback; tokens.css writes none", () => {
    expect(themeCss()).toContain("--color-control-fg: var(--p-control-fg, var(--p-fg-2));");
    expect(tokensCss()).not.toContain("--p-control-fg:");
  });
  test("brandCss writes it; a colour set for one mode is initial in the other; unset writes nothing", () => {
    const css = brandCss({ dark: { "control-fg": "#eeeeee" } });
    const [dark, light] = [css.slice(0, css.indexOf('[data-theme="light"]')), css.slice(css.indexOf('[data-theme="light"]'))];
    expect(dark).toContain("--p-control-fg: #eeeeee;");
    expect(light).toContain("--p-control-fg: initial;");
    expect(brandCss({ light: { "control-fg": "#111111" } })).toContain("--p-control-fg: initial;");
    expect(brandCss({ dark: { primary: "#3ecf8e" } })).not.toContain("control-fg");
  });
  test("checkBrand: a set control-fg needs 4.5 on each background, an unset one is not checked", () => {
    const fails = checkBrand({ light: { "control-fg": "#999999" } });
    expect(fails.map((f) => `${f.mode} ${f.fg} ${f.bg} ${f.min}`)).toEqual(["bg", "surface", "surface-2"].map((bg) => `light control-fg ${bg} 4.5`));
    expect(checkBrand({ light: { "control-fg": "#222222", raised: "#000000", field: "#ffffff" } }).filter((f) => f.fg === "control-fg").map((f) => f.bg)).toEqual(["raised"]);
    expect(checkBrand({ light: { raised: "#ffffff" } })).toEqual([]);
  });
});
