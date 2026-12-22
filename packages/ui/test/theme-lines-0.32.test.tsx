import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const file = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
// The lines of the brand utilities that theme.css of the tokens package also has.
const NAMES = /--(radius-control|radius-badge|font-weight-label|color-field|color-raised|color-control-fg|radius-dot|text-button-(?:sm|md|lg)(?:--line-height)?):[^;]+;/g;

test("styles.css has the same theme lines as the tokens generator, so old tokens do not leave the parts bare", () => {
  const ui = file("../styles.css").match(NAMES);
  expect(ui).toHaveLength(12);
  expect(ui).toEqual(file("../../tokens/scripts/generate.ts").match(NAMES));
});
