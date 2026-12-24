import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { TwoTruthsOneLiePage } from "./two-truths-one-lie-page";

function renderPage() {
  return render(<AppSettingsProvider><TwoTruthsOneLiePage /></AppSettingsProvider>);
}

afterEach(() => vi.restoreAllMocks());

describe("Two Truths and a Lie gameplay", () => {
  it("hides authored statements during handoff and scores a correct shuffled guess", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0]!, { target: { value: "First" } });
    fireEvent.change(inputs[1]!, { target: { value: "Second" } });
    fireEvent.change(inputs[2]!, { target: { value: "Third" } });
    fireEvent.click(screen.getAllByRole("radio")[1]!);
    fireEvent.click(screen.getByRole("button", { name: /submit private statements/i }));
    expect(screen.getByRole("heading", { name: /pass the device to the guesser/i })).toBeInTheDocument();
    expect(screen.queryByText("First")).not.toBeInTheDocument();
    expect(screen.queryByText("Second")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /show statements/i }));
    fireEvent.click(screen.getAllByRole("radio")[0]!);
    fireEvent.click(screen.getByRole("button", { name: /lock in guess/i }));
    expect(screen.getByRole("heading", { name: "Second" })).toBeInTheDocument();
    expect(screen.getByText(/correct/i)).toBeInTheDocument();
    expect(screen.getByText(/player 2: 1/i)).toBeInTheDocument();
  });



  it("reveals the author's optional explanation only after the guess", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0]!, { target: { value: "Statement one" } });
    fireEvent.change(inputs[1]!, { target: { value: "Statement two" } });
    fireEvent.change(inputs[2]!, { target: { value: "Statement three" } });
    fireEvent.change(screen.getByLabelText(/optional explanation/i), { target: { value: "This is the invented detail." } });
    fireEvent.click(screen.getByRole("button", { name: /submit private statements/i }));
    expect(screen.queryByText("This is the invented detail.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /show statements/i }));
    fireEvent.click(screen.getAllByRole("radio")[0]!);
    fireEvent.click(screen.getByRole("button", { name: /lock in guess/i }));
    expect(screen.getByText(/This is the invented detail\./)).toBeInTheDocument();
  });

  it("asks before clearing authored statements when the player ends the game", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    fireEvent.change(screen.getAllByRole("textbox")[0]!, { target: { value: "Private statement one" } });
    vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    expect(screen.getAllByRole("textbox")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    expect(screen.getByText(/final results/i)).toBeInTheDocument();
    expect(screen.queryByText("Private statement one")).not.toBeInTheDocument();
  });

  it("requires three unique statements before author submission", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /start five rounds/i }));
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0]!, { target: { value: "Same" } });
    fireEvent.change(inputs[1]!, { target: { value: "Same" } });
    fireEvent.change(inputs[2]!, { target: { value: "Third" } });
    expect(screen.getByRole("button", { name: /submit private statements/i })).toBeDisabled();
  });
});
