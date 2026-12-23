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
    fireEvent.click(screen.getByRole("button", { name: /start quiz/i }));
    expect(screen.getByText(/for a holiday, would i prefer nature or a city/i)).toBeInTheDocument();
    expect(screen.queryByText(/what drink would i choose/i)).not.toBeInTheDocument();
  });



  it("supports no-score conversation mode in How Well Do You Know Me", () => {
    render(<AppSettingsProvider><HowWellDoYouKnowMePage gameId="how-well-do-you-know-me" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /no-score conversation/i }));
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "A favorite answer" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "A favorite answer" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByText(/your answers matched/i)).toBeInTheDocument();
    expect(screen.queryByText(/player 1: 1/i)).not.toBeInTheDocument();
  });


  it("includes a shared-experiences category in Couple Quiz", () => {
    render(<AppSettingsProvider><HowWellDoYouKnowMePage gameId="couple-quiz" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /shared experiences/i }));
    fireEvent.click(screen.getByRole("button", { name: /start quiz/i }));
    expect(screen.getByText(/which shared experience would i most like us to repeat/i)).toBeInTheDocument();
  });

  it("supports a no-score Couple Quiz conversation mode", () => {
    render(<AppSettingsProvider><HowWellDoYouKnowMePage gameId="couple-quiz" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /no-score conversation/i }));
    fireEvent.click(screen.getByRole("button", { name: /^travel$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start quiz/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Nature" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Nature" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByText(/your answers matched/i)).toBeInTheDocument();
    expect(screen.queryByText(/player 2: 1/i)).not.toBeInTheDocument();
  });

  it("clears answers and scores on rematch", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start five rounds/i })).toBeInTheDocument();
  });
});
