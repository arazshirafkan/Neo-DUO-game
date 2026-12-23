import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

describe("ARAZ DUO product experience", () => {
  it("renders all six packs and three classic board games", () => {
    renderApp();
    expect(screen.getByRole("heading", { name: /good times/i })).toBeInTheDocument();
    for (const name of ["Reflex & Speed", "Strategy & Mind", "Party", "Co-op", "Chaos & Fun", "Couples", "Backgammon", "Ludo", "Chess"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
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

  it("searches and filters the full game catalogue", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "chess" } });
    expect(screen.getByText("Chess")).toBeInTheDocument();
    expect(screen.queryByText("Backgammon")).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "no-such-game" } });
    expect(screen.getByText(/no games match that search/i)).toBeInTheDocument();
  });

  it("opens pack and game detail routes without advertising unfinished games as playable", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /board games/i }));
    expect(await screen.findByRole("heading", { name: /classic board games/i })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("Classic Board Games | ARAZ DUO"));
    fireEvent.click(screen.getByRole("link", { name: /backgammon/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Backgammon" })).toBeInTheDocument();
    expect(screen.getByText(/not playable yet/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /in development/i })).toBeDisabled();
  });

  it("launches the first fully playable Reflex game", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "reaction duel" } });
    fireEvent.click(screen.getByRole("link", { name: /reaction duel/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Reaction Duel" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    expect(await screen.findByRole("button", { name: /wait for green/i })).toBeInTheDocument();
  });

  it("launches Speed Click and exposes the round controls", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "speed click" } });
    fireEvent.click(screen.getByRole("link", { name: /speed click/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Speed Click" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    const startRound = await screen.findByRole("button", { name: /start round/i });
    fireEvent.click(startRound);
    expect(await screen.findByRole("button", { name: /click fast/i })).toBeInTheDocument();
  });

  it("launches Color Rush and records a player answer", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /color rush/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Color Rush" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start round/i }));
    const colorChoices = await screen.findByRole("group", { name: /choose the matching color/i });
    fireEvent.click(within(colorChoices).getAllByRole("button")[0]!);
    expect(await screen.findByRole("button", { name: /start round/i })).toBeInTheDocument();
  });

  it("launches Memory Flash and reveals the sequence input", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "memory flash" } });
    fireEvent.click(screen.getByRole("link", { name: /memory flash/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Memory Flash" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start round/i }));
    expect(await screen.findByRole("group", { name: /repeat the sequence/i }, { timeout: 5000 })).toBeInTheDocument();
  });

  it("launches Quick Math Duel and shows timed answer choices", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "quick math duel" } });
    fireEvent.click(screen.getByRole("link", { name: /quick math duel/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Quick Math Duel" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start round/i }));
    expect(await screen.findByRole("group", { name: /choose the answer/i })).toBeInTheDocument();
  });

  it("launches Pattern Race and shows pattern choices", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const search = await screen.findByRole("textbox", { name: /search the collection/i });
    fireEvent.change(search, { target: { value: "pattern race" } });
    fireEvent.click(screen.getByRole("link", { name: /pattern race/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Pattern Race" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start game/i }));
    fireEvent.click(await screen.findByRole("button", { name: /start round/i }));
    expect(await screen.findByRole("group", { name: /choose the next symbol/i })).toBeInTheDocument();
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
    renderApp();
    await waitFor(() => {
      expect(document.documentElement.lang).toBe("fa");
      expect(screen.getByRole("heading", { name: /لحظه‌های خوب/i })).toBeInTheDocument();
    });
  });
});
