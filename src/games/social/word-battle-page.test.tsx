import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { WordBattlePage } from "./word-battle-page";

function renderPage() {
  return render(<AppSettingsProvider><WordBattlePage /></AppSettingsProvider>);
}

afterEach(() => vi.useRealTimers());

describe("Word Battle gameplay", () => {

  it("allows players to configure word difficulty and turn duration", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/word difficulty/i), { target: { value: "hard" } });
    fireEvent.change(screen.getByLabelText(/turn timer/i), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /start round/i }));
    expect(screen.getByRole("heading", { name: /10 seconds/i })).toBeInTheDocument();
  });

  it("alternates turns and awards a repeated word to the other player", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start round/i }));
    fireEvent.change(screen.getByPlaceholderText(/enter one word/i), { target: { value: "cat" } });
    fireEvent.click(screen.getByRole("button", { name: /submit word/i }));
    expect(screen.getByText((_, element) => element?.classList.contains("social-player-badge") === true && element.textContent?.replace(/\s+/g, " ").includes("Turn: Player 2") === true)).toBeInTheDocument();
    expect(screen.getByText("cat")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/enter one word/i), { target: { value: "CAT" } });
    fireEvent.click(screen.getByRole("button", { name: /submit word/i }));
    expect(screen.getByRole("heading", { name: /player 1/i })).toBeInTheDocument();
    expect(screen.getByText(/already been used/i)).toBeInTheDocument();
  });

  it("rejects words outside the selected category", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start round/i }));
    fireEvent.change(screen.getByPlaceholderText(/enter one word/i), { target: { value: "London" } });
    fireEvent.click(screen.getByRole("button", { name: /submit word/i }));
    expect(screen.getByRole("heading", { name: /player 2/i })).toBeInTheDocument();
    expect(screen.getByText(/not in this category/i)).toBeInTheDocument();
  });

  it("ends the round when the visible timer expires", () => {
    vi.useFakeTimers();
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start round/i }));
    act(() => { vi.advanceTimersByTime(15000); });
    expect(screen.getByRole("heading", { name: /player 2/i })).toBeInTheDocument();
    expect(screen.getByText(/time ran out/i)).toBeInTheDocument();
  });
});
