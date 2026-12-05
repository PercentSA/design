// The list of a text field (Autocomplete, TagInput, Combobox) does not stop the focus trap of the sheet or dialog around it.
import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Autocomplete, Combobox, Dialog, FormSheet, TagInput } from "../src";
import { mount, press, useDom } from "./dom";

useDom();

const CITIES = [{ value: "Riyadh" }, { value: "Jeddah" }];

function City({ kind }: { kind: "autocomplete" | "tags" | "combobox" }) {
  const [text, setText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [one, setOne] = useState<string | null>(null);
  if (kind === "tags") return <TagInput aria-label="City" values={tags} onValuesChange={setTags} suggestions={CITIES} />;
  if (kind === "combobox") return <Combobox aria-label="City" value={one} onValueChange={setOne} options={CITIES.map((c) => ({ ...c, label: c.value }))} />;
  return <Autocomplete aria-label="City" value={text} onValueChange={setText} suggestions={CITIES} openOnFocus />;
}

const combobox = () => document.querySelector<HTMLInputElement>('[role="combobox"]')!;
const list = () => document.querySelector('[role="listbox"]');
const button = (text: string) => [...document.querySelectorAll("button")].find((b) => b.textContent === text)!;

async function openSheet(kind: "autocomplete" | "tags" | "combobox", Part: "sheet" | "dialog") {
  const field = (
    <>
      <City kind={kind} />
      <button type="button">Last</button>
    </>
  );
  await mount(
    <>
      <button type="button">Behind</button>
      {Part === "sheet" ? (
        <FormSheet title="Edit" open onOpenChange={() => {}} onSubmit={(e) => e.preventDefault()}>{field}</FormSheet>
      ) : (
        <Dialog title="Edit" open onOpenChange={() => {}}>{field}</Dialog>
      )}
    </>,
  );
  await act(async () => combobox().focus());
  // A Combobox opens on a key, the others on focus.
  if (kind === "combobox") await press(combobox(), { key: "ArrowDown" });
  // The list takes its place in a promise (Popper).
  await act(async () => {});
  expect(list() !== null).toBe(true);
}

for (const kind of ["autocomplete", "tags", "combobox"] as const)
  for (const part of ["sheet", "dialog"] as const)
    describe(`${kind} in a ${part}`, () => {
      test("while its list is open, focus that goes behind comes back", async () => {
        await openSheet(kind, part);
        await act(async () => button("Behind").focus());
        expect(document.activeElement === combobox()).toBe(true);
      });
      test("Tab after the last control stays inside right after the list closed, before any timer", async () => {
        await openSheet(kind, part);
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
        const controls = [...dialog.querySelectorAll<HTMLElement>("input:not([type=hidden]), button")].filter((el) => el.tabIndex >= 0);
        const last = controls.at(-1)!;
        // No await between the steps: the list closes and Tab comes before a zero-delay timer can run.
        act(() => last.focus());
        expect(list() === null).toBe(true);
        const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        act(() => void last.dispatchEvent(tab));
        expect(tab.defaultPrevented).toBe(true);
        expect(dialog.contains(document.activeElement)).toBe(true);
        expect(document.activeElement === last).toBe(false);
        await act(async () => {});
      });
    });
