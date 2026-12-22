import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, PageHeader } from "../src";

// The test DOM answers `:has()` wrongly, so a real browser reads the rule of styles.css. Without Chrome the test is skipped.
const chrome = Bun.which("google-chrome") ?? Bun.which("chromium");

const Nothing = () => null;
const CASES: [name: string, secondary: ReactNode, shown: boolean, primary?: boolean][] = [
  ["a component that renders nothing", <Nothing />, false],
  ["an empty wrapper", <div />, false],
  ["a wrapper whose content renders nothing", <div><Nothing /></div>, false],
  ["two empty wrappers", <><div /><span /></>, false],
  ["nothing, with a primary", <Nothing />, false, true],
  ["a button", <Button>Export</Button>, true],
  ["a wrapped button", <div><Button>Export</Button></div>, true],
  ["an empty wrapper and a button", <><div /><Button>Export</Button></>, true],
  ["plain text", "Export", true],
];

describe.skipIf(!chrome)("PageHeader without any secondary content", () => {
  test("at the first paint and after a later change, the toggle, the panel and an empty actions box do not show", () => {
    const css = readFileSync(join(import.meta.dir, "../styles.css"), "utf8");
    const rule = css.slice(css.indexOf("/* page-header-blank */"));
    const body = CASES.map(([, secondary, , primary]) =>
      `<section>${renderToStaticMarkup(<PageHeader title="Orders" secondary={secondary} primary={primary && <Button>New</Button>} />)}</section>`,
    ).join("");
    // `.flex` stands for the Tailwind utilities, which the rule must beat.
    const page = `<!doctype html><style>@layer utilities { .flex { display: flex } }\n${rule}</style>${body}<script>
      const read = () => [...document.querySelectorAll("section")].map((s) =>
        [".p-header-toggle", ".p-header-more", ".p-header-actions"].map((q) => +(getComputedStyle(s.querySelector(q)).display !== "none")).join(""));
      const first = read();
      const panel = document.querySelector(".p-header-more");
      panel.append(document.createElement("button"));
      const arrived = read()[0];
      panel.textContent = "";
      const left = read()[0];
      document.body.textContent = JSON.stringify({ first, arrived, left });
    </script>`;
    const dir = mkdtempSync(join(tmpdir(), "p-header-"));
    try {
      writeFileSync(join(dir, "page.html"), page);
      const run = Bun.spawnSync([chrome!, "--headless", "--disable-gpu", "--no-sandbox", `--user-data-dir=${join(dir, "profile")}`, "--dump-dom", `file://${join(dir, "page.html")}`]);
      const out = JSON.parse(/<body>(.*)<\/body>/.exec(run.stdout.toString())![1]!);
      const expected = CASES.map(([, , shown, primary]) => (shown ? "111" : primary ? "001" : "000"));
      expect(Object.fromEntries(out.first.map((v: string, i: number) => [CASES[i]![0], v]))).toEqual(Object.fromEntries(expected.map((v, i) => [CASES[i]![0], v])));
      expect([out.arrived, out.left]).toEqual(["111", "000"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
