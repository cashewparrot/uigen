import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay } from "../ToolInvocationDisplay";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// str_replace_editor — create
test("shows 'Creating <file>' while in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/components/Button.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Creating Button.jsx")).toBeDefined();
});

test("shows 'Created <file>' when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/components/Button.jsx" },
    result: "ok",
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Created Button.jsx")).toBeDefined();
});

// str_replace_editor — str_replace
test("shows 'Editing <file>' for str_replace in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "2",
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/App.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("shows 'Edited <file>' for str_replace when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "2",
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/App.jsx" },
    result: "ok",
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Edited App.jsx")).toBeDefined();
});

// str_replace_editor — insert (same label as str_replace)
test("shows 'Editing <file>' for insert in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "3",
    toolName: "str_replace_editor",
    args: { command: "insert", path: "/App.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

// str_replace_editor — view
test("shows 'Viewing <file>' for view command", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "4",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/utils/helpers.ts" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Viewing helpers.ts")).toBeDefined();
});

// str_replace_editor — undo_edit
test("shows 'Undoing edit on <file>' for undo_edit in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "5",
    toolName: "str_replace_editor",
    args: { command: "undo_edit", path: "/App.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Undoing edit on App.jsx")).toBeDefined();
});

test("shows 'Undid edit on <file>' for undo_edit when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "5",
    toolName: "str_replace_editor",
    args: { command: "undo_edit", path: "/App.jsx" },
    result: "ok",
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Undid edit on App.jsx")).toBeDefined();
});

// file_manager — delete
test("shows 'Deleting <file>' for delete in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "6",
    toolName: "file_manager",
    args: { command: "delete", path: "/components/Old.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Deleting Old.jsx")).toBeDefined();
});

test("shows 'Deleted <file>' for delete when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "6",
    toolName: "file_manager",
    args: { command: "delete", path: "/components/Old.jsx" },
    result: { success: true },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Deleted Old.jsx")).toBeDefined();
});

// file_manager — rename
test("shows 'Renaming <file>' for rename in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "7",
    toolName: "file_manager",
    args: { command: "rename", path: "/components/Btn.jsx", new_path: "/components/Button.jsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Renaming Btn.jsx")).toBeDefined();
});

test("shows 'Renamed <file>' for rename when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "7",
    toolName: "file_manager",
    args: { command: "rename", path: "/components/Btn.jsx", new_path: "/components/Button.jsx" },
    result: { success: true },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Renamed Btn.jsx")).toBeDefined();
});

// Unknown tool fallback
test("falls back to tool name for unknown tools", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "8",
    toolName: "some_unknown_tool",
    args: {},
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

// Uses only the filename, not the full path
test("shows only the filename, not the full path", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "9",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/deeply/nested/path/Component.tsx" },
  };
  render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(screen.getByText("Creating Component.tsx")).toBeDefined();
});

// Spinner shown while in progress, green dot shown when done
test("shows spinner when in progress", () => {
  const invocation: ToolInvocation = {
    state: "call",
    toolCallId: "10",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
  };
  const { container } = render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when done", () => {
  const invocation: ToolInvocation = {
    state: "result",
    toolCallId: "10",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    result: "ok",
  };
  const { container } = render(<ToolInvocationDisplay toolInvocation={invocation} />);
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
