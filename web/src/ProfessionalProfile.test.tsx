// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as api from "./api";
import ProfessionalProfile from "./ProfessionalProfile";
import type { ProfessionalProfileResponse, ProfessionalProfileUpdate } from "./types";

vi.mock("./api", () => ({ getSession: vi.fn(), getProfessionalProfile: vi.fn() }));
const USER = "usr-synthetic-a";
const empty: ProfessionalProfileResponse = { profile: null, private: true };
const record = {
  handle: "data_eng", display_name: "Synthetic Engineer", headline: "Data",
  bio: "Private biography", visibility: "private" as const, revision: "a".repeat(32),
  created_at: "2026-12-04T10:00:00Z", updated_at: "2026-12-04T10:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.getSession).mockResolvedValue({ authenticated: true, user_id: USER });
  vi.mocked(api.getProfessionalProfile).mockResolvedValue(empty);
  vi.spyOn(window, "confirm").mockReturnValue(true);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function start() {
  const save = vi.fn(async (value: ProfessionalProfileUpdate): Promise<ProfessionalProfileResponse> => ({
    profile: { ...record, handle: value.handle, display_name: value.display_name,
      headline: value.headline, bio: value.bio }, private: true,
  }));
  const remove = vi.fn(async (_revision: string): Promise<ProfessionalProfileResponse> => empty);
  render(<ProfessionalProfile expectedUserId={USER} onSave={save} onDelete={remove} />);
  return {save, remove};
}

describe("private professional identity", () => {
  it("creates and previews an explicitly saved profile, and deletes with its revision", async () => {
    const {save, remove} = start();
    fireEvent.change(await screen.findByLabelText("Professional handle"), {target:{value:"data_eng"}});
    fireEvent.change(screen.getByLabelText("Display name"), {target:{value:"Synthetic Engineer"}});
    fireEvent.change(screen.getByLabelText("Headline"), {target:{value:"Data"}});
    fireEvent.change(screen.getByLabelText("About"), {target:{value:"Private biography"}});
    fireEvent.click(screen.getByRole("button", {name:"Save private profile"}));
    await waitFor(() => expect(save).toHaveBeenCalledWith({
      handle:"data_eng", display_name:"Synthetic Engineer", headline:"Data",
      bio:"Private biography", expected_revision:"",
    }));
    expect(await screen.findByText("Private profile saved.")).toBeTruthy();
    expect(screen.getByRole("region", {name:"Private preview"}).textContent).toContain("Synthetic Engineer");
    fireEvent.click(screen.getByRole("button", {name:"Delete profile"}));
    await waitFor(() => expect(remove).toHaveBeenCalledWith("a".repeat(32)));
    expect(await screen.findByText("Profile deleted.")).toBeTruthy();
    expect((screen.getByLabelText("Professional handle") as HTMLInputElement).value).toBe("");
  });

  it("discards a delayed private read if the verified account changes", async () => {
    vi.mocked(api.getProfessionalProfile).mockResolvedValue({profile:record, private:true});
    vi.mocked(api.getSession)
      .mockResolvedValueOnce({authenticated:true,user_id:USER})
      .mockResolvedValueOnce({authenticated:true,user_id:"usr-synthetic-b"});
    const {save} = start();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Synthetic Engineer")).toBeNull();
    expect(screen.queryByLabelText("Display name")).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });

  it("offers a working retry after a failed read without exposing old data", async () => {
    vi.mocked(api.getProfessionalProfile).mockRejectedValueOnce(new Error("Unavailable"))
      .mockResolvedValueOnce({profile:record, private:true});
    start();
    fireEvent.click(await screen.findByRole("button",{name:"Retry loading profile"}));
    expect((await screen.findByLabelText("Display name") as HTMLInputElement).value).toBe("Synthetic Engineer");
  });
});
