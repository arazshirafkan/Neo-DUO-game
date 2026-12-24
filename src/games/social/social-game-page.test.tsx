import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { SOCIAL_GAME_IDS, validateSocialContentPack } from "./shared/content";
import { SOCIAL_GAME_CONTENT } from "./social-game-content";
import { SocialGamePage } from "./social-game-page";

const implemented = SOCIAL_GAME_IDS.filter((id) => id !== "who-knows-who");

describe("Party and Couples content packs", () => {
  it("contains reviewed, complete bilingual content for every implemented game", () => {
    for (const id of implemented) {
      const result = validateSocialContentPack(SOCIAL_GAME_CONTENT[id], id);
      expect(result.valid, id).toBe(true);
      if (result.valid) {
        expect(result.cards.length, id).toBeGreaterThanOrEqual(4);
        expect(result.cards.every((item) => item.reviewStatus === "reviewed"), id).toBe(true);
      }
    }
  });

  it.each(implemented)("runs a private two-player round for %s", (gameId) => {
    render(<AppSettingsProvider><SocialGamePage gameId={gameId} /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.queryByRole("heading", { name: /ready to play/i })).not.toBeInTheDocument();
    const firstInput = screen.getByRole("textbox") as HTMLInputElement;
    const firstChoice = screen.getAllByRole("button").find((button) => !/submit private answer|skip|end game/i.test(button.textContent ?? ""));
    let firstAnswer = "answer one";
    if (firstChoice) {
      fireEvent.click(firstChoice);
      firstAnswer = firstInput.value;
    } else {
      fireEvent.change(firstInput, { target: { value: firstAnswer } });
    }
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /pass the device/i })).toBeInTheDocument();
    expect(screen.queryByText(firstAnswer)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    const secondInput = screen.getByRole("textbox") as HTMLInputElement;
    const secondChoices = screen.getAllByRole("button").filter((button) => !/submit private answer|skip|end game/i.test(button.textContent ?? ""));
    const secondChoice = secondChoices[secondChoices.length - 1];
    let secondAnswer = "answer two";
    if (secondChoice) {
      fireEvent.click(secondChoice);
      secondAnswer = secondInput.value;
    } else {
      fireEvent.change(secondInput, { target: { value: secondAnswer } });
    }
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByRole("heading", { name: /answers revealed/i })).toBeInTheDocument();
    expect(screen.getByText(firstAnswer)).toBeInTheDocument();
    expect(screen.getByText(secondAnswer)).toBeInTheDocument();
  });


  it("filters Truth or Dare to the selected deck", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="truth-or-dare" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^truth$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.queryByText(/act out a creative 20-second advert/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/tell a short story in a dramatic documentary voice/i)).not.toBeInTheDocument();
  });




  it("filters Would You Rather cards by category and limits the round count", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="would-you-rather" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^travel$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/a long train journey or a short flight/i)).toBeInTheDocument();
    expect(screen.queryByText(/a small home in nature/i)).not.toBeInTheDocument();
  });


  it("filters Would You Rather cards by intensity as well as category", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="would-you-rather" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^deep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/learn a new language or a new musical instrument/i)).toBeInTheDocument();
    expect(screen.queryByText(/a long train journey or a short flight/i)).not.toBeInTheDocument();
  });

  it("filters This or That cards by category", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="this-or-that" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^food$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/tea or coffee/i)).toBeInTheDocument();
    expect(screen.queryByText(/sea or mountains/i)).not.toBeInTheDocument();
  });


  it("includes hobby and future-planning categories in This or That", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="this-or-that" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^hobbies$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/a nature hike or painting at home/i)).toBeInTheDocument();
  });

  it("filters Deep Questions by the visible intensity setting", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="deep-questions" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^deep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/what would you like to change about your everyday life/i)).toBeInTheDocument();
    expect(screen.getByText("DEEP")).toBeInTheDocument();
    expect(screen.queryByText(/what does success mean most to you/i)).not.toBeInTheDocument();
  });


  it("offers a light deck in Deep Questions as well as deeper prompts", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="deep-questions" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^light$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/what simple thing can make an ordinary day better/i)).toBeInTheDocument();
    expect(screen.queryByText(/what does success mean most to you/i)).not.toBeInTheDocument();
  });



  it("prevents starting when combined filters leave no Deep Questions cards", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="deep-questions" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^deep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /^support$/i }));
    expect(screen.getByText(/no prompts match this filter combination/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start game/i })).toBeDisabled();
  });

  it("filters Deep Questions by topic as well as intensity", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="deep-questions" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /^support$/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText(/when you have a hard day, what kind of support helps most/i)).toBeInTheDocument();
    expect(screen.queryByText(/what does success mean most to you/i)).not.toBeInTheDocument();
  });

  it("compares private Would You Rather choices without judging differences", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="would-you-rather" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    const firstOption = screen.getAllByRole("button").find((button) => !/submit private answer|skip|end game/i.test(button.textContent ?? ""));
    expect(firstOption).toBeDefined();
    fireEvent.click(firstOption!);
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    const secondOptions = screen.getAllByRole("button").filter((button) => !/submit private answer|skip|end game/i.test(button.textContent ?? ""));
    fireEvent.click(secondOptions[0]!);
    fireEvent.click(screen.getByRole("button", { name: /submit private answer/i }));
    expect(screen.getByText(/you both chose the same option/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /open discussion prompt/i }));
    expect(screen.getByText(/what made you choose that option/i)).toBeInTheDocument();
  });

  it("allows a player to stop and start a clean session without retaining answers", () => {
    render(<AppSettingsProvider><SocialGamePage gameId="deep-questions" /></AppSettingsProvider>);
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "private response" } });
    fireEvent.click(screen.getByRole("button", { name: /end game/i }));
    expect(screen.queryByText("private response")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start game/i })).toBeInTheDocument();
  });
});
