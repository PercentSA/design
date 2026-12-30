import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { act } from "react";
import { Field, Input, LineItemsEditor } from "../src";
import { mount, useDom } from "./dom";

useDom();

// happy-dom has no layout: the tests give the width and fire the observer by hand.
const observers: ResizeObserverCallback[] = [];
let calls: string[] = [];
const savedRO = globalThis.ResizeObserver;
beforeAll(() => {
  globalThis.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) {
      observers.push(callback);
    }
    observe() {
      calls.push("observe");
    }
    unobserve() {
      calls.push("unobserve");
    }
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterAll(() => {
  globalThis.ResizeObserver = savedRO;
});
let measured: PropertyDescriptor | undefined;
afterEach(() => {
  observers.length = 0;
  if (measured) Object.defineProperty(HTMLElement.prototype, "clientWidth", measured);
  else delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
});

type L = { id: string };
const editor = () => (
  <LineItemsEditor<L>
    caption="Products"
    lines={[{ id: "a" }, { id: "b" }]}
    getKey={(l) => l.id}
    columns={[{ key: "q", header: "Quantity", cell: (l) => <Field label="Quantity"><Input defaultValue={l.id} /></Field> }]}
  />
);
const inputs = (el: Element) => el.querySelectorAll("input");

test("the editor measures itself before the first paint: cards without waiting for the observer", async () => {
  measured = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 150 });
  const el = await mount(editor());
  expect(el.querySelector("table")).toBeNull();
  expect(el.querySelectorAll("li")).toHaveLength(2);
});

test("the focus stays in the second line when the editor goes to cards right before the person moves there", async () => {
  const el = await mount(editor());
  inputs(el)[0]!.focus();
  await act(async () => {
    observers.forEach((callback) => callback([{ contentRect: { width: 150 } } as ResizeObserverEntry], {} as ResizeObserver));
    // The cards are there at once, so this is the field that stays.
    inputs(el)[1]!.focus();
  });
  expect(el.querySelector("table")).toBeNull();
  expect(document.activeElement).toBe(inputs(el)[1]!);
});

// A render inside the observer's own turn changes the height that it observes: the browser reports that as an error.
test("the editor does not observe itself while it renders from the observer, and observes again a frame later", async () => {
  await mount(editor());
  calls = [];
  await act(async () => observers.forEach((callback) => callback([{ contentRect: { width: 150 } } as ResizeObserverEntry], {} as ResizeObserver)));
  await act(() => new Promise<void>((done) => requestAnimationFrame(() => done())));
  expect(calls).toEqual(["unobserve", "observe"]);
});
