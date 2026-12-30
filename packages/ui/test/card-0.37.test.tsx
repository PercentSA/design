import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Card, PercentProvider } from "../src";

const head = (compact?: boolean) => {
  const h = renderToStaticMarkup(
    <PercentProvider lang="en">
      <Card title="Contacts" description="Two addresses" action={<button>Add</button>} density={compact ? "compact" : "default"}>Body</Card>
    </PercentProvider>,
  );
  return new DOMParser().parseFromString(h, "text/html").querySelector("[data-head]")!;
};

test("the head wraps: the title column keeps 8rem and the action never passes the card", () => {
  for (const el of [head(), head(true)]) {
    expect(el.classList.contains("flex-wrap")).toBe(true);
    const [title, action] = [...el.children];
    expect(title!.className).toContain("min-w-[min(8rem,100%)]");
    expect(title!.classList.contains("flex-1")).toBe(true);
    expect(action!.classList.contains("max-w-full")).toBe(true);
    expect(action!.classList.contains("shrink-0")).toBe(true);
  }
});
