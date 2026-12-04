// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import SearchResultsPanel from "./SearchResultsPanel";
import { getJobBrowserDetail, getJobDiscovery } from "./api";
import type { JobBrowserDetail } from "./types";

vi.mock("./api", () => ({ getJobBrowserDetail: vi.fn(), getJobDiscovery: vi.fn() }));
import type { SearchResults, SearchJobCard } from "./types";

const baseJob = {
  company: "Example Oy", role_title: "Junior Data Analyst", location: "Helsinki",
  language: "English", work_mode: "remote",
  employer_sector: "private" as const, career_area: "it_data" as const,
  title_experience: "entry" as const, source_current: true, application_url: "https://jobs.example.fi/analyst",
  source_ids: ["lever"], source_attribution: "Public ATS", posted_at: "2026-10-11T10:00:00Z",
  first_seen_at: "2026-10-11T10:00:00Z", last_seen_at: "2026-10-11T10:00:00Z",
  deadline: "", ai_preparation_allowed: true,
};

const job: SearchJobCard = {
  canonical_key: "lever-analyst", job: baseJob,
  preference_score: null, reasons: [], unknown_fields: [], lane: "all",
};
const general: SearchResults = {
  mode: "general", completed: true, available_count: 2,
  recommendations: [], broader: [], all_jobs: [
    job,
    {
      ...job, canonical_key: "lever-tester", lane: "all",
      job: { ...baseJob, role_title: "Software Tester", company: "Quality Oy", location: "Espoo" },
    },
  ],
  score_kind: "none", external_actions_authorized: false,
};
const personalized: SearchResults = {
  ...general, mode: "personalized", all_jobs: [],
  score_kind: "preference_alignment_not_verified_qualification",
  recommendations: [{
    ...job, lane: "recommended", preference_score: 87,
    reasons: ["Job title matches Data analyst", "Preferred location"],
    unknown_fields: ["Experience level not specified"],
  }],
  broader: [],
};

const common = {
  search: "", sector: "all" as const,
  onSector: vi.fn(), view: "top" as const,
  onView: vi.fn(), displayMode: "heatmap" as const,
  onToggleDisplay: vi.fn(), currentPage: "dashboard" as const,
  busyKey: "", onPrepare: vi.fn(), onAllJobs: vi.fn(),
  onChangeCriteria: vi.fn(), onChangeMode: vi.fn(),
};

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("job discovery mode semantics", () => {
  it("renders only 30 initial cards and makes every remaining filtered job reachable", () => {
    const rows = Array.from({ length: 75 }, (_, n) => ({
      ...job, canonical_key: "large-" + n,
      job: { ...baseJob, role_title: "Junior Data Analyst " + n },
    }));
    render(<SearchResultsPanel {...common} currentPage="jobs" data={{ ...general, available_count: rows.length, all_jobs: rows }} />);
    expect(screen.getAllByText("General listing")).toHaveLength(30);
    expect(screen.getByText("Showing 30 of 75 matching jobs")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Load more jobs" }));
    expect(screen.getAllByText("General listing")).toHaveLength(60);
    fireEvent.click(screen.getByRole("button", { name: "Load more jobs" }));
    expect(screen.getAllByText("General listing")).toHaveLength(75);
    expect(screen.queryByRole("button", { name: "Load more jobs" })).toBeNull();
  });

  it("renders all general listings without any score or inferred fit percentage", () => {
    render(<SearchResultsPanel {...common} data={general} />);
    expect(screen.getByText("Junior Data Analyst")).toBeTruthy();
    expect(screen.getByText("Software Tester")).toBeTruthy();
    expect(screen.getByText(/2 current job listings/i)).toBeTruthy();
    expect(screen.queryByText(/87% search match/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /why shown/i })).toBeNull();
    expect(screen.getAllByText("General listing")).toHaveLength(2);
  });

  it("accurately distinguishes imported KEHA jobs from external search links", () => {
    render(<SearchResultsPanel {...common} data={general} />);
    expect(screen.getByText(/When the official KEHA connector is enabled/i)).toBeTruthy();
    expect(screen.getByText(/already counted in SmartPloy's listings/i)).toBeTruthy();
    expect(screen.queryByText(/doesn't yet ingest Duunitori, Työmarkkinatori/i)).toBeNull();
    expect(screen.getByRole("link", { name: /Työmarkkinatori/i })).toBeTruthy();
    expect(screen.getByText(/visiting them does not import more jobs/i)).toBeTruthy();
  });

  it("filters current listings client side without changing saved preferences", () => {
    render(<SearchResultsPanel {...common} data={general} search="tester" />);
    expect(screen.queryByText("Junior Data Analyst")).toBeNull();
    expect(screen.getByText("Software Tester")).toBeTruthy();
    expect(common.onChangeCriteria).not.toHaveBeenCalled();
  });

  it("explains preference scores and uncertainty, never claims eligibility verified", () => {
    render(<SearchResultsPanel {...common} data={personalized} />);
    expect(screen.getByText(/87% search match/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /why shown/i }));
    expect(screen.getByText(/Job title matches Data analyst/i)).toBeTruthy();
    expect(screen.getByText(/Experience level not specified/i)).toBeTruthy();
    expect(screen.getByText(/not a verified skills or eligibility assessment/i)).toBeTruthy();
  });

  it("separates observed mismatches from unknown fields in the explanation", () => {
    const mismatch: SearchResults = {
      ...personalized,
      recommendations: [{
        ...personalized.recommendations[0],
        mismatched_fields: [
          "Listed senior role differs from your entry experience preference",
          "Work arrangement differs from preferred arrangements",
        ],
      }],
    };
    render(<SearchResultsPanel {...common} data={mismatch} />);
    fireEvent.click(screen.getByRole("button", { name: /why shown/i }));
    expect(screen.getByText(/Differences from your preferences:/i)).toBeTruthy();
    expect(screen.getByText(/Listed senior role differs/i)).toBeTruthy();
    expect(screen.getByText(/Not verified from the posting:/i)).toBeTruthy();
  });

  it("routes all three job-card application methods with the exact job, without silently preparing", () => {
    const onChooseFlow = vi.fn();
    render(<SearchResultsPanel {...common} data={general} onChooseFlow={onChooseFlow} />);
    expect(screen.getAllByRole("button", { name: /Apply manually/ })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /Apply with AI/ })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: /^Prepare for AutoApply$/ })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /Prepare documents/ })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: /Apply manually/ })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: /Apply with AI/ })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: /^Prepare for AutoApply$/ })[0]);
    expect(onChooseFlow).toHaveBeenNthCalledWith(1, "lever-analyst", "manual");
    expect(onChooseFlow).toHaveBeenNthCalledWith(2, "lever-analyst", "assisted");
    expect(onChooseFlow).toHaveBeenNthCalledWith(3, "lever-analyst", "automatic");
    expect(common.onPrepare).not.toHaveBeenCalled();
  });

  it("does not offer a runnable AutoApply shortcut for stale or unsafe employer links", () => {
    const onChooseFlow = vi.fn();
    const rows: SearchResults = {...general, all_jobs: [
      {...job, job: {...baseJob, source_current: false}},
      {...job, canonical_key: "unsafe-link", job: {
        ...baseJob, application_url: "javascript:alert(1)",
      }},
    ]};
    render(<SearchResultsPanel {...common} data={rows} onChooseFlow={onChooseFlow} />);
    const controls = screen.getAllByRole("button", {name: /^Prepare for AutoApply$/});
    expect(controls).toHaveLength(2);
    expect(controls.every(button => (button as HTMLButtonElement).disabled)).toBe(true);
    controls.forEach(button => fireEvent.click(button));
    expect(onChooseFlow).not.toHaveBeenCalled();
  });

  it("requires an explicit action to prepare or change search mode", () => {
    render(<SearchResultsPanel {...common} data={general} />);
    fireEvent.click(screen.getAllByRole("button", { name: /prepare documents/i })[0]);
    expect(common.onPrepare).toHaveBeenCalledOnce();
    expect(common.onPrepare).not.toHaveBeenCalledWith("anything else");
    fireEvent.click(screen.getByRole("button", { name: /personalized/i }));
    expect(common.onChangeMode).toHaveBeenCalledWith("personalized");
  });
});

describe("job-date and source observation accuracy", () => {
  it("shows old publication and fresh source observation as different facts", () => {
    const now = Date.now();
    const old = new Date(now - 25 * 86_400_000).toISOString();
    const recent = new Date(now - 3_600_000).toISOString();
    const one: SearchResults = {
      ...general, available_count: 1,
      all_jobs: [{ ...job, job: {
        ...baseJob, posted_at: old, first_seen_at: old, last_seen_at: recent
      } }]
    };

    render(<SearchResultsPanel {...common} data={one} />);
    expect(screen.getByText(/Posted 25d ago/)).toBeTruthy();
    expect(screen.getByText(/Last observed 1h ago/)).toBeTruthy();
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.queryByText(/search match/i)).toBeNull();
  });

  it("warns without hiding an old-source job or pretending to verify employer availability", () => {
    const old = new Date(Date.now() - 7 * 86_400_000).toISOString();
    const one: SearchResults = {
      ...personalized,
      recommendations: [{ ...personalized.recommendations[0], job: {
        ...baseJob, posted_at: "", first_seen_at: old, last_seen_at: old
      } }]
    };
    render(<SearchResultsPanel {...common} data={one} />);
    expect(screen.getByText(/First discovered 7d ago/)).toBeTruthy();
    expect(screen.getByText(/Last observed 7d ago/)).toBeTruthy();
    expect(screen.getByRole("note").textContent).toMatch(/confirm on employer site/);
    expect(screen.getByText("Junior Data Analyst")).toBeTruthy();
    expect(screen.getByRole("button", { name: /prepare documents/i }).hasAttribute("disabled")).toBe(false);
  });

  it("marks unavailable observation timestamps unknown in unprofiled General mode", () => {
    const one: SearchResults = {
      ...general, available_count: 1,
      all_jobs: [{ ...job, job: {
        ...baseJob, posted_at: "", first_seen_at: "", last_seen_at: ""
      } }]
    };
    render(<SearchResultsPanel {...common} data={one} />);
    expect(screen.getByText("Publication date unknown")).toBeTruthy();
    expect(screen.getByText("Last source observation unknown")).toBeTruthy();
    expect(screen.getByRole("note").textContent).toMatch(/time is unknown/);
    expect(screen.queryByText(/search match/i)).toBeNull();
  });
});

describe("job posting link safety", () => {
  it("keeps real employer links clickable without changing their target", () => {
    render(<SearchResultsPanel {...common} data={general} />);
    const anchors = screen.getAllByRole("link", { name: /Job posting/i });
    expect(anchors).toHaveLength(2);
    expect(anchors[0].getAttribute("href")).toBe("https://jobs.example.fi/analyst");
    expect(anchors[0].getAttribute("rel")).toBe("noopener noreferrer");
    expect(anchors[0].getAttribute("target")).toBe("_blank");
  });

  it("never creates a clickable executable or credentialed link from untrusted source data", () => {
    const unsafe = [
      "javascript:alert('unsafe')", "data:text/html,unsafe",
      "//untrusted.invalid/redirect", "https://person:secret@jobs.example.fi/posting",
    ];
    const records: SearchResults = {
      ...general, available_count: unsafe.length,
      all_jobs: unsafe.map((application_url, index) => ({
        ...job, canonical_key: "unsafe-" + index,
        job: { ...baseJob, role_title: "Unsafe synthetic " + index, application_url },
      })),
    };
    render(<SearchResultsPanel {...common} data={records} />);
    expect(screen.queryByRole("link", { name: /Job posting/ })).toBeNull();
    expect(screen.getAllByText(/Employer link unavailable/)).toHaveLength(unsafe.length);
    expect(screen.getAllByRole("button", { name: /Prepare documents/ })).toHaveLength(unsafe.length);
    expect(common.onPrepare).not.toHaveBeenCalled();
  });
});


describe("automatic draft scheduling truthfulness", () => {
  it("does not claim a background service merely from the applicant opting in", () => {
    const onAutoDraft = vi.fn();
    render(<SearchResultsPanel {...common} data={personalized}
      autoDraftEnabled={true} autoDraftWorkerStatus="not_configured"
      onAutoDraft={onAutoDraft} />);
    expect(screen.getByText(/background scheduling is not confirmed/i)).toBeTruthy();
    expect(screen.queryByText(/background draft task is registered/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /find and prepare matching drafts now/i }));
    expect(onAutoDraft).toHaveBeenCalledOnce();
  });

  it("reports an actually registered background task and never implies employer submission", () => {
    render(<SearchResultsPanel {...common} data={personalized}
      autoDraftEnabled={true} autoDraftWorkerStatus="registered" onAutoDraft={vi.fn()} />);
    expect(screen.getByText(/background draft task is registered/i)).toBeTruthy();
    expect(screen.getByText(/No employer application is submitted automatically/i)).toBeTruthy();
  });

  it("shows a degraded worker warning without suppressing the direct prepare action", () => {
    const onAutoDraft = vi.fn();
    render(<SearchResultsPanel {...common} data={personalized}
      autoDraftEnabled={true} autoDraftWorkerStatus="degraded" onAutoDraft={onAutoDraft} />);
    expect(screen.getByRole("status").textContent).toMatch(/reported failures/i);
    fireEvent.click(screen.getByRole("button", { name: /find and prepare matching drafts now/i }));
    expect(onAutoDraft).toHaveBeenCalledOnce();
  });
});


describe("Finland-first IT, planning, and explicit all-jobs choice", () => {
  const focused: SearchResults = {
    ...general, available_count: 4, all_jobs: [
      {...job, canonical_key: "junior-fi", job: { ...baseJob,
        role_title: "Junior Data Engineer", location: "Rovaniemi",
        career_area: "it_data", title_experience: "entry" }},
      {...job, canonical_key: "planner-fi", job: { ...baseJob,
        role_title: "Suunnittelija", location: "Kuopio",
        career_area: "planning", title_experience: "unspecified" }},
      {...job, canonical_key: "driver-fi", job: { ...baseJob,
        role_title: "Delivery Driver", location: "Jyväskylä",
        career_area: "other", title_experience: "unspecified" }},
      {...job, canonical_key: "senior-fi", job: { ...baseJob,
        role_title: "Senior Software Engineer", location: "Oulu",
        career_area: "it_data", title_experience: "senior" }},
    ],
  };

  it("shows only IT/planning and junior-or-unknown titles by default", () => {
    render(<SearchResultsPanel {...common} data={focused} />);
    expect(screen.getByText("Junior Data Engineer")).toBeTruthy();
    expect(screen.getByText("Suunnittelija")).toBeTruthy();
    expect(screen.queryByText("Delivery Driver")).toBeNull();
    expect(screen.queryByText("Senior Software Engineer")).toBeNull();
    expect(screen.getByText(/Showing 2 of 4 current listings/i)).toBeTruthy();
    expect(screen.getByText(/missing experience labels are not treated as verified junior jobs/i)).toBeTruthy();
  });

  it("one explicit filter reveals other occupations and senior-labelled roles", () => {
    render(<SearchResultsPanel {...common} data={focused} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Career focus" }), {
      target: { value: "all" },
    });
    expect(screen.getByText("Delivery Driver")).toBeTruthy();
    expect(screen.queryByText("Senior Software Engineer")).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "Experience focus" }), {
      target: { value: "all" },
    });
    expect(screen.getByText("Senior Software Engineer")).toBeTruthy();
    expect(screen.getByText(/Showing 4 of 4 current listings/i)).toBeTruthy();
    expect(common.onChangeCriteria).not.toHaveBeenCalled();
    expect(common.onPrepare).not.toHaveBeenCalled();
  });

  it("links external Finnish boards without implying indexed or auto-applied postings", () => {
    render(<SearchResultsPanel {...common} data={focused} />);
    expect(screen.getByRole("region", { name: "Additional Finland job sources" }).textContent)
      .toMatch(/When the official KEHA connector is enabled/i);
    for (const label of ["Duunitori", "Työmarkkinatori", "LinkedIn"]) {
      const a = screen.getByRole("link", { name: new RegExp(label) });
      expect(a.getAttribute("href")).toMatch(/^https:\/\//);
      expect(a.getAttribute("target")).toBe("_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
    }
    expect(screen.getByText(/visiting them does not import more jobs/i)).toBeTruthy();
  });
});


describe("source-backed traineeship discovery", () => {
  it("filters internship and graduate vacancies independently from training directories", () => {
    const withTrainees: SearchResults = {
      ...general,
      available_count: 4,
      all_jobs: [
        ...general.all_jobs,
        { ...job, canonical_key: "intern-role", job: {
          ...baseJob, role_title: "Intern Data Analyst", opportunity_kind: "internship",
        }},
        { ...job, canonical_key: "graduate-role", job: {
          ...baseJob, role_title: "Graduate Information Specialist", opportunity_kind: "graduate",
        }},
      ],
    };
    render(<SearchResultsPanel {...common} data={withTrainees} />);
    fireEvent.change(screen.getByRole("combobox", { name: /opportunity type/i }), {
      target: { value: "early_career" },
    });
    expect(screen.getByText("Intern Data Analyst")).toBeTruthy();
    expect(screen.getByText("Graduate Information Specialist")).toBeTruthy();
    expect(screen.queryByText("Software Tester")).toBeNull();
    expect(screen.getByText("Internship")).toBeTruthy();
    expect(screen.getByText("Graduate role")).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox", { name: /opportunity type/i }), {
      target: { value: "all" },
    });
    expect(screen.getByText("Software Tester")).toBeTruthy();
  });
});

function detail(row: SearchJobCard): JobBrowserDetail {
  return { canonical_key: row.canonical_key, source_current: row.job.source_current,
    posted_at: row.job.posted_at, first_seen_at: row.job.first_seen_at, last_seen_at: row.job.last_seen_at,
    job: { company: row.job.company, role_title: row.job.role_title, application_url: row.job.application_url,
      description: "Published description for " + row.canonical_key, requirements: ["Published requirement"],
      nice_to_have: [], deadline: "", language: "English", location: row.job.location, work_mode: row.job.work_mode } };
}

describe("R002 exact-job browser", () => {
  it("keeps all 75 jobs reachable, selects job 42 and routes only that key to Assisted", async () => {
    const rows = Array.from({length:75}, (_, i) => ({...job, canonical_key:"row-"+(i+1),
      job:{...baseJob, role_title:"Job "+(i+1), company:"Employer "+(i+1)}}));
    vi.mocked(getJobBrowserDetail).mockImplementation(async key => detail(rows.find(row => row.canonical_key === key)!));
    const choose = vi.fn();
    render(<SearchResultsPanel {...common} currentPage="jobs" data={{...general,available_count:75,all_jobs:rows}} onChooseFlow={choose}/>);
    expect(getJobBrowserDetail).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Load more jobs"}));
    fireEvent.click(screen.getByRole("button",{name:"View Job 42 at Employer 42"}));
    const pane = await screen.findByRole("region",{name:"Selected job details"});
    expect(within(pane).getByRole("heading",{name:"Job 42"})).toBeTruthy();
    expect(await within(pane).findByText("Published description for row-42")).toBeTruthy();
    expect(within(pane).getByText("Employer 42",{exact:false})).toBeTruthy();
    expect(within(pane).getByText("Published requirement")).toBeTruthy();
    expect(screen.getByRole("button",{name:"View Job 42 at Employer 42"}).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(within(pane).getByRole("button",{name:/^Apply$/}));
    fireEvent.click(within(pane).getByRole("button",{name:"Apply with AI"}));
    expect(choose).toHaveBeenCalledTimes(1);
    expect(choose).toHaveBeenCalledWith("row-42","assisted");
    expect(common.onPrepare).not.toHaveBeenCalled();
    fireEvent.click(within(pane).getByRole("button",{name:"Back to results"}));
    expect(screen.getByRole("button",{name:"View Job 42 at Employer 42"})).toBe(document.activeElement);
    expect(screen.getByText("Showing 60 of 75 matching jobs")).toBeTruthy();
  });

  it("rejects late details for a previous selection and fails closed on a newly closed job", async () => {
    const first = general.all_jobs[0], second = general.all_jobs[1];
    let resolve!: (value: JobBrowserDetail) => void;
    vi.mocked(getJobBrowserDetail).mockImplementation(key => key === first.canonical_key
      ? new Promise(r => { resolve = r; }) : Promise.resolve({...detail(second),source_current:false}));
    const choose = vi.fn();
    render(<SearchResultsPanel {...common} currentPage="jobs" data={general} onChooseFlow={choose}/>);
    fireEvent.click(screen.getByRole("button",{name:"View Junior Data Analyst at Example Oy"}));
    fireEvent.click(screen.getByRole("button",{name:"View Software Tester at Quality Oy"}));
    expect(await screen.findByText("This listing is no longer current.")).toBeTruthy();
    await act(async () => { resolve(detail(first)); });
    const pane = screen.getByRole("region",{name:"Selected job details"});
    expect(within(pane).queryByText("Published description for lever-analyst")).toBeNull();
    expect((within(pane).getByRole("button",{name:/^Apply$/}) as HTMLButtonElement).disabled).toBe(true);
    expect(choose).not.toHaveBeenCalled();
  });

  it("retries a failed read and does not expose a credentialed or executable employer link", async () => {
    const row = {...job,job:{...baseJob,application_url:"javascript:alert(1)"}};
    vi.mocked(getJobBrowserDetail).mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(detail(row));
    render(<SearchResultsPanel {...common} currentPage="jobs" data={{...general,all_jobs:[row]}} onChooseFlow={vi.fn()}/>);
    fireEvent.click(screen.getByRole("button",{name:"View Junior Data Analyst at Example Oy"}));
    fireEvent.click(await screen.findByRole("button",{name:"Retry job details"}));
    expect(await screen.findByText("Published description for lever-analyst")).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:/^Apply$/}));
    expect((screen.getByRole("button",{name:"Prepare for AutoApply"}) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("link",{name:/Job posting/})).toBeNull();
  });
});

describe("R003 server-paged General search", () => {
  const metadata: SearchResults = {...general,all_jobs:[],available_count:1200,general_paged:true};
  const page = (items: SearchJobCard[], next: string | null) => ({
    mode:"general" as const,items,next_cursor:next,has_more:Boolean(next),external_actions_authorized:false as const,
  });
  it("requests only 25 jobs, appends the next page, preserves exact selection and filters on the server", async () => {
    const first = Array.from({length:25},(_,i)=>({...job,canonical_key:"r003-"+i,job:{...baseJob,role_title:"Job "+i}}));
    const later = {...job,canonical_key:"r003-1199",job:{...baseJob,role_title:"Needle job 1199"}};
    vi.mocked(getJobDiscovery).mockImplementation(async (query,cursor) =>
      query.query === "needle" ? page([later],null) : cursor ? page([later],null) : page(first,"cursor-2"));
    vi.mocked(getJobBrowserDetail).mockImplementation(async key=>detail(first.find(row=>row.canonical_key===key)||later));
    const view=render(<SearchResultsPanel {...common} currentPage="jobs" data={metadata}/>);
    await screen.findByRole("button",{name:"View Job 0 at Example Oy"});
    expect(vi.mocked(getJobDiscovery).mock.calls[0][0].limit).toBe(25);
    fireEvent.click(screen.getByRole("button",{name:"View Job 0 at Example Oy"}));
    await screen.findByText("Published description for r003-0");
    fireEvent.click(screen.getByRole("button",{name:"Load more jobs"}));
    await screen.findByRole("button",{name:"View Needle job 1199 at Example Oy"});
    expect(screen.getByRole("region",{name:"Selected job details"})).toBeTruthy();
    expect(screen.getByRole("heading",{name:"Job 0"})).toBeTruthy();
    expect(vi.mocked(getJobDiscovery).mock.calls.slice(-1)[0]?.[1]).toBe("cursor-2");
    view.rerender(<SearchResultsPanel {...common} currentPage="jobs" data={metadata} search="needle"/>);
    await screen.findByRole("button",{name:"View Needle job 1199 at Example Oy"});
    expect(screen.queryByRole("button",{name:"View Job 0 at Example Oy"})).toBeNull();
    expect(vi.mocked(getJobDiscovery).mock.calls.slice(-1)[0]?.[0].query).toBe("needle");
    expect(vi.mocked(getJobDiscovery).mock.calls.slice(-1)[0]?.[1]).toBe("");
  });

  it("does not publish stale responses and retries without losing loaded rows",async()=>{
    let old!: (value: ReturnType<typeof page>)=>void;
    vi.mocked(getJobDiscovery).mockImplementationOnce(()=>new Promise(resolve=>{old=resolve;}))
      .mockResolvedValueOnce(page([general.all_jobs[1]],"next"))
      .mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(page([job],null));
    const view=render(<SearchResultsPanel {...common} currentPage="jobs" data={metadata}/>);
    await vi.waitFor(()=>expect(vi.mocked(getJobDiscovery)).toHaveBeenCalledTimes(1));
    view.rerender(<SearchResultsPanel {...common} currentPage="jobs" data={metadata} search="tester"/>);
    await screen.findByRole("button",{name:"View Software Tester at Quality Oy"});
    await act(async()=>{old(page([job],null));});
    expect(screen.queryByRole("button",{name:"View Junior Data Analyst at Example Oy"})).toBeNull();
    fireEvent.click(screen.getByRole("button",{name:"Load more jobs"}));
    fireEvent.click(await screen.findByRole("button",{name:"Retry loading more jobs"}));
    await screen.findByRole("button",{name:"View Junior Data Analyst at Example Oy"});
    expect(screen.getByRole("button",{name:"View Software Tester at Quality Oy"})).toBeTruthy();
  });
});
