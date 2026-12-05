// The list of Autocomplete, TagInput and Combobox uses radix-ui/internal, so radix-ui is pinned to one version.
// A Radix update that removes these names, or that gives the list a second copy of a part, fails here before a release.
import { expect, test } from "bun:test";
import { dirname } from "node:path";
import { DismissableLayer, FocusScope, Popper } from "radix-ui/internal";

test("radix-ui/internal has the parts that the field list uses", () => {
  for (const part of [Popper.Root, Popper.Anchor, Popper.Content, DismissableLayer.Root]) expect(part).toBeDefined();
  expect(typeof FocusScope.useFocusScopeBranch).toBe("function");
});

test("the field list and the dialog use one copy of the focus scope and of the dismissable layer", () => {
  // one copy: the list registers as a branch of the sheet (wheel scroll), and Escape closes only the top layer
  const radix = dirname(Bun.resolveSync("radix-ui/package.json", import.meta.dir));
  const dialog = dirname(Bun.resolveSync("@radix-ui/react-dialog", radix));
  for (const part of ["@radix-ui/react-focus-scope", "@radix-ui/react-dismissable-layer"]) expect(Bun.resolveSync(part, dialog)).toBe(Bun.resolveSync(part, radix));
});

test("radix-ui is pinned to one exact version", async () => {
  const pkg = await Bun.file(new URL("../package.json", import.meta.url)).json();
  expect(pkg.dependencies["radix-ui"]).toMatch(/^\d+\.\d+\.\d+$/);
});
