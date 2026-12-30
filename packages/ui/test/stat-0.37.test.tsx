import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, Stat } from "../src";

const tile = (size?: "md" | "lg") => {
  const d = new DOMParser().parseFromString(
    renderToStaticMarkup(
      <PercentProvider lang="en">
        <Stat label="Sales" value="1,250" size={size} />
      </PercentProvider>,
    ),
    "text/html",
  );
  const body = d.body.firstElementChild!.firstElementChild!;
  return { body: body.classList, value: body.children[1]!.firstElementChild!.firstElementChild!.className };
};

// A step needs the width of its amount: 2xl from 12rem, 3xl from 15rem, 4xl from 18rem.
test("lg: a larger value where the tile has room for it, and a wide tile has more padding", () => {
  expect(tile().value).toBe("text-lg font-semibold tabular-nums @[10rem]:text-xl @[12rem]:text-2xl @[15rem]:text-3xl");
  expect(tile("md").value).toBe(tile().value);
  expect(tile("lg").value).toBe("text-xl font-semibold tabular-nums @[12rem]:text-2xl @[15rem]:text-3xl @[18rem]:text-4xl");
  expect([tile().body.contains("@[15rem]:p-5"), tile("lg").body.contains("@[15rem]:p-6"), tile("lg").body.contains("@[15rem]:p-5")]).toEqual([true, true, false]);
});
