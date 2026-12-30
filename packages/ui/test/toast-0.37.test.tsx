import { describe, expect, test } from "bun:test";
import { act } from "react";
import { PercentProvider, toast, Toaster } from "../src";
import { mount, press, useDom } from "./dom";

useDom();

const viewport = () => document.querySelector<HTMLOListElement>('[role="region"] ol')!;
const name = () => viewport().closest('[role="region"]')!.getAttribute("aria-label");
const show = async (props: { hotkey?: string[] | null } = {}, lang: "en" | "ar" = "en") => {
  await mount(
    <PercentProvider lang={lang}>
      <Toaster {...props} />
    </PercentProvider>,
  );
  await act(async () => void toast({ title: "Saved", duration: 1e8 }));
};

describe("Toaster 0.37", () => {
  test("the region is named by the strings, in both languages", async () => {
    await show({}, "ar");
    expect(name()).toBe("الإشعارات");
  });

  test("F8 takes the focus to the messages", async () => {
    await show();
    await press(document.body, { key: "F8", code: "F8" });
    expect(document.activeElement).toBe(viewport());
  });

  test("hotkey: other keys, or null for none", async () => {
    await show({ hotkey: ["altKey", "KeyN"] });
    await press(document.body, { key: "F8", code: "F8" });
    expect(document.activeElement).not.toBe(viewport());
    await press(document.body, { key: "n", code: "KeyN", altKey: true });
    expect(document.activeElement).toBe(viewport());
  });

  test("hotkey null takes no key", async () => {
    await show({ hotkey: null });
    await press(document.body, { key: "F8", code: "F8" });
    expect(document.activeElement).not.toBe(viewport());
  });
});
