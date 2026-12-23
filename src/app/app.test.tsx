import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./app";
import { AppSettingsProvider } from "./providers/app-settings-provider";
import { DEFAULT_APP_SETTINGS } from "../platform/settings/app-settings";

function renderApp(options: { readonly onboardingCompleted?: boolean } = {}) {
  if (!localStorage.getItem("araz-duo:settings")) {
    localStorage.setItem("araz-duo:settings", JSON.stringify({
      schemaVersion: 2,
      data: { ...DEFAULT_APP_SETTINGS, onboardingCompleted: options.onboardingCompleted ?? true },
    }));
  }
  return render(<AppSettingsProvider><App /></AppSettingsProvider>);
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "#/";
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
  delete document.documentElement.dataset["theme"];
  Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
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

  it("sorts the library and persists favorite games", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /explore the collection/i }));
    const sort = await screen.findByRole("combobox", { name: /sort games/i });
    fireEvent.change(sort, { target: { value: "name" } });
    await waitFor(() => expect(screen.getAllByRole("heading", { level: 3 })[0]).toHaveTextContent("Backgammon"));

    const firstFavorite = screen.getAllByRole("button", { name: /add to favorites/i }).at(0);
    expect(firstFavorite).toBeDefined();
    fireEvent.click(firstFavorite!);
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("araz-duo:settings") ?? "{}") as { data?: { favoriteGameIds?: string[] } };
      expect(saved.data?.favoriteGameIds).toContain("backgammon");
    });
    fireEvent.click(screen.getByRole("button", { name: /^favorites$/i }));
    expect(screen.getByRole("heading", { level: 3, name: "Backgammon" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 3, name: "Chess" })).not.toBeInTheDocument();
  });

  it("shows an accessible first-run guide and remembers dismissal", async () => {
    renderApp({ onboardingCompleted: false });
    const dialog = await screen.findByRole("dialog", { name: /make room for a rematch/i });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    fireEvent.click(within(dialog).getByRole("button", { name: /let’s play/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("araz-duo:settings") ?? "{}") as { data?: { onboardingCompleted?: boolean } };
      expect(saved.data?.onboardingCompleted).toBe(true);
    });
  });

  it("announces offline status without disabling local navigation", async () => {
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
    renderApp();
    expect(await screen.findByRole("status")).toHaveTextContent(/you are offline/i);
    expect(screen.getByRole("link", { name: /explore the collection/i })).toBeInTheDocument();
  });

  it("opens the board-games pack and launches the playable backgammon game", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /board games/i }));
    expect(await screen.findByRole("heading", { name: /classic board games/i })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("Classic Board Games | ARAZ DUO"));
    fireEvent.click(screen.getByRole("link", { name: /backgammon/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Backgammon" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    expect(await screen.findByRole("button", { name: /start match/i })).toBeInTheDocument();
  });

  it("launches Chess and plays a legal opening move", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: /board games/i }));
    fireEvent.click(await screen.findByRole("link", { name: /chess/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "Chess" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /play now/i }));
    const startButton = await screen.findByRole("button", { name: /start game/i });
    await waitFor(() => expect(startButton).toBeEnabled());
    fireEvent.click(startButton);
    const board = await screen.findByRole("grid", { name: /chess board/i });
    fireEvent.click(within(board).getByRole("gridcell", { name: /e2, white pawn/i }));
    fireEvent.click(within(board).getByRole("gridcell", { name: /e4, empty square/i }));
    await waitFor(() => {
      expect(within(board).getByRole("gridcell", { name: /e4, white pawn/i })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(/player two · black/i);
    });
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
