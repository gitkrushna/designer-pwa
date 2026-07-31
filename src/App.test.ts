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
    expect(markup).toContain("Custom prompt");
    expect(markup).toContain("Inspiration");
    expect(markup).toContain("Drag and drop here");
    expect(markup).toContain("Use dark mode");
    expect(markup).toContain("Switch to Hindi");
    expect(markup).toContain("Use larger, bolder text");
    expect(markup).not.toContain("Credits");
    expect(markup).not.toContain("Recent");
    expect(markup).not.toContain("Final Note");
  });

  it("keeps the create action present before inputs are complete", () => {
    const markup = renderToStaticMarkup(createElement(App));
    expect(markup).toContain("Create preview");
  });
});
