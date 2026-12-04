/** Synthetic browser acceptance of the BUILT SmartPloy frontend.
 *
 * No production user account, CV, employer form, job API, Cloudflare bypass,
 * or application submission is involved. Every backend response is a private
 * in-test fixture; the actual Vite production preview is rendered by Chromium.
 */
import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import type { ApplicationWorkspace, PrivateSavedJob, SearchJobCard, SearchPreferences, SearchResults } from "../src/types";

const EMPTY_PREFERENCES: SearchPreferences = {
  completed: false, mode: "personalized", roles: [], locations: [],
  languages: [], work_modes: [], keywords: [], skills: [],
  seniority: "any", revision: 0, updated_at: "",
  verified_qualification_fit: false,
};

const analyst: SearchJobCard = {
  canonical_key: "synthetic-analyst",
  job: {
    company: "Example Oy", role_title: "Junior Data Analyst",
    location: "Helsinki", language: "English", work_mode: "remote",
    employer_sector: "private", career_area: "it_data", title_experience: "entry",
    source_current: true,
    application_url: "https://jobs.example.invalid/analyst",
    source_ids: ["synthetic-lever"], source_attribution: "Synthetic ATS",
    posted_at: "2026-10-10T10:00:00Z",
    first_seen_at: "2026-10-10T10:00:00Z",
    last_seen_at: "2026-10-11T10:00:00Z", deadline: "",
    ai_preparation_allowed: false,
  },
  preference_score: null, reasons: [], unknown_fields: [], lane: "all",
};
const tester: SearchJobCard = {
  ...analyst,
  canonical_key: "synthetic-tester",
  job: {
    ...analyst.job, role_title: "Software Tester",
    company: "Quality Example Oy", location: "Espoo",
    application_url: "https://jobs.example.invalid/tester",
  },
};

type MockState = {
  userId: string;
  cvFilename: string;
  preferences: SearchPreferences;
  lastSave: Record<string, unknown> | null;
  unavailableAI: boolean;
  privateSavedJobs: Record<string, PrivateSavedJob[]>;
  privateWorkspaces: Record<string, ApplicationWorkspace[]>;
  applicationWorkspaceCreates: string[];
  localAIProbeRequests: number;
};

function discovery(state: MockState): SearchResults {
  const common = {
    completed: state.preferences.completed,
    available_count: 2,
    external_actions_authorized: false as const,
  };
  if (!state.preferences.completed) {
    return { ...common, mode: "setup_required", score_kind: "none",
      recommendations: [], broader: [], all_jobs: [] };
  }
  if (state.preferences.mode === "general") {
    return { ...common, mode: "general", score_kind: "none",
      recommendations: [], broader: [], all_jobs: [analyst, tester] };
  }
  return {
    ...common, mode: "personalized",
    score_kind: "preference_alignment_not_verified_qualification",
    recommendations: [{
      ...analyst, lane: "recommended", preference_score: 87,
      reasons: ["Job title matches Data Analyst", "Preferred location"],
      unknown_fields: ["Experience level not specified"],
      mismatched_fields: [],
    }],
    broader: [{
      ...tester, lane: "broader", preference_score: 35,
      reasons: [], unknown_fields: ["Job language not specified"],
      mismatched_fields: [],
    }],
    all_jobs: [],
  };
}

async function installSyntheticApi(page: Page, options: {
  initial?: Partial<SearchPreferences>;
  cvFilename?: string;
  unavailableAI?: boolean;
  readyAI?: boolean;
} = {}): Promise<MockState> {
  const state: MockState = {
    userId: "synthetic-user-a",
    cvFilename: options.cvFilename || "",
    preferences: { ...EMPTY_PREFERENCES, ...options.initial },
    lastSave: null,
    unavailableAI: Boolean(options.unavailableAI),
    privateSavedJobs: {},
    privateWorkspaces: {},
    applicationWorkspaceCreates: [],
    localAIProbeRequests: 0,
  };
  const response = async (
    route: import("@playwright/test").Route,
    body: unknown, status = 200,
  ) => route.fulfill({
    status, contentType: "application/json", body: JSON.stringify(body),
    headers: { "Cache-Control": "no-store" },
  });

  await page.route("**/healthz", async (route) => response(route, {
    ok: true, storage: { mode: "synthetic", ready: true },
    obumai_configured: false,
  }));
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;

    if (path === "/api/v1/local-ai/self-test" && request.method() === "POST") {
      const body = JSON.parse(request.postData() || "{}");
      if (!options.readyAI || body.acknowledge_synthetic_inference !== true ||
          request.headers()["x-smartploy-expected-user-id"] !== state.userId) {
        await response(route, { detail: "Synthetic proof requires explicit owner approval" }, 403);
      } else {
        state.localAIProbeRequests += 1;
        await response(route, {
          inference_succeeded: true, model: "synthetic-browser-only-model",
          provider: "local_obumai_ollama", synthetic_only: true,
          applicant_data_transferred: false, external_actions_performed: 0,
          documents_changed: false,
        });
      }
      return;
    }

    if (path === "/api/v1/private-jobs" && request.method() === "POST") {
      const payload = JSON.parse(request.postData() || "{}") as Record<string, string>;
      const item: PrivateSavedJob = {
        saved_job_id: "saved-synthetic-" + state.userId + "-" + ((state.privateSavedJobs[state.userId] || []).length + 1),
        company: payload.company || "", role_title: payload.role_title || "",
        description: payload.description || "", location: payload.location || "",
        application_url: payload.application_url || "",
        created_at: "2026-10-12T10:00:00Z", private: true,
        employer_availability_verified: false, external_actions_authorized: false,
      };
      state.privateSavedJobs[state.userId] = [
        item, ...(state.privateSavedJobs[state.userId] || []),
      ];
      await response(route, { status: "saved_private", job: item }, 201);
      return;
    }
    if (path.startsWith("/api/v1/private-jobs/") && request.method() === "DELETE") {
      const savedId = decodeURIComponent(path.slice("/api/v1/private-jobs/".length));
      const current = state.privateSavedJobs[state.userId] || [];
      const remainder = current.filter((item) => item.saved_job_id !== savedId);
      if (remainder.length === current.length) {
        await response(route, { detail: "Private saved job not found" }, 404);
      } else {
        state.privateSavedJobs[state.userId] = remainder;
        await response(route, { deleted: true });
      }
      return;
    }

    if (path === "/api/v1/profile/cv" && request.method() === "POST") {
      const uploaded = JSON.parse(request.postData() || "{}") as { filename?: string };
      state.cvFilename = String(uploaded.filename || "Synthetic CV.docx");
      await response(route, {
        present: true, filename: state.cvFilename, size_bytes: 300,
        text_preview: "Synthetic candidate with data analysis and Power BI",
        sha256: "a".repeat(64),
      });
      return;
    }
    if (path === "/api/v1/profile/cv/matches" && request.method() === "GET") {
      await response(route, {
        cv_present: Boolean(state.cvFilename), cv_filename: state.cvFilename,
        match_mode: state.cvFilename ? "cv_text_signals" : "upload_cv",
        detected_roles: ["Data Analyst"], detected_topics: ["Power BI"],
        recommended: [{
          ...analyst, lane: "recommended", preference_score: 87,
          reasons: ["Job title matches Data Analyst"],
        }], other_jobs: [{
          ...tester, lane: "broader", preference_score: 25,
          reasons: [], unknown_fields: ["Experience not stated"],
        }],
        current_jobs_count: 2, recommended_count: 1,
        matched_from: "local_cv_text_not_approved_evidence",
        qualifications_verified: false, employer_actions_performed: false,
      });
      return;
    }
    if (path.startsWith("/api/v1/jobs/") && path.endsWith("/application-workspace")
        && request.method() === "POST") {
      const key = decodeURIComponent(path.split("/")[4] || "");
      const job = [analyst, tester].find((item) => item.canonical_key === key);
      if (!job || !state.cvFilename) {
        await response(route, { detail: "No current synthetic job or connected CV" }, 409);
        return;
      }
      const current = state.privateWorkspaces[state.userId] || [];
      const existing = current.find((item) => item.canonical_key === key);
      if (existing) {
        await response(route, { created: false, workspace: existing });
        return;
      }
      // A real, reusable owner-scoped synthetic workspace, not just an ID.
      // The UI can now render the exact draft after navigation, and cross-user
      // account switches cannot fetch another owner's private CV/letter.
      const workspace: ApplicationWorkspace = {
        workspace_id: "synthetic-draft-" + state.userId + "-" + key,
        canonical_key: key, role_title: job.job.role_title,
        company: job.job.company, application_url: job.job.application_url,
        cv_text: "FICTIONAL CV draft for " + job.job.role_title,
        cover_letter_text: "FICTIONAL letter for " + job.job.company,
        source_cv_sha256: "a".repeat(64), approved_evidence_ids: [],
        revision: 1, status: "draft",
        self_reported_applied_at: "", self_reported_reference: "",
        created_at: "2026-10-30T08:00:00Z", updated_at: "2026-10-30T08:00:00Z",
        authority: { may_edit: true, may_download: true,
          may_submit_to_employer: false, has_external_submission_proof: false },
      };
      state.privateWorkspaces[state.userId] = [workspace, ...current];
      state.applicationWorkspaceCreates.push(key);
      await response(route, { created: true, workspace });
      return;
    }
    if (path === "/api/v1/application-agents/inbox" && request.method() === "GET") {
      await response(route, {
        items: [], count: 0, has_more: false, next_offset: null,
        background_worker_verified: false, external_actions_authorized: false,
      });
      return;
    }
    if (path === "/api/v1/application-agents" && request.method() === "GET") {
      await response(route, { agents: [], count: 0, external_actions_authorized: false });
      return;
    }
    if (path.startsWith("/api/v1/application-workspaces/") &&
        request.method() === "GET") {
      const relative = path.slice("/api/v1/application-workspaces/".length);
      const [encodedId, action] = relative.split("/");
      const id = decodeURIComponent(encodedId);
      const owned = (state.privateWorkspaces[state.userId] || [])
        .find((item) => item.workspace_id === id);
      if (!owned) {
        await response(route, { detail: "No owner-scoped synthetic workspace" }, 404);
        return;
      }
      if (!action) {
        await response(route, { workspace: owned });
        return;
      }
      const privateReads: Record<string, unknown> = {
        agent: { present: false, agent: null, external_actions_authorized: false },
        "handoff-readiness": {
          ready: false, blockers: ["Approve contact details before browser autofill"],
          document_revision: owned.revision, contact_fields_ready: false,
          employer_submission_performed: false, will_require_manual_review: true,
          files_attached: false,
        },
        "employer-attempt": {
          previous_attempt_reserved: false, state: "not_reserved",
          requires_human_reconciliation: false,
          automatic_employer_submit_authorized: false,
          external_confirmation_verified: false,
          cross_device_server_claim_required: true,
        },
        "submit-review-intent": {
          review_recorded: false, review_state: "not_recorded", expires_at: "",
          automatic_employer_submit_authorized: false, external_actions_performed: false,
          browser_grant_issued: false,
        },
        "final-action-readiness": {
          operator_permission_reviewed: false, current_applicant_review_recorded: false,
          separate_final_user_approval_recorded: false,
          previous_employer_attempt_reserved: false,
          trusted_one_use_browser_redemption_available: false,
          final_browser_click_authorized: false,
          employer_submission_performed: false, employer_receipt_verified: false,
          blockers: ["independent_employer_permission_missing"],
        },
        "browser-receipt": { present: false, receipt: null },
      };
      if (!(action in privateReads)) {
        await response(route, { detail: "Unexpected synthetic workspace read" }, 404);
        return;
      }
      await response(route, privateReads[action]);
      return;
    }

    if (path === "/api/v1/search-preferences" && request.method() === "PUT") {
      const input = JSON.parse(request.postData() || "{}") as Record<string, unknown>;
      if (input.expected_revision !== state.preferences.revision) {
        await response(route, { detail: "Concurrent edit: reload before saving" }, 409);
        return;
      }
      state.lastSave = input;
      state.preferences = {
        ...state.preferences, ...input, completed: true,
        revision: state.preferences.revision + 1,
        updated_at: new Date().toISOString(),
        verified_qualification_fit: false,
      } as SearchPreferences;
      await response(route, state.preferences);
      return;
    }

    if (path.startsWith("/api/v1/jobs/") && request.method() === "GET" &&
        new URL(request.url()).searchParams.get("browser") === "true") {
      const row = [analyst, tester].find(item => item.canonical_key === decodeURIComponent(path.slice("/api/v1/jobs/".length)));
      if (!row) { await response(route, {detail:"Job not found"}, 404); return; }
      await response(route, { canonical_key:row.canonical_key, source_current:row.job.source_current,
        posted_at:row.job.posted_at,first_seen_at:row.job.first_seen_at,last_seen_at:row.job.last_seen_at,
        job:{company:row.job.company,role_title:row.job.role_title,application_url:row.job.application_url,
          description:"Published synthetic description for "+row.canonical_key,requirements:["Synthetic requirement"],
          nice_to_have:[],deadline:row.job.deadline,language:row.job.language,location:row.job.location,work_mode:row.job.work_mode} });
      return;
    }
    if (path === "/api/v1/job-discovery") {
      const params = new URL(request.url()).searchParams;
      const query = (params.get("query") || "").toLowerCase();
      const sector = params.get("sector") || "all";
      const location = (params.get("location") || "").toLowerCase();
      const items = [analyst,tester].filter(row =>
        (sector === "all" || row.job.employer_sector === sector) &&
        (!location || row.job.location.toLowerCase().includes(location)) &&
        (!query || [row.job.role_title,row.job.company,row.job.location].some(value=>value.toLowerCase().includes(query))));
      const limit = Number(params.get("limit") || 25);
      const offset = Number(params.get("cursor") || 0);
      const end = offset+limit;
      await response(route,{mode:"general",items:items.slice(offset,end),
        next_cursor:end<items.length?String(end):null,has_more:end<items.length,external_actions_authorized:false});
      return;
    }
    const bounded = new URL(request.url()).searchParams.get("bounded_general") === "true";
    const results = discovery(state);
    const fixtures: Record<string, unknown> = {
      "/api/v1/session": {
        authenticated: true, user_id: state.userId,
        profile_id: "profile-" + state.userId,
        email: "synthetic@example.invalid", auth_source: "fixture",
      },
      "/api/v1/search-preferences": state.preferences,
      "/api/v1/search-results": bounded && results.mode === "general" ? {...results,all_jobs:[],general_paged:true} : results,
      "/api/v1/dashboard": {
        top_matches: [], possible_matches: [],
        preparation_counts: {},
        profile: { ready: false },
        applications: {
          total_records: 0, state_counts: {},
          preparing: 0, awaiting_review: 0, preparation_blocked: 0,
          actually_submitted: 0, interviews: 0, offers: 0, rejections: 0,
        },
        worker: { ready: true, configured: true, count: 1, tasks: [], error: "" },
        source_health: [{
          source_id: "synthetic-lever", status: "healthy",
          last_success_at: "2026-10-11T10:00:00Z",
          last_item_count: 2,
        }],
        external_actions_authorized: false,
      },
      "/api/v1/profile/cv": state.cvFilename
        ? { present: true, filename: state.cvFilename, size_bytes: 1200 }
        : { present: false },
      "/api/v1/profile/facts": { facts: [], count: 0 },
      "/api/v1/applications": { applications: [], count: 0 },
      "/api/v1/application-workspaces": {
        workspaces: state.privateWorkspaces[state.userId] || [],
        count: (state.privateWorkspaces[state.userId] || []).length,
      },
      "/api/v1/jobs": { jobs: [], count: 0 },
      "/api/v1/private-jobs": {
        jobs: state.privateSavedJobs[state.userId] || [],
        count: (state.privateSavedJobs[state.userId] || []).length,
        private: true,
      },
      "/api/v1/local-ai/status": {
        configured: Boolean(options.readyAI), ready: Boolean(options.readyAI),
        provider: options.readyAI ? "local_obumai_ollama" : "disabled",
        model: options.readyAI ? "synthetic-browser-only-model" : "",
        external_ai_forwarding: false,
      },
    };
    if (state.unavailableAI && path === "/api/v1/local-ai/status") {
      await response(route, { detail: "Synthetic optional model outage" }, 503);
      return;
    }
    if (!(path in fixtures)) {
      await response(route, { detail: "Unexpected synthetic API: " + path }, 404);
      return;
    }
    await response(route, fixtures[path]);
  });
  return state;
}

async function evidence(page: Page, filename: string) {
  await mkdir("browser-evidence", { recursive: true });
  await page.screenshot({ path: "browser-evidence/" + filename, fullPage: true });
}


test("SP69: first-use Upload CV first is a working button and leads to explicit method choice", async ({ page }) => {
  const state = await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Upload CV first/i })).toBeVisible();
  await page.getByRole("button", { name: /Upload CV first/i }).click();
  await page.locator("input[aria-label='Select CV to upload']").setInputFiles({
    name: "Newcomer-Synthetic-CV.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from("IN-TEST CV BLOB; no personal data"),
  });
  await expect(page.locator(".flow-session-tools summary")).toContainText("Newcomer-Synthetic-CV.docx");
  await expect(page.getByText("Your CV is connected. Choose a method to continue.")).toBeVisible();
  await expect(page.locator(".flow-mode.selected")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Save application draft/i })).toHaveCount(0);
  expect(state.cvFilename).toBe("Newcomer-Synthetic-CV.docx");
  expect(state.applicationWorkspaceCreates).toEqual([]);
});

test("SP87 CV-less job-card shortcut cannot bypass upload and choose Manual", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  const card = page.locator(".search-result-card").filter({ hasText: "Junior Data Analyst" });
  await card.getByRole("button", { name: /Apply manually/i }).click();
  await expect(page.locator(".application-flow").getByRole("heading", { name: "Apply with confidence" })).toBeVisible();
  await expect(page.locator("#smartploy-flow-choice")).toBeHidden();
  await expect(page.getByRole("button", { name: "Upload CV & find jobs" })).toBeVisible();
  for (const mode of ["manual", "assisted", "automatic"]) {
    await expect(page.locator(`.flow-mode[data-flow-mode="${mode}"]`)).toBeDisabled();
  }
  expect(state.applicationWorkspaceCreates).toEqual([]);
});

test("CV-first manual application goes from upload to real matching and selected private draft", async ({ page }) => {
  const state = await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await expect(page.locator('.flow-start-card[data-flow-mode="manual"]')).toBeVisible();
  await expect(page.locator('.flow-start-card[data-flow-mode="manual"]')).toBeDisabled();
  await page.locator("input[aria-label='Select CV to upload']").setInputFiles({
    name: "Synthetic-IT-CV.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from("IN-TEST CV BLOB; no real CV"),
  });
  await expect(page.locator(".flow-session-tools summary")).toContainText("Synthetic-IT-CV.docx");
  await expect(page.getByRole("group", { name: "Choose application method" })).toBeVisible();
  await page.getByRole("button", { name: /Apply manually/i }).click();
  await expect(page.locator(".application-flow").getByRole("heading", {
    name: "Apply with confidence",
  })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jobs from your CV" })).toBeVisible();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await expect(page.getByText(/CV-text matches/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save application draft" })).toHaveCount(0);
  await page.getByRole("button", { name: "Choose this job" }).first().click();
  await expect(page.getByLabel("Next step for Junior Data Analyst")).toBeVisible();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await page.getByRole("button", { name: "Save application draft" }).click();
  await expect.poll(() => state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await expect(page.getByRole("heading", { name: /My applications/i }).first()).toBeVisible();
  const progress = page.getByRole("region", { name: "Application progress and next action" });
  await expect(progress).toBeVisible();
  await expect(progress).toContainText("Action required · draft only");
  await expect(progress).toContainText("Approve contact details before browser autofill");
  await expect(page.getByRole("link", { name: "See missing requirements" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Review CV/i }).first()).toBeVisible();
  const reviewQueue = page.getByRole("region", { name: "Application review queue" });
  await expect(reviewQueue).toBeVisible();
  await expect(reviewQueue).toContainText("1 private draft to finish");
  await expect(reviewQueue).toContainText("0 self-reported");
  await expect(reviewQueue).toContainText("0 employer-acknowledged");
  const filters = reviewQueue.getByRole("group", { name: "Filter application statuses" });
  await filters.getByRole("button", { name: /Drafts to finish 1/i }).click();
  await expect(page.getByRole("complementary", { name: "Your application drafts" })
    .getByRole("button", { name: /Junior Data Analyst/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Continue this draft/i })).toHaveAttribute(
    "href", "#smartploy-cv-review");
  const attemptAudit = page.getByRole("region", { name: "Previous employer attempt checks" });
  await expect(attemptAudit).toContainText("0 of 1 loaded private drafts checked");
  await attemptAudit.getByRole("button", { name: "Check next 1 draft attempt" }).click();
  await expect(attemptAudit).toContainText("1 of 1 loaded private drafts checked");
  await expect(attemptAudit).toContainText("0 need previous-attempt reconciliation");
  await attemptAudit.getByText("View per-application attempt checks").click();
  await expect(attemptAudit).toContainText(
    "No previous attempt recorded at check time — not send permission");
  // An attempt check is a signed-in GET, never another application creation
  // or a final employer action.
  expect(state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  expect(state.cvFilename).toBe("Synthetic-IT-CV.docx");
  await evidence(page, "sp73-checked-private-draft-attempt.png");
  await evidence(page, "sp72-private-draft-review-queue.png");
  await evidence(page, "sp71-private-draft-next-action.png");
  await evidence(page, "synthetic-cv-first-manual-application.png");
});

test("SP69: direct CV upload requires an explicit Manual, Assisted or Automatic choice", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
  });
  await page.goto("/");
  await page.locator("input[aria-label='Select CV to upload']").setInputFiles({
    name: "Synthetic-IT-CV.docx",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: Buffer.from("IN-TEST CV BLOB; no applicant data"),
  });
  await expect(page.locator(".flow-session-tools summary")).toContainText("Synthetic-IT-CV.docx");
  await expect(page.getByText("Your CV is connected. Choose a method to continue.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose how to apply" })).toBeVisible();
  await expect(page.locator("#smartploy-flow-matches")).toBeHidden();
  await expect(page.locator(".flow-mode.selected")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /save application draft/i })).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: /select for preparation/i })).toHaveCount(0);

  await page.getByRole("button", { name: /apply with AI help/i }).click();
  await expect(page.locator(".flow-mode.selected")).toContainText("Apply with AI help");
  await expect(page.getByRole("button", { name: /prepare CV & application/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Choose this job" }).first().click();
  await expect(page.getByRole("button", { name: /prepare CV & application/i })).toBeVisible();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await page.getByRole("button", { name: /Change method/i }).click();
  await page.getByRole("button", { name: /AutoApply/i }).click();
  await expect(page.locator(".flow-mode.selected")).toContainText("AutoApply");
  await expect(page.getByRole("checkbox", { name: /select for preparation/i }).first()).toBeVisible();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await evidence(page, "sp69-connected-cv-explicit-mode.png");
});

test("SP70: Manual, Assisted and AutoApply explain and preserve distinct job actions", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Fictional-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  await expect(page.getByRole("heading", { name: "Choose how to apply" })).toBeVisible();
  await page.getByRole("button", { name: /Apply manually/i }).last().click();
  await expect(page.getByText("Choose one job to continue")).toBeVisible();
  await page.getByRole("button", { name: "Choose this job" }).first().click();
  await expect(page.getByLabel("Next step for Junior Data Analyst")).toBeVisible();
  await expect(page.getByRole("link", { name: /Apply on employer site/i })).toBeVisible();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await evidence(page, "sp70-selected-manual-next-action.png");
  await page.getByRole("button", { name: /Change method/i }).click();
  await page.getByRole("button", { name: /Apply with AI help/i }).click();
  await expect(page.getByRole("button", { name: /Prepare CV & application/i })).toBeVisible();
  await page.getByRole("button", { name: /Change method/i }).click();
  await page.getByRole("button", { name: /AutoApply/i }).click();
  await expect(page.getByRole("checkbox", { name: /Select for preparation/i }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Prepare applications & start agents/i })).toBeDisabled();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await evidence(page, "sp70-autoapply-selection-before-preparation.png");
});

test("SP75: one-click CV-matched AutoApply shortlist prepares only reviewed current job drafts", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Fictional-IT-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  await page.getByRole("button", { name: /AutoApply/i }).click();
  await expect(page.getByRole("button", { name: "Prepare applications & start agents" }))
    .toBeDisabled();
  const suggested = page.getByRole("button", { name: "Select 1 CV-title matched job" });
  await expect(suggested).toBeEnabled();
  await suggested.click();
  await expect(page.getByText("1 of 15 vacancies selected")).toBeVisible();
  const matchedJob = page.locator(".flow-job").filter({ hasText: "Junior Data Analyst" });
  const exploratoryJob = page.locator(".flow-job").filter({ hasText: "Software Tester" });
  await expect(matchedJob.getByRole("checkbox", { name: "Selected" }))
    .toBeChecked();
  await expect(exploratoryJob.getByRole("checkbox", { name: "Select for preparation" }))
    .not.toBeChecked();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  await page.getByText("Review 1 selected job before preparing").click();
  await expect(page.locator(".flow-shortlist-review")).toContainText("Junior Data Analyst");
  await evidence(page, "sp75-one-click-cv-matched-shortlist.png");
  await page.getByRole("button", { name: "Prepare applications & start agents" }).click();
  await expect.poll(() => state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await expect(page.getByRole("heading", { name: /My applications/i }).first()).toBeVisible();
  // Even after an AutoApply batch, the result is a private draft, not an
  // employer response or permission for unattended final submission.
  await expect(page.getByRole("region", { name: "Application review queue" }))
    .toContainText("1 private draft to finish");
  await expect(page.getByRole("region", { name: "Application review queue" }))
    .toContainText("0 employer-acknowledged");
  expect(state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await evidence(page, "sp75-private-shortlist-draft-after-preparation.png");
});

test("SP94: private quick preparation works then Assisted/Automatic completion survives browser reload", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Fictional-IT-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  await page.locator('.flow-mode[data-flow-mode="automatic"]').click();
  const quick = page.getByRole("button", { name: "Prepare 1 private draft now" });
  await expect(quick).toBeEnabled();
  expect(state.applicationWorkspaceCreates).toEqual([]);
  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("confirm");
    expect(dialog.message()).toContain("Junior Data Analyst · Example Oy");
    expect(dialog.message()).toContain("NOT contact an employer");
    await dialog.accept();
  });
  await quick.click();
  await expect.poll(() => state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await expect(page.getByRole("region", { name: "Application review queue" }))
    .toContainText("1 private draft to finish");
  await evidence(page, "sp94-quick-private-autoapply-draft.png");

  // A fresh browser load has no remembered method, but the private
  // application survives in the owner's server-side workspace.
  await page.reload();
  await page.getByRole("button", { name: "My applications" }).click();
  const resume = page.getByRole("region", { name: "Choose how to finish saved applications" });
  await expect(resume).toBeVisible();
  const methods = resume.getByRole("group", { name: "Choose application completion method" });
  await expect(methods.locator("button")).toHaveCount(3);
  await expect(methods.locator('button[aria-pressed="true"]')).toHaveCount(0);
  await methods.locator('button[data-resume-mode="assisted"]').click();
  await expect(page.getByRole("region", { name: "Assisted application walkthrough" })).toBeVisible();
  await methods.locator('button[data-resume-mode="automatic"]').click();
  await expect(page.getByRole("region", { name: "Authorized AutoApply batch" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Application review queue" }))
    .toContainText("0 employer-acknowledged");
  expect(state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await evidence(page, "sp94-saved-draft-resume-after-reload.png");
});

test("SP75: a changed CV match search clears the prior AutoApply shortlist before preparation", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Fictional-IT-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  await page.getByRole("button", { name: /AutoApply/i }).click();
  await page.getByRole("button", { name: "Select 1 CV-title matched job" }).click();
  await expect(page.getByText("1 of 15 vacancies selected")).toBeVisible();
  await page.getByRole("searchbox", { name: "Filter matching jobs" }).fill("Different employer");
  await expect(page.getByText("0 of 15 vacancies selected")).toBeVisible();
  await expect(page.getByRole("button", { name: "Prepare applications & start agents" }))
    .toBeDisabled();
  expect(state.applicationWorkspaceCreates).toEqual([]);
});

test("existing job-search cards open the requested assisted journey without creating a draft", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Synthetic-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Find jobs", exact: true }).click();
  await page.getByRole("button", { name: "View Junior Data Analyst at Example Oy" }).click();
  const pane = page.getByRole("region", {name:"Selected job details"});
  await expect(pane.getByText("Published synthetic description for synthetic-analyst")).toBeVisible();
  await pane.getByRole("button",{name:"Apply",exact:true}).click();
  await pane.getByRole("button",{name:"Apply with AI"}).click();
  await expect(page.locator(".application-flow").getByRole("heading", { name: "Apply with confidence" })).toBeVisible();
  await expect(page.locator(".flow-mode.selected")).toContainText("Apply with AI help");
  await expect(page.locator(".flow-job.highlighted")).toContainText("Junior Data Analyst");
  expect(state.applicationWorkspaceCreates).toEqual([]);
});

test("V4: Jobs-card AutoApply prepares and opens ONLY the selected private application", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Synthetic-CV.pdf",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Find jobs", exact: true }).click();
  await page.getByRole("button", { name: "View Junior Data Analyst at Example Oy" }).click();
  const pane = page.getByRole("region", {name:"Selected job details"});
  await pane.getByRole("button",{name:"Apply",exact:true}).click();
  await expect(pane.getByRole("button",{name:"Prepare for AutoApply"})).toBeEnabled();
  await pane.getByRole("button",{name:"Prepare for AutoApply"}).click();
  await expect(page.locator(".application-flow").getByRole("heading", { name: "Apply with confidence" })).toBeVisible();
  await expect(page.locator(".flow-mode.selected")).toContainText("AutoApply");
  await expect(page.getByText("1 of 15 vacancies selected")).toBeVisible();
  expect(state.applicationWorkspaceCreates).toEqual([]); // selecting mode is not preparing
  const action = page.getByRole("button", {
    name: "Prepare and open the selected job application",
  });
  await expect(action).toBeEnabled();
  await action.click();
  await expect.poll(() => state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await expect(page.getByRole("heading", { name: /My applications/i }).first()).toBeVisible();
  const progress = page.getByRole("region", { name: "Application progress and next action" });
  await expect(progress).toBeVisible();
  await expect(progress).toContainText("Action required · draft only");
  await expect(progress).toContainText("Approve contact details before browser autofill");
  await expect(page.getByRole("region", { name: "Application review queue" }))
    .toContainText("1 private draft to finish");
  expect(state.applicationWorkspaceCreates).toHaveLength(1); // no second job or employer send
});

test("SP93 production build shows all three CV-locked methods with the full sidebar", async ({ page }) => {
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  // Empty CV-first Home is intentionally one focused task, not a dashboard
  // of zero-value cards; Jobs/Applications/Profile remain reachable.
  await expect(page.locator(".sp126-dashboard-layout.sp-home-setup")).toBeVisible();
  await expect(page.locator(".sp126-dashboard-aside")).toBeHidden();
  await expect(page.locator(".sp126-job-results")).toBeHidden();
  await expect(page.locator(".sp126-dashboard-main > .stats-grid")).toBeHidden();
  const logo = page.locator(".sidebar .site-brand-mark");
  // Home still exposes its real browsing entry and result area on desktop.
  // Job results themselves depend on explicitly saved search preferences.
  await expect(page.getByRole("button", { name: /Just find jobs/i })).toBeVisible();
  await expect(page.locator(".sp126-dashboard-layout.sp-home-setup .sp126-job-results")).toBeHidden();
  await expect(logo).toBeVisible();
  const bounds = await logo.boundingBox();
  expect(bounds?.width).toBeGreaterThan(20);
  expect(bounds?.height).toBeGreaterThan(20);
  await expect(page.getByRole("button", { name: /Upload CV first/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Create CV from scratch/i })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply for jobs" })).toBeVisible();
  for (const mode of ["manual", "assisted", "automatic"]) {
    const card = page.locator(`.flow-start-card[data-flow-mode="${mode}"]`);
    await expect(card).toBeVisible();
    await expect(card).toBeDisabled();
  }
  await expect(page.getByRole("button", { name: /just find jobs/i })).toBeVisible();
  await page.getByText(/Optional: set your job search preferences/i).click();
  await expect(page.getByRole("radio", { name: /Personalized jobs/i })).toBeChecked();
  await expect(page.getByRole("radio", { name: /General job search/i })).toBeVisible();

  const icon = page.locator("link[rel='icon'][type='image/svg+xml']");
  await expect(icon).toHaveAttribute("href", "/smartploy-mark-v2.svg?v=2");
  const favicon = await page.request.get("/smartploy-mark-v2.svg?v=2");
  expect(favicon.ok()).toBe(true);
  expect(await favicon.text()).toContain("#06D9E8");
  await evidence(page, "synthetic-first-use-desktop.png");
});

test("general browsing needs no CV; Settings switches into and out of personalized matching", async ({ page }) => {
  const state = await installSyntheticApi(page);
  await page.goto("/");
  await page.getByRole("button", { name: /Just find jobs/i }).click();
  await expect(page.getByRole("heading", { name: "IT, data & planning jobs in Finland" })).toBeVisible();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await expect(page.getByText("Software Tester")).toBeVisible();
  await expect(page.getByText("General listing")).toHaveCount(2);
  await expect(page.getByText(/search match/i)).toHaveCount(0);
  expect(state.lastSave?.mode).toBe("general");
  expect(state.lastSave?.roles).toEqual([]);
  await evidence(page, "synthetic-general-search.png");

  await page.getByRole("button", { name: "Advanced settings" }).click();
  await page.getByRole("radio", { name: /Personalized jobs/i }).check();
  await page.getByPlaceholder(/Data analyst, Junior software tester/i).fill("Data Analyst");
  await page.getByRole("button", { name: /Save search preferences/i }).click();
  await expect(page.getByText("87% search match")).toBeVisible();
  // Saving preferences returns to Home; inspect the new browser explicitly.
  await page.getByRole("button", { name: "Find jobs", exact: true }).click();
  await page.getByRole("button", { name: "View Junior Data Analyst at Example Oy" }).click();
  await page.getByRole("button", { name: "Why shown" }).click();
  await expect(page.getByText(/not a verified skills or eligibility assessment/i)).toBeVisible();
  expect(state.preferences.roles).toEqual(["Data Analyst"]);
  await evidence(page, "synthetic-personalized-search.png");

  await page.getByRole("button", { name: "Advanced settings" }).click();
  await page.getByRole("radio", { name: /General job search/i }).check();
  await page.getByRole("button", { name: /Save search preferences/i }).click();
  await expect(page.getByText("General listing")).toHaveCount(2);
  await expect(page.getByText(/search match/i)).toHaveCount(0);
});

test("Settings save is not overwritten by a manual refresh during an in-flight write", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: {
      completed: true, mode: "personalized",
      roles: ["Data Analyst"], revision: 2,
    },
  });
  let preferenceReads = 0;
  let notifySaveStarted: () => void = () => {};
  const saveStarted = new Promise<void>((resolve) => { notifySaveStarted = resolve; });
  let finishSave: () => void = () => {};
  const saveGate = new Promise<void>((resolve) => { finishSave = resolve; });

  // Route.fallback retains the approved in-test synthetic API handler;
  // no real employer/production requests or user data are involved.
  await page.route("**/api/v1/search-preferences", async (route) => {
    if (route.request().method() === "PUT") {
      notifySaveStarted();
      await saveGate;
    } else {
      preferenceReads += 1;
    }
    await route.fallback();
  });

  await page.goto("/");
  await expect(page.getByText("87% search match")).toBeVisible();
  await page.getByRole("button", { name: "Advanced settings" }).click();
  await page.getByRole("radio", { name: /General job search/i }).check();
  const readsBeforeSave = preferenceReads;
  await page.getByRole("button", { name: /Save search preferences/i }).click();
  await saveStarted;
  await expect(page.getByRole("button", { name: /Saving/i })).toBeDisabled();

  await page.getByRole("button", { name: "Refresh workspace" }).click();
  expect(preferenceReads).toBe(readsBeforeSave);
  expect(state.preferences.mode).toBe("personalized");

  finishSave();
  await expect(page.getByRole("heading", { name: "IT & planning opportunities across Finland" })).toBeVisible();
  await expect(page.getByText("General listing")).toHaveCount(2);
  await expect(page.getByText(/search match/i)).toHaveCount(0);
  expect(state.preferences.mode).toBe("general");

  await page.getByRole("button", { name: "Refresh workspace" }).click();
  await expect.poll(() => preferenceReads).toBe(readsBeforeSave + 1);
  await expect(page.getByText("General listing")).toHaveCount(2);
});

test("identity switch while search Settings PUT is in flight fails closed in the real SPA", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: {
      completed: true, mode: "personalized",
      roles: ["Account A role"], revision: 2,
    },
  });
  let finishSave: () => void = () => {};
  const saveGate = new Promise<void>((resolve) => { finishSave = resolve; });
  let notifySaveStarted: () => void = () => {};
  const saveStarted = new Promise<void>((resolve) => { notifySaveStarted = resolve; });
  let interceptedSaves = 0;

  // Hold account A's original PUT response. A synthetic switch to account B
  // must not publish it, even when the visible email is unchanged.
  await page.route("**/api/v1/search-preferences", async (route) => {
    if (route.request().method() !== "PUT") {
      await route.fallback();
      return;
    }
    interceptedSaves += 1;
    const payload = JSON.parse(route.request().postData() || "{}") as Record<string, unknown>;
    expect(payload.mode).toBe("general");
    expect(payload.expected_revision).toBe(2);
    notifySaveStarted();
    await saveGate;
    await route.fulfill({
      status: 200, contentType: "application/json",
      headers: { "Cache-Control": "no-store" },
      body: JSON.stringify({
        ...EMPTY_PREFERENCES, completed: true, mode: "general",
        roles: ["Account A role"], revision: 3,
        updated_at: "2026-10-12T08:00:00Z",
      }),
    });
  });

  await page.goto("/");
  await expect(page.getByText("87% search match")).toBeVisible();
  await page.getByRole("button", { name: "Advanced settings" }).click();
  await page.getByRole("radio", { name: /General job search/i }).check();
  await page.getByRole("button", { name: /Save search preferences/i }).click();
  await saveStarted;
  await expect(page.getByRole("button", { name: /Saving/i })).toBeDisabled();

  state.userId = "synthetic-user-b"; // the synthetic email stays identical
  state.preferences = {
    ...EMPTY_PREFERENCES, completed: true, mode: "personalized",
    roles: ["Account B role"], revision: 7,
  };
  finishSave();

  await expect(page.getByRole("heading", { name: /SmartPloy isn't available/i })).toBeVisible();
  await expect(page.getByText(/signed-in account changed or could not be verified while saving/i))
    .toBeVisible();
  await expect(page.getByText("General listing")).toHaveCount(0);
  expect(interceptedSaves).toBe(1);
  expect(state.preferences.roles).toEqual(["Account B role"]);

  // A deliberate reload of the private workspace retrieves account B's own
  // preferences; no stale account A save result can switch B into General.
  await page.getByRole("button", { name: /Try again/i }).click();
  await expect(page.getByText("87% search match")).toBeVisible();
  await page.getByRole("button", { name: "Advanced settings" }).click();
  await expect(page.getByRole("radio", { name: /Personalized jobs/i })).toBeChecked();
  await expect(page.getByPlaceholder(/Data analyst, Junior software tester/i))
    .toHaveValue("Account B role");
});

test("saved private jobs do not enter ATS discovery and vanish after account switching", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
  });
  await page.goto("/");
  await expect(page.getByText("General listing")).toHaveCount(2);
  await page.getByRole("button", { name: "Find jobs", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your saved opportunities" })).toBeVisible();
  await page.getByRole("button", { name: "Save job" }).first().click();
  const modal = page.getByRole("dialog", { name: "Save an opportunity" });
  await modal.getByPlaceholder("e.g. Junior Data Analyst").fill("PRIVATE-BOOKMARK-A");
  await modal.getByPlaceholder("Employer name").fill("Fictional Private Company");
  await modal.getByPlaceholder("Paste the responsibilities and key requirements here.")
    .fill("User-saved reference, not a verified posting");
  await modal.getByRole("button", { name: "Save job" }).click();

  await expect(page.getByText("PRIVATE-BOOKMARK-A")).toBeVisible();
  expect(state.privateSavedJobs["synthetic-user-a"]).toHaveLength(1);
  await expect(page.getByText("General listing")).toHaveCount(2);
  await expect(page.getByText(/search match/i)).toHaveCount(0);

  state.userId = "synthetic-user-b"; // same email, different authenticated ID
  await page.getByRole("button", { name: "Refresh workspace" }).click();
  // Account B has no CV; the START JOURNEY must reset to Step 1.
  // General search cards may still offer an "Apply manually" shortcut,
  // but that route is separately guarded and cannot select a mode pre-CV.
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await expect(page.locator(".flow-start-grid-methods .flow-start-card")).toHaveCount(3);
  await expect(page.locator('.flow-start-card[data-flow-mode="automatic"]')).toBeDisabled();
  await page.getByRole("button", { name: "Find jobs", exact: true }).click();
  await expect(page.getByText("PRIVATE-BOOKMARK-A")).toHaveCount(0);
  await expect(page.getByText(/No private saved jobs yet/i)).toBeVisible();
  expect(state.privateSavedJobs["synthetic-user-b"]).toBeUndefined();
});

test("a same-email account change resets unsaved criteria and private CV details", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: {
      completed: true, mode: "general", roles: ["Account A role"],
      revision: 3,
    },
    cvFilename: "PRIVATE-ACCOUNT-A.pdf",
  });
  await page.goto("/");
  // Private CV details remain owner-scoped and available in the new
  // keyboard-operable overview, no longer repeated beside first actions.
  await page.locator(".sp-clarity-overview > summary").click();
  await expect(page.getByText("PRIVATE-ACCOUNT-A.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Advanced settings" }).click();
  await page.getByRole("radio", { name: /Personalized jobs/i }).check();
  await page.getByPlaceholder(/Data analyst, Junior software tester/i).fill("UNSAVED ACCOUNT A ONLY");
  state.userId = "synthetic-user-b";
  state.cvFilename = "ACCOUNT-B.pdf";
  state.preferences = {
    ...EMPTY_PREFERENCES, completed: true, mode: "general",
    roles: ["Account B role"], revision: 3,
  };
  await page.getByRole("button", { name: "Refresh workspace" }).click();
  // Switching signed-in accounts always closes the previous account's
  // editor/Settings and returns to the new user's clean dashboard.
  await expect(page.getByRole("heading", { name: "CV connected. Choose how to apply." })).toBeVisible();
  await page.getByRole("button", { name: "Advanced settings" }).click();
  await expect(page.getByRole("radio", { name: /General job search/i })).toBeChecked();
  await page.getByRole("radio", { name: /Personalized jobs/i }).check();
  await expect(page.getByPlaceholder(/Data analyst, Junior software tester/i))
    .toHaveValue("Account B role");
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await expect(page.getByText("PRIVATE-ACCOUNT-A.pdf")).toHaveCount(0);
  const accountOverview=page.locator(".sp-clarity-overview");
  if (!(await accountOverview.evaluate((node)=> (node as HTMLDetailsElement).open))) {
    await accountOverview.locator("summary").click();
  }
  await expect(page.getByText("ACCOUNT-B.pdf")).toBeVisible();
});

test("a delayed application-draft response is discarded after same-email account switch", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "PRIVATE-ACCOUNT-A.pdf",
  });
  let release: () => void = () => {};
  const pending = new Promise<void>(resolve => { release = resolve; });
  let notifyStarted: () => void = () => {};
  const started = new Promise<void>(resolve => { notifyStarted = resolve; });
  let calls = 0;

  // All data is fictional and requests stay inside the Playwright router.
  await page.route("**/api/v1/jobs/*/application-workspace", async route => {
    calls += 1;
    notifyStarted();
    await pending;
    await route.fulfill({
      status: 200, contentType: "application/json",
      headers: { "Cache-Control": "no-store" },
      body: JSON.stringify({
        created: true, workspace: {
          workspace_id: "PRIVATE-ACCOUNT-A-DRAFT-NEVER-RENDER",
          canonical_key: "synthetic-analyst",
        },
      }),
    });
  });

  await page.goto("/");
  await page.locator(".flow-start-card").filter({ hasText: "Apply manually" }).click();
  await expect(page.getByRole("heading", { name: "Jobs from your CV" })).toBeVisible();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await page.getByRole("button", { name: "Choose this job" }).first().click();
  await page.getByRole("button", { name: "Save application draft", exact: true }).click();
  await started;
  state.userId = "synthetic-user-b"; // email intentionally stays the same
  release();

  await expect(page.getByRole("heading", { name: /SmartPloy isn't available/i })).toBeVisible();
  await expect(page.getByText(/could not be verified during a private action/i)).toBeVisible();
  await expect(page.getByText("PRIVATE-ACCOUNT-A-DRAFT-NEVER-RENDER")).toHaveCount(0);
  expect(calls).toBe(1);
  await page.getByRole("button", { name: /Try again/i }).click();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await page.getByRole("button", { name: "My applications" }).click();
  await expect(page.getByRole("heading", { name: "My applications" })).toBeVisible();
  await expect(page.getByText("PRIVATE-ACCOUNT-A-DRAFT-NEVER-RENDER")).toHaveCount(0);
});

test("same-email account switch removes the previous user's private application editor", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: {
      completed: true, mode: "general", revision: 1,
    },
    cvFilename: "ACCOUNT-A-CV.pdf",
  });
  await page.route("**/api/v1/application-workspaces", async (route) => {
    const tag = state.userId === "synthetic-user-a" ? "A" : "B";
    const workspace = {
      workspace_id: "synthetic-private-draft-" + tag,
      canonical_key: "synthetic-job-" + tag,
      role_title: "Private " + tag + " role",
      company: "Fictional Employer " + tag,
      application_url: "https://jobs.example.invalid/" + tag,
      cv_text: "ACCOUNT-" + tag + "-PRIVATE-CV-TEXT",
      cover_letter_text: "ACCOUNT-" + tag + "-PRIVATE-LETTER-TEXT",
      source_cv_sha256: "", approved_evidence_ids: [],
      revision: 1, status: "draft",
      self_reported_applied_at: "", self_reported_reference: "",
      created_at: "2026-10-10T10:00:00Z", updated_at: "2026-10-10T10:00:00Z",
      authority: {
        may_edit: true, may_download: true,
        may_submit_to_employer: false, has_external_submission_proof: false,
      },
    };
    await route.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({ workspaces: [workspace], count: 1 }),
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "My applications" }).click();
  await expect(page.getByRole("textbox", { name: "Editable CV text" }))
    .toHaveValue("ACCOUNT-A-PRIVATE-CV-TEXT");
  await page.getByRole("textbox", { name: "Editable cover letter text" })
    .fill("UNSAVED-ACCOUNT-A-PRIVATE-LETTER");
  state.userId = "synthetic-user-b"; // deliberately same email, different server ID
  state.cvFilename = "ACCOUNT-B-CV.pdf";
  state.preferences = {
    ...EMPTY_PREFERENCES, completed: true, mode: "general",
    revision: 1,
  };
  await page.getByRole("button", { name: "Refresh workspace" }).click();

  await expect(page.getByRole("textbox", { name: "Editable CV text" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "CV connected. Choose how to apply." })).toBeVisible();
  await expect(page.getByText("ACCOUNT-A-CV.pdf")).toHaveCount(0);
  await page.getByRole("button", { name: "My applications" }).click();
  await expect(page.getByRole("textbox", { name: "Editable CV text" }))
    .toHaveValue("ACCOUNT-B-PRIVATE-CV-TEXT");
  await expect(page.getByRole("textbox", { name: "Editable cover letter text" }))
    .toHaveValue("ACCOUNT-B-PRIVATE-LETTER-TEXT");
  await expect(page.getByText("Private A role")).toHaveCount(0);
});

test("mobile onboarding remains usable when the optional local AI endpoint fails", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSyntheticApi(page, { unavailableAI: true });
  await page.goto("/");
  // The persistent phone header carries the full SmartPloy brand; the
  // duplicate logo underneath the home banner is intentionally removed.
  await expect(page.locator(".site-header .sp-mobile-brand-mark")).toBeVisible();
  await expect(page.locator(".site-header .sp-mobile-brand")).toContainText("SmartPloy");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await page.getByRole("button", { name: /Just find jobs/i }).click();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await expect(page.getByText(/Some optional profile or AI tools are temporarily unavailable/i)).toBeVisible();
  await expect(page.getByText(/search match/i)).toHaveCount(0);
  await evidence(page, "synthetic-general-mobile.png");
});

test("SP97: Career tools provides a truthful private AI entry but never bypasses CV-first review", async ({ page }) => {
  const state = await installSyntheticApi(page, { unavailableAI: true });
  const aiGenerations: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/ai-suggestions") && request.method() === "POST") {
      aiGenerations.push(request.url());
    }
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await page.getByRole("button", { name: "CV & AI tools" }).click();
  const readiness = page.getByLabel("Private AI writing readiness");
  await expect(readiness).toBeVisible();
  await expect(readiness).toContainText("Complete English/Finnish letters");
  await page.getByRole("button", { name: /AI writing assistant/i }).click();
  await expect(page.locator(".application-flow").getByRole("heading", {
    name: "Apply with confidence",
  })).toBeVisible();
  await expect(page.getByRole("button", { name: "Upload CV & find jobs" })).toBeVisible();
  await expect(page.locator("#smartploy-flow-choice")).toBeHidden();
  await expect(page.locator(".flow-mode.selected")).toHaveCount(0);
  expect(state.applicationWorkspaceCreates).toEqual([]);
  expect(aiGenerations).toEqual([]);
  await evidence(page, "sp97-ai-writing-cv-first-gate.png");
});


test("SP98: real inference is an explicit synthetic-only action inside a saved Assisted draft", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Synthetic-owned-CV.pdf",
    readyAI: true,
  });
  const privateModelDrafts: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/ai-suggestions") && request.method() === "POST") {
      privateModelDrafts.push(request.url());
    }
  });
  page.on("dialog", (dialog) => dialog.accept());
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  await page.getByRole("button", { name: /Apply with AI help/i }).last().click();
  await page.getByRole("button", { name: "Choose this job" }).first().click();
  await page.getByRole("button", { name: /Prepare CV & application/i }).click();
  await expect(page.getByRole("heading", { name: /My applications/i }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Run real AI test" })).toBeEnabled();
  expect(state.localAIProbeRequests).toBe(0);
  await page.getByRole("button", { name: "Run real AI test" }).click();
  await expect(page.getByRole("status", {
    name: "Private local model inference verified",
  })).toBeVisible();
  expect(state.localAIProbeRequests).toBe(1);
  expect(privateModelDrafts).toEqual([]);
  expect(state.applicationWorkspaceCreates).toEqual(["synthetic-analyst"]);
  await evidence(page, "sp98-private-model-synthetic-generation-proof.png");
});


test("SP125 task-first dashboard and complete logo preserve the actionable CV flow", async ({ page }) => {
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV.", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Home", exact: true })).toHaveCount(0);
  await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
  const fullLogo = page.locator(".sidebar .site-brand");
  await expect(fullLogo).toBeVisible();
  await expect(page.getByRole("group", { name: "SmartPloy complete page logo" })).toBeHidden();
  const brandMark = fullLogo.locator(".site-brand-mark");
  await expect(brandMark).toBeVisible();
  const logoRect = await brandMark.boundingBox();
  expect(logoRect?.width).toBeGreaterThanOrEqual(24);
  expect(logoRect?.height).toBeGreaterThanOrEqual(24);
  const pageLogo = fullLogo.locator("strong").first();
  await expect(pageLogo).toHaveText("SmartPloy");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator('.flow-start-card[data-flow-mode="assisted"]')).toBeDisabled();
  await evidence(page, "sp125-work-hero-cv-first-light.png");
});

test("SP99 dark/light mode is usable, persists after reload, and does not remove the sidebar", async ({ page }) => {
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  // The work area is transparent; test the real themed app canvas.
  const panel = page.locator(".smartploy-app");
  const lightSurface = await panel.evaluate((el) => getComputedStyle(el).backgroundColor);
  const toggle = page.getByRole("button", { name: "Switch to dark mode" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  const darkSurface = await panel.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(darkSurface).not.toBe(lightSurface);
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator(".sidebar .site-brand-mark")).toBeVisible();
  await expect(page.getByRole("group", { name: "SmartPloy complete page logo" })).toBeHidden();
  await evidence(page, "sp125-work-hero-cv-first-dark.png");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "light");
  const restored = await panel.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(restored).toBe(lightSurface);
});


// SP125: the real screenshot regression — no pale text on white action bars.
// Inspect computed CSS in Chromium, not just theme token strings.
test("SP125 dark canvas, action rows and application descriptions remain legible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await installSyntheticApi(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  const readings = await page.evaluate(() => {
    const color = (selector: string, property: "color" | "backgroundColor") => {
      const element = document.querySelector(selector);
      if (!element) throw new Error("Missing " + selector);
      return getComputedStyle(element)[property];
    };
    const rgb = (value: string) => {
      const numbers = value.match(/[0-9]+/g)?.slice(0, 3).map(Number);
      if (!numbers || numbers.length !== 3) throw new Error("Non-solid color: " + value);
      return numbers.map(n => {
        const component = n / 255;
        return component <= .04045 ? component / 12.92 : ((component + .055) / 1.055) ** 2.4;
      });
    };
    const luminosity = (value: string) => {
      const values = rgb(value);
      return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
    };
    const contrast = (foreground: string, background: string) => {
      const f = luminosity(foreground), b = luminosity(background);
      return (Math.max(f,b)+.05)/(Math.min(f,b)+.05);
    };
    return {
      canvas: color(".smartploy-app", "backgroundColor"),
      browse: contrast(
        color(".flow-start-browse-button strong", "color"),
        color(".flow-start-browse-button", "backgroundColor")),
      details: contrast(
        color('.flow-start-card[data-flow-mode="assisted"] > span:not(.flow-start-index):not(.flow-card-cta)', "color"),
        color('.flow-start-card[data-flow-mode="assisted"]', "backgroundColor")),
      card: contrast(
        color(".flow-start-heading h1", "color"),
        color(".smartploy-app", "backgroundColor")),
      renderedWidth: document.querySelector(".flow-start")!.getBoundingClientRect().width,
      availableWidth: document.querySelector(".sp126-dashboard-layout")!.getBoundingClientRect().width,
      layoutWidth: document.querySelector(".sp126-dashboard-layout")!.getBoundingClientRect().width,
      contentWidth: document.querySelector(".content")!.getBoundingClientRect().width,
    };
  });
  expect(readings.canvas).toBe("rgb(9, 9, 9)");
  expect(readings.browse).toBeGreaterThanOrEqual(4.5);
  expect(readings.details).toBeGreaterThanOrEqual(4.5);
  expect(readings.card).toBeGreaterThanOrEqual(4.5);
  expect(readings.renderedWidth / readings.availableWidth).toBeGreaterThan(.62);
  expect(readings.layoutWidth / readings.contentWidth).toBeGreaterThan(.9);
});


// Zoom-out and ultrawide preserve full-width content without horizontal
// overflow; the banner is live, sharp text rather than a raster illustration.
test("SP125 zoom-out width preserves full-width work imagery and no sideways overflow", async ({ page }) => {
  await page.setViewportSize({ width: 2400, height: 950 });
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.locator(".flow-start")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Start with your CV.", level: 1 })).toBeVisible();
  await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
  const measurements = await page.evaluate(() => {
    const main = document.querySelector(".content") as HTMLElement;
    const layout = document.querySelector(".sp126-dashboard-layout") as HTMLElement;
    const flow = document.querySelector(".flow-start") as HTMLElement;
    return {
      ratio: flow.getBoundingClientRect().width / layout.getBoundingClientRect().width,
      used: layout.getBoundingClientRect().width / main.getBoundingClientRect().width,
      taskTop: flow.getBoundingClientRect().top - main.getBoundingClientRect().top,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
  expect(measurements.ratio).toBeGreaterThan(.65);
  expect(measurements.used).toBeGreaterThan(.9);
  expect(measurements.taskTop).toBeLessThanOrEqual(48);
  expect(measurements.overflow).toBe(false);
});

test("SP99 mobile has visible whole logo and an operable theme toggle without losing navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Start with your CV.", level: 1 })).toBeVisible();
  await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
  await expect(page.locator(".site-header .sp-mobile-brand")).toBeVisible();
  await expect(page.locator(".site-header .sp-mobile-brand-mark")).toBeVisible();
  // No second wordmark below the banner: the top header remains fully branded.
  await expect(page.getByRole("group", { name: "SmartPloy complete page logo" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.locator(".sidebar .site-brand-mark")).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await expect(page.getByText("Upload or create your CV once. You can still explore jobs without one.")).toBeVisible();
  const horizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(horizontalOverflow).toBe(false);
  await evidence(page, "sp125-work-hero-mobile-dark-logo.png");
});


test("SP127 mobile shell has an immediate brand and actions when session API stalls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 690 });
  await installSyntheticApi(page);
  // Override the synthetic session endpoint with a never-resolving request.
  // The visible shell must not depend on an authenticated private response.
  await page.route("**/api/v1/session", async () => {
    await new Promise<void>(() => {});
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Connecting to your workspace" })).toBeVisible();
  await expect(page.locator(".sp-boot-logo")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry connection" })).toBeVisible();
  await expect(page.locator(".spinner")).toHaveCount(0);
  await page.getByRole("button", { name: "Find jobs" }).click();
  await expect(page.getByText("Find jobs will open when ready")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
});

test("SP127 Komplyint-structured mobile header and drawer survive 320/390/768px widths", async ({ page }) => {
  await installSyntheticApi(page);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    await expect(page.locator(".site-header .sp-mobile-brand")).toBeVisible();
    await expect(page.locator(".site-header .header-search")).toBeVisible();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
    const viewport = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      headerBrand: !!document.querySelector(".sp-mobile-brand"),
      layout: getComputedStyle(document.querySelector(".site-header")!).display,
    }));
    expect(viewport.overflow).toBe(false);
    expect(viewport.headerBrand).toBe(true);
    expect(viewport.layout).toBe("grid");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    await expect(page.getByRole("dialog", { name: "SmartPloy sidebar" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    // A tap on the dimmed area to the RIGHT of the drawer must close it.
    // Playwright clicks the scrim's centre; CSS must not let the drawer
    // overlap that actionable portion.
    await trigger.click();
    await page.getByRole("button", { name: "Close navigation" }).click();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    await page.getByRole("dialog", { name: "SmartPloy sidebar" })
      .getByRole("button", { name: "Find jobs" }).click();
    await expect(page.locator("#smartploy-main")).toBeFocused();
    await expect(page.getByRole("button", { name: "Open menu" }))
      .toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  }
});


test("SP128 phone home is CV-first with compact actionable methods and no duplicated secondary panels", async ({ page }) => {
  await installSyntheticApi(page);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
    await expect(page.getByRole("button", { name: /Upload CV first/i })).toBeVisible();
    await expect(page.locator(".flow-start-card[data-flow-mode]")).toHaveCount(3);
    await expect(page.locator(".sp126-dashboard-aside")).toBeHidden();
    await expect(page.locator(".sp126-job-results")).toBeHidden();
    await expect(page.locator(".sp126-dashboard-main > .stats-grid")).toBeHidden();
    await expect(page.locator(".site-footer")).toBeHidden();
    await expect(page.locator(".flow-start-locked")).toHaveCSS("width", "1px");
    await expect(page.locator(".site-header .sp-mobile-brand")).toBeVisible();
    await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
    const measurements = await page.evaluate(() => {
      return {
        taskTop: document.querySelector(".flow-start")!.getBoundingClientRect().top -
          document.querySelector(".content")!.getBoundingClientRect().top,
        cards: Array.from(document.querySelectorAll(".flow-start-card[data-flow-mode]"))
          .map((el) => el.getBoundingClientRect().height),
        columns: getComputedStyle(document.querySelector(".flow-start-card[data-flow-mode]")!).gridTemplateColumns,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    expect(measurements.taskTop).toBeLessThanOrEqual(32);
    expect(measurements.cards.every((height) => height <= 170)).toBe(true);
    expect(measurements.columns.split(" ").length).toBe(3);
    expect(measurements.overflow).toBe(false);
    // Actual rendered screenshots, not a mockup; CI uploads these artifacts.
    await evidence(page, "sp128-mobile-home-" + width + ".png");
    if (width === 390) {
      const fullHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(fullHeight).toBeLessThan(1300);
    }
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "SmartPloy sidebar" })
      .getByRole("button", { name: "CV & AI tools" }).click();
    await expect(page.getByRole("heading", { name: "Career tools" })).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "SmartPloy sidebar" })
      .getByRole("button", { name: "My CV & documents" }).click();
    await expect(page.locator(".cv-panel").getByRole("heading", { name: "Your CV" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  }
});

test("SP128 phone home retains dark mode and actual release warning states", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await installSyntheticApi(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  await expect(page.locator(".flow-start-card[data-flow-mode]")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
  await page.evaluate(() => {
    const banner = document.querySelector(".release-status") as HTMLElement;
    if (!banner) throw new Error("Release status missing");
    banner.classList.remove("release-status-development", "release-status-checking", "release-status-aligned");
    banner.classList.add("release-status-mixed");
  });
  await expect(page.locator(".release-status-mixed")).toBeVisible();
});

test("SP128 phone can open all job results from the compact home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.locator(".sp126-job-results")).toBeHidden();
  await page.getByRole("button", { name: /Just find jobs/ }).click();
  await expect(page.getByRole("heading", { name: "Find jobs" })).toBeVisible();
  await expect(page.getByText("Junior Data Analyst")).toBeVisible();
  await expect(page.locator(".sp126-dashboard-aside")).toHaveCount(0);
  const layout = await page.evaluate(() => {
    const selectors = Array.from(document.querySelectorAll<HTMLSelectElement>(
      ".job-filter-bar .filter-right select"));
    const offenders = Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" &&
          rect.width > 0 && rect.right > window.innerWidth + 1;
      }).slice(0, 12).map((element) => ({
        tag: element.tagName, className: String(element.className).slice(0, 110),
        right: Math.round(element.getBoundingClientRect().right),
      }));
    return {
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      filters: selectors.length,
      inside: selectors.every((element) => element.getBoundingClientRect().right <= innerWidth + 1),
      grid: getComputedStyle(document.querySelector(".job-filter-bar .filter-right")!).display,
      offenders,
    };
  });
  expect(layout.filters).toBe(4);
  expect(layout.grid).toBe("grid");
  expect(layout.inside, JSON.stringify(layout.offenders)).toBe(true);
  expect(layout.overflow, JSON.stringify(layout.offenders)).toBe(false);
});


test("V4 new visitor sees the white SmartPloy loading shell without rotation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "light");
  await expect(page.locator(".sp-boot-logo")).toBeVisible();
  await expect(page.locator(".spinner")).toHaveCount(0);
  const appearance = await page.evaluate(() => ({
    background: getComputedStyle(document.querySelector(".sp-boot")!).backgroundColor,
    icon: getComputedStyle(document.querySelector(".sp-boot-logo")!).animationName,
  }));
  expect(appearance.background).toBe("rgb(255, 255, 255)");
  expect(appearance.icon).toBe("none");
});

test("SP156 Komplyint typography is self-hosted and task has one clear heading", async ({ page }) => {
  await installSyntheticApi(page);
  await page.goto("/");
  await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Home", exact: true })).toHaveCount(0);
  await expect(page.locator(".flow-start-heading .section-kicker")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Start with your CV." })).toBeVisible();
  const families = await page.evaluate(async () => {
    await document.fonts.load('400 20px "Lato"');
    await document.fonts.load('700 15px "Manrope"');
    return {
      body: getComputedStyle(document.querySelector(".smartploy-app")!).fontFamily,
      banner: getComputedStyle(document.querySelector(".flow-start-heading h1")!).fontFamily,
      bannerSize: parseFloat(getComputedStyle(document.querySelector(".flow-start-heading h1")!).fontSize),
      nav: getComputedStyle(document.querySelector(".sidebar-nav .nav-item")!).fontFamily,
      loaded: [
        document.fonts.check('400 20px "Lato"'),
        document.fonts.check('700 15px "Manrope"'),
      ],
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
  expect(families.body).toContain("Lato");
  expect(families.banner).toContain("system-ui");
  expect(families.bannerSize).toBeLessThanOrEqual(34);
  expect(families.nav).toContain("Manrope");
  expect(families.loaded).toEqual([true, true]);
  expect(families.overflow).toBe(false);
  // First-use light/mobile mode must never show invisible white-on-white text.
  await page.setViewportSize({ width: 390, height: 844 });
  const cvAlternative = page.getByRole("button", { name: /Create CV from scratch/i });
  await expect(cvAlternative).toBeVisible();
  await expect(cvAlternative).toHaveCSS("color", "rgb(14, 38, 54)");
  await expect(cvAlternative).toHaveCSS("background-color", "rgb(255, 255, 255)");
});


test("V4 surface system: real Chrome shows legible dark and light cards without mint panels", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Synthetic-CV.pdf",
  });
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto("/");
  await page.getByRole("button", { name: "Apply for jobs" }).click();
  const next = page.locator(".flow-primary-next");
  await expect(next).toBeVisible();

  const measure = () => page.evaluate(() => {
    const query = (selector: string) => {
      const el = document.querySelector(selector);
      if (!el) throw new Error("Missing UI card " + selector);
      const css = getComputedStyle(el);
      return { bg: css.backgroundColor, fg: css.color, image: css.backgroundImage };
    };
    const lum = (rgb: string) => {
      const values = rgb.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number);
      if (!values || values.length !== 3) throw new Error("Unsupported CSS color " + rgb);
      const linear = values.map(value => {
        const normalized = value / 255;
        return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4;
      });
      return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
    };
    const nextPanel = query(".flow-primary-next");
    const nextTitle = query(".flow-primary-next-copy strong");
    const nextText = query(".flow-primary-next-copy small");
    const contrast = (foreground: string) => {
      const f = lum(foreground), b = lum(nextPanel.bg);
      return (Math.max(f, b) + .05) / (Math.min(f, b) + .05);
    };
    return {
      panel: nextPanel,
      titleContrast: contrast(nextTitle.fg),
      helpContrast: contrast(nextText.fg),
      luminance: lum(nextPanel.bg),
      pageOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  const dark = await measure();
  expect(dark.panel.image).toBe("none");
  expect(dark.luminance).toBeLessThan(.045);
  expect(dark.titleContrast).toBeGreaterThanOrEqual(7);
  expect(dark.helpContrast).toBeGreaterThanOrEqual(4.5);
  expect(dark.pageOverflow).toBe(false);
  await evidence(page, "v4-dark-next-action-card.png");
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await measure();
  expect(phone.luminance).toBeLessThan(.045);
  expect(phone.titleContrast).toBeGreaterThanOrEqual(7);
  expect(phone.helpContrast).toBeGreaterThanOrEqual(4.5);
  expect(phone.pageOverflow).toBe(false);
  await evidence(page, "v4-dark-next-action-card-phone.png");

  // Existing, real selection actions remain operable; this is not a mock card.
  await page.locator('.flow-mode[data-flow-mode="manual"]').click();
  await expect(page.locator(".flow-job").first()).toBeVisible();
  const jobSurface = await page.locator(".flow-job").first().evaluate(element => {
    const css = getComputedStyle(element);
    const title = element.querySelector("h3");
    if (!title) throw new Error("Expected an actual job-card heading");
    const luminosity = (rgb: string) => {
      const values = rgb.match(/\d+/g)?.slice(0, 3).map(Number);
      if (!values || values.length !== 3) throw new Error("Invalid color " + rgb);
      const linear = values.map(n => {
        const c = n / 255;
        return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
      });
      return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
    };
    const ink = luminosity(getComputedStyle(title).color);
    const bg = luminosity(css.backgroundColor);
    return {
      background: css.backgroundColor,
      image: css.backgroundImage,
      headingContrast: (Math.max(ink, bg) + .05) / (Math.min(ink, bg) + .05),
    };
  });
  expect(jobSurface.image).toBe("none");
  expect(jobSurface.headingContrast).toBeGreaterThanOrEqual(7);
  expect(jobSurface.background).not.toBe("rgb(234, 249, 246)");
  expect(state.applicationWorkspaceCreates).toEqual([]);

  await page.getByRole("button", { name: "Switch to light mode" }).click();
  const light = await measure();
  expect(light.panel.image).toBe("none");
  expect(light.panel.bg).toBe("rgb(255, 255, 255)");
  expect(light.titleContrast).toBeGreaterThanOrEqual(7);
  expect(light.helpContrast).toBeGreaterThanOrEqual(4.5);
  expect(light.pageOverflow).toBe(false);
  await evidence(page, "v4-light-next-action-card.png");
});


test("V4 method cards clearly show disabled state on touch screens", async ({ page }) => {
  await installSyntheticApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  const methods = page.locator(".flow-start-card[data-flow-mode]");
  await expect(methods).toHaveCount(3);
  for (const mode of ["manual", "assisted", "automatic"]) {
    const card = page.locator('.flow-start-card[data-flow-mode="' + mode + '"]');
    await expect(card).toBeDisabled();
    const state = await card.evaluate(element => {
      const css = getComputedStyle(element);
      return { opacity: css.opacity, shadow: css.boxShadow, cursor: css.cursor };
    });
    expect(state.opacity).toBe("0.68");
    expect(state.shadow).toBe("none");
    expect(state.cursor).toBe("not-allowed");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
});


test("V4 M1: remaining pale workflow panels and editors contrast in real Chromium", async ({ page }) => {
  await installSyntheticApi(page);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto("/");

  const snapshot = () => page.evaluate(() => {
    const root = document.querySelector(".smartploy-app");
    if (!root) throw new Error("SmartPloy app root missing");
    let fixture = document.querySelector("#sp-m1-contrast-fixture") as HTMLElement | null;
    if (!fixture) {
      fixture = document.createElement("div");
      fixture.id = "sp-m1-contrast-fixture";
      fixture.className = "sp126-dashboard-main";
      fixture.setAttribute("aria-hidden", "true");
      for (const cls of [
        "flow-signal-summary", "flow-choice-locked", "flow-error",
        "studio-automation", "studio-automation-approval",
        "studio-handoff", "studio-handoff-blockers", "studio-attempt-reserved",
        "studio-receipt", "studio-ai-preview", "studio-ai-icon",
        "studio-empty-icon",
      ]) {
        const item = document.createElement("div");
        item.className = cls;
        item.textContent = "Readable user-facing review status";
        fixture.appendChild(item);
      }
      const browse = document.createElement("button");
      browse.className = "flow-start-browse-button";
      browse.innerHTML = "<span><strong>Choose a job</strong><small>Continue application</small></span>";
      fixture.appendChild(browse);
      const studio = document.createElement("section");
      studio.className = "studio-document";
      const editor = document.createElement("textarea");
      editor.value = "Current approved candidate CV";
      studio.appendChild(editor);
      fixture.appendChild(studio);
      const packet = document.createElement("section");
      packet.className = "studio-packet-fallback";
      const packetLabel = document.createElement("label");
      packetLabel.textContent = "Copy reviewed packet manually";
      const packetEditor = document.createElement("textarea");
      packetEditor.value = "Reviewed application packet";
      packet.append(packetLabel, packetEditor);
      fixture.appendChild(packet);
      const receipt = fixture.querySelector(".studio-receipt");
      if (!receipt) throw new Error("Missing receipt fixture");
      const importBox = document.createElement("section");
      importBox.className = "studio-receipt-import";
      const receiptLabel = document.createElement("label");
      receiptLabel.textContent = "Import verified receipt";
      const receiptEditor = document.createElement("textarea");
      receiptEditor.value = "Observed receipt";
      importBox.append(receiptLabel, receiptEditor);
      receipt.appendChild(importBox);
      const preview = fixture.querySelector(".studio-ai-preview");
      if (!preview) throw new Error("Missing AI-preview fixture");
      const explanation = document.createElement("pre");
      explanation.textContent = "Reviewed evidence without private applicant data";
      preview.appendChild(explanation);
      const filters = document.createElement("div");
      filters.className = "studio-review-queue-filters";
      const selected = document.createElement("button");
      selected.setAttribute("aria-pressed", "true");
      selected.innerHTML = "Selected applications <span>3</span>";
      filters.appendChild(selected);
      const unselected = document.createElement("button");
      unselected.setAttribute("aria-pressed", "false");
      unselected.innerHTML = "Other applications <span>12</span>";
      filters.appendChild(unselected);
      fixture.appendChild(filters);
      root.appendChild(fixture);
    }
    const contrast = (foreground: string, background: string) => {
      const luminosity = (color: string) => {
        const parts = color.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number);
        if (!parts || parts.length !== 3) throw new Error("Unsupported CSS color " + color);
        const values = parts.map(n => {
          const c = n / 255;
          return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
        });
        return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
      };
      const a = luminosity(foreground), b = luminosity(background);
      return {ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05), backgroundLightness:b};
    };
    return [...fixture.querySelectorAll(
      ".flow-signal-summary,.flow-choice-locked,.flow-error,.studio-automation," +
      ".studio-automation-approval,.studio-handoff,.studio-handoff-blockers," +
      ".studio-attempt-reserved,.studio-receipt,.studio-ai-preview," +
      ".studio-ai-icon,.studio-empty-icon,.flow-start-browse-button," +
      ".studio-document textarea,.studio-review-queue-filters button," +
      ".studio-review-queue-filters button span,.studio-packet-fallback," +
      ".studio-packet-fallback label,.studio-packet-fallback textarea," +
      ".studio-receipt-import,.studio-receipt-import label," +
      ".studio-receipt-import textarea,.studio-ai-preview pre"
    )].map(el => {
      const css = getComputedStyle(el);
      let bgNode: Element | null = el;
      let backing = "rgba(0, 0, 0, 0)";
      while (bgNode) {
        backing = getComputedStyle(bgNode).backgroundColor;
        if (backing !== "rgba(0, 0, 0, 0)" && backing !== "transparent") break;
        bgNode = bgNode.parentElement;
      }
      const result = contrast(css.color, backing);
      return {
        selector: (el as HTMLElement).className || el.tagName,
        gradient: css.backgroundImage,
        ...result,
      };
    });
  });

  await page.getByRole("button", {name: "Switch to dark mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  const dark = await snapshot();
  expect(dark).toHaveLength(25);
  for (const surface of dark) {
    expect(surface.gradient, surface.selector).toBe("none");
    expect(surface.backgroundLightness, surface.selector).toBeLessThan(.06);
    expect(surface.ratio, surface.selector).toBeGreaterThanOrEqual(4.5);
  }
  await evidence(page, "v4-m1-legacy-panels-dark-mobile.png");

  await page.getByRole("button", {name: "Switch to light mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "light");
  const light = await snapshot();
  expect(light).toHaveLength(dark.length);
  for (const surface of light) {
    expect(surface.gradient, surface.selector).toBe("none");
    expect(surface.backgroundLightness, surface.selector).toBeGreaterThan(.85);
    expect(surface.ratio, surface.selector).toBeGreaterThanOrEqual(4.5);
  }
});


/* V4 UX VIDEO CLARITY: inspect the REAL built React/CSS at ordinary desktop
 * and phone dimensions. Network/API fixtures are synthetic; no employer
 * request, applicant mutation, final submission or screenshot invention.
 */
test("V4 clarity: task and job hierarchy is readable; overview is an opt-in disclosure", async ({ page }) => {
  await page.setViewportSize({width:1440,height:900});
  await installSyntheticApi(page,{
    initial:{completed:true,mode:"personalized",revision:1},
    cvFilename:"Reviewed-Synthetic-CV.pdf"
  });
  await page.goto("/");
  const shell=page.locator(".sp-clarity-home");
  await expect(shell).toBeVisible();
  await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"Home",exact:true})).toHaveCount(0);
  const start=shell.locator(".flow-start");
  await expect(start.getByRole("heading",{name:/CV connected/,level:1})).toBeVisible();
  await expect(start.getByRole("heading",{name:"How would you like to apply?",level:2})).toBeVisible();
  await expect(start.locator(".flow-start-card")).toHaveCount(3);
  await expect(start.locator('.flow-start-card[data-featured="guided"]')).toBeVisible();
  const jobs=shell.locator(".sp126-job-results");
  await expect(jobs.getByRole("heading",{name:"Recommended opportunities"})).toBeVisible();
  const overview=shell.locator(".sp-clarity-overview");
  await expect(overview).not.toHaveAttribute("open","");
  await expect(overview.locator(".stat-card").first()).toBeHidden();
  const measurement=await page.evaluate(()=>{
    const measured=(selector:string)=>{
      const el=document.querySelector(selector) as HTMLElement;
      if(!el)throw Error("Missing real UI "+selector);
      return {size:parseFloat(getComputedStyle(el).fontSize),
        lh:parseFloat(getComputedStyle(el).lineHeight)};
    };
    const layout=document.querySelector(".sp-clarity-home") as HTMLElement;
    const first=layout.querySelector(".flow-start") as HTMLElement;
    const next=layout.querySelector(".sp126-job-results") as HTMLElement;
    const later=layout.querySelector(".sp-clarity-overview") as HTMLElement;
    return {
      root:measured(".smartploy-app"),
      description:measured(".flow-start-heading > p"),
      method:measured(".flow-start-card > strong"),
      job:measured(".job-details h3"),
      columnCount:getComputedStyle(layout).gridTemplateColumns.split(" ").length,
      order:[first,next,later].map(e=>e.getBoundingClientRect().top),
      overflow:document.documentElement.scrollWidth>innerWidth+1
    };
  });
  expect(measurement.root.size).toBeGreaterThanOrEqual(16);
  expect(measurement.description.size).toBeGreaterThanOrEqual(16);
  expect(measurement.description.lh/measurement.description.size).toBeGreaterThanOrEqual(1.45);
  expect(measurement.method.size).toBeGreaterThanOrEqual(18);
  expect(measurement.job.size).toBeGreaterThanOrEqual(18);
  expect(measurement.columnCount).toBe(1);
  expect(measurement.order[0]).toBeLessThan(measurement.order[1]);
  expect(measurement.order[1]).toBeLessThan(measurement.order[2]);
  expect(measurement.overflow).toBe(false);
  await overview.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(overview).toHaveAttribute("open","");
  await expect(overview.locator(".stat-card")).toHaveCount(4);
  await expect(overview.getByRole("heading",{name:"Your profile"})).toBeVisible();
  await evidence(page,"sp-v4-clarity-20261123-desktop-light.png");
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme","dark");
  await expect(start.locator('.flow-start-card[data-featured="guided"]')).toHaveCSS(
    "border-top-color", /rgb\(/);
  await evidence(page,"sp-v4-clarity-20261123-desktop-dark.png");
});
test("V4 clarity: 320/390px phone retains accessible CV gate and never overflows",async({page})=>{
  await installSyntheticApi(page);
  for(const width of [320,390]){
    await page.setViewportSize({width,height:740});
    await page.goto("/");
    await expect(page.getByRole("heading",{name:"Home",exact:true})).toHaveCount(0);
    await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
    await expect(page.getByRole("heading",{name:"Start with your CV.",level:1})).toBeVisible();
    await expect(page.locator(".sp-clarity-home .sp-clarity-overview")).toBeHidden();
    await expect(page.locator(".sp-clarity-home .sp126-job-results")).toBeHidden();
    const controls=page.locator(".sp-clarity-home .flow-start-card[data-flow-mode]");
    await expect(controls).toHaveCount(3);
    for(const btn of await controls.all())await expect(btn).toBeDisabled();
    const dimensions=await page.evaluate(()=>{
      const cards=Array.from(document.querySelectorAll<HTMLElement>(
        ".sp-clarity-home .flow-start-card[data-flow-mode]"));
      return {
        overflow:document.documentElement.scrollWidth>window.innerWidth+1,
        taskTop:document.querySelector(".flow-start")!.getBoundingClientRect().top -
          document.querySelector(".content")!.getBoundingClientRect().top,
        heights:cards.map(el=>el.getBoundingClientRect().height),
        columns:getComputedStyle(cards[0]).gridTemplateColumns.split(" ").length
      };
    });
    expect(dimensions.overflow).toBe(false);
    expect(dimensions.taskTop).toBeLessThanOrEqual(32);
    expect(dimensions.heights.every(h=>h<=170)).toBe(true);
    expect(dimensions.columns).toBe(3);
    await expect(page.getByRole("button",{name:/Upload CV first/})).toBeVisible();
    await expect(page.getByRole("button",{name:/Just find jobs/})).toBeVisible();
    await evidence(page,"sp-v4-clarity-20261123-phone-"+width+".png");
  }
});


test("V4 monochrome: homepage preserves real application paths and neutral surfaces", async ({page}) => {
  const state = await installSyntheticApi(page, {
    cvFilename: "Reviewed-Synthetic-CV.pdf",
    initial: {completed:true,mode:"personalized",revision:1}
  });
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"CV connected. Choose how to apply."})).toBeVisible();
  const startup = await page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    const firstPaint = performance.getEntriesByName("first-contentful-paint")[0];
    return { workspaceReadyMs: Math.round(performance.now()),
      firstContentfulPaintMs: firstPaint ? Math.round(firstPaint.startTime) : null,
      domInteractiveMs: Math.round(navigation.domInteractive) };
  });
  console.log("SMARTPLOY_SYNTHETIC_STARTUP_MS=" + JSON.stringify(startup));
  expect(startup.workspaceReadyMs).toBeGreaterThan(0);
  for (const theme of ["light","dark"] as const) {
    if (theme === "dark") await page.getByRole("button",{name:"Switch to dark mode"}).click();
    const measured = await page.evaluate(() => {
      const read = (selector:string) => {
        const el = document.querySelector(selector);
        if (!el) throw new Error("Missing " + selector);
        const css = getComputedStyle(el);
        return {bg:css.backgroundColor,image:css.backgroundImage};
      };
      return {canvas:read(".smartploy-app"),task:read(".flow-start"),
        warning:getComputedStyle(document.querySelector(".smartploy-app")!).getPropertyValue("--sp-ui-warning").trim(),
        homeActive:document.querySelector(".sidebar-nav [aria-current=page]")?.getAttribute("aria-label"),
        current:read(".flow-start-progress li.current"),
        guided:read('.flow-start-card[data-featured="guided"] > .flow-card-cta'),
        cards:[...document.querySelectorAll(".flow-start-card")].map(e=>getComputedStyle(e).backgroundColor),
        overflow:document.documentElement.scrollWidth>innerWidth+1};
    });
    expect(measured.canvas.bg).toBe(theme==="dark"?"rgb(9, 9, 9)":"rgb(255, 255, 255)");
    expect(measured.task.image).toBe("none");
    await expect(page.locator(".sp125-career-cover")).toHaveCount(0);
    expect(measured.homeActive).toBe("Home");
    expect(measured.warning).toMatch(/^#([0-9a-f]{2})\1\1$/i);
    expect(measured.current.image).toBe("none");
    expect(measured.guided.bg).toBe(theme==="dark"?"rgb(250, 250, 250)":"rgb(23, 23, 23)");
    for(const bg of measured.cards) {
      const rgb=bg.match(/\d+/g)?.slice(0,3).map(Number) || [];
      expect(rgb).toHaveLength(3);
      expect(Math.max(...rgb)-Math.min(...rgb)).toBeLessThanOrEqual(1);
    }
    expect(measured.overflow).toBe(false);
    await evidence(page,"sp-v4-neutral-"+theme+"-desktop.png");
  }
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('.flow-start-card[data-flow-mode="automatic"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
  await evidence(page,"sp-v4-neutral-dark-phone.png");
  expect(state.applicationWorkspaceCreates).toEqual([]);
});



test("PERF-01: signed-in task becomes usable while search is stalled; catalogue is not requested", async ({ page }) => {
  await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "Reviewed-Synthetic-CV.pdf",
  });
  const requests: URL[] = [];
  page.on("request", request => requests.push(new URL(request.url())));
  let releaseSearch: () => void = () => {};
  const barrier = new Promise<void>(resolve => { releaseSearch = resolve; });
  await page.route(url => url.pathname === "/api/v1/search-results", async route => {
    await barrier;
    await route.fallback();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "CV connected. Choose how to apply." })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect.poll(() => requests.some(url => url.pathname === "/api/v1/search-results")).toBe(true);
    expect(requests.some(url => url.pathname === "/api/v1/jobs")).toBe(false);
    expect(requests.some(url => url.pathname === "/api/v1/dashboard" &&
      url.searchParams.get("include_rankings") === "false")).toBe(true);
    await page.getByRole("button", { name: "Find jobs", exact: true }).click();
    await expect(page.getByText("Loading jobs…", { exact: true })).toBeVisible();
  } finally {
    releaseSearch();
  }
  await expect(page.getByText("Loading jobs…", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /IT, data & planning jobs in Finland/ })).toBeVisible();
});


// R001: actual first paint, independent of the React module and API.
test("R001 white-first pre-React paint respects a saved dark preference", async ({ page }) => {
  await page.route("**/assets/*.js", route => route.abort());
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "light");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#ffffff");
  await expect(page.locator(".smartploy-app")).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem("smartploy-ui-theme-v1", "dark"));
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", "dark");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(9, 9, 9)");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#090909");
});

test("R001 one active navigation and legible CV actions at desktop and mobile widths", async ({ page }) => {
  const state = await installSyntheticApi(page, {
    initial: { completed: true, mode: "general", revision: 1 },
    cvFilename: "R001-Synthetic.pdf",
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "CV connected. Choose how to apply." })).toBeVisible();
  for (const theme of ["light", "dark"] as const) {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (theme === "dark") await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-smartploy-theme", theme);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      if (width < 768) await page.getByRole("button", { name: "Open menu" }).click();
      const nav = page.getByRole("navigation", { name: "Main navigation" });
      await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
      await expect(nav.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
      await page.mouse.move(0, 0);
      await expect(nav.getByRole("button", { name: "Apply for jobs" })).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      if (width < 768) {
        await page.keyboard.press("Escape");
        await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
      }
      const contrast = await page.evaluate(() => {
        const color = (selector: string, key: "color" | "backgroundColor") => {
          const element = document.querySelector(selector);
          if (!element) throw new Error("Missing " + selector);
          return getComputedStyle(element)[key];
        };
        const luminance = (rgb: string) => {
          const channels = rgb.match(/\d+(?:\.\d+)?/g)!.slice(0, 3).map(n => Number(n) / 255)
            .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
          return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
        };
        const a = luminance(color(".flow-start-cv-actions .text-link", "color"));
        const b = luminance(color(".smartploy-app", "backgroundColor"));
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      await expect(page.locator(".flow-start-progress li").first()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(page.locator(".flow-start-ready")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)).toBe(false);
      await evidence(page, "r001-home-" + theme + "-" + width + ".png");
    }
  }
  expect(state.applicationWorkspaceCreates).toHaveLength(0);
});

test("R002 responsive exact vacancy browser retains filters and returns keyboard focus", async ({page}) => {
  const state = await installSyntheticApi(page,{initial:{completed:true,mode:"general",revision:1},cvFilename:"Synthetic-CV.pdf"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await page.getByRole("button",{name:"Find jobs",exact:true}).click();
  const row=page.getByRole("button",{name:"View Software Tester at Quality Example Oy"});
  await row.focus(); await page.keyboard.press("Enter");
  const pane=page.getByRole("region",{name:"Selected job details"});
  await expect(pane.getByRole("heading",{name:"Software Tester"})).toBeVisible();
  await expect(pane.getByText("Published synthetic description for synthetic-tester")).toBeVisible();
  await expect(page.getByRole("button",{name:"View Junior Data Analyst at Example Oy"})).toBeVisible();
  await evidence(page,"r002-jobs-light-desktop.png");
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  await evidence(page,"r002-jobs-dark-desktop.png");
  await pane.getByRole("button",{name:"Back to results"}).click();
  await expect(row).toBeFocused();
  for (const width of [390,320]) {
    await page.setViewportSize({width,height:844});
    await page.getByRole("combobox",{name:"Career focus"}).selectOption("all");
    await row.click();
    await expect(pane.getByRole("heading",{name:"Software Tester"})).toBeVisible();
    await expect(row).toBeHidden();
    // The sticky header must not overlap the title or Back control.
    await expect.poll(async () => page.evaluate(() => {
      const header = document.querySelector(".site-header")!.getBoundingClientRect();
      const back = document.querySelector(".jobs-browser-back")!.getBoundingClientRect();
      return back.top >= header.bottom - 1 && back.bottom <= innerHeight;
    })).toBe(true);
    await expect(page.getByRole("button",{name:"Edit criteria"})).toHaveCSS("color","rgb(85, 218, 227)");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
    await evidence(page,"r002-jobs-dark-"+width+".png");
    await pane.getByRole("button",{name:"Back to results"}).click();
    await expect(row).toBeFocused();
    await expect(page.getByRole("combobox",{name:"Career focus"})).toHaveValue("all");
  }
  expect(state.applicationWorkspaceCreates).toEqual([]);
});

test("R003 General uses bounded server pages and literal search",async({page})=>{
  await installSyntheticApi(page,{initial:{completed:true,mode:"general",revision:1}});
  const requests: URL[]=[];
  page.on("request",request=>requests.push(new URL(request.url())));
  await page.goto("/");
  await page.getByRole("button",{name:"Find jobs",exact:true}).click();
  await expect(page.getByRole("button",{name:"View Junior Data Analyst at Example Oy"})).toBeVisible();
  expect(requests.some(url=>url.pathname==="/api/v1/search-results"&&url.searchParams.get("bounded_general")==="true")).toBe(true);
  expect(requests.some(url=>url.pathname==="/api/v1/search-results"&&!url.searchParams.has("bounded_general"))).toBe(false);
  expect(requests.some(url=>url.pathname==="/api/v1/job-discovery"&&url.searchParams.get("limit")==="25")).toBe(true);
  await page.getByRole("combobox",{name:"Employer sector"}).selectOption("public");
  await expect(page.getByRole("heading",{name:"No jobs for these filters"})).toBeVisible();
  await page.getByRole("combobox",{name:"Employer sector"}).selectOption("all");
  await expect(page.getByRole("button",{name:"View Junior Data Analyst at Example Oy"})).toBeVisible();
  expect(requests.some(url=>url.pathname==="/api/v1/job-discovery"&&url.searchParams.get("sector")==="public")).toBe(true);
  await evidence(page,"r003-bounded-general.png");
});


test("R015 private professional profile creates, reloads, edits and deletes without publishing", async ({page}) => {
  const state = await installSyntheticApi(page, {initial:{completed:true,mode:"general",revision:1}});
  type Profile = import("../src/types").ProfessionalProfileRecord;
  let saved: Profile | null = null;
  let generation = 0;
  await page.route("**/api/v1/social/profile", async route => {
    const request = route.request();
    const respond = (body:unknown, status=200) => route.fulfill({status,contentType:"application/json",
      body:JSON.stringify(body),headers:{"Cache-Control":"private, no-store"}});
    if (request.method()==="GET") { await respond({profile:saved,private:true}); return; }
    const input=JSON.parse(request.postData() || "{}");
    if (request.headers()["x-smartploy-expected-user-id"]!==state.userId ||
        input.expected_revision!==(saved?.revision || "")) {
      await respond({detail:"Account or revision conflict"},409); return;
    }
    if (request.method()==="DELETE") { saved=null; await respond({profile:null,private:true}); return; }
    if (request.method()!=="PUT") { await respond({detail:"Unsupported"},405); return; }
    generation++;
    saved={handle:input.handle,display_name:input.display_name,headline:input.headline,bio:input.bio,
      visibility:"private",revision:generation.toString(16).padStart(32,"0"),
      created_at:"2026-12-04T10:00:00Z",updated_at:"2026-12-04T10:00:00Z"};
    await respond({profile:saved,private:true});
  });
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  const nav=page.getByRole("navigation",{name:"Main navigation"});
  await nav.getByRole("button",{name:"Professional profile",exact:true}).click();
  await page.getByLabel("Professional handle").fill("data_eng");
  await page.getByLabel("Display name").fill("Synthetic Engineer");
  await page.getByLabel("Headline").fill("Data engineering");
  await page.getByLabel("About").fill("Private synthetic biography");
  await page.getByRole("button",{name:"Save private profile"}).click();
  await expect(page.getByText("Private profile saved.")).toBeVisible();
  await page.reload();
  await nav.getByRole("button",{name:"Professional profile",exact:true}).click();
  await expect(page.getByLabel("Display name")).toHaveValue("Synthetic Engineer");
  await page.getByLabel("Headline").fill("BI engineering");
  await page.getByRole("button",{name:"Save private profile"}).click();
  await expect(page.getByText("Private profile saved.")).toBeVisible();
  await expect(page.getByRole("region",{name:"Private preview"})).toContainText("BI engineering");
  for (const theme of ["light","dark"] as const) {
    await page.setViewportSize({width:1440,height:900});
    if(theme==="dark") await page.getByRole("button",{name:"Switch to dark mode"}).click();
    for(const width of [1440,768,390,320]) {
      await page.setViewportSize({width,height:900});
      await expect(page.getByLabel("Professional handle")).toBeVisible();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)).toBe(false);
      await evidence(page,"r015-private-"+theme+"-"+width+".png");
    }
  }
  await page.setViewportSize({width:1440,height:900});
  page.once("dialog", dialog=>dialog.accept());
  await page.getByRole("button",{name:"Delete profile",exact:true}).click();
  await expect(page.getByText("Profile deleted.")).toBeVisible();
  await expect(page.getByLabel("Professional handle")).toHaveValue("");
  expect(state.applicationWorkspaceCreates).toHaveLength(0);
});
