import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { LockKeyhole, UserRound } from "lucide-react";
import { getProfessionalProfile, getSession } from "./api";
import type { ProfessionalProfileDraft, ProfessionalProfileRecord, ProfessionalProfileResponse, ProfessionalProfileUpdate } from "./types";
import "./professional-profile.css";

const empty = (): ProfessionalProfileDraft => ({ handle: "", display_name: "", headline: "", bio: "" });

function fields(record: ProfessionalProfileRecord | null): ProfessionalProfileDraft {
  return record ? { handle: record.handle, display_name: record.display_name, headline: record.headline, bio: record.bio } : empty();
}

type EditorProps = {
  draft: ProfessionalProfileDraft;
  saved: ProfessionalProfileRecord | null;
  busy: boolean;
  status: string;
  error: string;
  onChange: (value: ProfessionalProfileDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: () => void;
  onReload: () => void;
};

export function ProfessionalProfileEditor({ draft, saved, busy, status, error, onChange, onSubmit, onDelete, onReload }: EditorProps) {
  const valid = /^[a-z][a-z0-9_]{2,23}$/.test(draft.handle.trim().toLowerCase()) && draft.display_name.trim().length >= 2;
  const dirty = JSON.stringify(draft) !== JSON.stringify(fields(saved));
  return <div className="sp-professional">
    <section className="sp-professional-edit" aria-label="Edit professional profile">
      <header className="sp-professional-heading">
        <h2>{saved ? "Edit professional profile" : "Create professional profile"}</h2>
        <span className="sp-professional-private"><LockKeyhole size={15} aria-hidden="true" /> Private</span>
      </header>
      <form className="sp-professional-form" onSubmit={onSubmit}>
        <label htmlFor="sp-professional-handle">Professional handle</label>
        <input id="sp-professional-handle" aria-describedby="sp-professional-handle-help" value={draft.handle} required maxLength={24} autoComplete="off" disabled={busy}
          onChange={event => onChange({ ...draft, handle: event.target.value })} />
        <small id="sp-professional-handle-help">3–24 letters, numbers or underscores. Start with a letter.</small>
        <label htmlFor="sp-professional-name">Display name</label>
        <input id="sp-professional-name" value={draft.display_name} required maxLength={60} disabled={busy}
          onChange={event => onChange({ ...draft, display_name: event.target.value })} />
        <label htmlFor="sp-professional-headline">Headline</label>
        <input id="sp-professional-headline" value={draft.headline} maxLength={120} disabled={busy}
          onChange={event => onChange({ ...draft, headline: event.target.value })} />
        <label htmlFor="sp-professional-bio">About</label>
        <textarea id="sp-professional-bio" value={draft.bio} maxLength={1000} rows={5} disabled={busy}
          onChange={event => onChange({ ...draft, bio: event.target.value })} />
        {error ? <div className="sp-professional-error" role="alert">{error}
          <button type="button" className="outline-btn" disabled={busy} onClick={onReload}>Reload profile</button>
        </div> : null}
        {status ? <p role="status">{status}</p> : null}
        <div className="sp-professional-actions">
          <button type="submit" className="primary-btn" disabled={busy || !valid || !dirty}>{busy ? "Saving…" : "Save private profile"}</button>
          {saved ? <button type="button" className="outline-btn" disabled={busy} onClick={onDelete}>Delete profile</button> : null}
        </div>
      </form>
    </section>
    <section className="sp-professional-preview" aria-label="Private preview">
      <header className="sp-professional-heading"><h2>Private preview</h2><LockKeyhole size={17} aria-hidden="true" /></header>
      <span className="sp-professional-avatar"><UserRound size={32} aria-hidden="true" /></span>
      <h3>{draft.display_name.trim() || "Your display name"}</h3>
      {draft.handle.trim() ? <p className="sp-professional-handle">@{draft.handle.trim().toLowerCase()}</p> : null}
      {draft.headline ? <p>{draft.headline}</p> : null}
      {draft.bio ? <p className="sp-professional-bio">{draft.bio}</p> : null}
      {dirty ? <small>Unsaved changes</small> : null}
    </section>
  </div>;
}

function verifiedResponse(result: ProfessionalProfileResponse): ProfessionalProfileRecord | null {
  if (result?.private !== true) throw new Error("Unverified profile response.");
  const profile = result.profile;
  if (profile === null) return null;
  if (!profile || profile.visibility !== "private" || !/^[a-f0-9]{32}$/.test(profile.revision)
      || [profile.handle, profile.display_name, profile.headline, profile.bio, profile.created_at, profile.updated_at].some(value => typeof value !== "string")) {
    throw new Error("Unverified profile response.");
  }
  return profile;
}

type Props = {
  expectedUserId: string;
  onSave: (value: ProfessionalProfileUpdate) => Promise<ProfessionalProfileResponse>;
  onDelete: (revision: string) => Promise<ProfessionalProfileResponse>;
};

export default function ProfessionalProfile({ expectedUserId, onSave, onDelete }: Props) {
  const [saved, setSaved] = useState<ProfessionalProfileRecord | null>(null);
  const [draft, setDraft] = useState<ProfessionalProfileDraft>(empty);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [reload, setReload] = useState(0);
  const epoch = useRef(0);
  const inFlight = useRef(false);

  const verify = useCallback(async (signal?: AbortSignal) => {
    const session = await getSession(signal);
    if (!expectedUserId || !session.authenticated || session.user_id !== expectedUserId) {
      throw new Error("Account changed. Reopen your profile.");
    }
  }, [expectedUserId]);

  useEffect(() => {
    const generation = ++epoch.current;
    const controller = new AbortController();
    setReady(false);
    setLoading(true);
    setBusy(false);
    inFlight.current = false;
    setSaved(null);
    setDraft(empty());
    setError("");
    setStatus("");
    void (async () => {
      try {
        await verify(controller.signal);
        const result = await getProfessionalProfile(controller.signal);
        await verify(controller.signal);
        if (controller.signal.aborted || generation !== epoch.current) return;
        const profile = verifiedResponse(result);
        setSaved(profile);
        setDraft(fields(profile));
        setReady(true);
      } catch (reason) {
        if (controller.signal.aborted || generation !== epoch.current) return;
        setSaved(null);
        setDraft(empty());
        setError(reason instanceof Error ? reason.message : "Could not load profile.");
      } finally {
        if (!controller.signal.aborted && generation === epoch.current) setLoading(false);
      }
    })();
    return () => { controller.abort(); ++epoch.current; };
  }, [verify, reload]);

  async function mutate(action: () => Promise<ProfessionalProfileResponse>, deleting: boolean) {
    if (!ready || inFlight.current) return;
    inFlight.current = true;
    const generation = epoch.current;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await verify();
      if (generation !== epoch.current) return;
      const result = await action();
      await verify();
      if (generation !== epoch.current) return;
      const profile = verifiedResponse(result);
      if (deleting !== (profile === null)) throw new Error("Unexpected profile response. Reload before retrying.");
      setSaved(profile);
      setDraft(fields(profile));
      setStatus(deleting ? "Profile deleted." : "Private profile saved.");
    } catch (reason) {
      if (generation !== epoch.current) return;
      try {
        await verify();
      } catch {
        if (generation !== epoch.current) return;
        setReady(false);
        setSaved(null);
        setDraft(empty());
        setError("Account changed. Reopen your profile.");
        return;
      }
      if (generation === epoch.current) setError(reason instanceof Error ? reason.message : "Could not update profile.");
    } finally {
      if (generation === epoch.current) { inFlight.current = false; setBusy(false); }
    }
  }

  if (!ready) return <section className="sp-professional-loading" aria-label="Professional profile">
    {loading ? <p role="status">Loading private profile…</p> : <>
      <p role="alert">{error || "Profile unavailable."}</p>
      <button type="button" className="outline-btn" onClick={() => setReload(value => value + 1)}>Retry loading profile</button>
    </>}
  </section>;

  return <ProfessionalProfileEditor draft={draft} saved={saved} busy={busy} status={status} error={error}
    onChange={value => { setDraft(value); setStatus(""); }}
    onSubmit={event => {
      event.preventDefault();
      const value = { ...draft, handle: draft.handle.trim().toLowerCase(), expected_revision: saved?.revision || "" };
      void mutate(() => onSave(value), false);
    }}
    onDelete={() => {
      if (saved && window.confirm("Delete your private professional profile? Your CV and applications are not affected.")) {
        void mutate(() => onDelete(saved.revision), true);
      }
    }}
    onReload={() => {
      if (window.confirm("Reload the saved profile and discard unsaved changes?")) setReload(value => value + 1);
    }} />;
}
