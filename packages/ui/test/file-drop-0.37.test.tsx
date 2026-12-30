import { describe, expect, test } from "bun:test";
import { FileDrop, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();

const input = (el: Element) => el.querySelector<HTMLInputElement>('input[type="file"]')!;
const words = (el: Element) => [...el.querySelectorAll("label > span")].map((s) => s.textContent);

describe("FileDrop", () => {
  test("one file: the words speak of one file, and the limit has no 'each'", async () => {
    expect(words(await mount(<FileDrop />))).toEqual(["Drop a file here or choose one", "Up to 10 MB"]);
  });

  test("more files: as before", async () => {
    expect(words(await mount(<FileDrop multiple />))).toEqual(["Drop files here or choose them", "Up to 10 MB each"]);
  });

  test("an app's own limit text with one argument still shows", async () => {
    const el = await mount(
      <PercentProvider lang="en" strings={{ fileLimit: (mb: number) => `Not over ${mb} MB` }}>
        <FileDrop maxSizeMb={3} />
      </PercentProvider>,
    );
    expect(words(el)[1]).toBe("Not over 3 MB");
  });

  test.each(["user", "environment"] as const)("capture=%s goes to the input, so a phone opens the camera", async (capture) => {
    const el = await mount(<FileDrop accept="image/*" capture={capture} />);
    expect(input(el).getAttribute("capture")).toBe(capture);
  });

  test("without capture the input has none", async () => {
    expect(input(await mount(<FileDrop />)).hasAttribute("capture")).toBe(false);
  });
});
