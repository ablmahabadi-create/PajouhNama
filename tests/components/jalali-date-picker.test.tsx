// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { JalaliDatePicker } from "@/components/jalali-date-picker";

describe("JalaliDatePicker", () => {
  it("opens a Jalali popup showing Farvardin with 31 selectable days", () => {
    render(<JalaliDatePicker label="Due date" locale="fa" value="2025-03-21" onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Due date" }));
    const dialog = screen.getByRole("dialog", { name: "Due date" });
    expect(dialog.textContent).toContain("فروردین");
    const days = within(dialog).getAllByRole("gridcell").filter((cell) => cell.tagName === "BUTTON");
    expect(days).toHaveLength(31);
  });

  it("commits a picked day as an ISO date", () => {
    const onChange = vi.fn();
    render(<JalaliDatePicker label="Due date" locale="en" value="" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Due date" }));
    const dialog = screen.getByRole("dialog");
    const firstDay = within(dialog).getAllByRole("gridcell").find((cell) => cell.tagName === "BUTTON")!;
    fireEvent.click(firstDay);
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls.at(-1)?.[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("accepts Persian, Arabic and Latin digits in manual entry", () => {
    const onChange = vi.fn();
    render(<JalaliDatePicker label="Due date" locale="fa" value="" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    for (const value of ["1404-01-01", "۱۴۰۴/۰۱/۰۱", "١٤٠٤-٠١-٠١"]) {
      fireEvent.change(input, { target: { value } });
      expect(onChange.mock.calls.at(-1)?.[0]).toBe("2025-03-21");
    }
  });

  it("shows an error for an impossible Jalali date", () => {
    const onChange = vi.fn();
    render(<JalaliDatePicker label="Due date" locale="fa" value="" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "1404-13-01" } });
    fireEvent.blur(input);
    expect(screen.getByRole("alert").textContent).toBeTruthy();
    expect(onChange).not.toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-/));
  });

  it("clears both the visible and hidden values", () => {
    const onChange = vi.fn();
    render(<JalaliDatePicker label="Due date" locale="fa" name="dueFrom" value="2025-03-21" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Due date" }));
    fireEvent.click(screen.getByRole("button", { name: "پاک کردن" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(screen.getByRole("textbox")).toHaveProperty("value", "");
    expect(document.querySelector('input[type="hidden"]')).toHaveProperty("value", "");
  });
});
