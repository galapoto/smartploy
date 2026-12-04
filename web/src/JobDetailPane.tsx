import { useEffect, useState, type RefObject } from "react";
import { ArrowLeft, ArrowUpRight, ChevronDown, Target } from "lucide-react";
import { getJobBrowserDetail } from "./api";
import { listingObservationLabels, safeExternalJobUrl, sectorLabel, type DisplayMode } from "./lib";
import type { JobBrowserDetail, SearchJobCard } from "./types";

type ApplyMode = "manual" | "assisted" | "automatic";
type LoadState = { key: string; result: JobBrowserDetail | null; failed: boolean };

export default function JobDetailPane({item,titleRef,onBack,onChooseFlow,onPrepare,busy,displayMode}: {
  item: SearchJobCard; titleRef: RefObject<HTMLHeadingElement>; onBack: () => void;
  onChooseFlow?: (choice: ApplyMode) => void; onPrepare: () => void; busy: boolean; displayMode: DisplayMode;
}) {
  const [retry,setRetry] = useState(0);
  const [state,setState] = useState<LoadState | null>(null);
  const [showMethods,setShowMethods] = useState(false);
  const [showWhy,setShowWhy] = useState(false);
  const key = item.canonical_key;
  const {company,role_title,application_url,last_seen_at,source_current} = item.job;
  const requestKey = JSON.stringify([key,company,role_title,application_url,last_seen_at,source_current,retry]);
  useEffect(() => {
    const controller = new AbortController();
    setShowMethods(false);
    void getJobBrowserDetail(key,controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result.canonical_key !== key || result.job.company !== company || result.job.role_title !== role_title ||
          result.job.application_url !== application_url) {
        setState({key:requestKey,result:null,failed:true});
        return;
      }
      setState({key:requestKey,result,failed:false});
    }).catch(() => {
      if (!controller.signal.aborted) setState({key:requestKey,result:null,failed:true});
    });
    return () => controller.abort();
  },[key,company,role_title,application_url,requestKey]);
  const current = state?.key === requestKey ? state : null;
  const result = current?.result;
  const live = source_current === true && result?.source_current === true;
  const job = result?.job;
  const url = safeExternalJobUrl(application_url);
  const dates = listingObservationLabels(result?.posted_at ?? item.job.posted_at,
    result?.first_seen_at ?? item.job.first_seen_at,result?.last_seen_at ?? last_seen_at);
  function choose(mode: ApplyMode) {
    if (!live || busy || (mode === "automatic" && !url)) return;
    onChooseFlow?.(mode);
  }
  return <section className="jobs-browser-detail" aria-label="Selected job details">
    <button className="jobs-browser-back" type="button" onClick={onBack}><ArrowLeft size={16}/>Back to results</button>
    <div className="jobs-browser-heading">
      <span className="jobs-browser-avatar" aria-hidden="true">{(company || "J").slice(0,1).toUpperCase()}</span>
      <div><h3 ref={titleRef} tabIndex={-1}>{role_title}</h3>
        <p>{company || "Employer"} · {job?.location || item.job.location || "Location not specified"}</p></div>
    </div>
    <div className="jobs-browser-facts">
      <span>{dates.origin}</span><span>{dates.observation}</span><span>{sectorLabel(item.job.employer_sector)}</span>
      {item.job.work_mode && item.job.work_mode !== "review" ? <span>{item.job.work_mode}</span> : null}
      {item.job.source_attribution ? <span>{item.job.source_attribution}</span> : null}
      {item.job.opportunity_kind && item.job.opportunity_kind !== "job" ? <span>{item.job.opportunity_kind === "internship" ? "Internship" : item.job.opportunity_kind === "traineeship" ? "Traineeship" : "Graduate role"}</span> : null}
    </div>
    {dates.caution ? <p className="jobs-browser-note" role="note">{dates.caution}</p> : null}
    {source_current === false || result?.source_current === false ? <p role="status" className="jobs-browser-note">This listing is no longer current.</p> : null}
    <div className="jobs-browser-actions">
      {onChooseFlow ? <button type="button" className="jobs-browser-primary"
        disabled={!live || busy} aria-expanded={live && showMethods}
        onClick={()=>setShowMethods(value=>!value)}>Apply <ChevronDown size={16}/></button>
        : <button type="button" className="jobs-browser-primary" disabled={!live || busy}
          onClick={()=>{if(live && !busy)onPrepare();}}>Prepare documents</button>}
      {url ? <a className="jobs-browser-source" href={url} target="_blank" rel="noopener noreferrer">Job posting <ArrowUpRight size={16}/></a>
        : <span className="jobs-browser-note">Employer link unavailable — verify with the source.</span>}
    </div>
    {showMethods && live && onChooseFlow ? <div className="jobs-browser-methods" role="group" aria-label="Application methods">
      <button type="button" disabled={busy} onClick={()=>choose("manual")}>Apply manually</button>
      <button type="button" disabled={busy} onClick={()=>choose("assisted")}>Apply with AI</button>
      <button type="button" disabled={busy || !url} onClick={()=>choose("automatic")}>Prepare for AutoApply</button>
      <small>Choose a method. Nothing is submitted by opening an application.</small>
    </div> : null}
    {!current ? <p role="status">Loading job details…</p> : current.failed ? <div className="jobs-browser-note" role="status">
      <p>Job details could not be verified. Retry before applying.</p>
      <button type="button" className="jobs-browser-source" onClick={()=>setRetry(value=>value+1)}>Retry job details</button>
    </div> : job ? <>
      <div className="jobs-browser-content"><h4>About the job</h4>
        <p className="jobs-browser-description">{job.description || "No description was supplied by this source. Read the original posting."}</p>
        {job.requirements.length ? <><h4>Requirements</h4><ul>{job.requirements.map((value,i)=><li key={i}>{value}</li>)}</ul></> : null}
        {job.nice_to_have.length ? <><h4>Preferred qualifications</h4><ul>{job.nice_to_have.map((value,i)=><li key={i}>{value}</li>)}</ul></> : null}
        {job.deadline ? <p><strong>Application deadline:</strong> {job.deadline}</p> : null}
        {job.language ? <p><strong>Listed language:</strong> {job.language}</p> : null}
      </div>
    </> : null}
    {typeof item.preference_score === "number" ? <div className="jobs-browser-match">
      <strong><Target size={16}/> {item.preference_score}% search match</strong>
      {displayMode === "heatmap" ? <meter min={0} max={100} value={Math.max(0,Math.min(100,item.preference_score))} aria-label="Search match"/> : null}
      <button type="button" aria-expanded={showWhy} className="jobs-browser-source" onClick={()=>setShowWhy(value=>!value)}>{showWhy ? "Hide explanation" : "Why shown"}</button>
      {showWhy ? <div>
        {item.reasons.length ? <ul>{item.reasons.map((value,i)=><li key={i}>{value}</li>)}</ul> : <p>Few stated criteria align with the available details.</p>}
        {item.unknown_fields.length ? <p>Not verified from the posting: {item.unknown_fields.join("; ")}.</p> : null}
        {item.mismatched_fields?.length ? <p>Differences from your preferences: {item.mismatched_fields.join("; ")}.</p> : null}
        <small>A search match is not a verified skills or eligibility assessment.</small>
      </div> : null}
    </div> : null}
  </section>;
}
