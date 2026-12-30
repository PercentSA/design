import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PageHeader, PercentProvider } from "../src";

test("the back link has a press area of 44 px on touch", () => {
  const h = renderToStaticMarkup(
    <PercentProvider lang="en">
      <PageHeader title="Invoice" back={{ href: "#i", label: "Invoices" }} />
    </PercentProvider>,
  );
  expect(new DOMParser().parseFromString(h, "text/html").querySelector('a[href="#i"]')!.classList.contains("p-touch")).toBe(true);
});
