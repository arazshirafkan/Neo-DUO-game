import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppSettingsProvider } from "../../app/providers/app-settings-provider";
import { OurMemoriesPage } from "./our-memories-page";

function renderPage() {
  return render(<AppSettingsProvider><OurMemoriesPage /></AppSettingsProvider>);
}

beforeEach(() => {
  localStorage.clear();
});

describe("Our Memories local archive", () => {
  it("creates, edits and deletes memories in local storage", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/memory title/i), { target: { value: "First trip" } });
    fireEvent.change(screen.getByLabelText(/memory details/i), { target: { value: "We watched the sunrise." } });
    fireEvent.click(screen.getByRole("button", { name: /save memory/i }));
    expect(await screen.findByRole("heading", { name: "First trip" })).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem("araz-duo:our-memories:v1")).toContain("First trip"));

    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    fireEvent.change(screen.getByLabelText(/memory title/i), { target: { value: "First sunrise" } });
    fireEvent.click(screen.getByRole("button", { name: /update memory/i }));
    expect(await screen.findByRole("heading", { name: "First sunrise" })).toBeInTheDocument();

    vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(screen.queryByRole("heading", { name: "First sunrise" })).not.toBeInTheDocument();
    await waitFor(() => expect(JSON.parse(localStorage.getItem("araz-duo:our-memories:v1") ?? "[]")).toHaveLength(0));
  });

  it("does not save incomplete memories and disables empty export", () => {
    renderPage();
    expect(screen.getByRole("button", { name: /export json/i })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/memory title/i), { target: { value: "Title only" } });
    fireEvent.click(screen.getByRole("button", { name: /save memory/i }));
    expect(screen.getByText(/no memories saved yet/i)).toBeInTheDocument();
  });
});
