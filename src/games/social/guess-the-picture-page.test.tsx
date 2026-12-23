import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { GuessThePicturePage } from "./guess-the-picture-page";

function renderPage() {
  return render(<AppSettingsProvider><GuessThePicturePage /></AppSettingsProvider>);
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Guess the Picture gameplay", () => {
  it("accepts aliases and awards fewer points after a hint", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByRole("img", { name: /sun and sunflower/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /reveal hint/i }));
    fireEvent.change(screen.getByPlaceholderText(/enter your guess/i), { target: { value: "SUNFLOWER" } });
    fireEvent.click(screen.getByRole("button", { name: /submit guess/i }));
    expect(screen.getByText(/correct guess/i)).toBeInTheDocument();
    expect(screen.getByText(/player 1: 2/i)).toBeInTheDocument();
  });

  it("allows skipping without awarding points and advances to the next player", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.click(screen.getByRole("button", { name: /skip riddle/i }));
    expect(screen.getByText(/that was not the answer/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /next riddle/i }));
    expect(screen.getByText((_, element) => element?.classList.contains("social-player-badge") === true && element.textContent?.replace(/\\s+/g, " ").includes("Guesser: Player 2") === true)).toBeInTheDocument();
  });

  it("reveals the answer when the timer expires", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    act(() => { vi.advanceTimersByTime(30000); });
    expect(screen.getByText(/time ran out/i)).toBeInTheDocument();
  });
});
