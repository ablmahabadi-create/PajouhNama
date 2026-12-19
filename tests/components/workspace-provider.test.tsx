// @vitest-environment jsdom
import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { WorkspaceProvider, useWorkspace } from "@/components/workspace-provider";

function Probe() {
  const workspace = useWorkspace();
  const [folderId, setFolderId] = React.useState("");
  return (
    <div>
      <output data-testid="counts">{`${workspace.ready}-${workspace.saved.length}-${workspace.tasks.length}-${workspace.notes.length}-${workspace.folders.length}-${workspace.history.length}`}</output>
      <button type="button" onClick={() => workspace.toggleSaved("1")}>toggle</button>
      <button type="button" onClick={() => workspace.createFolder({ name: "Shortlist" })}>folder</button>
      <button type="button" onClick={() => workspace.addNote("1", "Remember this")}>note</button>
      <button type="button" onClick={() => workspace.recordView("1")}>view</button>
      <button type="button" onClick={() => workspace.toggleWatch("1")}>watch</button>
      <button type="button" onClick={() => workspace.saveSearch({ name: "Energy", q: "energy", filters: { q: "energy", collection: "all", countries: [], disciplines: [], types: [], sort: "relevance", dueFrom: "", dueTo: "", expand: false } })}>search</button>
      <button type="button" onClick={() => workspace.pushNotification({ type: "test", title: "Sample alert" })}>notify</button>
      <button type="button" onClick={() => workspace.pushNotification({ type: "extension", title: "Deadline extended", opportunityId: "1" })}>notify-ext</button>
      <button type="button" onClick={() => setFolderId(workspace.createFolder({ name: "Old name" }))}>create-old</button>
      <button type="button" onClick={() => folderId && workspace.updateFolder(folderId, { name: "New name" })}>rename-old</button>
      <button type="button" onClick={() => folderId && workspace.deleteFolder(folderId)}>delete-old</button>
      <button type="button" onClick={() => folderId && workspace.setFolderMembership("1", [folderId])}>assign-old</button>
      <button type="button" onClick={() => workspace.toggleDocumentChecklist("1", "doc-a")}>doc-1a</button>
      <button type="button" onClick={() => workspace.toggleDocumentChecklist("1", "doc-b")}>doc-1b</button>
      <button type="button" onClick={() => workspace.toggleDocumentChecklist("2", "doc-a")}>doc-2a</button>
      <button type="button" onClick={() => workspace.setFolderMembership("1", ["folder-x", "folder-x", "folder-y"])}>membership</button>
    </div>
  );
}

function storedState() {
  return JSON.parse(window.localStorage.getItem("pn2:state") || "{}");
}

describe("WorkspaceProvider storage and migration", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("migrates legacy pn-* keys without deleting them", async () => {
    window.localStorage.setItem("pn-saved", JSON.stringify(["1", "2"]));
    window.localStorage.setItem("pn-notes", JSON.stringify({ 1: "legacy note" }));
    window.localStorage.setItem("pn-plans", JSON.stringify({ 1: { task: "Prepare", date: "2025-04-01" } }));
    window.localStorage.setItem("pn-recent", JSON.stringify(["2"]));

    render(<WorkspaceProvider locale="fa"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toBe("true-2-1-1-0-1"));
    expect(window.localStorage.getItem("pn-saved")).toBe('["1","2"]');

    const state = storedState();
    expect(state.personal.saved["1"].isSaved).toBe(true);
    expect(state.personal.tasks[0].title).toBe("Prepare");
    expect(state.personal.history.views[0].id).toBe("2");
  });

  it("persists saved items, folders, notes, watchlist, searches and notifications", async () => {
    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));

    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("folder"));
    fireEvent.click(screen.getByText("note"));
    fireEvent.click(screen.getByText("view"));
    fireEvent.click(screen.getByText("watch"));
    fireEvent.click(screen.getByText("search"));
    fireEvent.click(screen.getByText("notify"));

    await waitFor(() => {
      const state = storedState();
      expect(state.personal.saved["1"].isSaved).toBe(true);
      expect(state.personal.folders[0].name).toBe("Shortlist");
      expect(state.personal.saved["1"].folderIds).toEqual([]);
      expect(state.personal.follows.opportunities).toEqual(["1"]);
      expect(state.personal.savedSearches[0].name).toBe("Energy");
      expect(state.personal.notifications[0].title).toBe("Sample alert");
      expect(state.personal.history.views[0].id).toBe("1");
    });
    expect(screen.getByTestId("counts").textContent).toBe("true-1-0-1-1-1");
  });

  it("starts empty on a clean browser and does not write before reading", async () => {
    render(<WorkspaceProvider locale="fa"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toBe("true-0-0-0-0-0"));
    expect(storedState().personal.saved).toEqual({});
  });

  it("keeps a separate document checklist per opportunity and persists it (TEST-40)", async () => {
    const first = render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));

    fireEvent.click(screen.getByText("doc-1a"));
    fireEvent.click(screen.getByText("doc-1b"));
    fireEvent.click(screen.getByText("doc-2a"));
    fireEvent.click(screen.getByText("doc-1b"));

    await waitFor(() => {
      const checklist = storedState().personal.documentChecklist;
      expect(checklist["1"]).toEqual({ "doc-a": true });
      expect(checklist["2"]).toEqual({ "doc-a": true });
    });
    first.unmount();

    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));
    expect(storedState().personal.documentChecklist["1"]).toEqual({ "doc-a": true });
  });

  it("assigns one opportunity to several folders without duplicate entries (TEST-13)", async () => {
    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));
    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("membership"));
    await waitFor(() => expect(storedState().personal.folderMembership["1"]).toEqual(["folder-x", "folder-y"]));
  });

  it("removing a saved item keeps the record and its folder links recoverable (TEST-11)", async () => {
    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));
    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("membership"));
    fireEvent.click(screen.getByText("toggle"));
    await waitFor(() => {
      expect(screen.getByTestId("counts").textContent).toBe("true-0-0-0-0-0");
      const state = storedState();
      // The public record is never deleted; only the personal save flag changes,
      // so a reload does not bring an unsaved record back as saved.
      expect(state.personal.saved["1"].isSaved).toBe(false);
      // Folder links stay recoverable even after the item leaves the saved list.
      expect(state.personal.saved["1"].folderIds).toEqual(["folder-x", "folder-y"]);
    });
  });

  it("creates, renames and deletes folders without deleting saved items (TEST-12)", async () => {
    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));
    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("create-old"));
    await waitFor(() => expect(storedState().personal.folders[0]?.name).toBe("Old name"));
    fireEvent.click(screen.getByText("assign-old"));
    await waitFor(() => expect(Object.values(storedState().personal.folderMembership).flat()).toHaveLength(1));
    fireEvent.click(screen.getByText("rename-old"));
    await waitFor(() => expect(storedState().personal.folders[0]?.name).toBe("New name"));
    fireEvent.click(screen.getByText("delete-old"));
    await waitFor(() => {
      const state = storedState();
      expect(state.personal.folders).toEqual([]);
      expect(state.personal.folderMembership).toEqual({});
    });
    expect(screen.getByTestId("counts").textContent).toContain("true-1-");
  });

  it("creates only one notification for the same event (TEST-25, TEST-44)", async () => {
    render(<WorkspaceProvider locale="en"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toContain("true"));
    fireEvent.click(screen.getByText("notify-ext"));
    fireEvent.click(screen.getByText("notify-ext"));
    fireEvent.click(screen.getByText("notify-ext"));
    await waitFor(() => expect(storedState().personal.notifications).toHaveLength(1));
    expect(storedState().personal.notifications[0].title).toBe("Deadline extended");
  });

  it("recovers from corrupt local storage without crashing (TEST-49)", async () => {
    window.localStorage.setItem("pn2:state", "{not valid json");
    window.localStorage.setItem("pn-saved", "[broken");
    render(<WorkspaceProvider locale="fa"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toBe("true-0-0-0-0-0"));
  });

  it("migrates legacy keys non-destructively and stays idempotent on reload (TEST-62)", async () => {
    window.localStorage.setItem("pn-saved", JSON.stringify(["1"]));
    window.localStorage.setItem("pn-notes", JSON.stringify({ 1: "keep me" }));

    const first = render(<WorkspaceProvider locale="fa"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toBe("true-1-0-1-0-0"));
    first.unmount();

    render(<WorkspaceProvider locale="fa"><Probe /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId("counts").textContent).toBe("true-1-0-1-0-0"));
    const notes = storedState().personal.notes;
    expect(Array.isArray(notes)).toBe(true);
    expect(JSON.stringify(notes).match(/keep me/g)).toHaveLength(1);
  });
});
