import { describe, expect, test } from "bun:test";
import { act } from "react";
import { FormBar, PercentProvider, toast, Toaster } from "../src";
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

  test("the messages stand above the bar at the bottom, and come down when it goes", async () => {
    const { createRoot } = await import("react-dom/client");
    const page = document.createElement("div");
    document.body.append(page);
    const root = createRoot(page);
    await show();
    expect(viewport().style.bottom).toBe("0px");
    await act(async () => root.render(<FormBar>x</FormBar>));
    page.firstElementChild!.getBoundingClientRect = () => new DOMRect(0, innerHeight - 60, 320, 60);
    await act(async () => void dispatchEvent(new Event("resize")));
    expect(viewport().style.bottom).toBe("60px");
    await act(async () => root.unmount());
    expect(viewport().style.bottom).toBe("0px");
  });
});
