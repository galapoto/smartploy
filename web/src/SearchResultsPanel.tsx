import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, Globe2, MapPin, Search, SlidersHorizontal, Target } from "lucide-react";
import type { SearchResults, SearchJobCard, GeneralJobQuery } from "./types";
import { getJobDiscovery } from "./api";
import JobDetailPane from "./JobDetailPane";
import "./jobs-browser.css";
import { listingObservationLabels, safeExternalJobUrl, scoreBand, sectorLabel, type SectorFilter, type DisplayMode } from "./lib";

function JobCard(props: {
  item: SearchJobCard; displayMode: DisplayMode; busy: boolean; onPrepare: () => void;
  onChooseFlow?: (mode: "manual" | "assisted" | "automatic") => void;
}) {
  const { item } = props;
  const [showWhy, setShowWhy] = useState(false);
  const job = item.job;
  const hasScore = typeof item.preference_score === "number";
  const sourceDates = listingObservationLabels(job.posted_at, job.first_seen_at, job.last_seen_at);
  const postingUrl = safeExternalJobUrl(job.application_url);
  return <article className="job-item search-result-card">
    <div className="job-avatar" aria-hidden="true">{(job.company || "J").slice(0,1).toUpperCase()}</div>
    <div className="job-details">
      <div className="job-title-line">
        <h3>{job.role_title}</h3>
        {hasScore ? <span className={"score-chip " + scoreBand(item.preference_score ?? 0)}>
          <Target size={13}/> {item.preference_score}% search match
        </span> : null}
      </div>
      <p className="job-byline"><strong>{job.company || "Employer"}</strong>
        {job.location ? <span><MapPin size={13}/>{job.location}</span> : null}
        {job.work_mode && job.work_mode !== "review" ? <span>{job.work_mode}</span> : null}
      </p>
      <div className="job-meta">
        <span className="quiet-chip">{item.lane === "all" ? "General listing" :
          item.lane === "recommended" ? "Matches search targets" : "Explore another role"}</span>
        <span>{sectorLabel(job.employer_sector)}</span>
        {job.opportunity_kind && job.opportunity_kind !== "job" ?
          <span className="quiet-chip">{job.opportunity_kind === "internship" ?
            "Internship" : job.opportunity_kind === "traineeship" ?
            "Traineeship" : "Graduate role"}</span> : null}
        <span>{sourceDates.origin}</span>
        <span>{sourceDates.observation}</span>
        {sourceDates.caution ? <span role="note" className="source-observation-caution">{sourceDates.caution}</span> : null}
        {job.source_attribution ? <span>· {job.source_attribution}</span> : null}
      </div>
      {hasScore && props.displayMode === "heatmap" ? <div
        className={"match-meter " + scoreBand(item.preference_score ?? 0)}>
        <span style={{width: Math.min(100, Math.max(0, item.preference_score ?? 0)) + "%"}} />
      </div> : null}
      {hasScore && showWhy ? <div className="job-expanded">
        <strong>Why this was shown</strong>
        {item.reasons.length ? <ul>{item.reasons.map((text) => <li key={text}>{text}</li>)}</ul>
        : <p>Few stated criteria align with the details available in this job.</p>}
        {item.unknown_fields.length ? <p className="muted">Not verified from the posting: {item.unknown_fields.join("; ")}.</p> : null}
        {item.mismatched_fields?.length ? <p className="muted">Differences from your preferences: {item.mismatched_fields.join("; ")}.</p> : null}
        <small>A search match is not a verified skills or eligibility assessment.</small>
      </div> : null}
    </div>
    <div className="job-buttons">
      {hasScore ? <button type="button" className="text-btn" onClick={() => setShowWhy(!showWhy)}>
        {showWhy ? "Hide explanation" : "Why shown"} <ChevronDown size={13}/>
      </button> : null}
      {postingUrl ? <a href={postingUrl} className="outline-btn compact"
        target="_blank" rel="noopener noreferrer">Job posting <ArrowUpRight size={14}/></a> :
        <span className="muted">Employer link unavailable — verify with the source.</span>}
      {props.onChooseFlow ? <>
        <button type="button" className="navy-btn compact"
          onClick={() => props.onChooseFlow?.("manual")} disabled={!job.source_current}>
          Apply manually <ArrowRight size={15}/>
        </button>
        <button type="button" className="outline-btn compact"
          onClick={() => props.onChooseFlow?.("assisted")} disabled={!job.source_current}>
          Apply with AI <ArrowRight size={15}/>
        </button>
        <button type="button" className="outline-btn compact"
          onClick={() => props.onChooseFlow?.("automatic")}
          disabled={!job.source_current || !postingUrl}
          title="Prepares the reviewed application; browser filling starts only after a verified executor is connected">
          Prepare for AutoApply <ArrowRight size={15}/>
        </button>
      </> : <button type="button" className="outline-btn compact"
        aria-label={"Prepare documents for " + job.role_title}
        onClick={props.onPrepare} disabled={props.busy || !job.source_current}>
        {props.busy ? "Opening…" : "Prepare documents"} <ArrowRight size={15}/>
      </button>}
    </div>
  </article>;
}

type GeneralPages = {
  scope: string; items: SearchJobCard[]; cursor: string | null;
  status: "loading" | "ready" | "failed" | "loading_more" | "more_failed";
};

function useGeneralPages(enabled: boolean, query: GeneralJobQuery, data: SearchResults | null) {
  const scope = JSON.stringify(query);
  const [page,setPage] = useState<GeneralPages | null>(null);
  const [retry,setRetry] = useState(0);
  const operation = useRef<{controller:AbortController; busy:boolean} | null>(null);
  useEffect(()=>{
    if (!enabled) return;
    const controller = new AbortController();
    const active = {controller,busy:true};
    operation.current=active;
    setPage({scope,items:[],cursor:null,status:"loading"});
    // Let typing coalesce; superseded requests are cancelled, never published.
    const timer = window.setTimeout(()=>{
      void getJobDiscovery(JSON.parse(scope) as GeneralJobQuery,"",controller.signal).then(result=>{
        if (controller.signal.aborted || operation.current !== active) return;
        setPage({scope,items:result.items,cursor:result.has_more?result.next_cursor:null,status:"ready"});
      }).catch(()=>{
        if (!controller.signal.aborted && operation.current === active)
          setPage({scope,items:[],cursor:null,status:"failed"});
      }).finally(()=>{active.busy=false;});
    },120);
    return ()=>{window.clearTimeout(timer);controller.abort();};
  },[enabled,scope,retry,data]);
  const current = enabled && page?.scope === scope ? page : null;
  const more = () => {
    const active=operation.current;
    if (!enabled || !current?.cursor || !active || active.busy || active.controller.signal.aborted) return;
    active.busy=true;
    const cursor=current.cursor;
    setPage({...current,status:"loading_more"});
    void getJobDiscovery(JSON.parse(scope) as GeneralJobQuery,cursor,active.controller.signal).then(result=>{
      if (active.controller.signal.aborted || operation.current !== active) return;
      const known=new Map(current.items.map(row=>[row.canonical_key,row]));
      for (const row of result.items) known.set(row.canonical_key,row);
      setPage({scope,items:[...known.values()],cursor:result.has_more?result.next_cursor:null,status:"ready"});
    }).catch(()=>{
      if (!active.controller.signal.aborted && operation.current===active) setPage({...current,status:"more_failed"});
    }).finally(()=>{active.busy=false;});
  };
  return {current,more,retry:()=>setRetry(value=>value+1)};
}

export default function SearchResultsPanel(props: {
  data: SearchResults | null;
  search: string;
  sector: SectorFilter;
  onSector: (value: SectorFilter) => void;
  view: "top" | "possible";
  onView: (value: "top" | "possible") => void;
  displayMode: DisplayMode;
  onToggleDisplay: () => void;
  currentPage: "dashboard" | "jobs";
  loading?: boolean;
  onRetry?: () => void;
  busyKey: string;
  onPrepare: (canonicalKey: string) => void;
  onChooseFlow?: (canonicalKey: string, mode: "manual" | "assisted" | "automatic") => void;
  onAllJobs: () => void;
  onChangeCriteria: () => void;
  onChangeMode: (value: "personalized" | "general") => void;
  autoDraftEnabled?: boolean;
  autoDraftWorkerStatus?: "not_configured" | "registered" | "degraded";
  autoDraftBusy?: boolean;
  onAutoDraft?: () => void;
}) {
  const data = props.data;
  const general = data?.mode === "general";
  // General browsing defaults to career-relevant job titles. All
  // occupations remain available without touching the stored source jobs.
  const [careerFocus, setCareerFocus] = useState<"it_planning" | "all">("it_planning");
  const [levelFocus, setLevelFocus] = useState<"junior_unspecified" | "all">("junior_unspecified");
  const [kindFocus, setKindFocus] = useState<"all" | "early_career" | "jobs">("all");
  const serverGeneral = general && data?.general_paged === true;
  const pages = useGeneralPages(serverGeneral,{
    query:props.search.trim(),location:"",sector:props.sector,career:careerFocus,
    experience:levelFocus,kind:kindFocus,limit:props.currentPage === "jobs" ? 25 : 8,
  },data);
  const all = general ? data?.all_jobs || [] :
    props.view === "top" ? data?.recommendations || [] : data?.broader || [];
  const rows = useMemo(() => {
    const query = props.search.toLocaleLowerCase().trim();
    return all.filter((item) => {
      const sector = item.job.employer_sector || "unknown";
      if (props.sector !== "all" && sector !== props.sector) return false;
      // Published title only: a delivery driver mentioning apps or data
      // in the description is not a relevant technical vacancy.
      if (general && careerFocus === "it_planning" &&
          !["it_data", "planning"].includes(item.job.career_area || "other")) return false;
      // Never infer a junior level from an absent experience label.
      if (general && levelFocus === "junior_unspecified" &&
          item.job.title_experience === "senior") return false;
      // Trainee/graduate labels use published title or ATS employmentType,
      // never user profile or speculative text from the description.
      if (general && kindFocus === "early_career" &&
          !["traineeship", "internship", "graduate"].includes(item.job.opportunity_kind || "job")) return false;
      if (general && kindFocus === "jobs" &&
          item.job.opportunity_kind && item.job.opportunity_kind !== "job") return false;
      return !query || [item.job.role_title, item.job.company, item.job.location].some(
        (field) => (field || "").toLocaleLowerCase().includes(query)
      );
    });
  }, [all, props.sector, props.search, general, careerFocus, levelFocus, kindFocus]);
  const [visibleLimit, setVisibleLimit] = useState(30);
  useEffect(() => { setVisibleLimit(30); },
    [props.currentPage, props.search, props.sector, props.view, general, careerFocus, levelFocus, kindFocus]);
  const shown = serverGeneral ? pages.current?.items || [] : rows.slice(0, props.currentPage === "dashboard" ? 8 : visibleLimit);
  const pageStatus = pages.current?.status ?? "loading";
  const scope = JSON.stringify([props.currentPage, props.search, props.sector, props.view, data?.mode, careerFocus, levelFocus, kindFocus]);
  const [selection, setSelection] = useState<{key:string; scope:string} | null>(null);
  const selected = selection?.scope === scope ? shown.find(item => item.canonical_key === selection.key) : undefined;
  const returnRow = useRef<HTMLButtonElement | null>(null);
  const returnScroll = useRef(0);
  const restore = useRef(false);
  const detailTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => { setSelection(null); }, [scope]);
  useLayoutEffect(() => {
    if (selected && window.matchMedia?.("(max-width: 1050px)").matches) {
      detailTitle.current?.focus({preventScroll:true});
      const detail = detailTitle.current?.closest(".jobs-browser-detail");
      if (detail) {
        const header = document.querySelector(".site-header");
        const headerHeight = header?.getBoundingClientRect().height ?? 0;
        window.scrollTo({top:Math.max(0,window.scrollY + detail.getBoundingClientRect().top - headerHeight - 8),behavior:"instant"});
      }
    } else if (!selected && restore.current) {
      restore.current = false;
      returnRow.current?.focus({preventScroll:true});
      if (window.matchMedia?.("(max-width: 1050px)").matches) window.scrollTo(0,returnScroll.current);
    }
  }, [selected?.canonical_key]);
  const backToResults = () => { restore.current = true; setSelection(null); };
  const fullBrowser = props.currentPage === "jobs";

  if (!data && props.loading !== undefined) return <section className="panel jobs-panel">
    <h2>{props.loading ? "Loading jobs…" : "Job results unavailable"}</h2>
    <p role="status">{props.loading ? "You can keep using your workspace." : "Try loading your jobs again."}</p>
    {!props.loading && props.onRetry ? <button type="button" className="secondary-btn" onClick={props.onRetry}>Retry jobs</button> : null}
  </section>;
  return <section className={"panel jobs-panel" + (fullBrowser ? " jobs-browser-panel" : "")}>
    <div className="panel-heading">
      <div>
        <p className="section-kicker">{general ? "EXPLORE FINLAND" : "PERSONALIZED DISCOVERY"}</p>
        <h2>{props.currentPage === "jobs" ? general ? "IT, data & planning jobs in Finland" : "Opportunities for your goals" :
          general ? "IT & planning opportunities across Finland" : "Recommended opportunities"}</h2>
        <p>{general ? "Browse published vacancies across Finland by career category and experience level. No private profiling." :
          "Ranked by the search criteria you chose — not a verified qualification score."}</p>
      </div>
      {props.currentPage === "dashboard" ? <button className="text-link" onClick={props.onAllJobs} type="button">
        View all jobs <ArrowRight size={15}/></button> : null}
    </div>
    {!general && props.autoDraftEnabled && props.onAutoDraft ? <div className="studio-packet-fallback"
      aria-label="Automatic application drafts">
      <strong>IT job shortlist is on</strong>
      {props.autoDraftWorkerStatus === "registered" ? <p>
        A background draft task is registered on this server. It can prepare private matched drafts
        while your browser is closed, subject to worker health and your approved CV evidence.
        No employer application is submitted automatically.
      </p> : props.autoDraftWorkerStatus === "degraded" ? <p role="status">
        Background job preparation has reported failures. Some accounts may not have been checked.
        You can still run an immediate private scan; no employer application is submitted automatically.
      </p> : <p role="status">
        You opted into local application drafts, but background scheduling is not confirmed on this
        server. Automatic checks should not be assumed to run with your browser closed.
        You can still prepare matching private drafts now.
      </p>}
      <button type="button" className="secondary-btn" disabled={props.autoDraftBusy}
        onClick={props.onAutoDraft}>
        {props.autoDraftBusy ? "Checking matches…" : "Find and prepare matching drafts now"}
      </button>
    </div> : null}
    <div className="search-mode-bar" role="group" aria-label="Search experience">
      <div className="search-mode-choices">
        <button type="button" className={!general ? "active" : ""} aria-pressed={!general}
          onClick={() => props.onChangeMode("personalized")}><SlidersHorizontal size={15}/> Personalized</button>
        <button type="button" className={general ? "active" : ""} aria-pressed={general}
          onClick={() => props.onChangeMode("general")}><Globe2 size={15}/> General search</button>
      </div>
      <button type="button" className="text-link" onClick={props.onChangeCriteria}>
        <SlidersHorizontal size={15}/> Edit criteria
      </button>
    </div>
    <div className="job-filter-bar">
      {!general ? <div className="tabs" role="group" aria-label="Match lists">
        <button type="button" className={props.view === "top" ? "active" : ""} aria-pressed={props.view === "top"}
          onClick={() => props.onView("top")}>Recommended ({data?.recommendations.length || 0})</button>
        <button type="button" className={props.view === "possible" ? "active" : ""} aria-pressed={props.view === "possible"}
          onClick={() => props.onView("possible")}>Explore more ({data?.broader.length || 0})</button>
      </div> : <div className="general-job-count">
        <Search size={15}/> {data?.available_count ?? 0} current job listings
      </div>}
      <div className="filter-right">
        {general ? <><select aria-label="Career focus" value={careerFocus}
          onChange={(event) => setCareerFocus(event.target.value as "it_planning" | "all")}>
          <option value="it_planning">IT, data & planning</option>
          <option value="all">All occupations</option>
        </select>
        <select aria-label="Experience focus" value={levelFocus}
          onChange={(event) => setLevelFocus(event.target.value as "junior_unspecified" | "all")}>
          <option value="junior_unspecified">Junior + level unspecified</option>
          <option value="all">All experience levels</option>
        </select>
        <select aria-label="Opportunity type" value={kindFocus}
          onChange={(event) => setKindFocus(event.target.value as "all" | "early_career" | "jobs")}>
          <option value="all">Jobs and traineeships</option>
          <option value="early_career">Trainee, internship & graduate</option>
          <option value="jobs">Regular jobs</option>
        </select></> : null}
        <select aria-label="Employer sector" value={props.sector}
          onChange={(event) => props.onSector(event.target.value as SectorFilter)}>
          <option value="all">All sectors</option><option value="public">Public</option>
          <option value="private">Private</option><option value="unknown">Other</option>
        </select>
        {!general ? <button type="button" className="icon-btn" aria-label="Toggle score heatmap"
          onClick={props.onToggleDisplay}><Target size={18}/></button> : null}
      </div>
    </div>
    {general ? <p className="muted" role="status">
      {serverGeneral ? `${shown.length} matching jobs loaded.` : `Showing ${rows.length} of ${data?.available_count ?? 0} current listings.`}
      {careerFocus === "it_planning" ? " Unrelated driving and other titles are hidden in this view, not deleted." : " All occupations selected."}
      {levelFocus === "junior_unspecified" ? " Senior-labelled titles are hidden; missing experience labels are not treated as verified junior jobs." : ""}
    </p> : null}
    <div className={fullBrowser ? "jobs-browser" + (selected ? " has-selection" : "") : ""}>
      <div className={fullBrowser ? "jobs-browser-list" : "job-list"} aria-label={fullBrowser ? "Job results" : undefined}>
      {fullBrowser ? shown.map(item => {
        const job = item.job;
        const dates = listingObservationLabels(job.posted_at,job.first_seen_at,job.last_seen_at);
        return <button type="button" className="jobs-browser-row" key={item.canonical_key}
          aria-label={"View " + job.role_title + " at " + (job.company || "Employer")}
          aria-pressed={selected?.canonical_key === item.canonical_key}
          onClick={event => {
            returnRow.current=event.currentTarget; returnScroll.current=window.scrollY;
            setSelection({key:item.canonical_key,scope});
          }}>
          <span className="jobs-browser-avatar" aria-hidden="true">{(job.company || "J").slice(0,1).toUpperCase()}</span>
          <span className="jobs-browser-row-copy">
            <strong>{job.role_title}</strong>
            <span>{job.company || "Employer"}</span>
            <small>{[job.location,job.work_mode !== "review" ? job.work_mode : ""].filter(Boolean).join(" · ") || "Location not specified"}</small>
            <small>{dates.origin}{job.source_current ? "" : " · Not current"}</small>
            <small>{item.lane === "all" ? "General listing" : typeof item.preference_score === "number" ? item.preference_score + "% search match" : "Explore another role"}</small>
          </span>
          {selected?.canonical_key === item.canonical_key ? <Check size={18} className="jobs-browser-selected" aria-hidden="true"/> : null}
        </button>;
      }) : shown.map((item) => <JobCard key={item.canonical_key} item={item}
        displayMode={props.displayMode}
        busy={props.busyKey === item.canonical_key}
        onPrepare={() => props.onPrepare(item.canonical_key)}
        onChooseFlow={props.onChooseFlow ? (mode) => props.onChooseFlow!(item.canonical_key, mode) : undefined}/>)}
      {serverGeneral && pageStatus === "loading" ? <p role="status" className="muted">Loading matching jobs…</p> : null}
      {serverGeneral && pageStatus === "failed" ? <div className="empty-state">
        <h3>Job search unavailable</h3><button type="button" className="secondary-btn" onClick={pages.retry}>Retry job search</button>
      </div> : null}
      {!shown.length && (!serverGeneral || pageStatus === "ready") ? <div className="empty-state">
        <BriefcaseBusiness size={30}/>
        <h3>{general ? "No jobs for these filters" : props.view === "top" ?
          "No recommended roles in the current sources yet" : "No more jobs for these filters"}</h3>
        <p>{general ? "Try All occupations, All experience levels, another keyword or employer sector. Additional sources may require authorization." :
          "Adjust your titles, location, language or filters in Settings. You can also explore every current job with General search."}</p>
        <button type="button" className="secondary-btn" onClick={props.onChangeCriteria}>
          Adjust search criteria <ArrowRight size={15}/>
        </button>
      </div> : null}
      {!serverGeneral && props.currentPage === "jobs" && rows.length > 30 ? <p className="muted" role="status">Showing {shown.length} of {rows.length} matching jobs</p> : null}
      {!serverGeneral && props.currentPage === "jobs" && shown.length < rows.length ? <button type="button" className="secondary-btn search-more"
        onClick={() => setVisibleLimit(limit => limit + 30)}>Load more jobs</button> : null}
      {serverGeneral && props.currentPage === "jobs" && pages.current?.cursor ? <button type="button"
        className="secondary-btn search-more" disabled={pageStatus === "loading_more"} onClick={pages.more}>
        {pageStatus === "loading_more" ? "Loading more jobs…" : pageStatus === "more_failed" ? "Retry loading more jobs" : "Load more jobs"}</button> : null}
      {serverGeneral && props.currentPage === "dashboard" && pages.current?.cursor ? <button type="button"
        className="secondary-btn search-more" onClick={props.onAllJobs}>See all jobs <ArrowRight size={15}/></button> : null}
      {!serverGeneral && props.currentPage === "dashboard" && rows.length > 8 ? <button type="button"
        className="secondary-btn search-more" onClick={props.onAllJobs}>
        See all {rows.length} jobs <ArrowRight size={15}/>
      </button> : null}
      </div>
      {fullBrowser && shown.length ? selected ? <JobDetailPane key={selected.canonical_key}
        item={selected} titleRef={detailTitle} onBack={backToResults}
        displayMode={props.displayMode} busy={props.busyKey === selected.canonical_key}
        onPrepare={() => props.onPrepare(selected.canonical_key)}
        onChooseFlow={props.onChooseFlow ? choice => props.onChooseFlow!(selected.canonical_key,choice) : undefined}/>
        : <div className="jobs-browser-placeholder"><BriefcaseBusiness size={26} aria-hidden="true"/>
          <h3>Select a job</h3><p>Read the posting and choose how to apply.</p></div> : null}
    </div>
    {general ? <section className="studio-packet-fallback" aria-label="Additional Finland job sources">
      <strong>Explore more Finland-wide vacancies</strong>
      <p>When the official KEHA connector is enabled, successfully imported Työmarkkinatori jobs
        are already counted in SmartPloy's listings. The links below open independent searches
        on Duunitori, Työmarkkinatori and LinkedIn; visiting them does not import more jobs
        or submit an application.</p>
      <div className="row-actions">
        <a href="https://duunitori.fi/tyopaikat?haku=data%20engineer" target="_blank"
          rel="noopener noreferrer" className="text-link">Duunitori <ArrowUpRight size={15}/></a>
        <a href="https://tyomarkkinatori.fi/henkiloasiakkaat/avoimet-tyopaikat" target="_blank"
          rel="noopener noreferrer" className="text-link">Työmarkkinatori <ArrowUpRight size={15}/></a>
        <a href="https://www.linkedin.com/jobs/search/?keywords=junior%20data%20engineer&location=Finland"
          target="_blank" rel="noopener noreferrer" className="text-link">LinkedIn <ArrowUpRight size={15}/></a>
      </div>
    </section> : null}

  </section>;
}
