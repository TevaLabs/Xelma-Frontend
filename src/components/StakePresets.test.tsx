import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StakePresets } from "./StakePresets";

describe("StakePresets", () => {
  it("disables every preset in the group when disconnected", () => {
    const onSelect = vi.fn();
    render(<StakePresets balance="200" connected={false} onSelect={onSelect} />);

    const group = screen.getByRole("group", { name: "Quick stake amounts" });
    const buttons = within(group).getAllByRole("button");

    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("title", "Connect your wallet to use quick stake");
    }
    fireEvent.click(buttons[0]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it.each([
    ["balance is unknown", null, 0],
    ["reserve covers the whole balance", "1.5", "1.5"],
  ] as const)("disables every preset when %s", (_label, balance, reserve) => {
    render(
      <StakePresets balance={balance} connected reserve={reserve} onSelect={vi.fn()} />,
    );

    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });

  it("marks fixed presets above the spendable balance as clamped", () => {
    const onSelect = vi.fn();
    render(<StakePresets balance="42.5" connected onSelect={onSelect} />);

    const clamped = screen.getByRole("button", { name: "Stake 100 (limited to balance)" });
    expect(clamped).toBeEnabled();
    expect(clamped).toHaveAttribute(
      "title",
      "Limited to your available balance (42.5)",
    );

    const unclamped = screen.getByRole("button", { name: "Stake 10" });
    expect(unclamped).not.toHaveAttribute("title");

    fireEvent.click(clamped);
    expect(onSelect).toHaveBeenCalledWith("42.5");
  });

  it("clamps fixed presets to balance minus reserve", () => {
    const onSelect = vi.fn();
    render(
      <StakePresets balance="51" connected reserve="1.5" onSelect={onSelect} />,
    );

    const fifty = screen.getByRole("button", { name: "Stake 50 (limited to balance)" });
    expect(fifty).toHaveAttribute(
      "title",
      "Limited to your available balance (49.5)",
    );
    fireEvent.click(fifty);
    expect(onSelect).toHaveBeenCalledWith("49.5");
  });

  it("passes string amounts to onSelect for fixed presets and MAX", () => {
    const onSelect = vi.fn();
    render(<StakePresets balance="200" connected onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: "Stake 10" }));
    fireEvent.click(screen.getByRole("button", { name: "Stake 50" }));
    fireEvent.click(screen.getByRole("button", { name: "Stake maximum amount" }));

    expect(onSelect.mock.calls).toEqual([["10"], ["50"], ["200"]]);
    for (const [amount] of onSelect.mock.calls) {
      expect(typeof amount).toBe("string");
    }
  });

  it("MAX respects the reserve", () => {
    const onSelect = vi.fn();
    render(
      <StakePresets balance="100" connected reserve="1.5" onSelect={onSelect} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Stake maximum amount" }));
    expect(onSelect).toHaveBeenCalledWith("98.5");
  });
});
