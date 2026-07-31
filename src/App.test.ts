import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("Designer slim seller flow", () => {
  it("renders only the approved preview inputs", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("Show the finish before it is fitted.");
    expect(markup).toContain("Room photo");
    expect(markup).toContain("Material photo");
    expect(markup).toContain("Where should it go?");
    expect(markup).toContain("Inspiration");
    expect(markup).not.toContain("Credits");
    expect(markup).not.toContain("Recent");
    expect(markup).not.toContain("Final Note");
  });

  it("keeps the create action present before inputs are complete", () => {
    const markup = renderToStaticMarkup(createElement(App));
    expect(markup).toContain("Create preview");
  });
});
