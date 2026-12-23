import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { WhoKnowsWhoPage } from "./who-knows-who-page";

function renderPage() {
  return render(<AppSettingsProvider><WhoKnowsWhoPage /></AppSettingsProvider>);
}

describe("Who Knows Who playable flow", () => {
  it("runs a private two-player round and reveals answers only after both submit", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    expect(screen.getByText("Prompt", { exact: true })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Tea" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /pass the device/i })).toBeInTheDocument();
    expect(screen.queryByText("Tea")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "tea" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /round reveal/i })).toBeInTheDocument();
    expect(screen.getAllByText(/tea/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/correct prediction/i)).toBeInTheDocument();
  });



  it("allows a configurable round count", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/round count/i), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    expect(screen.getByText(/round 1 \/ 3/i)).toBeInTheDocument();
  });

  it("allows the first player to edit their private answer before the reveal", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Tea" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    fireEvent.click(screen.getByRole("button", { name: /edit my answer/i }));
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("Tea");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Coffee" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /pass the device/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Coffee" } });
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByText(/correct prediction/i)).toBeInTheDocument();
    expect(screen.getByText(/score:\s*1\s*–\s*0/i)).toBeInTheDocument();
  });

  it("allows skipping and ending without forcing an answer", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.click(screen.getByRole("button", { name: /skip prompt/i }));
    expect(screen.getByText((_, element) => element?.tagName === "SPAN" && element.textContent?.replace(/\s+/g, "") === "Round2/5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    expect(screen.getByText(/game complete/i)).toBeInTheDocument();
  });

  it("can start a fresh rematch after ending", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start five rounds/i })).toBeInTheDocument();
  });
});
