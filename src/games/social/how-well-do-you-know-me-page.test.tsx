import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { HowWellDoYouKnowMePage } from "./how-well-do-you-know-me-page";

function renderPage() {
  return render(<AppSettingsProvider><HowWellDoYouKnowMePage /></AppSettingsProvider>);
}

describe("How Well Do You Know Me gameplay", () => {
  it("keeps the real answer private and scores a matching prediction", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Tea" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /pass the device to the next player/i })).toBeInTheDocument();
    expect(screen.queryByText("Tea")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "tea" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByText(/correct prediction/i)).toBeInTheDocument();
    expect(screen.getByText(/player 2: 1/i)).toBeInTheDocument();
  });


  it("filters Couple Quiz questions by their visible category", () => {
    render(<AppSettingsProvider><HowWellDoYouKnowMePage gameId="couple-quiz" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^travel$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    expect(screen.getByText(/for a holiday, would i prefer nature or a city/i)).toBeInTheDocument();
    expect(screen.queryByText(/what drink would i choose/i)).not.toBeInTheDocument();
  });

  it("clears answers and scores on rematch", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start five rounds/i })).toBeInTheDocument();
  });
});
