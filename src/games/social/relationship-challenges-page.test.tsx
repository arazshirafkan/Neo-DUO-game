import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
afterEach(() => vi.useRealTimers());
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { RelationshipChallengesPage } from "./relationship-challenges-page";

function renderPage() {
  return render(<AppSettingsProvider><RelationshipChallengesPage /></AppSettingsProvider>);
}

describe("Relationship Challenges gameplay", () => {
  it("shows a measurable completion criterion and advances after teamwork", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five challenges/i }));
    expect(screen.getByText(/completion criteria/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /completed together/i }));
    expect(screen.getByText(/challenge 2 \/ 5/i)).toBeInTheDocument();
  });

  it("expires a challenge timer and lets the players move on without penalty", () => {
    vi.useFakeTimers();
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five challenges/i }));
    act(() => { vi.advanceTimersByTime(180000); });
    expect(screen.getByText(/time for this challenge has expired/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /completed together/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /next challenge/i }));
    expect(screen.getByText(/challenge 2 \/ 5/i)).toBeInTheDocument();
  });
});
