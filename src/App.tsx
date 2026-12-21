import { useEffect, useRef, useState } from 'react';
import { ApplyDialog } from './components/ApplyDialog.js';
import { JobDetail } from './components/JobDetail.js';
import { JobList } from './components/JobList.js';
import { PrototypeBar, type Preview, type View } from './components/PrototypeBar.js';
import { Sidebar } from './components/Sidebar.js';
import { TopBar } from './components/TopBar.js';
import { jobs } from './data/jobs.js';
import { maya } from './data/profile.js';
import { formatMonth } from './lib/dates.js';
import type { MatchResult, Profile, YearMonth } from './lib/types.js';
import { useMatches } from './useMatches.js';

export function App() {
  const [profile, setProfile] = useState<Profile>(maya);
  const [jobId, setJobId] = useState(jobs[0].id);
  const [view, setView] = useState<View>('new');
  const [preview, setPreview] = useState<Preview>('live');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [applied, setApplied] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [applying, setApplying] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [toast, setToast] = useState('');
  const matches = useMatches(profile);
  const detail = useRef<HTMLElement>(null);
  /** The saved date and how many jobs matched before it, until the recheck comes back. */
  const saving = useRef<{ date: YearMonth; matched: number } | null>(null);

  const job = jobs.find((j) => j.id === jobId)!;
  const status = preview === 'live' ? matches.status : preview;
  const draft = matches.results[jobId]?.explanations.find((e) => e.draftNote)?.draftNote ?? null;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // The current page keeps this section below the description, so go to it.
  useEffect(() => {
    if (view === 'today') document.getElementById('today-match')?.scrollIntoView({ block: 'center' });
    else detail.current?.scrollTo({ top: 0 });
  }, [view, jobId]);

  function saveGraduation(date: YearMonth) {
    saving.current = { date, matched: countMatches(matches.results) };
    setProfile({ ...profile, primary: { ...profile.primary, graduates: date } });
    // Notes quote the old date.
    setNotes({});
  }

  // Report the outcome only once there is one.
  useEffect(() => {
    if (!saving.current) return;
    const { date, matched } = saving.current;
    saving.current = null;
    const gained = countMatches(matches.results) - matched;
    setToast(
      gained > 0
        ? `${formatMonth(date)} saved. You now match ${gained} more job${gained === 1 ? '' : 's'}.`
        : `${formatMonth(date)} saved. Your matches are up to date.`,
    );
    document.getElementById('match-summary')?.focus({ preventScroll: true });
  }, [matches.results]);

  function setNote(text: string | null) {
    setNotes(({ [jobId]: _, ...rest }) => (text === null ? rest : { ...rest, [jobId]: text }));
  }

  function reset() {
    saving.current = null;
    setProfile(maya);
    setJobId(jobs[0].id);
    setView('new');
    setPreview('live');
    setNotes({});
    setApplied([]);
    setSaved([]);
    setToast('');
    detail.current?.scrollTo({ top: 0 });
  }

  const outside = () => setToast('That part of the page isn’t in this prototype.');
  const toggleSaved = (id: string) =>
    setSaved(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]);

  return (
    <div className="app" data-list-open={listOpen}>
      <PrototypeBar
        view={view}
        onView={setView}
        preview={preview}
        onPreview={setPreview}
        onReset={reset}
      />
      <Sidebar onOutside={outside} />
      <TopBar name={profile.name} onOutside={outside} />
      <JobList
        jobs={jobs}
        selected={jobId}
        results={view === 'new' && status === 'ready' ? matches.results : {}}
        applied={applied}
        saved={saved}
        onSave={toggleSaved}
        onSelect={(id) => {
          setJobId(id);
          setListOpen(false);
        }}
      />
      <JobDetail
        key={jobId}
        ref={detail}
        job={job}
        profile={profile}
        view={view}
        status={status}
        result={matches.results[jobId]}
        note={notes[jobId] ?? null}
        applied={applied.includes(jobId)}
        saved={saved.includes(jobId)}
        onBack={() => setListOpen(true)}
        onSave={() => toggleSaved(jobId)}
        onOutside={outside}
        onRetry={() => {
          setPreview('live');
          matches.retry();
        }}
        onSaveGraduation={saveGraduation}
        onNote={setNote}
        onApply={() => setApplying(true)}
        onWithdraw={() => setApplied(applied.filter((id) => id !== jobId))}
      />
      {applying && (
        <ApplyDialog
          job={job}
          draft={view === 'new' ? draft : null}
          note={notes[jobId] ?? null}
          onNote={setNote}
          onClose={() => setApplying(false)}
          onSubmit={() => {
            setApplied([...applied, jobId]);
            setApplying(false);
            detail.current?.scrollTo({ top: 0 });
          }}
        />
      )}
      <div className="toast" role="status" data-show={toast !== ''}>
        {toast}
      </div>
    </div>
  );
}

function countMatches(results: Record<string, MatchResult>): number {
  return Object.values(results).filter((r) => r.total > 0 && r.matched === r.total).length;
}
