import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./app";
import { AppSettingsProvider } from "./providers/app-settings-provider";

function renderApp() {
  return render(<AppSettingsProvider><App /></AppSettingsProvider>);
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "#/";
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
  delete document.documentElement.dataset["theme"];
});

describe("ARAZ DUO application shell", () => {
  it("renders all six packs and three board games", async () => {
    renderApp();
    expect(screen.getByRole("heading", { name: /good times/i })).toBeInTheDocument();
    for (const name of ["Reflex & Speed", "Strategy & Mind", "Party", "Co-op", "Chaos & Fun", "Couples", "Backgammon", "Ludo", "Chess"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });

  it("opens the first playable game from the Reflex pack", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /play reaction duel/i }));
    expect(await screen.findByRole("heading", { name: /reaction duel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start game/i })).toBeInTheDocument();
  });

  it("switches the interface language and document direction to Persian", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("button", { name: /فارسی/i }));
    expect(screen.getByRole("heading", { name: /لحظه‌های خوب/i })).toBeInTheDocument();
    expect(screen.getByText("تخته‌نرد")).toBeInTheDocument();
    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute("lang", "fa");
      expect(document.documentElement).toHaveAttribute("dir", "rtl");
    });
  });

  it("switches themes and persists user settings", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("button", { name: /switch to light theme/i }));
    await waitFor(() => expect(document.documentElement.dataset["theme"]).toBe("light"));
    await waitFor(() => expect(localStorage.getItem("araz-duo:settings")).not.toBeNull());
  });

  it("restores the saved locale after remounting", async () => {
    const firstRender = renderApp();
    fireEvent.click(screen.getByRole("button", { name: /فارسی/i }));
    await waitFor(() => expect(document.documentElement.lang).toBe("fa"));
    firstRender.unmount();
    window.location.hash = "#/";
    renderApp();
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("fa");
      expect(screen.getByRole("heading", { name: /لحظه‌های خوب/i })).toBeInTheDocument();
    });
  });
});
