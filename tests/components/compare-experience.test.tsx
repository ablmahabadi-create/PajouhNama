// @vitest-environment jsdom
import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/en/compare",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode } & Record<string, unknown>) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

import { CompareExperience } from "@/components/compare-experience";
import { WorkspaceProvider } from "@/components/workspace-provider";
import { opportunities } from "@/domain/catalog";

const items = opportunities.filter((item) => item.recordType === "opportunity").slice(0, 3);

describe("advanced comparison (TEST-14, TEST-15)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    replace.mockClear();
  });

  it("renders two, three and the maximum of three columns", async () => {
    const { unmount } = render(
      <WorkspaceProvider locale="en">
        <CompareExperience items={items} initialIds={[items[0].id, items[1].id]} locale="en" />
      </WorkspaceProvider>,
    );
    await waitFor(() => expect(screen.getAllByRole("columnheader").length).toBeGreaterThan(2));
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    unmount();

    render(
      <WorkspaceProvider locale="en">
        <CompareExperience items={items} initialIds={items.map((item) => item.id)} locale="en" />
      </WorkspaceProvider>,
    );
    await waitFor(() => expect(screen.getAllByRole("columnheader")).toHaveLength(4));
  });

  it("shows only differing rows when differences-only is checked", async () => {
    render(
      <WorkspaceProvider locale="en">
        <CompareExperience items={items} initialIds={items.map((item) => item.id)} locale="en" />
      </WorkspaceProvider>,
    );
    await waitFor(() => expect(screen.getByLabelText("Only differences")).toBeTruthy());
    const before = screen.getAllByRole("row").length;
    fireEvent.click(screen.getByLabelText("Only differences"));
    const after = screen.getAllByRole("row").length;
    // Some rows differ (title, ID, summary), but identical rows are hidden.
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThanOrEqual(before);
    const visibleLabels = screen.getAllByRole("rowheader").map((cell) => cell.textContent);
    expect(visibleLabels).not.toContain("Status");
    expect(visibleLabels).toContain("Title");
  });

  it("removes a column and updates the shared URL", async () => {
    render(
      <WorkspaceProvider locale="en">
        <CompareExperience items={items} initialIds={items.map((item) => item.id)} locale="en" />
      </WorkspaceProvider>,
    );
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Remove column" })).toHaveLength(3));
    fireEvent.click(screen.getAllByRole("button", { name: "Remove column" })[0]);
    expect(replace).toHaveBeenCalled();
    const url = replace.mock.calls[0][0] as string;
    expect(url).not.toContain(items[0].id);
    expect(url).toContain(items[1].id);
    expect(url).toContain(items[2].id);
  });
});
