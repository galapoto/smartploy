import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, CheckCircle2,
  ChevronRight, Clock3, Database, Download, FileCheck2, FileText, Globe2,
  LayoutDashboard, ListFilter, LockKeyhole, MapPin, Menu, Moon, Plus, RefreshCw, Sun,
  Search, Settings2, ShieldCheck, Sparkles, Target, Trash2, UploadCloud,
  WandSparkles, X, PanelLeftClose, PanelLeftOpen, ChartNoAxesColumn, AlertCircle, UserRound, type LucideIcon
} from "lucide-react";
import {
  addManualJob, approveFact, createFact, deleteCV, deleteFact, deletePrivateSavedJob, getApplications,
  getCV, getDashboard, getHealth, getJobs, getPrivateSavedJobs, getProfileFacts, getSession,
  startApplicationWorkspace, uploadCV, saveCVEditor, restoreCVEditor, getJobAIConsents, getJobAIConsentEvents,
  grantJobAIConsent, revokeJobAIConsent,
  getSearchPreferences, updateSearchPreferences, getSearchResults, getLocalAIStatus,
  prepareMyMatchingDrafts, saveProfessionalProfile, deleteProfessionalProfile, type AutoDraftResult
} from "./api";
import {
  filterBySector, formatState, queueLabel, relativeFreshness, safeExternalJobUrl, scoreBand,
  sectorLabel, type DisplayMode, type SectorFilter
} from "./lib";
import ApplicationStudio from "./ApplicationStudio";
import MasterCVEditor from "./MasterCVEditor";
import ProfessionalProfile from "./ProfessionalProfile";
import ApplicationJourney from "./ApplicationJourney";
import { describeAutoApplyBatchIssue } from "./autoapply_batch_errors";
import { pinnedJobForCV } from "./autoapplyShortlist";
import StartChoices from "./StartChoices";
import ReleaseStatus from "./ReleaseStatus";
import SearchSetup from "./SearchSetup";
import SearchResultsPanel from "./SearchResultsPanel";
import TrainingProgramsPanel from "./TrainingProgramsPanel";
import BrandMark from "./BrandMark";
import SignIn from "./SignIn";
import { useSmartployTheme } from "./theme";
import AIConsentSettings from "./AIConsentSettings";
import type {
  ApplicationRecord, CandidateFact, CVDocument, Dashboard, HealthResponse,
  ManualJobPayload, PrivateSavedJob, RankingCard, SavedJob, SessionInfo,
  SearchPreferences, SearchPreferencesUpdate, SearchResults, LocalAIStatus,
  JobAIProcessingConsent, JobAIProcessingConsentEvent,
  ApplicationFlowMode, AutoApplyBatchOutcome
} from "./types";

type Page = "dashboard" | "apply" | "jobs" | "training" | "applications" | "profile" | "professional" | "tools" | "insights" | "sources" | "settings";
type MatchView = "top" | "possible";

const NAV: Array<{ id: Page; label: string; icon: LucideIcon }> = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  { id: "jobs", label: "Find jobs", icon: Search },
  { id: "apply", label: "Apply for jobs", icon: FileCheck2 },
  { id: "applications", label: "My applications", icon: FileText },
  { id: "profile", label: "My CV & documents", icon: FileCheck2 },
  { id: "professional", label: "Professional profile", icon: UserRound },
  { id: "training", label: "Training & traineeships", icon: BriefcaseBusiness },
  { id: "tools", label: "CV & AI tools", icon: Sparkles },
  { id: "insights", label: "Career insights", icon: ChartNoAxesColumn },
  { id: "sources", label: "Job sources", icon: Database },
  { id: "settings", label: "Advanced settings", icon: Settings2 }
];

const FACT_TYPES: Array<{ value: string; label: string }> = [
  { value: "identity", label: "Full name" }, { value: "contact", label: "Contact" },
  { value: "email", label: "Email address" }, { value: "phone", label: "Phone number" },
  { value: "linkedin", label: "LinkedIn profile URL" }, { value: "github", label: "GitHub profile URL" },
  { value: "skill", label: "Skill" }, { value: "experience", label: "Experience" },
  { value: "education", label: "Education" }, { value: "language", label: "Language" },
  { value: "certification", label: "Certification" }, { value: "project", label: "Project" },
  { value: "location", label: "Location" }, { value: "work_authorization", label: "Work authorization" },
  { value: "domain", label: "Industry" }, { value: "preference", label: "Preference" }
];

function cx(...parts: Array<string | undefined | false>): string {
  return parts.filter(Boolean).join(" ");
}

/** Only actual case creations are counted; a draft is never an employer send. */
/** Only use a newly created private kit supplied by the same-account scan.
 * A legacy or inconsistent response never guesses an older draft from the
 * workspace listing. The original Application Studio rechecks ownership.
 */
function firstNewAutoDraftWorkspace(result: AutoDraftResult): string {
  const ids = result.created_workspace_ids;
  if (result.created < 1 || !Array.isArray(ids) ||
      ids.length !== result.created ||
      new Set(ids).size !== ids.length ||
      !ids.every((id) => typeof id === "string" && /^kit-[0-9a-f]{30}$/.test(id))) {
    return "";
  }
  return ids[0];
}

function agentTrackingNotice(result: AutoDraftResult): string {
  const started = result.agents_started || 0;
  const already = result.agents_already_present || 0;
  const unavailable = result.agents_unavailable || 0;
  if (!started && !already && !unavailable) return "";
  return " " + started + " new private application agent(s), " +
    already + " existing agent(s), " + unavailable +
    " agent(s) unavailable. In-app reminders need an independently enabled worker; no employer was contacted.";
}

function Empty(props: { title: string; description: string; action?: string; onAction?: () => void; icon?: LucideIcon }) {
  const Icon = props.icon ?? BriefcaseBusiness;
  return (
    <div className="empty-state">
      <span className="empty-art"><Icon size={27} strokeWidth={1.6} /></span>
      <h3>{props.title}</h3>
      <p>{props.description}</p>
      {props.action && props.onAction ? (
        <button className="secondary-btn" type="button" onClick={props.onAction}>{props.action} <ArrowRight size={15} /></button>
      ) : null}
    </div>
  );
}

function Stat(props: { label: string; value: number; note: string; icon: LucideIcon; tone: string; onClick: () => void }) {
  const Icon = props.icon;
  return (
    <button className="stat-card" type="button" onClick={props.onClick}>
      <span className={cx("stat-icon", props.tone)}><Icon size={20} /></span>
      <span className="stat-copy"><span className="stat-label">{props.label}</span><strong>{props.value}</strong><small>{props.note}</small></span>
      <ChevronRight className="stat-arrow" size={17} />
    </button>
  );
}

function Tool(props: { title: string; description: string; icon: LucideIcon; ready: boolean; onClick: () => void }) {
  const Icon = props.icon;
  return <button className="tool-tile" type="button" onClick={props.onClick}>
    <span className="tool-icon"><Icon size={20} /></span>
    <span className="tool-copy"><strong>{props.title}</strong><small>{props.description}</small></span>
    <span className={cx("tool-indicator", props.ready ? "ready" : "pending")}>{props.ready ? "Open" : "Setup"}</span>
    <ChevronRight size={15} className="muted-icon" />
  </button>;
}

/** Require a server-issued stable identity, never an email-only fallback. */
function sessionIdentity(who: SessionInfo): string {
  const subject = (who.user_id || who.profile_id || who.subject_fingerprint || "").trim();
  if (!who.authenticated || !subject) {
    throw new Error("Authenticated account identity is unavailable. Sign in again.");
  }
  return JSON.stringify([subject, who.auth_source || ""]);
}

/** User-facing API mutations must never publish another account's response. */
class PrivateActionIdentityChanged extends Error {}

function FinlandPageIdentity({ compact = false }: { compact?: boolean }) {
  return <div className={cx("sp99-identity", compact && "compact")} role="group"
      aria-label="SmartPloy complete page logo">
    <div className="sp99-identity-lockup">
      <BrandMark className="sp99-identity-mark" />
      <div className="sp99-identity-text">
        <strong>SmartPloy</strong>
        <small>JOB INTELLIGENCE</small>
      </div>
    </div>
    <p>Build a stronger application, one clear step at a time.</p>
  </div>;
}

/**
 * A lightweight, non-private shell is immediately available while the
 * signed-in API identity is verified. Never guess applicant data or mount
 * private workspace tools before the server confirms the account.
 *
 * Structural reference: Komplyint's persistent mobile brand / navigation
 * hierarchy. No Komplyint source or assets are copied.
 */
function StartupShell(props: {
  page: Page;
  loading: boolean;
  error: string;
  theme: "light" | "dark";
  onTheme: () => void;
  onNavigate: (page: Page) => void;
  onRetry: () => void;
}) {
  const requested = NAV.find((item) => item.id === props.page)?.label ?? "Home";
  return <div className="sp-boot">
    <a className="skip-to-content" href="#smartploy-main">Skip to main content</a>
    <header className="sp-boot-header">
      <button className="sp-boot-brand" type="button"
        aria-label="Go to start page" onClick={() => props.onNavigate("dashboard")}>
        <BrandMark className="sp-boot-logo" />
        <span><strong>SmartPloy</strong></span>
      </button>
      <button className="sp-boot-theme" type="button" onClick={props.onTheme}
        aria-label={props.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
        {props.theme === "dark" ? <Sun size={19} aria-hidden="true" /> :
          <Moon size={19} aria-hidden="true" />}
      </button>
    </header>
    <main id="smartploy-main" className="sp-boot-main" tabIndex={-1}>
      <nav className="sp-boot-nav" aria-label="Workspace navigation while connecting">
        {NAV.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return <button type="button" key={item.id}
            aria-current={props.page === item.id ? "page" : undefined}
            className={cx("sp-boot-nav-item", props.page === item.id && "active")}
            onClick={() => props.onNavigate(item.id)}>
            <Icon size={18} aria-hidden="true" /><span>{item.label}</span>
          </button>;
        })}
      </nav>
      <section className="sp-boot-workspace" aria-labelledby="sp-boot-title">
        <p className="sp-boot-eyebrow">YOUR CAREER WORKSPACE</p>
        <h1 id="sp-boot-title">{props.loading
          ? "Connecting to your workspace" : "SmartPloy isn't available"}</h1>
        <p role={props.loading ? "status" : "alert"}>{props.loading
          ? "Checking your secure session and current jobs."
          : props.error || "The workspace could not be loaded."}</p>
        {props.loading ? <div className="sp-boot-progress" role="progressbar"
          aria-label="Workspace connection in progress" /> : null}
        <div className="sp-boot-actions">
          <span>{requested} {props.loading ? "will open when ready" : "is temporarily unavailable"}</span>
          <button className="outline-btn" type="button" onClick={props.onRetry}>
            <RefreshCw size={16} aria-hidden="true" />
            {props.loading ? "Retry connection" : "Try again"}
          </button>
        </div>
      </section>
    </main>
  </div>;
}

/** Employer-specific answer memory is separate from matching/CV evidence.
 * It is shown only to this signed-in applicant, and a changed employer
 * question is never treated as an approximate match.
 */
function savedApplicationAnswer(fact: CandidateFact): {question: string; answer: string} | null {
  if (fact.fact_type !== "application_answer") return null;
  try {
    const item = JSON.parse(fact.value);
    if (item?.schema === "smartploy.profile_answer.v1" &&
        typeof item.question === "string" && typeof item.answer === "string") {
      return {question:item.question,answer:item.answer};
    }
  } catch { /* old/invalid records cannot be reused */ }
  return null;
}

export default function App() {
  const [theme, toggleTheme] = useSmartployTheme();
  const [page, setPage] = useState<Page>("dashboard");
  const [flowMode, setFlowMode] = useState<ApplicationFlowMode | null>(null);
  const [flowSelectedJob, setFlowSelectedJob] = useState("");
  // A Jobs-card shortcut is valid only for the CV that was present when chosen.
  // A cross-tab CV replacement cannot re-arm an older job on the next render.
  const [flowSelectedCVSha, setFlowSelectedCVSha] = useState("");
  const [flowQueueBusy, setFlowQueueBusy] = useState(false);
  const [startSearchBusy, setStartSearchBusy] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [cv, setCV] = useState<CVDocument>({ present: false });
  const [cvStatus, setCVStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [facts, setFacts] = useState<CandidateFact[]>([]);
  const [jobs, setJobs] = useState<SavedJob[]>([]);
  const [jobsStatus, setJobsStatus] = useState<"loading" | "ready" | "unavailable">("unavailable");
  const [rankedCount, setRankedCount] = useState<number | null>(null);
  const [discoveryStatus, setDiscoveryStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [privateSavedJobs, setPrivateSavedJobs] = useState<PrivateSavedJob[]>([]);
  const [aiConsents, setAIConsents] = useState<JobAIProcessingConsent[]>([]);
  const [aiConsentEvents, setAIConsentEvents] = useState<JobAIProcessingConsentEvent[]>([]);
  const [aiConsentStatus, setAIConsentStatus] = useState<"ready" | "unavailable">("unavailable");
  const [aiConsentBusy, setAIConsentBusy] = useState(false);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [preferences, setPreferences] = useState<SearchPreferences | null>(null);
  const [discovery, setDiscovery] = useState<SearchResults | null>(null);
  const [localAI, setLocalAI] = useState<LocalAIStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginRequired, setLoginRequired] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyCV, setBusyCV] = useState(false);
  const [busyFact, setBusyFact] = useState("");
  const [preparing, setPreparing] = useState("");
  const [autoDraftBusy, setAutoDraftBusy] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState<SectorFilter>("all");
  const [view, setView] = useState<MatchView>("top");
  const [mode, setMode] = useState<DisplayMode>("heatmap");
  const [expandedJob, setExpandedJob] = useState("");
  const [cvPreview, setCVPreview] = useState(false);
  const [jobDialog, setJobDialog] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuCloseRef = useRef<HTMLButtonElement>(null);
  const mobileMenuPanelRef = useRef<HTMLElement>(null);
  const mobileMenuFocusMainRef = useRef(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return window.localStorage.getItem("smartploy-sidebar-compact-v1") === "true"; }
    catch { return false; }
  });
  const toggleSidebar = () => setSidebarCollapsed(previous => {
    const next = !previous;
    try { window.localStorage.setItem("smartploy-sidebar-compact-v1", String(next)); }
    catch { /* Browsers with disabled storage can still collapse this session. */ }
    return next;
  });

  // Reuse SP129's first-party focus/scroll rules: the responsive navigation
  // is a true dialog on phones and at zoomed desktop widths.
  useEffect(() => {
    if (!mobileNav || window.innerWidth > 850) return;
    const panel = mobileMenuPanelRef.current;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileMenuCloseRef.current?.focus();
    const focusable = () => Array.from(
      panel?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      ) ?? []
    ).filter((element) => element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== "hidden");

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileNav(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0], last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel?.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 850) {
        mobileMenuFocusMainRef.current = true;
        setMobileNav(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = priorOverflow;
      if (mobileMenuFocusMainRef.current) {
        mobileMenuFocusMainRef.current = false;
        document.getElementById("smartploy-main")?.focus();
      } else {
        mobileMenuTriggerRef.current?.focus();
      }
    };
  }, [mobileNav]);

  const [newFactType, setNewFactType] = useState("skill");
  const [newFactValue, setNewFactValue] = useState("");
  const [confirmFact, setConfirmFact] = useState(false);
  const [savedAnswerQuestion, setSavedAnswerQuestion] = useState("");
  const [savedAnswerText, setSavedAnswerText] = useState("");
  const [manualBusy, setManualBusy] = useState(false);
  const [removingPrivateJob, setRemovingPrivateJob] = useState("");
  const [jobForm, setJobForm] = useState<ManualJobPayload>({
    company: "", role_title: "", location: "", description: "", application_url: ""
  });
  const uploadRef = useRef<HTMLInputElement>(null);
  // A run token prevents an old account's finally block unlocking a new batch.
  const flowQueueInFlight = useRef<symbol | null>(null);
  const activeCVSelection = useRef("");
  activeCVSelection.current = JSON.stringify([cv.present, cv.sha256 || ""]);

  // Old in-flight requests must not repopulate another account's workspace.
  const loadGeneration = useRef(0);
  const loadAbort = useRef<AbortController | null>(null);
  const lastSessionIdentity = useRef<string | null>(null);
  const savingSearchPreferences = useRef(false);
  const savingAIConsent = useRef(false);
  // A rerender cannot start two private AutoApply scans for the same account.
  // Different account identities must never inherit the old in-flight lock.
  const autoDraftInFlight = useRef<string | null>(null);
  const clearPrivateWorkspace = useCallback(() => {
    setDashboard(null); setPreferences(null); setDiscovery(null); setSession(null);
    setDiscoveryStatus("loading"); setJobsStatus("unavailable"); setRankedCount(null);
    setApplications([]); setCV({ present: false }); setCVStatus("loading"); setFacts([]); setJobs([]);
    setPrivateSavedJobs([]);
    setAIConsents([]); setAIConsentEvents([]);
    setAIConsentStatus("unavailable"); setAIConsentBusy(false);
    setHealth(null); setLocalAI(null); setSelectedWorkspaceId("");
    // A different account must not inherit an unsaved draft, editor, form,
    // selected job or cached navigation state belonging to its predecessor.
    setPage("dashboard"); setSearch(""); setExpandedJob("");
    setFlowMode(null); setFlowSelectedJob(""); setFlowSelectedCVSha(""); setFlowQueueBusy(false);
    setStartSearchBusy(false); flowQueueInFlight.current = null;
    setCVPreview(false); setJobDialog(false); setNewFactValue("");
    setConfirmFact(false); setNotice("");
    setBusyCV(false); setBusyFact(""); setPreparing(""); setManualBusy(false);
    setAutoDraftBusy(false);
    setRemovingPrivateJob("");
    if (uploadRef.current) uploadRef.current.value = "";
    setJobForm({
      company: "", role_title: "", location: "",
      description: "", application_url: ""
    });
  }, []);

  /** Check account identity on both sides of every private mutation.
   *
   * A mutation may have reached the server before an account change; this
   * protects the rendered workspace, it does NOT undo server-side effects.
   * Backend authorization remains mandatory for each operation.
   */
  const runPrivateMutation = useCallback(async <T,>(
    action: (expectedUserId: string) => Promise<T>
  ): Promise<T> => {
    // Capture the initiating account synchronously, *before* the preflight
    // await. The server must reject if a later browser cookie belongs to B.
    const expectedIdentity = lastSessionIdentity.current;
    const expectedUserId = session?.user_id?.trim() || "";
    const denyStaleAction = (): never => {
      ++loadGeneration.current; // invalidate private GET responses in flight
      loadAbort.current?.abort();
      lastSessionIdentity.current = null;
      clearPrivateWorkspace();
      setLoading(false);
      setRefreshing(false);
      setError(
        "The signed-in account changed or could not be verified during a private action. Reload this workspace."
      );
      throw new PrivateActionIdentityChanged();
    };
    const verifyIdentity = async () => {
      let currentIdentity: string | null = null;
      try {
        currentIdentity = sessionIdentity(await getSession());
      } catch {
        // A missing/expired session fails closed, even when email is unchanged.
      }
      if (!expectedIdentity || currentIdentity !== expectedIdentity ||
          lastSessionIdentity.current !== expectedIdentity) {
        denyStaleAction();
      }
    };

    // The identity loaded in this React view must be the verified account,
    // not an older session object left behind during a concurrent refresh.
    if (!session || !expectedUserId || sessionIdentity(session) !== expectedIdentity) {
      denyStaleAction();
    }
    await verifyIdentity(); // never dispatch an action for an unverified account
    try {
      const result = await action(expectedUserId);
      await verifyIdentity(); // discard stale successful mutation responses
      return result;
    } catch (exc) {
      if (exc instanceof PrivateActionIdentityChanged) throw exc;
      // A request failure can coincide with logout. Do not display errors
      // from account A inside B's workspace.
      await verifyIdentity();
      throw exc;
    }
  }, [clearPrivateWorkspace, session]);

  const load = useCallback(async (quiet = false) => {
    if (savingSearchPreferences.current || savingAIConsent.current) return;
    const generation = ++loadGeneration.current;
    loadAbort.current?.abort();
    const controller = new AbortController();
    loadAbort.current = controller;
    const { signal } = controller;
    const current = () => generation === loadGeneration.current && !signal.aborted;
    if (quiet) setRefreshing(true); else setLoading(true);
    setCVStatus(previous => previous === "ready" ? "ready" : "loading");
    const connectionDeadline = window.setTimeout(() => {
      if (!current()) return;
      ++loadGeneration.current;
      controller.abort();
      lastSessionIdentity.current = null;
      clearPrivateWorkspace();
      setLoading(false); setRefreshing(false);
      setError("Workspace connection timed out. Check your connection and try again.");
    }, 18000);
    const optionalError = () => setError(existing => existing ||
      "Some optional profile or AI tools are temporarily unavailable. You can still browse and change job criteria.");

    try {
      const who = await getSession(signal);
      if (!current()) return;
      const identity = sessionIdentity(who);
      if (lastSessionIdentity.current !== null && identity !== lastSessionIdentity.current) {
        clearPrivateWorkspace();
        setLoading(true);
        lastSessionIdentity.current = null;
      }
      const verify = async (message: string) => {
        if (!current()) return null;
        const observed = await getSession(signal);
        if (!current()) return null;
        if (sessionIdentity(observed) !== identity) throw new Error(message);
        return observed;
      };

      // Only small, account-bound reads are on the initial rendering path.
      // No catalogue download or rank_candidates call is required to open Home.
      const cvRead: { result?: PromiseSettledResult<CVDocument> } = {};
      const cvRequest = Promise.allSettled([getCV(signal)]).then(([result]) => {
        cvRead.result = result;
        return result;
      });
      const [board, prefs] = await Promise.all([
        getDashboard(signal, false), getSearchPreferences(signal)
      ]);
      // A CV result already settled before this identity check belongs to
      // this same verified batch. A delayed CV needs its own later check.
      const cvAtVerification = cvRead.result;
      const verifiedWho = await verify("Your signed-in account changed during refresh. Reload this workspace.");
      if (!verifiedWho) return;

      lastSessionIdentity.current = identity;
      window.clearTimeout(connectionDeadline);
      setLoginRequired(false);
      setDashboard(board); setPreferences(prefs); setSession(verifiedWho);
      setLoading(false); setRefreshing(false); setError("");
      const publishCV = (savedCV: PromiseSettledResult<CVDocument>) => {
        setCV(savedCV.status === "fulfilled" ? savedCV.value : { present: false });
        setCVStatus(savedCV.status === "fulfilled" ? "ready" : "unavailable");
        if (savedCV.status === "rejected") optionalError();
      };
      if (cvAtVerification) publishCV(cvAtVerification);
      const hydrateCV = async () => {
        if (cvAtVerification) return;
        const savedCV = await cvRequest;
        if (!await verify("Your signed-in account changed during profile loading. Reload this workspace.")) return;
        publishCV(savedCV);
      };

      // Expensive discovery is no longer on the initial rendering path.
      // A slow CV also cannot prevent General search or safe navigation.
      // Each result batch is independently verified before touching private UI.
      setDiscoveryStatus("loading");
      const hydrateSearch = async () => {
        const [result] = await Promise.allSettled([getSearchResults(signal, true)]);
        if (!await verify("Your signed-in account changed during job loading. Reload this workspace.")) return;
        if (result.status === "fulfilled") {
          setDiscovery(result.value); setDiscoveryStatus("ready");
        } else {
          setDiscovery(null); setDiscoveryStatus("unavailable");
        }
      };
      const hydrateSecondary = async () => {
        const secondary = await Promise.allSettled([
          getApplications(signal), getHealth(signal), getProfileFacts(signal),
          getPrivateSavedJobs(signal), getJobAIConsents(signal), getJobAIConsentEvents(signal)
        ]);
        if (!await verify("Your signed-in account changed during profile loading. Reload this workspace.")) return;
        const [apps, ready, profile, bookmarks, grants, grantEvents] = secondary;
        setApplications(apps.status === "fulfilled" ? apps.value.applications : []);
        setHealth(ready.status === "fulfilled" ? ready.value : null);
        setFacts(profile.status === "fulfilled" ? profile.value.facts : []);
        setPrivateSavedJobs(bookmarks.status === "fulfilled" ? bookmarks.value.jobs : []);
        setAIConsents(grants.status === "fulfilled" ? grants.value.consents : []);
        setAIConsentEvents(grantEvents.status === "fulfilled" ? grantEvents.value.events : []);
        setAIConsentStatus(grants.status === "fulfilled" ? "ready" : "unavailable");
        if (secondary.slice(0, 4).some(item => item.status === "rejected")) optionalError();
      };
      // Local model status is not applicant data and cannot block CV or jobs.
      void Promise.allSettled([getLocalAIStatus(signal)]).then(([model]) => {
        if (!current() || lastSessionIdentity.current !== identity) return;
        setLocalAI(model.status === "fulfilled" ? model.value : null);
        if (model.status === "rejected") optionalError();
      });
      await Promise.all([hydrateCV(), hydrateSearch(), hydrateSecondary()]);
    } catch (exc) {
      if (current()) {
        controller.abort();
        lastSessionIdentity.current = null;
        clearPrivateWorkspace();
        const status = exc && typeof exc === "object" && "status" in exc
          ? (exc as { status?: unknown }).status : null;
        setLoginRequired(status === 401);
        setError(exc instanceof Error ? exc.message : "Unable to reach SmartPloy.");
      }
    } finally {
      window.clearTimeout(connectionDeadline);
      if (generation === loadGeneration.current) {
        setLoading(false); setRefreshing(false);
      }
    }
  }, [clearPrivateWorkspace]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { void load(true); }, 60000);
    return () => {
      window.clearInterval(timer);
      ++loadGeneration.current;
      loadAbort.current?.abort();
    };
  }, [load]);

  // The full public catalogue is only needed for the explicit consent picker.
  // Legacy full ranking is only needed by Career insights, not Home.
  useEffect(() => {
    if (!session || (page !== "settings" && page !== "insights")) return;
    const identity = sessionIdentity(session);
    const generation = loadGeneration.current;
    const controller = new AbortController();
    const current = () => !controller.signal.aborted &&
      generation === loadGeneration.current && lastSessionIdentity.current === identity;
    if (page === "settings") { setJobs([]); setJobsStatus("loading"); }
    else setRankedCount(null);
    void (async () => {
      try {
        const result = page === "settings"
          ? await getJobs(controller.signal)
          : await getDashboard(controller.signal, true);
        if (!current()) return;
        let verified = false;
        try { verified = sessionIdentity(await getSession(controller.signal)) === identity; }
        catch { /* account verification must fail closed */ }
        if (!current()) return;
        if (!verified) {
          ++loadGeneration.current;
          loadAbort.current?.abort();
          lastSessionIdentity.current = null;
          clearPrivateWorkspace();
          setError("Your signed-in account changed or could not be verified while loading tools. Reload this workspace.");
          return;
        }
        if ("jobs" in result) {
          setJobs(result.jobs); setJobsStatus("ready");
        } else {
          setRankedCount(result.top_matches.length + result.possible_matches.length);
        }
      } catch {
        if (current() && page === "settings") setJobsStatus("unavailable");
      }
    })();
    return () => controller.abort();
  }, [page, session, clearPrivateWorkspace]);

  const navigate = (target: Page) => {
    if (mobileNav) mobileMenuFocusMainRef.current = true;
    setPage(target); setMobileNav(false); setNotice("");
  };

  function startApplyFlow(chosen: ApplicationFlowMode, jobKey = "") {
    if (cvStatus !== "ready") {
      setFlowMode(null); setFlowSelectedJob(""); setFlowSelectedCVSha("");
      navigate("apply");
      return;
    }
    // A job-card shortcut never skips the CV-first gate. Creating a draft
    // without a CV is impossible and must not visually select a method.
    if (!cv.present) {
      setFlowMode(null); setFlowSelectedJob("");
      navigate("apply");
      setNotice("Step 1: upload or create your CV. Manual, Assisted and Automatic unlock after your CV is connected.");
      return;
    }
    setFlowMode(chosen);
    setFlowSelectedJob(jobKey);
    setFlowSelectedCVSha(cv.sha256 || "");
    navigate("apply");
  }

  async function startGeneralBrowse() {
    if (!preferences) return;
    if (preferences.completed && preferences.mode === "general") {
      navigate("jobs"); return;
    }
    if (startSearchBusy) return;
    setStartSearchBusy(true);
    try {
      await saveSearchPreferences({
        mode: "general", roles: preferences.roles, locations: preferences.locations,
        languages: preferences.languages, work_modes: preferences.work_modes,
        keywords: preferences.keywords, skills: preferences.skills,
        seniority: preferences.seniority, auto_draft_enabled: false,
        expected_revision: preferences.revision,
      });
      navigate("jobs");
    } catch (exc) {
      setError(exc instanceof Error ? exc.message : "Could not open job search.");
    } finally { setStartSearchBusy(false); }
  }
  async function saveSearchPreferences(next: SearchPreferencesUpdate) {
    if (savingSearchPreferences.current) {
      throw new Error("A search preference save is already in progress.");
    }
    savingSearchPreferences.current = true;
    // A concurrent refresh cannot publish an old preference snapshot while
    // the PUT and its paired discovery GET are in progress.
    ++loadGeneration.current;
    loadAbort.current?.abort();
    setCVStatus(previous => previous === "loading" ? "unavailable" : previous);
    setRefreshing(false);

    const expectedIdentity = lastSessionIdentity.current;
    const expectedUserId = session?.user_id?.trim() || "";
    let accountUnverified = false;
    const requireSameAccount = async () => {
      let observedIdentity: string | null = null;
      try {
        observedIdentity = sessionIdentity(await getSession());
      } catch {
        // Treat failed/unauthenticated session verification as a privacy
        // boundary failure, not permission to publish stale private results.
      }
      if (!expectedIdentity || !session || !expectedUserId ||
          sessionIdentity(session) !== expectedIdentity ||
          observedIdentity !== expectedIdentity ||
          lastSessionIdentity.current !== expectedIdentity) {
        accountUnverified = true;
        throw new Error(
          "The signed-in account changed or could not be verified while saving search preferences. Reload this workspace."
        );
      }
    };

    try {
      // Check before the mutation, after its response, and after fetching the
      // matching search results. Never render account A's preference response
      // under B merely because their visible email addresses are the same.
      await requireSameAccount();
      const result = await updateSearchPreferences(next, expectedUserId);
      await requireSameAccount();
      const fresh = await getSearchResults(undefined, true);
      await requireSameAccount();

      // Reuse the ORIGINAL signed-in private POST after *every* saved
      // opted-in personalized search, including changed target roles.
      // Previously this ran only on OFF->ON, delaying newly requested
      // applications until the background worker's next cadence.
      // This is private draft preparation, NEVER employer submission.
      const shouldScan = result.auto_draft_enabled === true &&
        result.mode === "personalized" && result.roles.length > 0;
      let firstScan: Awaited<ReturnType<typeof prepareMyMatchingDrafts>> | null = null;
      let scanUnavailable = false;
      if (shouldScan) {
        try {
          firstScan = await prepareMyMatchingDrafts(expectedUserId);
        } catch {
          // Do not roll back an already-saved preference or leak private
          // profile/database exceptions. The immediate button remains usable.
          scanUnavailable = true;
        }
        // In particular, reject an old-account success after a cookie switch.
        await requireSameAccount();
      }

      setPreferences(result);
      setDiscovery(fresh); setDiscoveryStatus("ready");
      setView("top");
      if (shouldScan && firstScan?.status === "needs_approved_profile") {
        setPage("profile");
        setNotice("Automatic IT search is enabled. Approve your career facts to prepare your first applications; nothing has been sent.");
      } else if (shouldScan && firstScan?.status === "needs_source_refresh") {
        setPage("jobs");
        setNotice("Automatic IT search is enabled, but some matching employer listings have not been checked recently. No drafts were created from stale postings. Check the job-feed status and retry after a source refresh.");
      } else if (shouldScan && firstScan?.status === "needs_trusted_source") {
        setPage("jobs");
        setNotice("Automatic IT search is enabled, but matching jobs came from manual or unverified sources. Set up a reviewed public employer feed for automatic drafts. You can still review those listings yourself.");
      } else if (shouldScan && firstScan && firstScan.created > 0 &&
                 ["prepared", "disabled_after_revocation"].includes(firstScan.status)) {
        const firstNewKit = firstNewAutoDraftWorkspace(firstScan);
        setSelectedWorkspaceId(firstNewKit);
        setPage("applications");
        setNotice(firstScan.created + " matched IT application draft(s) prepared privately. " +
          (firstNewKit ? "Opened the first new draft for review. " :
            "Find your new drafts in My applications. ") +
          (firstScan.stopped_on_opt_out ?
            "Automatic preparation stopped after you withdrew permission. " : "") +
          "Review each CV and letter before any employer submission." +
          agentTrackingNotice(firstScan));
      } else if (shouldScan && firstScan?.status === "prepared") {
        setPage(firstScan.agents_started ? "applications" : "jobs");
        setNotice("Automatic IT search is enabled. No new safe matches were ready; you can review current jobs and prepare drafts again." +
          agentTrackingNotice(firstScan));
      } else if (shouldScan && (scanUnavailable || firstScan?.status !== "prepared")) {
        setPage("jobs");
        setNotice("Your automatic IT search setting was saved, but the first draft scan could not finish. Use 'Find and prepare matching drafts now' to retry.");
      } else {
        setPage("dashboard");
        setNotice(result.mode === "general"
          ? "General search enabled: all current jobs, no personalization."
          : "Your search targets were saved. Recommendations now reflect your criteria.");
      }
    } catch (exc) {
      // A rejected PUT can coincide with logout/account switching. Check
      // again before keeping the previous account's editable workspace.
      if (!accountUnverified) await requireSameAccount();
      throw exc;
    } finally {
      savingSearchPreferences.current = false;
      if (accountUnverified) {
        ++loadGeneration.current;
        lastSessionIdentity.current = null;
        clearPrivateWorkspace();
        setError(
          "The signed-in account changed or could not be verified while saving search preferences. Reload this workspace."
        );
      }
    }
  }

  async function changeAIConsent(action: (userId: string) => Promise<unknown>, message: string) {
    if (savingAIConsent.current || aiConsentStatus !== "ready") return;
    const originatingIdentity = lastSessionIdentity.current;
    savingAIConsent.current = true;
    ++loadGeneration.current; // Invalidate older private GET responses.
    loadAbort.current?.abort();
    setCVStatus(previous => previous === "loading" ? "unavailable" : previous);
    setRefreshing(false); // A cancelled refresh must not leave its spinner stuck.
    setAIConsentBusy(true);
    try {
      const data = await runPrivateMutation(async (userId) => {
        await action(userId);
        const [consents, events] = await Promise.all([
          getJobAIConsents(), getJobAIConsentEvents()
        ]);
        return { consents, events };
      });
      setAIConsents(data.consents.consents);
      setAIConsentEvents(data.events.events);
      setAIConsentStatus("ready");
      setNotice(message);
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Could not change your AI permission.");
      }
    } finally {
      savingAIConsent.current = false;
      if (originatingIdentity === lastSessionIdentity.current) setAIConsentBusy(false);
    }
  }

  const grantConsent = (key: string) =>
    changeAIConsent(
      (userId) => grantJobAIConsent(key, userId),
      "Permission saved for this job and approved evidence only. No AI request was started."
    );
  const revokeConsent = (id: string) =>
    changeAIConsent(
      (userId) => revokeJobAIConsent(id, userId),
      "Permission withdrawn. Future unattended AI processing is not authorized."
    );

  async function changeSearchMode(target: "personalized" | "general") {
    if (!preferences || preferences.mode === target) return;
    if (target === "personalized" && !preferences.roles.length && !preferences.keywords.length) {
      navigate("settings");
      setNotice("Add a target job title or keyword before enabling personalized search.");
      return;
    }
    try {
      await saveSearchPreferences({
        mode: target, roles: preferences.roles, locations: preferences.locations,
        languages: preferences.languages, work_modes: preferences.work_modes,
        keywords: preferences.keywords, skills: preferences.skills,
        seniority: preferences.seniority,
        expected_revision: preferences.revision
      });
    } catch (exc) {
      setError(exc instanceof Error ? exc.message : "Could not switch job search mode.");
    }
  }

  const onUploadClick = () => { if (cvStatus === "ready") uploadRef.current?.click(); };

  async function onCVUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const actionIdentity = lastSessionIdentity.current;
    setBusyCV(true); setNotice("");
    try {
      const uploaded = await runPrivateMutation((userId) => uploadCV(file, userId));
      setCV(uploaded); setCVPreview(false);
      // A replacement CV invalidates any old method/job selection, even when
      // uploaded from Apply. Step 2 must be a fresh applicant choice.
      setFlowMode(null); setFlowSelectedJob("");
      navigate("apply");
      setNotice("CV connected. Step 2: choose Manual, Assisted or Automatic. Your CV has not been sent to any employer.");
      await load(true);
      // An uploaded CV is not automatically approved as career evidence.
      // CV upload never starts background employer work. It is now a clear
      // discovery step; approved facts and AutoDraft opt-in stay independent.
    } catch (exc) {
      if (exc instanceof PrivateActionIdentityChanged) return;
      navigate("profile");
      setNotice(exc instanceof Error ? exc.message : "CV upload failed.");
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setBusyCV(false);
    }
  }

  async function onDeleteCV() {
    if (!window.confirm("Remove your uploaded CV? Approved profile facts will remain until you remove them separately.")) return;
    const actionIdentity = lastSessionIdentity.current;
    setBusyCV(true);
    try {
      await runPrivateMutation((userId) => deleteCV(userId));
      setCV({ present: false }); setCVPreview(false);
      setFlowMode(null); setFlowSelectedJob("");
      setNotice("Your CV was removed. Connect a new CV before selecting an application method.");
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to remove CV.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setBusyCV(false);
    }
  }

  async function onAddFact(event: FormEvent) {
    event.preventDefault();
    const factValue = newFactValue.trim();
    if (!factValue) return;
    const actionIdentity = lastSessionIdentity.current;
    const factType = newFactType;
    const approvedByUser = confirmFact;
    setBusyFact("new");
    try {
      await runPrivateMutation((userId) => createFact(factType, factValue, approvedByUser, userId));
      setNewFactValue(""); setConfirmFact(false);
      setNotice(approvedByUser ? "Approved profile evidence saved." : "Fact saved for review.");
      await load(true);
      // The first opt-in often correctly returns needs_approved_profile.
      // Don't make the user press another button after approving facts:
      // reuse the existing account-checked private AutoApply scan.
      if (approvedByUser) await onPrepareMyAutoDrafts();
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to save fact.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setBusyFact("");
    }
  }

  async function onSaveApplicationAnswer(event: FormEvent) {
    event.preventDefault();
    const question=savedAnswerQuestion.trim();
    const answer=savedAnswerText.trim();
    if (!question || !answer || busyFact) return;
    const actionIdentity=lastSessionIdentity.current;
    setBusyFact("saved-answer");
    try {
      const payload=JSON.stringify({
        schema:"smartploy.profile_answer.v1",question,answer
      });
      // The server atomically replaces any existing answer with the same
      // Unicode-casefolded question. A second client must never delete a
      // replacement that was committed by a concurrent signed-in session.
      await runPrivateMutation((userId)=>
        createFact("application_answer",payload,true,userId));
      setSavedAnswerQuestion("");setSavedAnswerText("");
      setNotice("Approved application answer saved to your private profile. " +
        "SmartPloy reuses it only when the employer's question matches exactly.");
      await load(true);
    } catch(exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to save the answer.");
        await load(true).catch(()=>undefined);
      }
    } finally {
      if(lastSessionIdentity.current===actionIdentity)setBusyFact("");
    }
  }

  async function onFactApproval(fact: CandidateFact) {
    const actionIdentity = lastSessionIdentity.current;
    setBusyFact(fact.fact_id);
    try {
      await runPrivateMutation((userId) => approveFact(fact.fact_id, !fact.approved, userId));
      await load(true);
      if (!fact.approved) await onPrepareMyAutoDrafts();
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to update fact.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setBusyFact("");
    }
  }

  async function onFactDelete(fact: CandidateFact) {
    if (!window.confirm("Permanently remove this profile fact?")) return;
    const actionIdentity = lastSessionIdentity.current;
    setBusyFact(fact.fact_id);
    try {
      await runPrivateMutation((userId) => deleteFact(fact.fact_id, userId));
      await load(true);
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to delete fact.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setBusyFact("");
    }
  }

  async function onManualJob(event: FormEvent) {
    event.preventDefault();
    const payload = { ...jobForm };
    if (!payload.company.trim() || !payload.role_title.trim() || !payload.description.trim()) return;
    if (payload.application_url.trim()) {
      try {
        const url = new URL(payload.application_url);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("invalid protocol");
      } catch { setNotice("The job posting link must be a valid HTTP or HTTPS URL."); return; }
    }
    const actionIdentity = lastSessionIdentity.current;
    setManualBusy(true);
    try {
      const result = await runPrivateMutation((userId) => addManualJob(payload, userId));
      if (result.status !== "saved_private") throw new Error("The saved job was not accepted: " + result.status);
      setJobDialog(false);
      setJobForm({ company: "", role_title: "", location: "", description: "", application_url: "" });
      navigate("jobs");
      // Publish the notice before refreshing. If the account changes during
      // that refresh, clearPrivateWorkspace() can safely discard it.
      setNotice("Job saved privately to your account. Employer availability is unverified; it is not a ranked ATS listing.");
      await load(true);
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to add job.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setManualBusy(false);
    }
  }

  async function onRemovePrivateJob(item: PrivateSavedJob) {
    if (!window.confirm("Remove this job from your private saved list?")) return;
    const actionIdentity = lastSessionIdentity.current;
    setRemovingPrivateJob(item.saved_job_id);
    try {
      await runPrivateMutation((userId) => deletePrivateSavedJob(item.saved_job_id, userId));
      setPrivateSavedJobs((items) => items.filter((saved) => saved.saved_job_id !== item.saved_job_id));
      setNotice("The saved job was removed from your private account.");
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        setNotice(exc instanceof Error ? exc.message : "Unable to remove the saved job.");
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setRemovingPrivateJob("");
    }
  }

  async function onPrepareMyAutoDrafts() {
    if (!preferences?.auto_draft_enabled || preferences.mode !== "personalized" ||
        !preferences.roles.length || autoDraftBusy) return;
    const actionIdentity = lastSessionIdentity.current;
    if (!actionIdentity || autoDraftInFlight.current === actionIdentity) return;
    // Set the lock synchronously before the first await, including uploads,
    // fact approvals and direct button clicks using this same action.
    autoDraftInFlight.current = actionIdentity;
    setAutoDraftBusy(true);
    try {
      const result = await runPrivateMutation((userId) => prepareMyMatchingDrafts(userId));
      // The existing account-verification helper checked the response
      // after the mutation. Never publish a cross-account success message.
      if (lastSessionIdentity.current !== actionIdentity) return;
      if (result.status === "needs_approved_profile") {
        navigate("profile");
        setNotice("Approve your career facts before SmartPloy prepares matched IT applications.");
      } else if (result.status === "needs_source_refresh") {
        navigate("jobs");
        setNotice("No new drafts: matching employer listings were not verified recently. The source worker must refresh those postings before safe automatic drafting.");
      } else if (result.status === "needs_trusted_source") {
        navigate("jobs");
        setNotice("No new drafts: matching jobs are manual or unverified imports. Automatic drafts require a recently refreshed, reviewed employer or official job feed.");
      } else if (result.created &&
                 ["prepared", "disabled_after_revocation"].includes(result.status)) {
        const firstNewKit = firstNewAutoDraftWorkspace(result);
        setSelectedWorkspaceId(firstNewKit);
        navigate("applications");
        setNotice(result.created + " new matched IT application draft(s) saved privately. " +
          (firstNewKit ? "Opened the first new draft for review. " :
            "Find your new drafts in My applications. ") +
          (result.stopped_on_opt_out ?
            "Automatic preparation stopped after you withdrew permission. " : "") +
          "Review each CV and letter before submitting." +
          agentTrackingNotice(result));
      } else if (result.status !== "prepared") {
        setNotice("Automatic drafts are not available for these account settings.");
      } else {
        navigate("jobs");
        setNotice("No new safe matches this time. Existing private drafts are preserved. Check the source and background-worker status before trying again." +
          agentTrackingNotice(result));
      }
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged) &&
          lastSessionIdentity.current === actionIdentity) {
        setNotice(exc instanceof Error ? exc.message : "Automatic draft preparation is unavailable.");
      }
    } finally {
      if (autoDraftInFlight.current === actionIdentity) autoDraftInFlight.current = null;
      if (lastSessionIdentity.current === actionIdentity) setAutoDraftBusy(false);
    }
  }

  async function onPrepareSelectedJobs(
    keys: string[], onProgress: (completed: number, total: number) => void,
    shouldStop: () => boolean = () => false, keepOnApply = false,
  ): Promise<AutoApplyBatchOutcome> {
    if (flowQueueInFlight.current) {
      throw new Error("An AutoApply preparation batch is already running.");
    }
    const selected = [...new Set(keys.filter(Boolean))].slice(0, 15);
    const empty: AutoApplyBatchOutcome = {
      preparedKeys: [], preparedWorkspaces: [], failedKeys: [], skippedKeys: [],
      stopRequested: false, accessInterrupted: false, issues: [],
      agentsActive: 0, agentsPaused: 0, agentsClosed: 0, agentsUnavailable: 0,
    };
    if (!selected.length) return empty;
    const identity = lastSessionIdentity.current;
    if (!identity) throw new Error("Sign in to prepare private applications.");
    const initialCVSelection = activeCVSelection.current;
    const ensureCVUnchanged = () => {
      if (activeCVSelection.current !== initialCVSelection) {
        throw new Error("Your CV changed during job preparation. Review the new CV and reselect jobs.");
      }
    };
    const token = Symbol("account-scoped-autoapply-batch");
    flowQueueInFlight.current = token;
    setFlowQueueBusy(true);
    const outcome: AutoApplyBatchOutcome = { ...empty };
    let firstWorkspace = "";
    let completed = 0;
    try {
      // SP49: one bad or retired posting must not starve subsequent chosen
      // jobs. Every request still passes the original private identity guard
      // and original idempotent workspace/Agent Zero create-or-get endpoints.
      for (let index = 0; index < selected.length; index += 1) {
        if (lastSessionIdentity.current !== identity ||
            flowQueueInFlight.current !== token) {
          throw new PrivateActionIdentityChanged();
        }
        ensureCVUnchanged();
        // Stop is cooperative and never interrupts a potentially committed
        // private workspace request. All remaining jobs are unattempted.
        if (shouldStop()) {
          outcome.stopRequested = true;
          outcome.skippedKeys!.push(...selected.slice(index));
          break;
        }
        const key = selected[index];
        try {
          const result = await runPrivateMutation((userId) =>
            startApplicationWorkspace(key, userId, true));
          if (!result.workspace?.workspace_id) {
            throw new Error("Application workspace response was incomplete.");
          }
          outcome.preparedKeys.push(key);
          // Preserve the exact owner-verified create-or-get response for
          // review; never guess an employer job from the workspace list order.
          outcome.preparedWorkspaces!.push({
            canonicalKey: key, workspaceId: result.workspace.workspace_id,
          });
          if (!firstWorkspace) firstWorkspace = result.workspace.workspace_id;
          switch (result.agent_tracking?.state) {
            case "active": outcome.agentsActive += 1; break;
            case "paused": outcome.agentsPaused += 1; break;
            case "closed": outcome.agentsClosed += 1; break;
            default: outcome.agentsUnavailable += 1;
          }
        } catch (exc) {
          // A changed/expired session is never a retryable job error:
          // stop before attempting another job under a different principal.
          if (exc instanceof PrivateActionIdentityChanged ||
              lastSessionIdentity.current !== identity ||
              flowQueueInFlight.current !== token) {
            throw new PrivateActionIdentityChanged();
          }
          // A login/permission failure applies to the whole batch. Never
          // attempt the next job under an unauthorized identity.
          const status = exc && typeof exc === "object" && "status" in exc
            ? (exc as { status?: unknown }).status : 0;
          if (status === 401 || status === 403) {
            // Keep already-created private drafts for this still-verified owner.
            // A different or expired OIDC subject is rejected above by the
            // original runPrivateMutation identity guard and never shown.
            outcome.failedKeys.push(key);
            outcome.issues!.push(describeAutoApplyBatchIssue(key, exc));
            outcome.accessInterrupted = true;
            outcome.skippedKeys!.push(...selected.slice(index + 1));
            completed += 1;
            if (flowQueueInFlight.current === token &&
                lastSessionIdentity.current === identity &&
                activeCVSelection.current === initialCVSelection) {
              onProgress(completed, selected.length);
            }
            break;
          }
          // A request may have committed its draft before a network error.
          // Existing create-or-get makes an explicit later retry idempotent.
          // Never copy raw API errors or personal details into the batch UI.
          outcome.failedKeys.push(key);
          outcome.issues!.push(describeAutoApplyBatchIssue(key, exc));
        }
        completed += 1;
        if (flowQueueInFlight.current === token &&
            lastSessionIdentity.current === identity &&
            activeCVSelection.current === initialCVSelection) {
          onProgress(completed, selected.length);
        }
      }
      if (lastSessionIdentity.current !== identity ||
          flowQueueInFlight.current !== token) {
        throw new PrivateActionIdentityChanged();
      }
      ensureCVUnchanged();
      const prepared = outcome.preparedKeys.length;
      const failed = outcome.failedKeys.length;
      const pending = outcome.skippedKeys!.length;
      if (prepared && !failed && !pending && !keepOnApply) {
        setSelectedWorkspaceId(firstWorkspace);
        navigate("applications");
      }
      // Partial success stays on Apply; successful exact keys will be
      // removed by the child's matching result, failures remain retryable.
      const agentSummary = outcome.agentsActive + " private per-job agent(s) ready for in-app tracking. " +
        (outcome.agentsPaused ? outcome.agentsPaused + " case(s) paused. " : "") +
        (outcome.agentsClosed ? outcome.agentsClosed + " case(s) closed. " : "") +
        (outcome.agentsUnavailable ? outcome.agentsUnavailable +
          " case(s) not actively tracking; check My applications and worker readiness. " : "") +
        "Agent reminders require the server worker. No applications were sent to employers.";
      if (outcome.accessInterrupted) {
        setNotice("Preparation stopped after an access denial. " + prepared +
          " private draft(s) remain saved; " + failed + " denied, " + pending +
          " not attempted. Restore access and reload before continuing. " +
          "No applications were sent to employers.");
      } else if (prepared && !failed && !pending) {
        setNotice(prepared + " private application draft(s) ready for review. " + agentSummary);
      } else if (prepared || pending) {
        setNotice(prepared + " private application draft(s) ready; " + failed +
          " failed, " + pending + " unattempted. " +
          (outcome.stopRequested ? "Stopped after the current job. " : "") +
          agentSummary);
      } else {
        setNotice("No selected drafts could be prepared. Review your CV, " +
          "current job source and account settings, then retry selected jobs. " +
          "No applications were sent to employers.");
      }
      return outcome;
    } finally {
      // An older asynchronous batch must never unlock the current account's
      // batch after logout, session switch or a newer run.
      if (flowQueueInFlight.current === token) {
        flowQueueInFlight.current = null;
        if (lastSessionIdentity.current === identity) setFlowQueueBusy(false);
      }
    }
  }

  async function onPrepare(canonicalKey: string) {
    const actionIdentity = lastSessionIdentity.current;
    setPreparing(canonicalKey);
    try {
      const response = await runPrivateMutation((userId) => startApplicationWorkspace(canonicalKey, userId));
      setSelectedWorkspaceId(response.workspace.workspace_id);
      navigate("applications");
      setNotice(response.created
        ? "Draft ready. Step 1: review and save your CV and letter. Step 2: complete the employer form. Step 3: confirm the outcome."
        : "Opened your existing private application documents.");
    } catch (exc) {
      if (!(exc instanceof PrivateActionIdentityChanged)) {
        const detail = exc instanceof Error ? exc.message : "Unable to create application documents.";
        if (/Upload a CV|approve profile facts|uploaded CV/i.test(detail)) navigate("profile");
        setNotice(detail);
      }
    } finally {
      if (lastSessionIdentity.current === actionIdentity) setPreparing("");
    }
  }

  // Never hide navigation behind a rotating fullscreen loader. No applicant
  // details are shown until the signed-in account is verified by the server.
  if (!dashboard && loginRequired && !loading) return <SignIn />;
  if (!dashboard) return <StartupShell page={page} loading={loading}
    error={error} theme={theme} onTheme={toggleTheme}
    onNavigate={navigate} onRetry={() => void load()} />;

  const accountViewKey = session?.user_id || session?.profile_id || session?.subject_fingerprint || "unidentified";
  const approved = facts.filter((item) => item.approved && item.fact_type !== "application_answer");
  const savedAnswerFacts = facts.filter((item) => item.fact_type === "application_answer");
  const skills = approved.filter((item) => item.fact_type === "skill");
  const sourcesReady = dashboard.source_health.some((s) => s.status === "healthy");
  const obumReady = Boolean(localAI?.ready || health?.obumai_configured);
  const selectedNav = NAV.find((item) => item.id === page);
  const avatar = (session?.email?.charAt(0) || "U").toUpperCase();
  const counts = dashboard.applications;
  const onTool = (name: string) => {
    if (name === "CV Tailor" || name === "Cover Letter" || name === "AI Writing") {
      if (selectedWorkspaceId) {
        navigate("applications");
        setNotice(name === "AI Writing"
          ? "Your private AI writing tools are in the selected application studio. Review the exact job, then choose a model suggestion or evidence-backed letter draft."
          : "Open your selected application to edit and download its CV and cover letter.");
      } else {
        startApplyFlow("assisted");
        if (cv.present) {
          setNotice(name === "AI Writing"
            ? "Choose an Assisted job below. You can then compare editable English/Finnish letter drafts and request private model suggestions with consent."
            : "Select a job below to open its CV and cover-letter editor.");
        }
        // Without a CV, startApplyFlow already displayed the mandatory upload
        // gate. Never overwrite that instruction with a misleading job/AI CTA.
      }
    } else if (name === "Application prep") navigate("applications");
    else if (name === "Career insights") navigate("insights");
    else { navigate("tools"); setNotice("Interactive interview practice is planned, but not active yet."); }
  };

  // Derive background capability from the ORIGINAL worker task registry,
  // never from a candidate's opt-in checkbox alone.
  const autoDraftTask = dashboard.worker.tasks.find((task) =>
    task.task_id === "application:auto-draft-shortlist" && task.enabled
  );
  const autoDraftWorkerStatus: "not_configured" | "registered" | "degraded" =
    !dashboard.worker.ready || !autoDraftTask ? "not_configured" :
    ["failed", "degraded"].includes(autoDraftTask.last_status) ? "degraded" : "registered";

  const jobsSection = <SearchResultsPanel key={accountViewKey + ":" + page}
    data={discovery} loading={discoveryStatus === "loading"} onRetry={() => void load(true)}
    search={search} sector={sector} onSector={setSector}
    view={view} onView={setView} displayMode={mode}
    onToggleDisplay={() => setMode(mode === "heatmap" ? "percentage" : "heatmap")}
    currentPage={page === "jobs" ? "jobs" : "dashboard"}
    busyKey={preparing} onPrepare={(key) => void onPrepare(key)}
    onChooseFlow={(key, choice) => startApplyFlow(choice, key)}
    onAllJobs={() => navigate("jobs")}
    onChangeCriteria={() => navigate("settings")}
    onChangeMode={(choice) => void changeSearchMode(choice)}
    autoDraftEnabled={preferences?.auto_draft_enabled === true}
    autoDraftWorkerStatus={autoDraftWorkerStatus}
    autoDraftBusy={autoDraftBusy}
    onAutoDraft={() => void onPrepareMyAutoDrafts()}
  />;

  const cvStatusTitle = cvStatus === "loading" ? "Checking your CV…" : "CV status unavailable";
  const cvStatusPanel = <section className="flow-start" aria-label="CV status">
    <div className="flow-start-heading">
      {page === "dashboard" ? <h1>{cvStatusTitle}</h1> : <h2>{cvStatusTitle}</h2>}
      <p role="status">{cvStatus === "loading" ? "You can browse jobs while we check your CV." : "Retry to verify your saved CV before applying."}</p>
    </div>
    <div className="row-actions">
      <button type="button" className="secondary-btn" disabled={startSearchBusy}
        onClick={() => void startGeneralBrowse()}>Just find jobs <ArrowRight size={16}/></button>
      {cvStatus === "unavailable" ? <button type="button" className="outline-btn"
        onClick={() => void load(true)}>Retry CV status</button> : null}
    </div>
  </section>;

  const cvBlock = cvStatus !== "ready" ? cvStatusPanel : <section className="panel cv-panel">
    <div className="panel-heading"><div><p className="section-kicker">YOUR CAREER EVIDENCE</p><h2>Your CV</h2><p>Private, on this SmartPloy account.</p></div></div>
    {cv.present ? <div className="uploaded-file">
      <span className="file-icon"><FileText size={24} /></span>
      <div className="uploaded-file-name"><strong>{cv.filename}</strong><small><CheckCircle2 size={13} /> Uploaded · {Math.round((cv.size_bytes ?? 0) / 1024)} KB</small></div>
      <a className="icon-btn" title="Download CV" aria-label="Download your CV" href="/api/v1/profile/cv/download"><Download size={19} /></a>
    </div> : <div className="cv-no-file"><UploadCloud size={23} /><strong>No CV uploaded yet</strong><span>Upload a PDF or DOCX to create your private profile workspace.</span></div>}
    <div className="row-actions">
      <button className="primary-btn" type="button" onClick={onUploadClick} disabled={busyCV}><UploadCloud size={17} /> {busyCV ? "Uploading…" : cv.present ? "Replace CV" : "Upload CV"}</button>
      {cv.present ? <button className="outline-btn" type="button" onClick={() => setCVPreview(!cvPreview)}>{cvPreview ? "Hide preview" : "Review text"}</button> : null}
      {cv.present ? <button className="icon-btn danger" type="button" aria-label="Delete CV" title="Delete uploaded CV" onClick={() => void onDeleteCV()} disabled={busyCV}><Trash2 size={18} /></button> : null}
    </div>
    {cv.present && cvPreview ? <div className="cv-text-preview"><strong>Extracted text for your review</strong><p>Text is not added to your approved profile automatically.</p><pre>{cv.text_preview || "No preview available."}</pre></div> : null}
    <p className="privacy-note"><LockKeyhole size={14} /> Your CV stays in SmartPloy. It is not submitted to employers or sent to ObumAI automatically.</p>
  </section>;

  const factPanel = <section className="panel facts-panel">
    <div className="panel-heading"><div><p className="section-kicker">VERIFIED PROFILE</p><h2>Skills & experience</h2><p>Only facts you approve affect job matching and AI drafts.</p></div><span className="subtle-count">{approved.length} approved</span></div>
    {facts.some((fact) => fact.fact_type !== "application_answer") ?
      <div className="facts-list">{facts.filter((fact) =>
        fact.fact_type !== "application_answer").map((fact) => (
      <div className="fact-row" key={fact.fact_id}>
        <div><span className="fact-type">{fact.fact_type.replaceAll("_", " ")}</span><strong>{fact.value}</strong><small>{fact.approved ? "Verified by you" : "Needs your review"}</small></div>
        <button className={cx("fact-toggle", fact.approved && "approved")} type="button" disabled={busyFact === fact.fact_id} onClick={() => void onFactApproval(fact)} title={fact.approved ? "Mark unapproved" : "Approve this fact"}>{fact.approved ? <><Check size={15} /> Approved</> : "Approve"}</button>
        <button className="icon-btn subtle" type="button" title="Delete profile fact" aria-label="Delete profile fact" disabled={busyFact === fact.fact_id} onClick={() => void onFactDelete(fact)}><Trash2 size={16} /></button>
      </div>
    ))}</div> : <p className="muted padding-note">You have no profile evidence yet. Add a confirmed skill, qualification, language, or experience below.</p>}
    <form className="fact-form" onSubmit={(event) => void onAddFact(event)}>
      <div className="fact-inputs">
        <label>Fact type<select value={newFactType} onChange={(event) => setNewFactType(event.target.value)}>{FACT_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>What should SmartPloy know?<input type="text" maxLength={700} required placeholder="e.g. Python, Finnish B2, data analytics" value={newFactValue} onChange={(event) => setNewFactValue(event.target.value)} /></label>
      </div>
      <label className="check-confirm"><input type="checkbox" checked={confirmFact} onChange={(event) => setConfirmFact(event.target.checked)} /> I confirm this information is accurate and may be used for matching.</label>
      <button className="navy-btn" type="submit" disabled={busyFact === "new"}><Plus size={16} /> {busyFact === "new" ? "Saving…" : confirmFact ? "Save approved fact" : "Save for review"}</button>
    </form>
    <section className="studio-packet-fallback" aria-label="Reusable job application answers">
      <h3>Application answers · save once</h3>
      <p className="muted">Answer a normal employer question once. SmartPloy will prefill
        the exact same question on future supported applications. New, changed,
        legal and sensitive questions will be brought to your attention instead of guessed.</p>
      {savedAnswerFacts.length ? <div className="facts-list">
        {savedAnswerFacts.map((fact)=>{
          const item=savedApplicationAnswer(fact);
          if(!item)return null;
          return <div className="fact-row" key={fact.fact_id}>
            <div><strong>{item.question}</strong><small>{item.answer}</small>
              <small>{fact.approved ? "Approved for exact-question reuse" : "Not yet approved"}</small>
            </div>
            <button className="outline-btn compact" type="button"
              disabled={!!busyFact} onClick={()=>{
                setSavedAnswerQuestion(item.question);
                setSavedAnswerText(item.answer);
              }}>Edit</button>
            <button className="icon-btn subtle" type="button" title="Remove saved answer"
              aria-label={"Remove saved answer: "+item.question}
              disabled={!!busyFact} onClick={()=>void onFactDelete(fact)}>
              <Trash2 size={16}/>
            </button>
          </div>;
        })}
      </div> : null}
      <form className="fact-form" onSubmit={(event)=>void onSaveApplicationAnswer(event)}>
        <div className="fact-inputs">
          <label>Employer question
            <input type="text" maxLength={150} required
              placeholder="e.g. How did you hear about this role?"
              value={savedAnswerQuestion}
              onChange={(event)=>setSavedAnswerQuestion(event.target.value)}/>
          </label>
          <label>Your accurate answer
            <textarea rows={3} maxLength={480} required value={savedAnswerText}
              onChange={(event)=>setSavedAnswerText(event.target.value)}
              placeholder="Enter this once; review it whenever it is used."/>
          </label>
        </div>
        <button className="navy-btn" type="submit" disabled={!!busyFact}>
          <Check size={16}/> {busyFact === "saved-answer" ? "Saving…" :
          "Save and approve reusable answer"}
        </button>
      </form>
      <p className="privacy-note"><LockKeyhole size={14}/> These saved answers are excluded
        from job-matching evidence and AI prompts. They are only offered for
        exact ordinary employer questions after you approve an application.</p>
    </section>
  </section>;

  const toolsPanel = <section className="panel tools-panel">
    <div className="panel-heading"><div><p className="section-kicker">YOUR WORKSPACE</p><h2>Career tools</h2><p>Practical tools built around your own evidence.</p></div></div>
    <div className="tool-grid">
      <Tool title="CV editor" description="Review and export a job-specific CV in PDF/DOCX" icon={FileText} ready={cv.present || approved.length > 0} onClick={() => onTool("CV Tailor")} />
      <Tool title="Cover letter editor" description="Edit and download a role-specific letter" icon={WandSparkles} ready={cv.present || approved.length > 0} onClick={() => onTool("Cover Letter")} />
      <Tool title="AI writing assistant" description="Compare factual English/Finnish letters and review private model suggestions for an exact job" icon={Sparkles} ready={true} onClick={() => onTool("AI Writing")} />
      <Tool title="Application prep" description="Track and review draft packages" icon={FileCheck2} ready={true} onClick={() => onTool("Application prep")} />
      <Tool title="Interview prep" description="AI-assisted practice (planned)" icon={Sparkles} ready={false} onClick={() => onTool("Interview prep")} />
      <Tool title="Career insights" description="Explore your evidence and gaps" icon={ChartNoAxesColumn} ready={true} onClick={() => onTool("Career insights")} />
    </div>
    <div className="tools-ai-readiness" aria-label="Private AI writing readiness">
      <Sparkles size={20} aria-hidden="true" />
      <div>
        <strong>{localAI?.ready
          ? "Private local writing model is available"
          : localAI?.configured
            ? "Private writing model is configured but not ready"
            : "Local model suggestions are optional"}</strong>
        <p>{localAI?.ready
          ? "SmartPloy's private Ollama writing model can propose job-specific wording when you explicitly approve each request. Approve accurate career facts first. Suggestions never save or submit themselves."
          : localAI?.configured
            ? localAI.failure_category === "model_not_installed"
              ? "The configured local model is not installed. Full Finnish/English letters from approved evidence remain available in the application studio."
              : "The private model endpoint is not currently ready. You can still generate complete English/Finnish letters from approved evidence and edit them without a model."
            : "Private model suggestions are not enabled. Complete English/Finnish letters from approved career evidence and live document reviews still work."}</p>
        {!health?.obumai_configured ? <p>ObumAI service integration is not configured; that separate gateway does not determine whether SmartPloy's private model or evidence-based letter editor works.</p> : null}
      </div>
    </div>
  </section>;

  const privateSavedJobsPanel = <section className="panel sources-panel" aria-label="Your private saved jobs">
    <div className="panel-heading">
      <div>
        <p className="section-kicker">ONLY IN YOUR ACCOUNT</p>
        <h2>Your saved opportunities</h2>
        <p>Private bookmarks, not employer-verified vacancies or personalized match scores.</p>
      </div>
      <button className="outline-btn" type="button" onClick={() => setJobDialog(true)}>
        <Plus size={16} /> Save job
      </button>
    </div>
    {privateSavedJobs.length ? <div className="source-list">{privateSavedJobs.map((item) =>
      <div className="source-row" key={item.saved_job_id}>
        <span className="source-emblem"><LockKeyhole size={18} /></span>
        <div><strong>{item.role_title}</strong>
          <small>{item.company} · {item.location || "Location unknown"} · Employer availability unverified</small>
        </div>
        {safeExternalJobUrl(item.application_url) ?
          <a className="text-link" href={safeExternalJobUrl(item.application_url)}
            target="_blank" rel="noopener noreferrer" title="Check the original employer posting">
            Check posting <ArrowUpRight size={15} />
          </a> : item.application_url ? <span className="muted">Posting link unavailable</span> : null}
        <button className="icon-btn subtle" type="button"
          aria-label={"Remove saved job " + item.role_title}
          onClick={() => void onRemovePrivateJob(item)}
          disabled={removingPrivateJob === item.saved_job_id}>
          <Trash2 size={16} />
        </button>
      </div>
    )}</div> :
      <p className="muted padding-note">No private saved jobs yet. Your bookmarks appear here, separate from public job listings.</p>}
  </section>;

  const sourcePanel = <section className="panel sources-panel">
    <div className="panel-heading"><div><p className="section-kicker">SOURCE MONITOR</p><h2>Job sources</h2><p>Actual ingestion status — not estimated job counts.</p></div><span className={cx("state-pill", sourcesReady ? "good" : "waiting")}>{sourcesReady ? "Receiving jobs" : "Not active"}</span></div>
    {dashboard.source_health.length ? <div className="source-list">{dashboard.source_health.map((item) =>
      <div className="source-row" key={item.source_id}><span className="source-emblem"><Globe2 size={18} /></span><div><strong>{item.source_id}</strong><small>{item.last_item_count} jobs at last poll · {item.last_success_at ? relativeFreshness(item.last_success_at) : "No successful poll yet"}</small></div><span className={cx("state-pill", item.status === "healthy" ? "good" : "waiting")}>{item.status}</span></div>
    )}</div> : <Empty title="No live sources connected" description="Job Market Finland, Kuntarekry and public ATS integrations require an approved configuration before polling. No fake job numbers are displayed." icon={Database} action="Add a job manually" onAction={() => setJobDialog(true)} />}
  </section>;

  const sidePanel = <aside className="dashboard-side">
    <section className="panel profile-summary">
      <div className="small-heading"><h3>Your profile</h3><button className="text-link" type="button" onClick={() => navigate("profile")}>Edit profile <ArrowRight size={14} /></button></div>
      {cv.present ? <div className="profile-document"><FileText size={23} /><div><strong>{cv.filename}</strong><small><CheckCircle2 size={13} /> CV uploaded</small></div><button type="button" className="icon-btn" onClick={() => navigate("profile")} aria-label="View CV"><ChevronRight size={18} /></button></div> :
      <button type="button" className="profile-upload-placeholder" onClick={onUploadClick}><UploadCloud size={20} /> Upload your CV to get started <ArrowRight size={16} /></button>}
      <h4>Approved skills</h4>
      <div className="skill-tags">{skills.length ? skills.slice(0, 8).map((fact) => <span key={fact.fact_id}>{fact.value}</span>) : <small>No verified skills yet</small>}{skills.length > 8 ? <span>+{skills.length - 8}</span> : null}</div>
      <div className="evidence-summary"><span className="evidence-count">{approved.length}</span><div><strong>approved profile facts</strong><small>Used for matching, never inferred without review.</small></div></div>
      <button className="text-link" type="button" onClick={() => navigate("profile")}>Review your evidence <ArrowRight size={14} /></button>
    </section>
    <section className="panel compact-tools">
      <div className="small-heading"><h3>Your tools</h3><button className="text-link" type="button" onClick={() => navigate("tools")}>View all <ArrowRight size={14} /></button></div>
      <Tool title="CV documents" description="Editable PDF/DOCX application CV" icon={FileText} ready={cv.present || approved.length > 0} onClick={() => onTool("CV Tailor")} />
      <Tool title="Cover letters" description="Prepare and review a letter" icon={WandSparkles} ready={cv.present || approved.length > 0} onClick={() => onTool("Cover Letter")} />
      <Tool title="Applications" description="Review your pipeline" icon={BriefcaseBusiness} ready={true} onClick={() => navigate("applications")} />
    </section>
    <section className="panel source-overview">
      <div className="small-heading"><h3>Source activity</h3><button className="text-link" type="button" onClick={() => navigate("sources")}>Details <ArrowRight size={14} /></button></div>
      <span className={cx("state-pill", sourcesReady ? "good" : "waiting")}>{sourcesReady ? "Active source data" : "Awaiting configuration"}</span>
      <p>{dashboard.source_health.length ? String(dashboard.source_health.length) + " source status records available." : "No Finnish job feeds have completed a poll yet."}</p>
      <button className="text-link" type="button" onClick={() => setJobDialog(true)}>Add a job yourself <ArrowRight size={14} /></button>
    </section>
  </aside>;

  return <div className={cx("smartploy-app", sidebarCollapsed && "sp126-sidebar-collapsed")}>
    <a className="skip-to-content" href="#smartploy-main">Skip to main content</a>
    <input ref={uploadRef} type="file" className="visually-hidden" aria-label="Select CV to upload" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => void onCVUpload(event)} />
    <button className={cx("sidebar-scrim", mobileNav && "visible")} type="button" onClick={() => setMobileNav(false)} aria-label="Close navigation" />
    <aside ref={mobileMenuPanelRef} id="smartploy-sidebar"
      aria-label="SmartPloy sidebar" role={mobileNav ? "dialog" : undefined}
      aria-modal={mobileNav ? "true" : undefined}
      className={cx("sidebar", mobileNav && "open")}>
      <button className="site-brand" type="button" onClick={() => navigate("dashboard")} aria-label="SmartPloy dashboard">
        <BrandMark className="site-brand-mark" /><span><strong>SmartPloy</strong></span>
      </button>
      <button type="button" className="sp126-desktop-collapse" onClick={toggleSidebar}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-controls="smartploy-sidebar" aria-expanded={!sidebarCollapsed}
        title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}>
        {sidebarCollapsed ? <PanelLeftOpen size={19} aria-hidden="true"/> :
          <PanelLeftClose size={19} aria-hidden="true"/>}
      </button>
      <button ref={mobileMenuCloseRef} type="button" className="sp126-mobile-close" onClick={() => setMobileNav(false)}
        aria-label="Close menu" aria-controls="smartploy-sidebar" aria-expanded={mobileNav}>
        <X size={19} aria-hidden="true"/>
      </button>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <div className="nav-label">WORKSPACE</div>
        {NAV.slice(0, 5).map((item) => { const Icon = item.icon; return <button type="button" key={item.id} className={cx("nav-item", page === item.id && "active")} aria-label={item.label} title={item.label} onClick={() => navigate(item.id)} aria-current={page === item.id ? "page" : undefined}><Icon size={19} strokeWidth={1.9} /><span className="nav-item-copy"><span>{item.label}</span></span></button>; })}
        <div className="nav-divider" />
        <div className="nav-label">TOOLS &amp; SETTINGS</div>
        {NAV.slice(5).map((item) => { const Icon = item.icon; return <button type="button" key={item.id} className={cx("nav-item", page === item.id && "active")} aria-label={item.label} title={item.label} onClick={() => navigate(item.id)} aria-current={page === item.id ? "page" : undefined}><Icon size={19} strokeWidth={1.9} /><span>{item.label}</span></button>; })}
      </nav>
      <div className="sidebar-bottom"><span className="country-chip"><span className="flag-finland" aria-hidden="true" /> Finland</span><span className="session-profile"><span className="avatar">{avatar}</span><span><strong>{session?.email ? session.email.split("@")[0] : "Your workspace"}</strong><small>{session?.authenticated ? "Signed in" : "Private workspace"}</small></span></span></div>
    </aside>
    <div className="main-column">
      <header className="site-header">
        <button ref={mobileMenuTriggerRef} className="icon-btn menu-toggle"
          aria-label="Open menu" aria-controls="smartploy-sidebar" aria-expanded={mobileNav}
          type="button" onClick={() => setMobileNav(true)}><Menu size={21} /></button>
        <button type="button" className="sp-mobile-brand" onClick={() => navigate("dashboard")}
          aria-label="Go to start page"><BrandMark className="sp-mobile-brand-mark" />
          <strong>SmartPloy</strong></button>
        <div className="header-search"><Search size={19} /><input type="search" maxLength={120} value={search} onChange={(event) => { setSearch(event.target.value); if (event.target.value) setPage("jobs"); }} placeholder="Search jobs, companies or locations…" aria-label="Search jobs" /></div>
        <span className="header-country"><MapPin size={16} /> Finland</span>
        <div className="header-tools">
          <button className="sp99-theme-toggle" type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Use light mode" : "Use dark mode"}>
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> :
              <Moon size={18} aria-hidden="true" />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <a className="obumai-brand" href="https://app.obumai.com/" target="_self" title="Open ObumAI"><img src="/obumai-mark.svg" alt="" /> <strong>ObumAI</strong></a>
          <span className={cx("connection-status", obumReady ? "connected" : "disconnected")}><span />{localAI?.ready ? "Local AI ready" : health?.obumai_configured ? "ObumAI configured" : "AI optional"}</span>
          <button className="icon-btn header-refresh" type="button" onClick={() => void load(true)} disabled={refreshing} aria-label={refreshing ? "Refreshing workspace" : "Refresh workspace"}><RefreshCw size={19} /></button>
          <span className="avatar header-avatar" title={session?.email || "Your account"}>{avatar}</span>
        </div>
      </header>
      <main className="content" id="smartploy-main" tabIndex={-1}>
        {notice ? <div className="toast-notice" role="status"><Activity size={16} /><span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={17} /></button></div> : null}
        {error ? <div className="toast-notice error" role="alert"><AlertCircle size={16} /><span>{error}</span><button type="button" onClick={() => void load()} aria-label="Retry"><RefreshCw size={17} /></button></div> : null}
        {page === "dashboard" ? <>
          <FinlandPageIdentity />
          {/* The current CV/application task is the page heading.
              Home remains a navigation destination, not a duplicate banner. */}
          <div className={cx("sp126-dashboard-layout", "sp-clarity-home", !cv.present && !preferences?.completed && "sp-home-setup")}>
            <div className="sp126-dashboard-main">
          {cvStatus === "ready" ? <StartChoices onMode={(choice) => startApplyFlow(choice)}
            onBrowse={() => void startGeneralBrowse()} busyBrowse={startSearchBusy}
            onOpenApplications={() => navigate("applications")}
            cvPresent={cv.present} onUpload={onUploadClick}
            onCreateCV={() => navigate("profile")}/> : cvStatusPanel}
          {preferences && !preferences.completed ? <details className="flow-advanced-setup flow-dashboard-setup">
            <summary>Optional: set your job search preferences</summary>
            <SearchSetup key={accountViewKey} initial={preferences}
              onSave={saveSearchPreferences}/>
          </details> : null}
          <ReleaseStatus apiRevision={health?.release_revision} />
          <div className="sp126-job-results">{jobsSection}</div>
          <details className="sp-clarity-overview" aria-label="Workspace overview">
            <summary>
              <LayoutDashboard size={20} aria-hidden="true" />
              <span>Workspace overview</span>
              <small>Profile, applications &amp; tools</small>
              <ChevronRight size={18} aria-hidden="true" />
            </summary>
            <div className="sp-clarity-overview-body">
          <div className="stats-grid">
            <Stat label={preferences?.mode === "general" ? "Available jobs" : "Preference matches"}
              value={preferences?.mode === "general" ? discovery?.available_count || 0 : discovery?.recommendations.length || 0}
              note={preferences?.mode === "general" ? "Current public listings" : "Based on your target roles and criteria"}
              icon={Target} tone="blue" onClick={() => { setView("top"); navigate("jobs"); }} />
            <Stat label={preferences?.mode === "general" ? "Healthy sources" : "Explore more"}
              value={preferences?.mode === "general" ? dashboard.source_health.filter((source) => source.status === "healthy").length : discovery?.broader.length || 0}
              note={preferences?.mode === "general" ? "Live job feeds" : "Other opportunities outside your main targets"}
              icon={BriefcaseBusiness} tone="orange" onClick={() => { setView("possible"); navigate("jobs"); }} />
            <Stat label="Awaiting review" value={counts.awaiting_review} note="Drafts, not submitted" icon={Clock3} tone="violet" onClick={() => navigate("applications")} />
            <Stat label="Actually submitted" value={counts.actually_submitted} note="Evidence of submission" icon={CheckCircle2} tone="green" onClick={() => navigate("applications")} />
          </div>
              <div className="sp126-dashboard-aside">{sidePanel}</div>
            </div>
          </details>
            </div>
          </div>
        </> : null}
        {page !== "dashboard" ? <>
          <FinlandPageIdentity compact />
          <ReleaseStatus apiRevision={health?.release_revision} />
          <div className="page-intro"><div><p className="section-kicker">SMARTPLOY / {selectedNav?.label.toUpperCase()}</p><h1>{selectedNav?.label}</h1><p>{page === "professional" ? "Only you can see this profile." : preferences?.mode === "general" ? "General search across current Finnish vacancies." : "Your private workspace, ranked by the search criteria you chose."}</p></div>
            {page === "jobs" ? <button type="button" className="primary-btn" onClick={() => setJobDialog(true)}><Plus size={17} /> Save job</button> : null}
            {page === "profile" && cvStatus === "ready" ? <button type="button" className="primary-btn" onClick={onUploadClick}><UploadCloud size={17} /> {cv.present ? "Replace CV" : "Upload CV"}</button> : null}
          </div>
          {page === "apply" && cvStatus !== "ready" ? cvStatusPanel : null}
          {page === "apply" && cvStatus === "ready" ? <ApplicationJourney
            key={accountViewKey} userId={session?.user_id || ""}
            cv={cv} mode={flowMode}
            selectedJobKey={pinnedJobForCV(flowSelectedJob, flowSelectedCVSha, cv.sha256 || "")}
            uploading={busyCV} preparing={preparing} queueBusy={flowQueueBusy}
            onMode={(choice) => {
              setFlowMode(choice); setFlowSelectedJob(""); setFlowSelectedCVSha("");
            }}
            onClearPinnedJob={() => { setFlowSelectedJob(""); setFlowSelectedCVSha(""); }}
            onUpload={onUploadClick}
            onReviewCV={() => navigate("profile")}
            onFindJobs={() => void startGeneralBrowse()}
            onOpenApplications={(workspaceId) => {
              if (workspaceId) setSelectedWorkspaceId(workspaceId);
              navigate("applications");
            }}
            onPrepare={onPrepare} onPrepareSelected={onPrepareSelectedJobs}
          /> : null}
          {page === "jobs" ? <div className="stacked jobs-workspace">{jobsSection}{privateSavedJobsPanel}
            <details className="jobs-source-disclosure"><summary>Job source status</summary>{sourcePanel}</details></div> : null}
          {page === "professional" ? <ProfessionalProfile key={accountViewKey}
            expectedUserId={session?.user_id || ""}
            onSave={(value) => runPrivateMutation(userId => saveProfessionalProfile(value, userId))}
            onDelete={(revision) => runPrivateMutation(userId => deleteProfessionalProfile(revision, userId))} /> : null}
          {page === "training" ? <TrainingProgramsPanel /> : null}
          {page === "profile" ? <div className="secondary-grid"><div className="stacked">
            {cvBlock}
            {cvStatus === "ready" ? <MasterCVEditor key={accountViewKey} expectedUserId={session?.user_id || ""}
              cv={cv}
              onSave={(text, expectedSha256) => runPrivateMutation(
                (userId) => saveCVEditor(text, expectedSha256, userId)
              )}
              onRestore={(digest, expectedSha256) => runPrivateMutation(
                (userId) => restoreCVEditor(digest, expectedSha256, userId)
              )}
              onSaved={(saved) => {
                const firstCV = !cv.present && saved.present;
                setCV(saved); setCVPreview(false);
                setFlowMode(null); setFlowSelectedJob("");
                if (firstCV) {
                  // Creating a CV is equivalent to uploading one: immediately
                  // continue to Step 2, without forcing a separate search setup.
                  navigate("apply");
                  setNotice("Your new CV is saved. Step 2: choose Manual, Assisted or Automatic.");
                } else {
                  setNotice("Master CV saved. Revisit your application method and job documents before sending.");
                }
              }} /> : null}
            {factPanel}</div><aside>{sidePanel}</aside></div> : null}
          {page === "tools" ? <div className="secondary-grid">{toolsPanel}<aside>{cvBlock}</aside></div> : null}
          {page === "sources" ? <div className="secondary-grid">{sourcePanel}<aside><section className="panel"><h3>Continuous worker</h3><p className="muted">{dashboard.worker.ready ? "Worker available" : "Worker unavailable"} · {dashboard.worker.count} registered tasks</p>{dashboard.worker.tasks.map((task) => <div className="source-row" key={task.task_id}><span><strong>{formatState(task.task_kind)}</strong><small>{formatState(task.last_status)}</small></span></div>)}</section></aside></div> : null}
          {page === "applications" ? <div className="stacked">
            <ApplicationStudio key={accountViewKey} mode={flowMode} focusId={selectedWorkspaceId}
              expectedUserId={session?.user_id || ""} expectedAuthSource={session?.auth_source || ""}
              onModeChange={setFlowMode}
              onFindJobs={() => navigate("apply")} />
            <section className="panel"><div className="panel-heading"><div><p className="section-kicker">APPLICATION TRACKER</p><h2>Your application pipeline</h2><p>A preparation draft is never counted as submitted.</p></div><span className="subtle-count">{applications.length} records</span></div>
            {applications.length ? <div className="applications-list">{applications.map((item) => <div className="application-list-row" key={item.application_id}><FileText size={20} /><div><strong>{formatState(item.state)}</strong><small>Job {item.canonical_key} · {item.updated_at ? relativeFreshness(item.updated_at) : "Updated time unknown"}</small></div><span className={cx("state-pill", item.has_been_submitted ? "good" : "waiting")}>{item.has_been_submitted ? "Submitted" : "Not submitted"}</span></div>)}</div> :
              <Empty title="No applications yet" description="When you've reviewed a job and prepared an application, the draft will appear here. No submissions are claimed without external evidence." icon={FileCheck2} action="Find jobs" onAction={() => navigate("jobs")} />}
            </section></div> : null}
          {page === "insights" ? <div className="secondary-grid"><section className="panel insights-panel"><p className="section-kicker">PROFILE INSIGHTS</p><h2>Your evidence, at a glance</h2><p className="muted">These figures come from your own verified profile, not estimates.</p><div className="insight-numbers"><div><strong>{facts.length}</strong><span>Total facts</span></div><div><strong>{approved.length}</strong><span>Approved facts</span></div><div><strong>{rankedCount ?? "—"}</strong><span>{rankedCount === null ? "Ranked matches (not yet available)" : "Ranked matches"}</span></div></div><button className="primary-btn" type="button" onClick={() => navigate("profile")}>Improve profile <ArrowRight size={16} /></button></section><aside>{sourcePanel}</aside></div> : null}
          {page === "settings" && preferences ? <div className="stacked">
            <SearchSetup key={accountViewKey} initial={preferences} settings onSave={saveSearchPreferences} />
            <AIConsentSettings key={accountViewKey + "-ai-consent"}
              jobs={jobs} jobsStatus={jobsStatus} consents={aiConsents} events={aiConsentEvents}
              status={aiConsentStatus} busy={aiConsentBusy}
              onGrant={grantConsent} onRevoke={revokeConsent} />
            <section className="panel settings-panel">
              <h2>Privacy and account</h2>
              <p>Your search choices belong to your signed-in SmartPloy profile.
                General search does not rank jobs from personal data.</p>
              <p><ShieldCheck size={17} /> Account access is protected with the configured identity provider.</p>
              <p><LockKeyhole size={17} /> You decide which CV facts to approve and when to share application data.</p>
              <button className="outline-btn" type="button" onClick={() => navigate("profile")}>
                Manage personal data <ArrowRight size={16} />
              </button>
              {session?.auth_source === "oidc" ? <a className="outline-btn" href="/auth/logout">
                Sign out securely <ArrowRight size={16} />
              </a> : null}
            </section>
          </div> : null}
        </> : null}
        <footer className="site-footer"><span>SmartPloy · Job intelligence</span><span>Private CV matching · AI-assisted drafts · Employer submission requires confirmation</span></footer>
      </main>
    </div>
    {jobDialog ? <div className="modal-backdrop" role="presentation" onClick={() => setJobDialog(false)}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="add-job-title" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-heading"><div><p className="section-kicker">PRIVATE BOOKMARK</p><h2 id="add-job-title">Save an opportunity</h2><p>Only you can see this saved job. It is not added to the public feed, ranked, verified or submitted anywhere.</p></div><button className="icon-btn" type="button" onClick={() => setJobDialog(false)} aria-label="Close"><X size={21} /></button></div>
        <form className="dialog-form" onSubmit={(event) => void onManualJob(event)}>
          <label>Job title<input required maxLength={160} value={jobForm.role_title} onChange={(event) => setJobForm({ ...jobForm, role_title: event.target.value })} placeholder="e.g. Junior Data Analyst" /></label>
          <label>Company<input required maxLength={160} value={jobForm.company} onChange={(event) => setJobForm({ ...jobForm, company: event.target.value })} placeholder="Employer name" /></label>
          <label>Location<input maxLength={160} value={jobForm.location} onChange={(event) => setJobForm({ ...jobForm, location: event.target.value })} placeholder="e.g. Helsinki / Remote" /></label>
          <label>Job posting URL<input type="url" value={jobForm.application_url} onChange={(event) => setJobForm({ ...jobForm, application_url: event.target.value })} placeholder="https://..." /></label>
          <label>Description or key requirements<textarea required rows={5} maxLength={12000} value={jobForm.description} onChange={(event) => setJobForm({ ...jobForm, description: event.target.value })} placeholder="Paste the responsibilities and key requirements here." /></label>
          <button className="primary-btn" type="submit" disabled={manualBusy}><Plus size={17} /> {manualBusy ? "Saving…" : "Save job"}</button>
        </form>
      </div>
    </div> : null}
  </div>;
}
