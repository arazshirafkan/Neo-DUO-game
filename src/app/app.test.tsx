import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { App } from "./app";

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "#/";
});

async function waitForSettings() {
  await waitFor(() => {
    expect(document.querySelector(".app-shell")).toHaveAttribute("data-settings-ready", "true");
  });
}

describe("ARAZ DUO product experience", () => {
  it("renders all six packs and the three classic board games", async () => {
    render(<App />);
    await waitForSettings();
    expect(screen.getByRole("heading", { name: /good times/i })).toBeInTheDocument();
    for (const name of ["Reflex & Speed", "Strategy & Mind", "Party", "Co-op", "Chaos & Fun", "Couples"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    for (const name of ["Backgammon", "Ludo", "Chess"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  it("switches the interface language and document direction to Persian", async () => {
    render(<App />);
    await waitForSettings();
    fireEvent.click(screen.getByRole("button", { name: /فارسی/i }));
    expect(screen.getByRole("main")).toHaveAttribute("dir", "rtl");
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", "fa");
      expect(document.documentElement).toHaveAttribute("dir", "rtl");
      expect(screen.getByRole("heading", { name: /لحظه‌های خوب/i })).toBeInTheDocument();
    });
    expect(screen.getByText("تخته‌نرد")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /english/i })).toBeInTheDocument();
  });

  it("filters the complete game library by search text", async () => {
    render(<App />);
    await waitForSettings();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "chess" } });
    expect(screen.getByText("Chess")).toBeInTheDocument();
    expect(screen.queryByText("Backgammon")).not.toBeInTheDocument();
  });

  it("opens a game detail page without advertising an unfinished game as playable", async () => {
    render(<App />);
    await waitForSettings();
    fireEvent.click(screen.getByRole("link", { name: /backgammon/i }));
    expect(await screen.findByRole("heading", { name: "Backgammon" })).toBeInTheDocument();
    expect(screen.getByText(/not playable yet/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /in development/i })).toBeDisabled();
  });

  it("persists appearance settings and exposes them as accessible controls", async () => {
    render(<App />);
    await waitForSettings();
    fireEvent.click(screen.getAllByRole("link", { name: /settings/i })[0]!);
    const lightTheme = await screen.findByRole("button", { name: /daylight/i });
    fireEvent.click(lightTheme);
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("data-theme", "light");
      expect(localStorage.getItem("araz-duo:settings")).toContain('"theme":"light"');
    });
  });
});
