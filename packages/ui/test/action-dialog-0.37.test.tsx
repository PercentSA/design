import { describe, expect, test } from "bun:test";
import { ActionDialog, PercentProvider, type ActionDialogProps } from "../src";
import { mount, useDom } from "./dom";

useDom();

const section = async (props: Pick<ActionDialogProps, "effects" | "effectsEmpty">) => {
  await mount(
    <PercentProvider lang="en">
      <ActionDialog open onOpenChange={() => {}} title="Do it?" subject={{ title: "Site" }} action="Do it" onAction={() => {}} {...props} />
    </PercentProvider>,
  );
  return document.querySelector('[role="dialog"] section[aria-live]')!;
};

describe("ActionDialog with no effect", () => {
  test("[] shows no empty heading; the region stays, so a later line is read", async () => {
    const s = await section({ effects: [] });
    expect(s.textContent).toBe("");
    // Out of the layout: an empty section would still take a gap.
    expect(s.classList.contains("sr-only")).toBe(true);
  });

  test.each<Pick<ActionDialogProps, "effects" | "effectsEmpty"> & { text: string }>([
    { effects: [], effectsEmpty: "Nothing changes.", text: "What happensNothing changes." },
    { effects: null, text: "What happens" },
    { effects: ["It stops."], text: "What happensIt stops." },
  ])("$text shows as before", async ({ text, ...props }) => {
    const s = await section(props);
    expect(s.textContent).toBe(text);
    expect(s.classList.contains("sr-only")).toBe(false);
  });
});
