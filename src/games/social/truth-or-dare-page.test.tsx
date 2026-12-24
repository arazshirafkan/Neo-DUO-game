import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { TruthOrDarePage } from "./truth-or-dare-page";

function renderPage() {
  return render(<AppSettingsProvider><TruthOrDarePage /></AppSettingsProvider>);
}

describe("Truth or Dare gameplay", () => {
  it("lets each active player choose a deck and complete or skip a prompt", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /^light$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/turn: player 1/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^truth$/i }));
    expect(screen.getByText(/small, funny habit|skill would you love to learn/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /completed/i }));
    expect(screen.getByText(/turn: player 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^dare$/i }));
    expect(screen.getByText(/creative 20-second advert|dramatic documentary voice/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^skip$/i }));
    expect(screen.getByText(/turn: player 1/i)).toBeInTheDocument();
  });


  it("filters both decks by the selected intensity", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /^deep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.click(screen.getByRole("button", { name: /^truth$/i }));
    expect(screen.getByText(/which personal value do you want to protect/i)).toBeInTheDocument();
    expect(screen.queryByText(/small, funny habit/i)).not.toBeInTheDocument();
  });



  it("supports quiet skip tracking without changing turn progression", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /skip without tracking/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.click(screen.getByRole("button", { name: /^truth$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^skip$/i }));
    expect(screen.getByText(/turn: player 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    expect(screen.getByText(/skip: 0/i)).toBeInTheDocument();
  });

  it("filters by category and intensity together", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /^medium$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^growth & connection$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.click(screen.getByRole("button", { name: /^truth$/i }));
    expect(screen.getByText(/what small goal do you keep postponing/i)).toBeInTheDocument();
  });

  it("disables start when the selected Truth or Dare filters have no cards", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /^deep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^lighthearted$/i }));
    expect(screen.getByText(/no prompts match these filters/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start game/i })).toBeDisabled();
  });

  it("keeps end-game results local and supports a clean rematch", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.click(screen.getByRole("button", { name: /^end game$/i }));
    expect(screen.getByText(/game results/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start game/i })).toBeInTheDocument();
  });
});
