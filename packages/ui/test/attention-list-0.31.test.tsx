import { describe, expect, test } from "bun:test";
import { AttentionList, PercentProvider, type AttentionItem } from "../src";
import { mount, useDom } from "./dom";

useDom();

const item = (extra: Partial<AttentionItem>): AttentionItem => ({ id: "a", level: "important", title: "Invoice", href: "/i", openedAt: new Date(Date.now() - 60_000), ...extra });

describe("AttentionList badge and hideAge", () => {
  test("full mode: badge replaces the level word; the age shows unless hideAge", async () => {
    const el = await mount(<AttentionList label="x" items={[item({ badge: "3 days late" })]} />);
    expect(el.textContent).toContain("3 days late");
    expect(el.textContent).not.toContain("Important");
    expect(el.querySelector("time")).not.toBeNull();
    const none = await mount(<AttentionList label="x" items={[item({ badge: "Planned", hideAge: true })]} />);
    expect(none.querySelector("time")).toBeNull();
  });

  test("compact mode: badge replaces the level word in the grey line; hideAge drops the age", async () => {
    const el = await mount(<AttentionList label="x" compact items={[item({ badge: "3 days late", area: "Billing" })]} />);
    expect(el.querySelector("p")!.textContent).toContain("3 days late · Billing");
    expect(el.querySelector("p")!.textContent).not.toContain("Important");
    expect(el.querySelector("time")).not.toBeNull();
    const none = await mount(<AttentionList label="x" compact items={[item({ badge: "Planned", hideAge: true })]} />);
    expect(none.querySelector("time")).toBeNull();
  });

  test("Arabic: the badge shows as given", async () => {
    const el = await mount(
      <PercentProvider lang="ar">
        <AttentionList label="x" items={[item({ badge: "متأخر 3 أيام" })]} />
      </PercentProvider>,
    );
    expect(el.textContent).toContain("متأخر 3 أيام");
  });
});
