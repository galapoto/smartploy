// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { applySmartployTheme, initialSmartployTheme, savedSmartployTheme,
  SMARTPLOY_THEME_KEY, useSmartployTheme } from "./theme";

function ThemeProbe() {
  const [theme, toggle] = useSmartployTheme();
  return <button type="button" onClick={toggle}>
    Current {theme}; switch mode
  </button>;
}

beforeEach(() => {
  window.localStorage.removeItem(SMARTPLOY_THEME_KEY);
  document.documentElement.removeAttribute("data-smartploy-theme");
  document.documentElement.style.colorScheme = "";
  document.documentElement.style.backgroundColor = "";
  vi.stubGlobal("matchMedia", vi.fn(() => ({
    matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
});
afterEach(() => {
  cleanup();
  window.localStorage.removeItem(SMARTPLOY_THEME_KEY);
  document.documentElement.removeAttribute("data-smartploy-theme");
  document.documentElement.style.colorScheme = "";
  document.documentElement.style.backgroundColor = "";
  vi.unstubAllGlobals();
});

describe("SP99 persistent light/dark preference", () => {
  it("uses the approved white default with no stored preference", () => {
    expect(initialSmartployTheme()).toBe("light");
    expect(savedSmartployTheme()).toBeNull();
  });

  it("defaults to white even with a dark OS preference and preserves an explicit preference", () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
    expect(initialSmartployTheme()).toBe("light");
    window.localStorage.setItem(SMARTPLOY_THEME_KEY, "dark");
    expect(initialSmartployTheme()).toBe("dark");
    window.localStorage.setItem(SMARTPLOY_THEME_KEY, "light");
    expect(initialSmartployTheme()).toBe("light");
    window.localStorage.setItem(SMARTPLOY_THEME_KEY, "INVALID");
    expect(initialSmartployTheme()).toBe("light");
  });

  it("remains operable when storage is denied", () => {
    const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage denied"); });
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage denied"); });
    try {
      expect(initialSmartployTheme()).toBe("light");
      render(<ThemeProbe />);
      fireEvent.click(screen.getByRole("button", { name: "Current light; switch mode" }));
      expect(document.documentElement.dataset.smartployTheme).toBe("dark");
    } finally {
      read.mockRestore();
      write.mockRestore();
    }
  });

  it("actually switches root styles, remembers the choice and restores it in a new mount", () => {
    const view = render(<ThemeProbe />);
    expect(screen.getByRole("button", { name: "Current light; switch mode" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Current light; switch mode" }));
    expect(document.documentElement.dataset.smartployTheme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(document.documentElement.style.backgroundColor).toBe("rgb(9, 9, 9)");
    expect(window.localStorage.getItem(SMARTPLOY_THEME_KEY)).toBe("dark");
    view.unmount();
    render(<ThemeProbe />);
    expect(screen.getByRole("button", { name: "Current dark; switch mode" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Current dark; switch mode" }));
    expect(document.documentElement.dataset.smartployTheme).toBe("light");
    expect(window.localStorage.getItem(SMARTPLOY_THEME_KEY)).toBe("light");
  });

  it("updates a browser theme-color and handles a preference change from another tab", () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
    applySmartployTheme("dark");
    expect(meta.content).toBe("#090909");
    applySmartployTheme("light");
    expect(meta.content).toBe("#ffffff");
    render(<ThemeProbe />);
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", {
        key: SMARTPLOY_THEME_KEY, newValue: "dark",
      }));
    });
    expect(screen.getByRole("button", { name: "Current dark; switch mode" })).toBeTruthy();
    meta.remove();
  });
});
