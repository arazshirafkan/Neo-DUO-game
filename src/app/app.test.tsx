import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./app";

describe("ARAZ DUO application shell", () => {
  it("renders all six packs and three board games", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /good times/i })).toBeInTheDocument();
    for (const name of ["Reflex & Speed", "Strategy & Mind", "Party", "Co-op", "Chaos & Fun", "Couples", "Backgammon", "Ludo", "Chess"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  it("switches the interface language and document direction to Persian", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /فارسی/i }));
    expect(screen.getByRole("main")).toHaveAttribute("dir", "rtl");
    expect(document.documentElement).toHaveAttribute("lang", "fa");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("heading", { name: /لحظه‌های خوب/i })).toBeInTheDocument();
    expect(screen.getByText("تخته‌نرد")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /english/i })).toBeInTheDocument();
  });
});
