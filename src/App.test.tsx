// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => cleanup());

describe("Designer seller flow", () => {
  it("opens the Phase 1 create flow after mock login", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /open designer/i }));

    expect(screen.getByRole("heading", { name: /create preview/i })).toBeInTheDocument();
    expect(screen.getByText("Room Photos")).toBeInTheDocument();
    expect(screen.getByText("Placement")).toBeInTheDocument();
    expect(screen.getByText("Material Photos")).toBeInTheDocument();
    expect(screen.getByText("Inspiration")).toBeInTheDocument();
    expect(screen.getByText("Extra References")).toBeInTheDocument();
    expect(screen.getByText("Final Note")).toBeInTheDocument();
    expect(screen.getAllByText("Camera").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Gallery").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Files").length).toBeGreaterThan(0);
  });

  it("keeps create button tappable and shows missing-field guidance", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /open designer/i }));
    fireEvent.click(screen.getByRole("button", { name: /create preview/i }));

    expect(screen.getByText("Complete the highlighted sections first.")).toBeInTheDocument();
  });
});
